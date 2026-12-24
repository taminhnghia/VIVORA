export type Locale = 'vi-VN' | 'en' | 'zh-CN' | 'ja-JP' | 'ko-KR';

export type AppMode = 'build' | 'demo' | 'official';

export type WorkspaceType = 'consumer' | 'business' | 'training' | 'admin' | 'demo';

export type RoleGroup = 'consumer' | 'professional' | 'business' | 'partner' | 'platform' | 'education';

export interface RoleDefinition {
  id: string; // R01..R36
  code: string;
  group: RoleGroup;
  name: Record<Locale, string>;
  privileged: boolean;
  requiresVerification: boolean;
  workspaceAccess: WorkspaceType[];
  permissions: string[];
}

export type VerificationStatus =
  | 'unverified'
  | 'submitted'
  | 'under_review'
  | 'verified'
  | 'rejected'
  | 'expired'
  | 'suspended';

export type BookingStatus =
  | 'draft'
  | 'pending'
  | 'confirmed'
  | 'checked_in'
  | 'in_progress'
  | 'completed'
  | 'cancelled'
  | 'no_show'
  | 'refunded';

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'completed'
  | 'cancelled'
  | 'refunded';

export type CareDimension =
  | 'health'
  | 'beauty'
  | 'nutrition'
  | 'activity'
  | 'sleep'
  | 'mental'
  | 'family'
  | 'lifestyle';

export interface UserProfile {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  avatarInitials: string;
  locale: Locale;
  onboardingPersona: string;
  emailVerified: boolean;
  mfaEnabled: boolean;
  isDemo: boolean;
  consents: {
    essential: boolean;
    marketing: boolean;
    analytics: boolean;
    careDataSeparation: boolean;
  };
  createdAt: string;
}

export interface UserRoleAssignment {
  id: string;
  userId: string;
  roleId: string;
  organizationId: string | null;
  branchId: string | null;
  verifiedAttribute: boolean;
  expiresAt?: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  industryCode: string;
  type: 'clinic' | 'spa' | 'salon' | 'fitness' | 'wellness' | 'retail' | 'supplier' | 'chain';
  legalName: string;
  city: string;
  district: string;
  description: Record<Locale, string>;
  verificationStatus: VerificationStatus;
  trustHighlights: string[];
  sponsored?: boolean;
  operatingHours: string;
  isDemoSynthetic: boolean;
}

export interface Branch {
  id: string;
  organizationId: string;
  name: string;
  city: string;
  address: string;
  phone: string;
  openTime: string;
  closeTime: string;
  roomCount: number;
  status: 'active' | 'maintenance';
  latitude?: number;
  longitude?: number;
  locationAccuracyM?: number;
  district?: string;
  marketCode?: string;
}

export interface Professional {
  id: string;
  organizationId: string;
  branchId: string;
  fullName: string;
  initials: string;
  roleId: string;
  specialty: Record<Locale, string>;
  languages: Locale[];
  yearsExperience: number;
  verificationStatus: VerificationStatus;
  credentialLabel: Record<Locale, string>;
  availableSlots: string[];
  isDemoSynthetic: boolean;
}

export interface ServiceItem {
  id: string;
  organizationId: string;
  branchId: string;
  industryCode: string;
  name: Record<Locale, string>;
  description: Record<Locale, string>;
  durationMinutes: number;
  prepMinutes: number;
  bufferMinutes: number;
  priceVnd: number; // integer minor units (VND has 0 decimal places)
  depositVnd: number;
  capacity: number;
  imageUrl?: string;
  regulated: boolean;
  eligibleForFirstBooking: boolean;
  happyHourWindow?: string;
  tags: string[];
  isDemoSynthetic: boolean;
}

export interface ProductItem {
  id: string;
  organizationId: string;
  sku: string;
  brand: string;
  category: 'skincare' | 'wellness' | 'haircare' | 'nutrition' | 'equipment';
  name: Record<Locale, string>;
  description: Record<Locale, string>;
  ingredientsSummary: Record<Locale, string>;
  priceVnd: number;
  stockQty: number;
  imageUrl?: string;
  regulated: boolean;
  isDemoSynthetic: boolean;
}

