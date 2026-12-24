import { GoogleGenAI } from '@google/genai';
import crypto from 'node:crypto';
import type { Express, NextFunction, Request, Response } from 'express';
import { z } from 'zod';
import {
  buildPublicCredentialView,
  countCourseLessons,
  createCredentialRecord,
  evaluateTuitionPromotion,
  gradeQuizAttempt,
  summarizeEducationFinance,
  validateCredentialIssuance,
} from './educationEngines.ts';
import { applyLoyaltyMutation, calculateEarnedPoints, checkRateLimit } from './engines.ts';
import type { AppDataset } from './seed.ts';
import type { AppMode, CredentialTypeId, Locale, SkillPassport, UserProfile } from '../src/shared/types.ts';

export interface EducationRouteDeps {
  appMode: AppMode;
  requireAuth: (req: Request, res: Response, next: NextFunction) => void;
  getDataset: (req: Request) => AppDataset;
  getAuthz: (ds: AppDataset, userId: string) => {
    roleIds: string[];
    permissions: Set<string>;
    orgIds: Set<string>;
  };
  ensureLoyalty: (ds: AppDataset, userId: string) => {
    userId: string;
    availablePoints: number;
    pendingPoints: number;
    reservedPoints: number;
    lifetimeEarned: number;
    annualEligibleSpendVnd: number;
    tierId: 'classic' | 'silver' | 'gold' | 'platinum' | 'diamond' | 'elite';
    referralCode: string;
    updatedAt: string;
  };
}

function getOrCreatePassport(ds: AppDataset, userId: string): SkillPassport {
  let passport = ds.skillPassports.find((p) => p.userId === userId);
  if (!passport) {
    passport = {
      userId,
      headline: {
        'vi-VN': 'Học viên VIVORA Academy',
        en: 'VIVORA Academy Learner',
        'zh-CN': 'VIVORA 学院学员',
        'ja-JP': 'VIVORA アカデミー受講生',
        'ko-KR': 'VIVORA 아카데미 수강생',
      },
      employerAccessEnabled: false,
      showContactToEmployers: false,
      showPracticalHours: true,
      showPublicHolderName: false,
      workExperience: [],
      internships: [],
      portfolioItems: [],
      updatedAt: new Date().toISOString(),
    };
    ds.skillPassports.push(passport);
  }
  return passport;
}

