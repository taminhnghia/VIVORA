import crypto from 'node:crypto';
import type {
  Course,
  CourseEnrollment,
  CredentialRecord,
  CredentialTypeId,
  EducationFinanceEntry,
  EducationOrganization,
  SkillPassport,
} from '../src/shared/types.ts';

export interface TuitionPromoResult {
  baseTuitionVnd: number;
  discountVnd: number;
  finalTuitionVnd: number;
  appliedCode?: string;
  reason: string;
}

const EDUCATION_PROMO_RULES: Record<string, { pct: number; maxVnd: number; stackable: false; label: string }> = {
  SCHOLAR15: { pct: 15, maxVnd: 1_500_000, stackable: false, label: 'scholarship_15' },
  EARLY10: { pct: 10, maxVnd: 1_000_000, stackable: false, label: 'early_bird_10' },
  ALUMNI12: { pct: 12, maxVnd: 1_200_000, stackable: false, label: 'alumni_12' },
  GROUP20: { pct: 20, maxVnd: 2_000_000, stackable: false, label: 'group_20' },
  CORP100: { pct: 25, maxVnd: 3_000_000, stackable: false, label: 'corporate_sponsorship_25' },
};

/**
 * Evaluates education promotions strictly using integer VND math.
 * Regulated courses are blocked from promotional discounting.
 * Promo stacking is disabled to prevent abuse.
 */
export function evaluateTuitionPromotion(input: {
  course: Course;
  code?: string;
  isAlumni?: boolean;
}): TuitionPromoResult {
  const base = Math.max(0, Math.round(input.course.tuitionVnd));
  if (input.course.regulated) {
    return { baseTuitionVnd: base, discountVnd: 0, finalTuitionVnd: base, reason: 'regulated_no_promo' };
  }

  let bestDiscount = 0;
  let appliedCode: string | undefined;
  let reason = 'base_tuition';

  // Automatic early bird floor if configured on course
  if (input.course.earlyBirdDiscountPct > 0) {
    bestDiscount = Math.floor((base * input.course.earlyBirdDiscountPct) / 100);
    reason = 'course_early_bird';
  }

  const normalized = input.code?.trim().toUpperCase();
  if (normalized) {
    const rule = EDUCATION_PROMO_RULES[normalized];
    if (!rule) {
      return { baseTuitionVnd: base, discountVnd: bestDiscount, finalTuitionVnd: base - bestDiscount, appliedCode, reason: 'code_not_found' };
    }
    if (normalized === 'SCHOLAR15' && !input.course.scholarshipAvailable) {
      return { baseTuitionVnd: base, discountVnd: bestDiscount, finalTuitionVnd: base - bestDiscount, appliedCode, reason: 'scholarship_not_available' };
    }
    if (normalized === 'ALUMNI12' && !input.isAlumni) {
      return { baseTuitionVnd: base, discountVnd: bestDiscount, finalTuitionVnd: base - bestDiscount, appliedCode, reason: 'alumni_only' };
    }
    const candidate = Math.min(Math.floor((base * rule.pct) / 100), rule.maxVnd, base);
    if (candidate >= bestDiscount) {
      bestDiscount = candidate;
      appliedCode = normalized;
      reason = rule.label;
    }
  }

  const finalDiscount = Math.min(base, Math.max(0, Math.round(bestDiscount)));
  return {
    baseTuitionVnd: base,
    discountVnd: finalDiscount,
    finalTuitionVnd: Math.max(0, base - finalDiscount),
    appliedCode,
    reason,
  };
}

/**
 * Counts total lessons inside a course.
 */
export function countCourseLessons(course: Course): number {
  return course.modules.reduce((acc, mod) => acc + mod.lessons.length, 0);
}

/**
 * Grades a multiple-choice quiz against authoritative server-side answers.
 */
export function gradeQuizAttempt(
  correctIndices: number[],
  selectedIndices: number[]
): { scorePct: number; correctCount: number; total: number; passed: boolean } {
  const total = correctIndices.length;
  if (total === 0) return { scorePct: 100, correctCount: 0, total: 0, passed: true };
  let correctCount = 0;
  for (let i = 0; i < total; i++) {
    if (selectedIndices[i] === correctIndices[i]) correctCount++;
  }
  const scorePct = Math.round((correctCount / total) * 100);
  return { scorePct, correctCount, total, passed: scorePct >= 70 };
}

/**
 * Enforces Extension 37.07 credential integrity:
 * 1. Issuer MUST be verified and explicitly authorized for that credential type.
 * 2. Regulated credentials CANNOT be issued without compliance gate approval (blocked here).
 * 3. NEVER issue a credential solely because payment completed — lesson completion,
 *    practical hours, quiz pass (>=70%), AND practical assessment pass are required.
 */