export interface Appointment {
  id: string;
  organizationId: string;
  branchId: string;
  serviceId: string;
  serviceNameSnapshot: Record<Locale, string>;
  professionalId: string;
  professionalName: string;
  userId: string;
  customerId: string;
  customerName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // HH:mm
  endTime: string; // HH:mm
  durationMinutes: number;
  status: BookingStatus;
  basePriceVnd: number;
  discountVnd: number;
  finalPriceVnd: number;
  promotionCode?: string;
  pointsAwarded: number;
  notes?: string;
  paymentStatus: 'unpaid' | 'sandbox_paid' | 'pending_provider' | 'refunded';
  createdAt: string;
}

export interface CustomerRecord {
  id: string;
  organizationId: string;
  userId?: string;
  fullName: string;
  email: string;
  phone: string;
  tags: string[];
  segment: 'new' | 'returning' | 'vip' | 'inactive';
  totalSpentVnd: number;
  visitCount: number;
  lastVisitDate?: string;
  marketingConsent: boolean;
  notes: string; // Non-clinical general service preference notes only
  followUpTask?: string;
}

export interface OrderItem {
  productId: string;
  sku: string;
  name: Record<Locale, string>;
  qty: number;
  unitPriceVnd: number;
  lineTotalVnd: number;
}

export interface OrderRecord {
  id: string;
  organizationId: string;
  userId: string;
  customerName: string;
  items: OrderItem[];
  subtotalVnd: number;
  discountVnd: number;
  totalVnd: number;
  promotionCode?: string;
  paymentMethod: 'sandbox_qr' | 'sandbox_payos' | 'bank_transfer' | 'cash_at_venue';
  paymentStatus: 'sandbox_paid' | 'pending_verification' | 'refunded';
  status: OrderStatus;
  pointsAwarded: number;
  shippingAddress: string;
  createdAt: string;
}

export type ActivePromoRuleType =
  | 'percentage'
  | 'fixed_amount'
  | 'first_booking'
  | 'voucher_code'
  | 'happy_hour'
  | 'membership_discount'
  | 'points_multiplier';

export interface PromotionCampaign {
  id: string;
  templateCode: string; // P01..P40
  ruleType: ActivePromoRuleType;
  code: string;
  name: Record<Locale, string>;
  description: Record<Locale, string>;
  organizationId: string | null; // null = platform-wide
  discountPercent?: number;
  discountAmountVnd?: number;
  maxDiscountVnd?: number;
  minTransactionVnd: number;
  pointsMultiplier?: number;
  happyHourStart?: string;
  happyHourEnd?: string;
  eligibleTierIds?: string[];
  usageLimit: number;
  usedCount: number;
  budgetVnd: number;
  spentBudgetVnd: number;
  stackable: boolean;
  priority: number;
  active: boolean;
  regulatedBlocked: boolean;
  startDate: string;
  endDate: string;
}

export interface LoyaltyAccount {
  userId: string;
  availablePoints: number;
  pendingPoints: number;
  reservedPoints: number;
  lifetimeEarned: number;
  annualEligibleSpendVnd: number;
  tierId: MembershipTierId;
  referralCode: string;
  updatedAt: string;
}

export interface LoyaltyTransaction {
  id: string;
  userId: string;
  idempotencyKey: string;
  type: 'earn' | 'redeem' | 'reverse' | 'expire' | 'adjustment';
  pointsDelta: number;
  balanceAfter: number;
  sourceType: 'booking' | 'order' | 'registration' | 'profile' | 'review' | 'referral' | 'manual';
  sourceId: string;
  description: Record<Locale, string>;
  createdAt: string;
}

export type MembershipTierId = 'classic' | 'silver' | 'gold' | 'platinum' | 'diamond' | 'elite';

export interface MembershipTier {
  id: MembershipTierId;
  name: Record<Locale, string>;
  minAnnualSpendVnd: number;
  multiplier: number;
  discountPercent: number;
  benefits: Record<Locale, string[]>;
}

export interface CareRoutine {
  id: string;
  userId: string;
  dimension: CareDimension;
  title: string;
  schedule: string;
  completedToday: boolean;
  archived: boolean;
  notes?: string;
  createdAt: string;
}