export function registerEducationRoutes(app: Express, deps: EducationRouteDeps) {
  const { appMode, requireAuth, getDataset, getAuthz, ensureLoyalty } = deps;

  function requireTrainingRole(req: Request, res: Response, next: NextFunction) {
    const user = (req as Request & { user: UserProfile }).user;
    const ds = getDataset(req);
    const authz = getAuthz(ds, user.id);
    const ok =
      authz.permissions.has('academy.manage') ||
      authz.permissions.has('attendance.mark') ||
      authz.permissions.has('assessment.grade') ||
      authz.permissions.has('credential.issue') ||
      authz.permissions.has('careers.post') ||
      authz.permissions.has('admin.overview');
    if (!ok) {
      res.status(403).json({ error: 'TRAINING_ACCESS_DENIED' });
      return;
    }
    next();
  }

  // --- Public Catalog & Credential QR Verification ---
  app.get('/api/academy/catalog', (req, res) => {
    const ds = getDataset(req);
    res.json({
      academies: ds.academies,
      branches: ds.educationBranches,
      instructors: ds.instructors,
      courses: ds.courses,
      scholarships: ds.scholarships.filter((s) => s.active),
    });
  });

  app.get('/api/credentials/verify/:credentialId', (req, res) => {
    const ds = getDataset(req);
    const key = String(req.params.credentialId || '').trim().toUpperCase();
    const cred = ds.credentials.find(
      (c) => c.credentialCode.toUpperCase() === key || c.id.toUpperCase() === key || c.qrToken.toUpperCase() === key
    );
    if (!cred) {
      res.status(404).json({ error: 'CREDENTIAL_NOT_FOUND' });
      return;
    }
    const passport = ds.skillPassports.find((p) => p.userId === cred.holderUserId);
    const enrollment = ds.enrollments.find((e) => e.courseId === cred.courseId && e.userId === cred.holderUserId);
    res.json({ credential: buildPublicCredentialView(cred, passport, enrollment) });
  });

  app.get('/api/careers/listings', (req, res) => {
    const ds = getDataset(req);
    res.json({ listings: ds.careerListings });
  });

  // --- Student Enrollment & LMS ---
  const EnrollSchema = z.object({
    courseId: z.string().min(1),
    promotionCode: z.string().max(32).optional(),
  });

  app.post('/api/academy/enroll', requireAuth, (req, res) => {
    const user = (req as Request & { user: UserProfile }).user;
    const parsed = EnrollSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'INVALID_INPUT' });
      return;
    }
    const ds = getDataset(req);
    const course = ds.courses.find((c) => c.id === parsed.data.courseId);
    if (!course) {
      res.status(404).json({ error: 'COURSE_NOT_FOUND' });
      return;
    }
    if (course.regulated) {
      res.status(403).json({ error: 'REGULATED_COURSE_GATED' });
      return;
    }
    const existing = ds.enrollments.find((e) => e.courseId === course.id && e.userId === user.id);
    if (existing) {
      res.status(409).json({ error: 'ALREADY_ENROLLED', enrollment: existing });
      return;
    }
    const academy = ds.academies.find((a) => a.id === course.academyId);
    const isAlumni = ds.enrollments.some((e) => e.userId === user.id && e.status === 'completed');
    const promo = evaluateTuitionPromotion({
      course,
      code: parsed.data.promotionCode,
      isAlumni,
    });

    const enrollment = {
      id: `enr_${crypto.randomUUID().slice(0, 8)}`,
      courseId: course.id,
      userId: user.id,
      studentName: user.fullName,
      organizationId: academy?.organizationId ?? 'org_anvy',
      status: 'enrolled' as const,
      tuitionBaseVnd: promo.baseTuitionVnd,
      discountVnd: promo.discountVnd,
      tuitionFinalVnd: promo.finalTuitionVnd,
      promotionCode: promo.appliedCode,
      paymentStatus: appMode !== 'official' ? ('sandbox_paid' as const) : ('pending_provider' as const),
      completedLessonIds: [] as string[],
      practicalHoursLogged: 0,
      attendanceCount: 0,
      attendanceTotal: 3,
      quizScorePct: null,
      practicalPassed: false,
      enrolledAt: new Date().toISOString(),
    };
    ds.enrollments.unshift(enrollment);

    // Record tuition finance entry (never issues a credential solely for payment!)
    ds.educationFinance.unshift({
      id: `efi_${crypto.randomUUID().slice(0, 8)}`,
      academyId: course.academyId,
      type: 'tuition',
      amountVnd: promo.finalTuitionVnd,
      referenceId: enrollment.id,
      note: `${course.code} enrollment${promo.appliedCode ? ` (${promo.appliedCode})` : ''}`,
      date: new Date().toISOString().slice(0, 10),
    });

    if (promo.discountVnd > 0 && promo.appliedCode) {
      ds.educationFinance.unshift({
        id: `efi_${crypto.randomUUID().slice(0, 8)}`,
        academyId: course.academyId,
        type: 'scholarship',
        amountVnd: promo.discountVnd,
        referenceId: promo.appliedCode,
        note: `Discount applied on ${course.code}`,
        date: new Date().toISOString().slice(0, 10),
      });
    }

    // Tuition-based loyalty points (demo mode)
    if (appMode !== 'official' && promo.finalTuitionVnd > 0) {
      const loyalty = ensureLoyalty(ds, user.id);
      const pts = calculateEarnedPoints(promo.finalTuitionVnd, 1.0);
      if (pts > 0) {
        applyLoyaltyMutation(loyalty, ds.loyaltyTransactions, {
          idempotencyKey: `earn_enr_${enrollment.id}`,
          type: 'earn',
          pointsDelta: pts,
          sourceType: 'order',
          sourceId: enrollment.id,
          eligibleSpendDeltaVnd: promo.finalTuitionVnd,
          description: {
            'vi-VN': `Tích điểm học phí ${course.code}`,
            en: `Tuition loyalty points for ${course.code}`,
            'zh-CN': `学费积分 ${course.code}`,
            'ja-JP': `受講料ポイント ${course.code}`,
            'ko-KR': `수강료 포인트 ${course.code}`,
          },
        });
      }
    }

    res.status(201).json({ enrollment, promo });
  });

  app.get('/api/academy/my-learning', requireAuth, (req, res) => {
    const user = (req as Request & { user: UserProfile }).user;
    const ds = getDataset(req);
    const myEnrollments = ds.enrollments.filter((e) => e.userId === user.id);
    const myCredentials = ds.credentials.filter((c) => c.holderUserId === user.id);
    const myApplications = ds.careerApplications.filter((a) => a.userId === user.id);
    const passport = getOrCreatePassport(ds, user.id);
    res.json({
      enrollments: myEnrollments,
      credentials: myCredentials,
      applications: myApplications,
      passport,
    });
  });

  app.post('/api/academy/lessons/:lessonId/complete', requireAuth, (req, res) => {
    const user = (req as Request & { user: UserProfile }).user;
    const ds = getDataset(req);
    const lessonId = String(req.params.lessonId);
    const course = ds.courses.find((c) => c.modules.some((m) => m.lessons.some((l) => l.id === lessonId)));
    if (!course) {
      res.status(404).json({ error: 'LESSON_NOT_FOUND' });
      return;
    }
    const enrollment = ds.enrollments.find((e) => e.courseId === course.id && e.userId === user.id);
    if (!enrollment) {
      res.status(403).json({ error: 'NOT_ENROLLED' });
      return;
    }
    if (!enrollment.completedLessonIds.includes(lessonId)) {
      enrollment.completedLessonIds.push(lessonId);
    }
    const total = countCourseLessons(course);
    if (enrollment.status === 'enrolled') enrollment.status = 'in_progress';
    if (total > 0 && enrollment.completedLessonIds.length >= total && enrollment.practicalPassed) {
      enrollment.status = 'completed';
    }
    res.json({ enrollment });
  });

  app.post('/api/academy/enrollments/:id/practical-log', requireAuth, (req, res) => {
    const user = (req as Request & { user: UserProfile }).user;
    const ds = getDataset(req);
    const hours = Math.round(Number(req.body?.hours ?? 2));
    if (!Number.isFinite(hours) || hours <= 0 || hours > 20) {
      res.status(400).json({ error: 'INVALID_HOURS' });
      return;
    }
    const enrollment = ds.enrollments.find((e) => e.id === req.params.id && e.userId === user.id);
    if (!enrollment) {
      res.status(404).json({ error: 'NOT_FOUND' });
      return;
    }
    enrollment.practicalHoursLogged += hours;
    res.json({ enrollment });
  });

  app.post('/api/academy/quizzes/:lessonId/submit', requireAuth, (req, res) => {
    const user = (req as Request & { user: UserProfile }).user;
    const ds = getDataset(req);
    const lessonId = String(req.params.lessonId);
    let targetCourse = undefined;
    let targetLesson = undefined;
    for (const c of ds.courses) {
      for (const m of c.modules) {
        const found = m.lessons.find((l) => l.id === lessonId && l.type === 'quiz');
        if (found) {
          targetCourse = c;
          targetLesson = found;
          break;
        }
      }
      if (targetLesson) break;
    }
    if (!targetCourse || !targetLesson || !targetLesson.quizQuestions) {
      res.status(404).json({ error: 'QUIZ_NOT_FOUND' });
      return;
    }
    const enrollment = ds.enrollments.find((e) => e.courseId === targetCourse.id && e.userId === user.id);
    if (!enrollment) {
      res.status(403).json({ error: 'NOT_ENROLLED' });
      return;
    }
    const answers = Array.isArray(req.body?.answers) ? req.body.answers.map(Number) : [];
    const correctIndices = targetLesson.quizQuestions.map((q) => q.correctIndex);
    const result = gradeQuizAttempt(correctIndices, answers);
    enrollment.quizScorePct = Math.max(enrollment.quizScorePct ?? 0, result.scorePct);
    if (result.passed && !enrollment.completedLessonIds.includes(lessonId)) {
      enrollment.completedLessonIds.push(lessonId);
    }
    res.json({ result, enrollment });
  });

  // --- Skill Passport (Strict Owner Privacy Control) ---
  app.get('/api/passport', requireAuth, (req, res) => {
    const user = (req as Request & { user: UserProfile }).user;
    const ds = getDataset(req);
    const passport = getOrCreatePassport(ds, user.id);
    const myEnrollments = ds.enrollments.filter((e) => e.userId === user.id);
    const myCredentials = ds.credentials.filter((c) => c.holderUserId === user.id);
    const practicalHoursTotal = myEnrollments.reduce((sum, e) => sum + e.practicalHoursLogged, 0);
    res.json({ passport, practicalHoursTotal, completedCourses: myEnrollments.filter((e) => e.status === 'completed').length, credentials: myCredentials });
  });

  app.patch('/api/passport/privacy', requireAuth, (req, res) => {
    const user = (req as Request & { user: UserProfile }).user;
    const ds = getDataset(req);
    const passport = getOrCreatePassport(ds, user.id);
    if (typeof req.body?.employerAccessEnabled === 'boolean') passport.employerAccessEnabled = req.body.employerAccessEnabled;
    if (typeof req.body?.showContactToEmployers === 'boolean') passport.showContactToEmployers = req.body.showContactToEmployers;
    if (typeof req.body?.showPracticalHours === 'boolean') passport.showPracticalHours = req.body.showPracticalHours;
    if (typeof req.body?.showPublicHolderName === 'boolean') passport.showPublicHolderName = req.body.showPublicHolderName;
    passport.updatedAt = new Date().toISOString();
    res.json({ passport });
  });

  // --- Careers Application ---
  app.post('/api/careers/apply', requireAuth, (req, res) => {
    const user = (req as Request & { user: UserProfile }).user;
    const ds = getDataset(req);
    const listingId = String(req.body?.listingId || '');
    const sharePassport = Boolean(req.body?.sharePassport);
    const listing = ds.careerListings.find((j) => j.id === listingId);
    if (!listing) {
      res.status(404).json({ error: 'LISTING_NOT_FOUND' });
      return;
    }
    const existing = ds.careerApplications.find((a) => a.listingId === listingId && a.userId === user.id);
    if (existing) {
      res.status(409).json({ error: 'ALREADY_APPLIED', application: existing });
      return;
    }
    const passport = getOrCreatePassport(ds, user.id);
    const application = {
      id: `app_${crypto.randomUUID().slice(0, 8)}`,
      listingId,
      userId: user.id,
      applicantName: user.fullName,
      passportShared: sharePassport && passport.employerAccessEnabled,
      status: 'submitted' as const,
      note: typeof req.body?.note === 'string' ? req.body.note.slice(0, 240) : undefined,
      appliedAt: new Date().toISOString(),
    };
    ds.careerApplications.unshift(application);
    res.status(201).json({ application });
  });

  // --- Training OS (Role & Tenant Scoped) ---
  app.get('/api/training/overview', requireAuth, requireTrainingRole, (req, res) => {
    const user = (req as Request & { user: UserProfile }).user;
    const ds = getDataset(req);
    const authz = getAuthz(ds, user.id);
    const isAdmin = authz.permissions.has('admin.overview');
    const orgAllowed = (orgId: string) => isAdmin || authz.orgIds.size === 0 || authz.orgIds.has(orgId);

    const academies = ds.academies.filter((a) => orgAllowed(a.organizationId));
    const academyIds = new Set(academies.map((a) => a.id));
    const courses = ds.courses.filter((c) => academyIds.has(c.academyId));
    const enrollments = ds.enrollments.filter((e) => orgAllowed(e.organizationId));
    const attendance = ds.attendance.filter((a) => courses.some((c) => c.id === a.courseId));
    const assessments = ds.assessments.filter((a) => courses.some((c) => c.id === a.courseId));
    const credentials = ds.credentials.filter((c) => academyIds.has(c.academyId));
    const financeEntries = ds.educationFinance.filter((f) => academyIds.has(f.academyId));
    const careerListings = ds.careerListings.filter((j) => orgAllowed(j.organizationId));
    const careerApplications = ds.careerApplications.filter((appItem) =>
      careerListings.some((j) => j.id === appItem.listingId)
    );

    res.json({
      academies,
      courses,
      enrollments,
      attendance,
      assessments,
      credentials,
      careerListings,
      careerApplications,
      financeEntries,
      financeSummary: summarizeEducationFinance(financeEntries),
    });
  });

  app.post('/api/training/attendance', requireAuth, requireTrainingRole, (req, res) => {
    const user = (req as Request & { user: UserProfile }).user;
    const ds = getDataset(req);
    const authz = getAuthz(ds, user.id);
    const enrollment = ds.enrollments.find((e) => e.id === req.body?.enrollmentId);
    if (!enrollment) {
      res.status(404).json({ error: 'ENROLLMENT_NOT_FOUND' });
      return;
    }
    if (!authz.orgIds.has(enrollment.organizationId) && !authz.permissions.has('admin.overview')) {
      res.status(403).json({ error: 'TENANT_ISOLATION_VIOLATION' });
      return;
    }
    const status = req.body?.status === 'absent' ? 'absent' : req.body?.status === 'late' ? 'late' : 'present';
    const record = {
      id: `att_${crypto.randomUUID().slice(0, 8)}`,
      enrollmentId: enrollment.id,
      courseId: enrollment.courseId,
      studentName: enrollment.studentName,
      sessionDate: new Date().toISOString().slice(0, 10),
      status: status as 'present' | 'late' | 'absent',
      markedBy: user.fullName,
    };
    ds.attendance.unshift(record);
    if (status !== 'absent') enrollment.attendanceCount += 1;
    enrollment.attendanceTotal = Math.max(enrollment.attendanceTotal, enrollment.attendanceCount);
    res.status(201).json({ record, enrollment });
  });

  app.post('/api/training/assessments', requireAuth, requireTrainingRole, (req, res) => {
    const user = (req as Request & { user: UserProfile }).user;
    const ds = getDataset(req);
    const authz = getAuthz(ds, user.id);
    const enrollment = ds.enrollments.find((e) => e.id === req.body?.enrollmentId);
    if (!enrollment) {
      res.status(404).json({ error: 'ENROLLMENT_NOT_FOUND' });
      return;
    }
    if (!authz.orgIds.has(enrollment.organizationId) && !authz.permissions.has('admin.overview')) {
      res.status(403).json({ error: 'TENANT_ISOLATION_VIOLATION' });
      return;
    }
    const score = Math.max(0, Math.min(100, Math.round(Number(req.body?.rubricScore ?? 0))));
    const passed = score >= 70;
    const assessment = {
      id: `asm_${crypto.randomUUID().slice(0, 8)}`,
      enrollmentId: enrollment.id,
      courseId: enrollment.courseId,
      studentName: enrollment.studentName,
      assessorName: user.fullName,
      rubricScore: score,
      passed,
      feedback: String(req.body?.feedback || 'Practical rubric recorded.').slice(0, 300),
      assessedAt: new Date().toISOString(),
    };
    ds.assessments.unshift(assessment);
    enrollment.practicalPassed = passed;
    if (passed) enrollment.status = 'completed';
    res.status(201).json({ assessment, enrollment });
  });

  app.post('/api/training/credentials/issue', requireAuth, requireTrainingRole, (req, res) => {
    const user = (req as Request & { user: UserProfile }).user;
    const ds = getDataset(req);
    const authz = getAuthz(ds, user.id);
    if (!authz.permissions.has('credential.issue') && !authz.permissions.has('admin.overview')) {
      res.status(403).json({ error: 'CREDENTIAL_ISSUE_PERMISSION_REQUIRED' });
      return;
    }
    const enrollment = ds.enrollments.find((e) => e.id === req.body?.enrollmentId);
    if (!enrollment) {
      res.status(404).json({ error: 'ENROLLMENT_NOT_FOUND' });
      return;
    }
    if (!authz.orgIds.has(enrollment.organizationId) && !authz.permissions.has('admin.overview')) {
      res.status(403).json({ error: 'TENANT_ISOLATION_VIOLATION' });
      return;
    }
    const course = ds.courses.find((c) => c.id === enrollment.courseId);
    const academy = course ? ds.academies.find((a) => a.id === course.academyId) : undefined;
    if (!course || !academy) {
      res.status(404).json({ error: 'COURSE_OR_ACADEMY_NOT_FOUND' });
      return;
    }
    const check = validateCredentialIssuance({ course, academy, enrollment });
    if (!check.ok) {
      res.status(400).json({ error: check.error });
      return;
    }
    const cred = createCredentialRecord({
      course,
      academy,
      enrollment,
      issuerActorName: user.fullName,
      isDemoMode: appMode !== 'official',
      existingCount: ds.credentials.length,
    });
    ds.credentials.unshift(cred);
    ds.auditLogs.unshift({
      id: `aud_${crypto.randomUUID().slice(0, 8)}`,
      actorId: user.id,
      actorName: user.fullName,
      action: 'CREDENTIAL_ISSUED',
      resourceType: 'credential',
      resourceId: cred.credentialCode,
      organizationId: academy.organizationId,
      detail: `Issued ${cred.credentialType} for ${course.code}`,
      timestamp: new Date().toISOString(),
    });
    res.status(201).json({ credential: cred });
  });

  app.post('/api/training/credentials/:id/revoke', requireAuth, requireTrainingRole, (req, res) => {
    const user = (req as Request & { user: UserProfile }).user;
    const ds = getDataset(req);
    const authz = getAuthz(ds, user.id);
    const cred = ds.credentials.find((c) => c.id === req.params.id || c.credentialCode === req.params.id);
    if (!cred) {
      res.status(404).json({ error: 'CREDENTIAL_NOT_FOUND' });
      return;
    }
    const academy = ds.academies.find((a) => a.id === cred.academyId);
    if (academy && !authz.orgIds.has(academy.organizationId) && !authz.permissions.has('admin.overview')) {
      res.status(403).json({ error: 'TENANT_ISOLATION_VIOLATION' });
      return;
    }
    const reason = String(req.body?.reason || 'Revoked by authorized administrator').slice(0, 240);
    const now = new Date().toISOString();
    cred.status = 'revoked';
    cred.revokedReason = reason;
    cred.revokedAt = now;
    cred.auditHistory.push({ action: 'revoked', actorName: user.fullName, note: reason, timestamp: now });
    res.json({ credential: cred });
  });

  app.post('/api/training/jobs', requireAuth, requireTrainingRole, (req, res) => {
    const user = (req as Request & { user: UserProfile }).user;
    const ds = getDataset(req);
    const authz = getAuthz(ds, user.id);
    const title = String(req.body?.title || '').trim();
    if (title.length < 3) {
      res.status(400).json({ error: 'INVALID_TITLE' });
      return;
    }
    const orgId = Array.from(authz.orgIds)[0] || 'org_anvy';
    const org = ds.organizations.find((o) => o.id === orgId);
    const listing = {
      id: `job_${crypto.randomUUID().slice(0, 8)}`,
      organizationId: orgId,
      companyName: org?.name ?? 'VIVORA Partner',
      title: { 'vi-VN': title, en: title, 'zh-CN': title, 'ja-JP': title, 'ko-KR': title },
      type: (req.body?.type === 'internship' || req.body?.type === 'part_time' ? req.body.type : 'full_time') as 'internship' | 'part_time' | 'full_time',
      city: String(req.body?.city || 'TP. Hồ Chí Minh').slice(0, 80),
      compensationLabel: String(req.body?.compensationLabel || 'Negotiable (Demo)').slice(0, 80),
      requiredCredentialTypes: ['course_completion'] as CredentialTypeId[],
      source: 'vivora_careers' as const,
      verifiedBusiness: org?.verificationStatus === 'verified',
      isDemoSynthetic: appMode !== 'official',
    };
    ds.careerListings.unshift(listing);
    res.status(201).json({ listing });
  });

  // --- Admin Academy Authorization ---
  app.patch('/api/admin/academies/:id/verify', requireAuth, (req, res) => {
    const user = (req as Request & { user: UserProfile }).user;
    const ds = getDataset(req);
    const authz = getAuthz(ds, user.id);
    if (!authz.permissions.has('admin.overview')) {
      res.status(403).json({ error: 'ADMIN_ACCESS_DENIED' });
      return;
    }
    const academy = ds.academies.find((a) => a.id === req.params.id);
    if (!academy) {
      res.status(404).json({ error: 'ACADEMY_NOT_FOUND' });
      return;
    }
    const status = req.body?.status === 'verified' ? 'verified' : 'rejected';
    academy.verificationStatus = status;
    // Never authorize regulated_professional automatically via generic admin verify endpoint
    if (status === 'verified') {
      academy.authorizedCredentialTypes = ['course_completion', 'internal_competency'];
    } else {
      academy.authorizedCredentialTypes = [];
    }
    res.json({ academy });
  });

  // --- Permission-Aware AI Learning Assistant (honest non-AI fallback) ---
  app.post('/api/ai/learning', async (req, res) => {
    if (!checkRateLimit(`ai_edu:${req.ip}`, 15, 60_000)) {
      res.status(429).json({ error: 'RATE_LIMITED' });
      return;
    }
    const message = String(req.body?.message || '').trim().slice(0, 500);
    const locale = (['vi-VN', 'en', 'zh-CN', 'ja-JP', 'ko-KR'].includes(req.body?.locale)
      ? req.body.locale
      : 'vi-VN') as Locale;
    if (!message) {
      res.status(400).json({ error: 'INVALID_INPUT' });
      return;
    }

    const fallback: Record<Locale, string> = {
      'vi-VN': 'Lộ trình gợi ý: Hoàn thành toàn bộ bài học lý thuyết, ghi nhận đủ giờ thực hành, vượt qua bài kiểm tra ≥70% và bài đánh giá thực hành để đủ điều kiện xét duyệt chứng chỉ.',
      en: 'Recommended study path: finish every module lesson, log required practical hours, pass the quiz (≥70%), and complete the examiner rubric before requesting credential issuance.',
      'zh-CN': '建议学习路径：完成全部课程章节、登记规定实训学时、测验≥70%并通过考评官实操考核后方可申请证书审核。',
      'ja-JP': '推奨ステップ：全レッスン修了、規定実習時間の記録、確認テスト70%以上、実技評価合格のすべてを満たした後に証明書審査へ進みます。',
      'ko-KR': '권장 학습 단계: 모든 레슨 완료, 필수 실습 시간 기록, 퀴즈 70% 이상, 실기 평가 통과 후 자격증 발급 심사를 진행하세요.',
    };

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.json({ mode: 'guided_non_ai', reply: fallback[locale] });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });
      const interaction = await ai.interactions.create({
        model: 'gemini-helium',
        input: message,
        system_instruction: `You are VIVORA Learning Assistant for an education ecosystem. Respond concisely (2-3 sentences) ONLY in locale ${locale}. Help with study plans, quiz preparation, and non-clinical wellness competency guidance. Strict safety rules: never issue certificates, never fabricate qualifications, never alter grades, never provide medical diagnoses, and never guarantee employment.`,
        generation_config: { thinking_level: 'low' },
        store: false,
      });
      const text = interaction.output_text?.trim();
      res.json({ mode: text ? 'ai_gemini' : 'guided_non_ai', reply: text || fallback[locale] });
    } catch {
      res.json({ mode: 'guided_non_ai', reply: fallback[locale] });
    }
  });
}