export function validateCredentialIssuance(input: {
  course: Course;
  academy: EducationOrganization;
  enrollment: CourseEnrollment;
}): { ok: true } | { ok: false; error: string } {
  if (input.course.regulated || input.course.credentialType === 'regulated_professional') {
    return { ok: false, error: 'REGULATED_CREDENTIAL_COMPLIANCE_GATED' };
  }
  if (input.academy.verificationStatus !== 'verified') {
    return { ok: false, error: 'ISSUER_NOT_VERIFIED' };
  }
  if (!input.academy.authorizedCredentialTypes.includes(input.course.credentialType)) {
    return { ok: false, error: 'ISSUER_NOT_AUTHORIZED_FOR_CREDENTIAL_TYPE' };
  }
  const totalLessons = countCourseLessons(input.course);
  if (totalLessons > 0 && input.enrollment.completedLessonIds.length < totalLessons) {
    return { ok: false, error: 'LESSONS_INCOMPLETE' };
  }
  if (input.enrollment.practicalHoursLogged < input.course.practicalHoursRequired) {
    return { ok: false, error: 'PRACTICAL_HOURS_INCOMPLETE' };
  }
  if (input.enrollment.quizScorePct === null || input.enrollment.quizScorePct < 70) {
    return { ok: false, error: 'QUIZ_NOT_PASSED' };
  }
  if (!input.enrollment.practicalPassed) {
    return { ok: false, error: 'PRACTICAL_ASSESSMENT_NOT_PASSED' };
  }
  return { ok: true };
}

export function createCredentialRecord(input: {
  course: Course;
  academy: EducationOrganization;
  enrollment: CourseEnrollment;
  issuerActorName: string;
  isDemoMode: boolean;
  existingCount: number;
}): CredentialRecord {
  const seq = String(input.existingCount + 1).padStart(4, '0');
  const year = new Date().getUTCFullYear();
  const credentialCode = `VIV-CRED-${year}-${seq}`;
  const qrToken = crypto
    .createHash('sha256')
    .update(`${credentialCode}|${input.enrollment.userId}|${input.course.id}`)
    .digest('hex')
    .slice(0, 24);
  const now = new Date().toISOString();

  return {
    id: `cred_${crypto.randomUUID().slice(0, 8)}`,
    credentialCode,
    qrToken,
    courseId: input.course.id,
    courseTitle: input.course.title,
    holderUserId: input.enrollment.userId,
    holderName: input.enrollment.studentName,
    academyId: input.academy.id,
    issuerName: input.academy.name,
    issuerAuthorizationRef: `AUTH-${input.academy.id.toUpperCase()}-2026`,
    credentialType: input.course.credentialType,
    issueDate: now.slice(0, 10),
    expiryDate: input.course.credentialType === 'authorized_vocational' ? `${year + 3}${now.slice(4, 10)}` : undefined,
    status: 'active',
    isDemoSynthetic: input.isDemoMode || input.course.isDemoSynthetic,
    auditHistory: [
      {
        action: 'issued',
        actorName: input.issuerActorName,
        note: 'Verified completion, practical hours, quiz, and practical rubric passed.',
        timestamp: now,
      },
    ],
  };
}

/**
 * Privacy-preserving public verification projection.
 * Redacts holder full name if the holder turned off public name disclosure.
 * Prominently flags synthetic demo credentials as invalid for real-world licensing.
 */
export function buildPublicCredentialView(
  cred: CredentialRecord,
  passport?: SkillPassport,
  enrollment?: CourseEnrollment
) {
  const showName = passport ? passport.showPublicHolderName : false;
  const maskedName = showName
    ? cred.holderName
    : `${cred.holderName.split(/\s+/)[0] || 'Holder'} ***`;
  const showHours = passport ? passport.showPracticalHours : false;

  return {
    credentialCode: cred.credentialCode,
    qrToken: cred.qrToken,
    courseTitle: cred.courseTitle,
    holderDisplayName: maskedName,
    issuerName: cred.issuerName,
    issuerAuthorizationRef: cred.issuerAuthorizationRef,
    credentialType: cred.credentialType as CredentialTypeId,
    issueDate: cred.issueDate,
    expiryDate: cred.expiryDate,
    status: cred.status,
    revokedReason: cred.revokedReason,
    revokedAt: cred.revokedAt,
    practicalHoursLogged: showHours && enrollment ? enrollment.practicalHoursLogged : undefined,
    isDemoSynthetic: cred.isDemoSynthetic,
    realWorldValid: !cred.isDemoSynthetic && cred.status === 'active',
    auditHistory: cred.auditHistory,
  };
}

/**
 * Integer VND Education Finance Summary
 */
export function summarizeEducationFinance(entries: EducationFinanceEntry[]) {
  let grossTuitionVnd = 0;
  let refundsVnd = 0;
  let scholarshipsVnd = 0;
  let instructorPayoutsVnd = 0;
  let pendingInstallmentsVnd = 0;

  for (const e of entries) {
    const amt = Math.round(e.amountVnd);
    if (e.type === 'tuition') grossTuitionVnd += amt;
    else if (e.type === 'installment') pendingInstallmentsVnd += amt;
    else if (e.type === 'refund') refundsVnd += amt;
    else if (e.type === 'scholarship') scholarshipsVnd += amt;
    else if (e.type === 'instructor_payout') instructorPayoutsVnd += amt;
  }

  const netRevenueVnd = grossTuitionVnd - refundsVnd - instructorPayoutsVnd;
  return {
    grossTuitionVnd,
    refundsVnd,
    scholarshipsVnd,
    instructorPayoutsVnd,
    pendingInstallmentsVnd,
    netRevenueVnd,
  };
}