export interface FamilyMember {
  id: string;
  familyGroupId: string;
  fullName: string;
  relation: 'spouse' | 'parent' | 'child' | 'sibling';
  delegatedBooking: boolean;
  shareEligibleBenefits: boolean;
  sensitiveAccessGranted: false; // Strictly separated by design
  consentStatus: 'active' | 'revoked';
}

export interface VerificationRequest {
  id: string;
  entityType: 'organization' | 'professional' | 'product' | 'supplier';
  entityId: string;
  entityName: string;
  submittedBy: string;
  status: VerificationStatus;
  documentLabel: string;
  reviewerNotes?: string;
  expiresAt?: string;
  submittedAt: string;
}

export interface FeatureFlag {
  id: string; // V01..V20 or system flag
  name: Record<Locale, string>;
  description: Record<Locale, string>;
  status: 'implemented' | 'in_progress' | 'planned' | 'blocked';
  enabledInDemo: boolean;
  enabledInOfficial: boolean;
  requiresComplianceGate: boolean;
}

export interface AuditLog {
  id: string;
  actorId: string;
  actorName: string;
  action: string;
  resourceType: string;
  resourceId: string;
  organizationId: string | null;
  detail: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: Record<Locale, string>;
  body: Record<Locale, string>;
  read: boolean;
  createdAt: string;
}

export interface ArticleItem {
  id: string;
  category: 'skincare' | 'wellness' | 'nutrition' | 'movement' | 'safety';
  title: Record<Locale, string>;
  excerpt: Record<Locale, string>;
  readMinutes: number;
  publishedAt: string;
}

export interface ReferralRecord {
  id: string;
  referrerUserId: string;
  referredEmail: string;
  code: string;
  status: 'pending' | 'qualified' | 'blocked_self';
  rewardPoints: number;
  createdAt: string;
}

// =========================================================================
// EXTENSION 37 — UNIFIED EDUCATION, CERTIFICATION & CAREER TYPES
// =========================================================================

export type EducationModel = 'vivora_operated' | 'partner_academy' | 'corporate_internal';

export type AcademyKey =
  | 'beauty'
  | 'wellness'
  | 'fitness'
  | 'nutrition'
  | 'business'
  | 'digital'
  | 'leadership'
  | 'professional';

export type CredentialTypeId =
  | 'course_completion'
  | 'internal_competency'
  | 'corporate_training'
  | 'authorized_vocational'
  | 'regulated_professional';

export type DeliveryMode = 'online' | 'offline' | 'hybrid';

export type CredentialStatus = 'active' | 'expired' | 'revoked';

export interface EducationOrganization {
  id: string;
  name: string;
  model: EducationModel;
  organizationId: string; // Link to parent org
  city: string;
  branchesCount: number;
  description: Record<Locale, string>;
  verificationStatus: VerificationStatus;
  authorizedCredentialTypes: CredentialTypeId[];
  isDemoSynthetic: boolean;
}

export interface EducationBranch {
  id: string;
  academyId: string;
  name: string;
  city: string;
  address: string;
  classroomCount: number;
}

export interface InstructorProfile {
  id: string;
  academyId: string;
  fullName: string;
  initials: string;
  specialty: Record<Locale, string>;
  yearsExperience: number;
  credentialSummary: Record<Locale, string>;
  verificationStatus: VerificationStatus;
  isDemoSynthetic: boolean;
}

export interface QuizQuestion {
  id: string;
  prompt: Record<Locale, string>;
  options: Record<Locale, string[]>;
  correctIndex: number;
}

export interface CourseLesson {
  id: string;
  title: Record<Locale, string>;
  type: 'video' | 'document' | 'practical' | 'quiz';
  durationMinutes: number;
  summary: Record<Locale, string>;
  quizQuestions?: QuizQuestion[];
}

export interface CourseModule {
  id: string;
  title: Record<Locale, string>;
  lessons: CourseLesson[];
}

export interface Course {
  id: string;
  academyId: string;
  academyKey: AcademyKey;
  model: EducationModel;
  code: string;
  title: Record<Locale, string>;
  summary: Record<Locale, string>;
  deliveryMode: DeliveryMode;
  level: string;
  durationHours: number;
  practicalHoursRequired: number;
  tuitionVnd: number; // integer VND
  earlyBirdDiscountPct: number;
  scholarshipAvailable: boolean;
  hasTrialClass: boolean;
  credentialType: CredentialTypeId;
  regulated: boolean;
  instructorId: string;
  nextCohortDate: string;
  scheduleLabel: string;
  imageUrl?: string;
  modules: CourseModule[];
  tags: string[];
  isDemoSynthetic: boolean;
}

export interface ScholarshipProgram {
  id: string;
  academyId: string;
  name: Record<Locale, string>;
  discountPercent: number;
  maxAmountVnd: number;
  eligibilityNote: Record<Locale, string>;
  active: boolean;
}

export interface CourseEnrollment {
  id: string;
  courseId: string;
  userId: string;
  studentName: string;
  organizationId: string;
  status: 'enrolled' | 'in_progress' | 'completed' | 'withdrawn';
  tuitionBaseVnd: number;
  discountVnd: number;
  tuitionFinalVnd: number;
  promotionCode?: string;
  paymentStatus: 'sandbox_paid' | 'installment_pending' | 'scholarship_covered' | 'pending_provider';
  completedLessonIds: string[];
  practicalHoursLogged: number;
  attendanceCount: number;
  attendanceTotal: number;
  quizScorePct: number | null;
  practicalPassed: boolean;
  enrolledAt: string;
}

export interface AttendanceRecord {
  id: string;
  enrollmentId: string;
  courseId: string;
  studentName: string;
  sessionDate: string;
  status: 'present' | 'late' | 'absent';
  markedBy: string;
}

export interface PracticalAssessment {
  id: string;
  enrollmentId: string;
  courseId: string;
  studentName: string;
  assessorName: string;
  rubricScore: number; // 0..100
  passed: boolean;
  feedback: string;
  assessedAt: string;
}

export interface CredentialAuditEntry {
  action: 'issued' | 'verified' | 'revoked';
  actorName: string;
  note: string;
  timestamp: string;
}

export interface CredentialRecord {
  id: string;
  credentialCode: string; // e.g. VIV-CRED-2026-0001
  qrToken: string;
  courseId: string;
  courseTitle: Record<Locale, string>;
  holderUserId: string;
  holderName: string; // Redacted in public view if user disables public name
  academyId: string;
  issuerName: string;
  issuerAuthorizationRef: string;
  credentialType: CredentialTypeId;
  issueDate: string;
  expiryDate?: string;
  status: CredentialStatus;
  revokedReason?: string;
  revokedAt?: string;
  isDemoSynthetic: boolean;
  auditHistory: CredentialAuditEntry[];
}

export interface SkillPassport {
  userId: string;
  headline: Record<Locale, string>;
  employerAccessEnabled: boolean;
  showContactToEmployers: boolean;
  showPracticalHours: boolean;
  showPublicHolderName: boolean;
  workExperience: { role: string; org: string; period: string }[];
  internships: { title: string; org: string; period: string; status: 'completed' | 'active' }[];
  portfolioItems: { title: string; category: string }[];
  updatedAt: string;
}

export interface CareerListing {
  id: string;
  organizationId: string;
  companyName: string;
  title: Record<Locale, string>;
  type: 'internship' | 'full_time' | 'part_time' | 'apprenticeship';
  city: string;
  compensationLabel: string;
  requiredCredentialTypes: CredentialTypeId[];
  source: 'vivora_careers' | 'viecai_adapter';
  verifiedBusiness: boolean;
  isDemoSynthetic: boolean;
}

export interface CareerApplication {
  id: string;
  listingId: string;
  userId: string;
  applicantName: string;
  passportShared: boolean;
  status: 'submitted' | 'shortlisted' | 'withdrawn';
  note?: string;
  appliedAt: string;
}

export interface EducationFinanceEntry {
  id: string;
  academyId: string;
  type: 'tuition' | 'installment' | 'refund' | 'instructor_payout' | 'scholarship';
  amountVnd: number; // integer VND (positive inflow or outflow per type)
  referenceId: string;
  note: string;
  date: string;
}

