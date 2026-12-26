import crypto from 'node:crypto';
import type { AppMode, Appointment, Locale, OrderRecord } from '../src/shared/types.ts';
import type { AppDataset } from './seed.ts';
import {
  applyLoyaltyMutation,
  calculateEarnedPoints,
  calculateRefundPolicyVnd,
  expandRecurringDates,
  resolveTier,
} from './engines.ts';
import {
  capturePolicySnapshot,
  getRuntimeConfig,
  publishDraftConfig,
  updateRuntimeConfig,
  type PolicySnapshot,
} from './configCenter.ts';
import {
  runAdapterSimulation,
  type SimulationScenario,
} from './simulationAdapters.ts';
import { createCredentialRecord } from './educationEngines.ts';
import { MEMBERSHIP_TIERS } from '../src/shared/masterData.ts';

export type WorkflowScenarioId = 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G' | 'H' | 'I' | 'J' | 'K' | 'L';

export const ALL_SCENARIO_IDS: WorkflowScenarioId[] = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I', 'J', 'K', 'L'];

export interface WorkflowStepResult {
  step: number;
  code: string;
  recordId: string | null;
  status: 'COMPLETED' | 'FAILED' | 'BLOCKED';
  beforeState: Record<string, unknown>;
  afterState: Record<string, unknown>;
  auditEventId: string;
  recoveryAction?: string;
}

export interface WorkflowExecutionResult {
  runId: string;
  scenarioId: WorkflowScenarioId;
  scopeKey: string;
  recommendedRole: string;
  status: 'COMPLETED' | 'FAILED' | 'PARTIAL';
  simulated: true;
  externalCallMade: false;
  executedAt: string;
  stepMode: 'full' | 'step';
  completedStepCount: number;
  totalSteps: number;
  createdRecordIds: string[];
  steps: WorkflowStepResult[];
  financialReconciliation: {
    grossVnd: number;
    discountVnd: number;
    netCollectedVnd: number;
    refundedVnd: number;
    commissionVnd: number;
    pointsDelta: number;
  };
  policySnapshot: PolicySnapshot;
  relatedRecords: Record<string, string[]>;
  recoveryAction?: string;
}

export const SCENARIO_META: Record<WorkflowScenarioId, { recommendedRole: string; totalSteps: number }> = {
  A: { recommendedRole: 'consumer', totalSteps: 4 },
  B: { recommendedRole: 'business_owner', totalSteps: 4 },
  C: { recommendedRole: 'consumer', totalSteps: 4 },
  D: { recommendedRole: 'student', totalSteps: 4 },
  E: { recommendedRole: 'marketing', totalSteps: 4 },
  F: { recommendedRole: 'platform_admin', totalSteps: 3 },
  G: { recommendedRole: 'family_manager', totalSteps: 3 },
  H: { recommendedRole: 'supplier', totalSteps: 3 },
  I: { recommendedRole: 'consumer', totalSteps: 4 },
  J: { recommendedRole: 'branch_manager', totalSteps: 3 },
  K: { recommendedRole: 'consumer', totalSteps: 3 },
  L: { recommendedRole: 'customer_support', totalSteps: 3 },
};

// Strictly scoped run history per sandbox workspace
const runsByScope = new Map<string, WorkflowExecutionResult[]>();

export function getWorkflowRuns(scopeKey: string): WorkflowExecutionResult[] {
  return (runsByScope.get(scopeKey || 'default') || []).slice(0, 30);
}

export function clearWorkflowRuns(scopeKey: string): void {
  runsByScope.delete(scopeKey || 'default');
}

function recordAudit(ds: AppDataset, actorId: string, actorName: string, action: string, resourceType: string, resourceId: string, detail: string): string {
  const id = `aud_${crypto.randomUUID().slice(0, 8)}`;
  ds.auditLogs.unshift({
    id,
    actorId,
    actorName,
    action,
    resourceType,
    resourceId,
    organizationId: ds.organizations[0]?.id ?? null,
    detail,
    timestamp: new Date().toISOString(),
  });
  return id;
}

function ensureLoyalty(ds: AppDataset, userId: string) {
  let acct = ds.loyaltyAccounts.find((l) => l.userId === userId);
  if (!acct) {
    acct = {
      userId,
      availablePoints: 50,
      pendingPoints: 0,
      reservedPoints: 0,
      lifetimeEarned: 50,
      annualEligibleSpendVnd: 0,
      tierId: 'classic',
      referralCode: `VIV-${userId.slice(-5).toUpperCase()}`,
      updatedAt: new Date().toISOString(),
    };
    ds.loyaltyAccounts.push(acct);
  }
  return acct;
}

function multiLocale(text: string): Record<Locale, string> {
  return { 'vi-VN': text, en: text, 'zh-CN': text, 'ja-JP': text, 'ko-KR': text };
}

export function executeWorkflowScenario(params: {
  appMode: AppMode;
  scenarioId: WorkflowScenarioId;
  scopeKey: string;
  dataset: AppDataset;
  actorId: string;
  actorName: string;
  paymentScenario?: SimulationScenario;
  stepLimit?: number;
}): WorkflowExecutionResult {
  if (params.appMode === 'official') {
    throw new Error('DEMO_MODE_DISABLED');
  }
  const { appMode, scenarioId, scopeKey, dataset: ds, actorId, actorName } = params;
  const paymentScenario: SimulationScenario = params.paymentScenario ?? 'SUCCESS';
  const meta = SCENARIO_META[scenarioId];
  const policySnapshot = capturePolicySnapshot(scopeKey);
  const runId = `run_${scenarioId}_${crypto.randomUUID().slice(0, 8)}`;
  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  const createdRecordIds: string[] = [];
  const steps: WorkflowStepResult[] = [];
  const relatedRecords: Record<string, string[]> = {};
  const recon = {
    grossVnd: 0,
    discountVnd: 0,
    netCollectedVnd: 0,
    refundedVnd: 0,
    commissionVnd: 0,
    pointsDelta: 0,
  };
  let status: WorkflowExecutionResult['status'] = 'COMPLETED';
  let recoveryAction: string | undefined;

  const branch = ds.branches[0];
  const org = ds.organizations[0];
  const service = ds.services.find((s) => !s.regulated) || ds.services[0];
  const product = ds.products.find((p) => !p.regulated && p.stockQty >= 2) || ds.products[0];
  const pro = ds.professionals[0];
  const acct = ensureLoyalty(ds, actorId);

  if (scenarioId === 'A') {
    // A: Discovery -> Booking -> Simulated PayOS -> Check-in/Complete -> Loyalty Earn
    const aptId = `apt_wfa_${crypto.randomUUID().slice(0, 6)}`;
    const apt: Appointment = {
      id: aptId,
      organizationId: org.id,
      branchId: branch.id,
      serviceId: service.id,
      serviceNameSnapshot: service.name,
      professionalId: pro.id,
      professionalName: pro.fullName,
      userId: actorId,
      customerId: ds.customers[0]?.id ?? 'cust_wf',
      customerName: actorName,
      date: today,
      timeSlot: '11:00',
      endTime: '12:00',
      durationMinutes: service.durationMinutes,
      status: 'pending',
      basePriceVnd: service.priceVnd,
      discountVnd: 0,
      finalPriceVnd: service.priceVnd,
      pointsAwarded: 0,
      paymentStatus: 'unpaid',
      createdAt: now,
    };
    ds.appointments.unshift(apt);
    createdRecordIds.push(aptId);
    relatedRecords.appointments = [aptId];
    recon.grossVnd = service.priceVnd;
    steps.push({
      step: 1,
      code: 'A1_BOOKING_CREATED',
      recordId: aptId,
      status: 'COMPLETED',
      beforeState: { appointmentsCount: ds.appointments.length - 1 },
      afterState: { appointmentId: aptId, status: apt.status, paymentStatus: apt.paymentStatus },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_A_BOOKING_CREATED', 'appointment', aptId, `Created real sandbox appointment ${aptId}.`),
    });

    const payLog = runAdapterSimulation({
      appMode,
      adapterId: 'payos',
      scenario: paymentScenario,
      actorId,
      scopeKey,
      dataset: ds,
      linkedRecordId: aptId,
    });
    const paidOk = paymentScenario === 'SUCCESS';
    steps.push({
      step: 2,
      code: 'A2_PAYOS_WEBHOOK',
      recordId: payLog.id,
      status: paidOk ? 'COMPLETED' : 'FAILED',
      beforeState: { paymentStatus: 'unpaid', status: 'pending' },
      afterState: { paymentStatus: apt.paymentStatus, status: apt.status, scenario: paymentScenario },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_A_PAYMENT', 'appointment', aptId, `PayOS simulation ${paymentScenario} (${payLog.id}).`),
      recoveryAction: paidOk ? undefined : 'Retry PayOS simulation with SUCCESS scenario to confirm appointment.',
    });

    if (!paidOk) {
      status = 'FAILED';
      recoveryAction = 'Appointment remains unpaid. Retry with paymentScenario=SUCCESS.';
    } else {
      recon.netCollectedVnd = apt.finalPriceVnd;
      apt.status = 'completed';
      const notifLog = runAdapterSimulation({
        appMode,
        adapterId: 'smtp',
        scenario: 'SUCCESS',
        actorId,
        scopeKey,
        dataset: ds,
        linkedRecordId: aptId,
        subject: `VIVORA Booking Confirmed (${aptId})`,
        body: `Confirmed ${service.name.en} at ${branch.name}.`,
      });
      steps.push({
        step: 3,
        code: 'A3_CHECKIN_COMPLETE_SMTP',
        recordId: notifLog.id,
        status: 'COMPLETED',
        beforeState: { status: 'confirmed' },
        afterState: { status: 'completed', smtpOutboxId: notifLog.id },
        auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_A_COMPLETED', 'appointment', aptId, `Completed appointment and queued simulated email.`),
      });

      const beforePts = acct.availablePoints;
      const tierMultiplier = MEMBERSHIP_TIERS.find((t) => t.id === acct.tierId)?.multiplier ?? 1;
      const earnPts = calculateEarnedPoints(apt.finalPriceVnd, tierMultiplier);
      const mut = applyLoyaltyMutation(acct, ds.loyaltyTransactions, {
        idempotencyKey: `wfa_earn_${aptId}`,
        type: 'earn',
        pointsDelta: earnPts,
        sourceType: 'booking',
        sourceId: aptId,
        eligibleSpendDeltaVnd: apt.finalPriceVnd,
        description: multiLocale(`Earned VP from workflow A booking ${aptId}`),
      });
      apt.pointsAwarded = earnPts;
      recon.pointsDelta = earnPts;
      createdRecordIds.push(mut.transaction.id);
      relatedRecords.loyaltyTransactions = [mut.transaction.id];
      steps.push({
        step: 4,
        code: 'A4_LOYALTY_CREDITED',
        recordId: mut.transaction.id,
        status: 'COMPLETED',
        beforeState: { availablePoints: beforePts },
        afterState: { availablePoints: acct.availablePoints, pointsAwarded: earnPts, tier: acct.tierId },
        auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_A_LOYALTY', 'loyalty_tx', mut.transaction.id, `Credited +${earnPts} VP.`),
      });
    }
  } else if (scenarioId === 'B') {
    // B: Merchant Onboarding -> Verification -> Pricing Update -> Appointment
    const vrId = `vr_wfb_${crypto.randomUUID().slice(0, 6)}`;
    ds.verificationRequests.unshift({
      id: vrId,
      entityType: 'organization',
      entityId: org.id,
      entityName: `${org.name} (Branch Expansion)`,
      submittedBy: actorId,
      status: 'submitted',
      documentLabel: 'Business Registration Certificate (Sandbox)',
      submittedAt: now,
    });
    createdRecordIds.push(vrId);
    relatedRecords.verificationRequests = [vrId];
    steps.push({
      step: 1,
      code: 'B1_MERCHANT_SUBMITTED',
      recordId: vrId,
      status: 'COMPLETED',
      beforeState: { verificationCount: ds.verificationRequests.length - 1 },
      afterState: { vrId, status: 'submitted' },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_B_SUBMIT', 'verification', vrId, 'Submitted merchant verification request.'),
    });

    const vr = ds.verificationRequests.find((v) => v.id === vrId)!;
    vr.status = 'verified';
    steps.push({
      step: 2,
      code: 'B2_VERIFICATION_APPROVED',
      recordId: vrId,
      status: 'COMPLETED',
      beforeState: { status: 'submitted' },
      afterState: { status: 'verified' },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_B_APPROVE', 'verification', vrId, 'Approved merchant verification.'),
    });

    const prevPrice = service.priceVnd;
    service.priceVnd = prevPrice + 50_000;
    steps.push({
      step: 3,
      code: 'B3_PRICING_UPDATED',
      recordId: service.id,
      status: 'COMPLETED',
      beforeState: { priceVnd: prevPrice },
      afterState: { priceVnd: service.priceVnd },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_B_PRICE', 'service', service.id, `Updated price ${prevPrice} -> ${service.priceVnd} VND.`),
    });

    const aptId = `apt_wfb_${crypto.randomUUID().slice(0, 6)}`;
    ds.appointments.unshift({
      id: aptId,
      organizationId: org.id,
      branchId: branch.id,
      serviceId: service.id,
      serviceNameSnapshot: service.name,
      professionalId: pro.id,
      professionalName: pro.fullName,
      userId: actorId,
      customerId: ds.customers[0]?.id ?? 'cust_wfb',
      customerName: 'Sandbox Client (B)',
      date: today,
      timeSlot: '14:00',
      endTime: '15:00',
      durationMinutes: service.durationMinutes,
      status: 'confirmed',
      basePriceVnd: service.priceVnd,
      discountVnd: 0,
      finalPriceVnd: service.priceVnd,
      pointsAwarded: 0,
      paymentStatus: 'sandbox_paid',
      createdAt: now,
    });
    createdRecordIds.push(aptId);
    relatedRecords.appointments = [aptId];
    recon.grossVnd = service.priceVnd;
    recon.netCollectedVnd = service.priceVnd;
    steps.push({
      step: 4,
      code: 'B4_APPOINTMENT_RECEIVED',
      recordId: aptId,
      status: 'COMPLETED',
      beforeState: { appointmentsCount: ds.appointments.length - 1 },
      afterState: { aptId, finalPriceVnd: service.priceVnd },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_B_APPOINTMENT', 'appointment', aptId, 'Received appointment at updated price.'),
    });
  } else if (scenarioId === 'C') {
    // C: Product Order -> PayOS -> Inventory Deduction -> Shipping -> Return
    const ordId = `ord_wfc_${crypto.randomUUID().slice(0, 6)}`;
    const qty = 1;
    const total = product.priceVnd * qty;
    const order: OrderRecord = {
      id: ordId,
      organizationId: org.id,
      userId: actorId,
      customerName: actorName,
      items: [{ productId: product.id, sku: product.sku, name: product.name, qty, unitPriceVnd: product.priceVnd, lineTotalVnd: total }],
      subtotalVnd: total,
      discountVnd: 0,
      totalVnd: total,
      paymentMethod: 'sandbox_payos',
      paymentStatus: 'pending_verification',
      status: 'pending',
      pointsAwarded: 0,
      shippingAddress: '42 Lý Tự Trọng, Q.1 (Sandbox)',
      createdAt: now,
    };
    ds.orders.unshift(order);
    createdRecordIds.push(ordId);
    relatedRecords.orders = [ordId];
    recon.grossVnd = total;
    steps.push({
      step: 1,
      code: 'C1_ORDER_CREATED',
      recordId: ordId,
      status: 'COMPLETED',
      beforeState: { ordersCount: ds.orders.length - 1 },
      afterState: { orderId: ordId, status: order.status, totalVnd: total },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_C_ORDER', 'order', ordId, 'Created sandbox retail order.'),
    });

    const payLog = runAdapterSimulation({ appMode, adapterId: 'payos', scenario: paymentScenario, actorId, scopeKey, dataset: ds, linkedRecordId: ordId });
    const paidOk = paymentScenario === 'SUCCESS';
    steps.push({
      step: 2,
      code: 'C2_ORDER_PAYMENT',
      recordId: payLog.id,
      status: paidOk ? 'COMPLETED' : 'FAILED',
      beforeState: { paymentStatus: 'pending_verification' },
      afterState: { paymentStatus: order.paymentStatus, status: order.status },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_C_PAYMENT', 'order', ordId, `PayOS ${paymentScenario} on order ${ordId}.`),
      recoveryAction: paidOk ? undefined : 'Order not fulfilled because payment failed. Retry with SUCCESS.',
    });

    if (!paidOk) {
      status = 'FAILED';
      recoveryAction = 'Unpaid order safely blocked from fulfillment and stock deduction.';
    } else {
      recon.netCollectedVnd = total;
      const beforeStock = product.stockQty;
      product.stockQty = Math.max(0, beforeStock - qty);
      const shipLog = runAdapterSimulation({ appMode, adapterId: 'shipping', scenario: 'SUCCESS', actorId, scopeKey, dataset: ds, linkedRecordId: ordId });
      steps.push({
        step: 3,
        code: 'C3_STOCK_AND_SHIPPING',
        recordId: shipLog.id,
        status: 'COMPLETED',
        beforeState: { stockQty: beforeStock, status: 'confirmed' },
        afterState: { stockQty: product.stockQty, status: order.status },
        auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_C_FULFILLED', 'order', ordId, 'Deducted inventory and simulated shipping completion.'),
      });

      order.status = 'refunded';
      order.paymentStatus = 'refunded';
      product.stockQty += qty;
      recon.refundedVnd = total;
      steps.push({
        step: 4,
        code: 'C4_RETURN_AND_RESTOCK',
        recordId: ordId,
        status: 'COMPLETED',
        beforeState: { status: 'completed', stockQty: beforeStock - qty },
        afterState: { status: 'refunded', stockQty: product.stockQty },
        auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_C_RETURN', 'order', ordId, 'Processed return, refund, and restock.'),
      });
    }
  } else if (scenarioId === 'D') {
    // D: Academy Enrollment -> Quiz >=70% -> Demo QR Credential
    const course = ds.courses[0];
    const enrId = `enr_wfd_${crypto.randomUUID().slice(0, 6)}`;
    ds.enrollments.unshift({
      id: enrId,
      courseId: course.id,
      userId: actorId,
      studentName: actorName,
      organizationId: course.academyId,
      status: 'enrolled',
      tuitionBaseVnd: course.tuitionVnd,
      discountVnd: 0,
      tuitionFinalVnd: course.tuitionVnd,
      paymentStatus: 'sandbox_paid',
      completedLessonIds: [],
      practicalHoursLogged: 0,
      attendanceCount: 1,
      attendanceTotal: 1,
      quizScorePct: null,
      practicalPassed: false,
      enrolledAt: now,
    });
    createdRecordIds.push(enrId);
    relatedRecords.enrollments = [enrId];
    recon.grossVnd = course.tuitionVnd;
    recon.netCollectedVnd = course.tuitionVnd;
    steps.push({
      step: 1,
      code: 'D1_ENROLLED',
      recordId: enrId,
      status: 'COMPLETED',
      beforeState: { enrollmentsCount: ds.enrollments.length - 1 },
      afterState: { enrollmentId: enrId, courseId: course.id, status: 'enrolled' },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_D_ENROLL', 'enrollment', enrId, `Enrolled in ${course.id}.`),
    });

    const enr = ds.enrollments.find((e) => e.id === enrId)!;
    enr.status = 'completed';
    enr.quizScorePct = 88;
    enr.practicalPassed = true;
    steps.push({
      step: 2,
      code: 'D2_ASSESSMENT_PASSED',
      recordId: enrId,
      status: 'COMPLETED',
      beforeState: { quizScorePct: null, status: 'enrolled' },
      afterState: { quizScorePct: 88, practicalPassed: true, status: 'completed' },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_D_ASSESS', 'enrollment', enrId, 'Passed quiz 88% (>=70% threshold).'),
    });

    const academy = ds.academies.find((a) => a.id === course.academyId) ?? ds.academies[0];
    const cred = createCredentialRecord({
      course,
      academy,
      enrollment: enr,
      issuerActorName: actorName,
      isDemoMode: true,
      existingCount: ds.credentials.length,
    });
    ds.credentials.unshift(cred);
    createdRecordIds.push(cred.id);
    relatedRecords.credentials = [cred.id];
    steps.push({
      step: 3,
      code: 'D3_DEMO_CREDENTIAL_ISSUED',
      recordId: cred.id,
      status: 'COMPLETED',
      beforeState: { credentialsCount: ds.credentials.length - 1 },
      afterState: { credentialCode: cred.credentialCode, isDemoSynthetic: true },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_D_CREDENTIAL', 'credential', cred.id, `Issued demo-invalid QR credential ${cred.credentialCode}.`),
    });
    steps.push({
      step: 4,
      code: 'D4_QR_VERIFIED_DEMO',
      recordId: cred.credentialCode,
      status: 'COMPLETED',
      beforeState: { verified: false },
      afterState: { verified: true, demoBanner: 'INVALID_FOR_OFFICIAL_USE' },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_D_VERIFY', 'credential', cred.id, 'Verified QR token with demo disclaimer.'),
    });
  } else if (scenarioId === 'E') {
    // E: Marketing Campaign -> Voucher Issue -> Redeem -> Conversion Summary
    const promoId = `prm_wfe_${crypto.randomUUID().slice(0, 6)}`;
    const code = `VIV${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
    ds.promotions.unshift({
      id: promoId,
      templateCode: 'P04',
      ruleType: 'fixed_amount',
      code,
      name: multiLocale(`Campaign ${code}`),
      description: multiLocale('Sandbox workflow E voucher campaign'),
      organizationId: org.id,
      discountAmountVnd: 100_000,
      minTransactionVnd: 300_000,
      usageLimit: 50,
      usedCount: 0,
      budgetVnd: 5_000_000,
      spentBudgetVnd: 0,
      stackable: false,
      priority: 10,
      active: true,
      regulatedBlocked: true,
      startDate: today,
      endDate: '2027-12-31',
    });
    createdRecordIds.push(promoId);
    relatedRecords.promotions = [promoId];
    steps.push({
      step: 1,
      code: 'E1_CAMPAIGN_ACTIVE',
      recordId: promoId,
      status: 'COMPLETED',
      beforeState: { promotionsCount: ds.promotions.length - 1 },
      afterState: { code, active: true, discountAmountVnd: 100_000 },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_E_PROMO', 'promotion', promoId, `Activated campaign ${code}.`),
    });
    const promo = ds.promotions.find((p) => p.id === promoId)!;
    promo.usedCount += 1;
    promo.spentBudgetVnd += 100_000;
    recon.grossVnd = service.priceVnd;
    recon.discountVnd = 100_000;
    recon.netCollectedVnd = Math.max(0, service.priceVnd - 100_000);
    steps.push({
      step: 2,
      code: 'E2_VOUCHER_ISSUED',
      recordId: code,
      status: 'COMPLETED',
      beforeState: { usedCount: 0 },
      afterState: { code, issuedTo: actorId },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_E_ISSUE', 'promotion', promoId, `Issued voucher ${code}.`),
    });
    steps.push({
      step: 3,
      code: 'E3_VOUCHER_REDEEMED',
      recordId: promoId,
      status: 'COMPLETED',
      beforeState: { spentBudgetVnd: 0 },
      afterState: { usedCount: promo.usedCount, spentBudgetVnd: promo.spentBudgetVnd },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_E_REDEEM', 'promotion', promoId, `Redeemed 100,000 VND via ${code}.`),
    });
    steps.push({
      step: 4,
      code: 'E4_CONVERSION_REPORT',
      recordId: promoId,
      status: 'COMPLETED',
      beforeState: { roas: 0 },
      afterState: { conversions: 1, revenueVnd: recon.netCollectedVnd, discountVnd: 100_000 },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_E_REPORT', 'promotion', promoId, 'Generated conversion report.'),
    });
  } else if (scenarioId === 'F') {
    // F: Admin Approval -> Draft/Publish Config Revision -> Audit
    const prevCfg = getRuntimeConfig(scopeKey);
    updateRuntimeConfig(scopeKey, 'cancellationPolicy', { partialRefundPercent: prevCfg.cancellationPolicy.partialRefundPercent === 60 ? 50 : 60 }, { mode: 'draft', actorId });
    steps.push({
      step: 1,
      code: 'F1_DRAFT_SAVED',
      recordId: scopeKey,
      status: 'COMPLETED',
      beforeState: { partialRefundPercent: prevCfg.cancellationPolicy.partialRefundPercent },
      afterState: { draftSaved: true },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_F_DRAFT', 'config', scopeKey, 'Saved draft cancellation policy.'),
    });
    const rev = publishDraftConfig({ scopeKey, actorId, note: `Published via Workflow F (${runId})` });
    createdRecordIds.push(rev.revisionId);
    relatedRecords.revisions = [rev.revisionId];
    steps.push({
      step: 2,
      code: 'F2_REVISION_PUBLISHED',
      recordId: rev.revisionId,
      status: 'COMPLETED',
      beforeState: { version: rev.version - 1 },
      afterState: { revisionId: rev.revisionId, version: rev.version },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_F_PUBLISH', 'config_revision', rev.revisionId, `Published config v${rev.version}.`),
    });
    steps.push({
      step: 3,
      code: 'F3_AUDIT_VERIFIED',
      recordId: ds.auditLogs[0]?.id ?? null,
      status: 'COMPLETED',
      beforeState: { auditCount: ds.auditLogs.length - 1 },
      afterState: { auditCount: ds.auditLogs.length },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_F_AUDIT', 'audit', runId, 'Confirmed immutable audit trail.'),
    });
  } else if (scenarioId === 'G') {
    // G: Family Delegation -> Explicit Consent -> Delegated Booking
    const famId = `fam_wfg_${crypto.randomUUID().slice(0, 6)}`;
    ds.familyMembers.unshift({
      id: famId,
      familyGroupId: `fg_${actorId}`,
      fullName: 'Nguyễn Minh An (Family)',
      relation: 'parent',
      delegatedBooking: true,
      shareEligibleBenefits: true,
      sensitiveAccessGranted: false,
      consentStatus: 'active',
    });
    createdRecordIds.push(famId);
    relatedRecords.familyMembers = [famId];
    steps.push({
      step: 1,
      code: 'G1_FAMILY_MEMBER_ADDED',
      recordId: famId,
      status: 'COMPLETED',
      beforeState: { familyCount: ds.familyMembers.length - 1 },
      afterState: { famId, sensitiveAccessGranted: false, consentStatus: 'active' },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_G_FAMILY', 'family_member', famId, 'Added isolated family member.'),
    });
    steps.push({
      step: 2,
      code: 'G2_CONSENT_VERIFIED',
      recordId: famId,
      status: 'COMPLETED',
      beforeState: { delegatedBooking: false },
      afterState: { delegatedBooking: true, careDataIsolated: true },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_G_CONSENT', 'family_member', famId, 'Verified explicit delegation consent.'),
    });
    const aptId = `apt_wfg_${crypto.randomUUID().slice(0, 6)}`;
    ds.appointments.unshift({
      id: aptId,
      organizationId: org.id,
      branchId: branch.id,
      serviceId: service.id,
      serviceNameSnapshot: service.name,
      professionalId: pro.id,
      professionalName: pro.fullName,
      userId: actorId,
      customerId: famId,
      customerName: 'Nguyễn Minh An (Family)',
      date: today,
      timeSlot: '16:00',
      endTime: '17:00',
      durationMinutes: service.durationMinutes,
      status: 'confirmed',
      basePriceVnd: service.priceVnd,
      discountVnd: 0,
      finalPriceVnd: service.priceVnd,
      pointsAwarded: 0,
      paymentStatus: 'sandbox_paid',
      createdAt: now,
    });
    createdRecordIds.push(aptId);
    relatedRecords.appointments = [aptId];
    recon.grossVnd = service.priceVnd;
    recon.netCollectedVnd = service.priceVnd;
    steps.push({
      step: 3,
      code: 'G3_DELEGATED_BOOKING_CREATED',
      recordId: aptId,
      status: 'COMPLETED',
      beforeState: { delegatedAppointments: 0 },
      afterState: { aptId, customerId: famId },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_G_BOOKING', 'appointment', aptId, 'Created delegated family booking.'),
    });
  } else if (scenarioId === 'H') {
    // H: Supplier Quote -> PO -> Goods Receipt -> Stock Increase
    const poId = `po_wfh_${crypto.randomUUID().slice(0, 6)}`;
    const addQty = 10;
    const beforeStock = product.stockQty;
    product.stockQty += addQty;
    const poTotal = Math.round(product.priceVnd * 0.55) * addQty;
    createdRecordIds.push(poId);
    relatedRecords.products = [product.id];
    recon.grossVnd = poTotal;
    steps.push({
      step: 1,
      code: 'H1_RFQ_QUOTED',
      recordId: poId,
      status: 'COMPLETED',
      beforeState: { sku: product.sku, stockQty: beforeStock },
      afterState: { poId, quotedTotalVnd: poTotal, qty: addQty },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_H_RFQ', 'po', poId, `Supplier quoted ${addQty} units of ${product.sku}.`),
    });
    const partnerLog = runAdapterSimulation({ appMode, adapterId: 'external_partner_apis', scenario: 'SUCCESS', actorId, scopeKey, linkedRecordId: poId });
    steps.push({
      step: 2,
      code: 'H2_PO_DISPATCHED',
      recordId: partnerLog.id,
      status: 'COMPLETED',
      beforeState: { status: 'quoted' },
      afterState: { status: 'dispatched', adapterLogId: partnerLog.id },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_H_PO', 'po', poId, 'Dispatched PO to supplier adapter.'),
    });
    steps.push({
      step: 3,
      code: 'H3_GOODS_RECEIVED_STOCK_UPDATED',
      recordId: product.id,
      status: 'COMPLETED',
      beforeState: { stockQty: beforeStock },
      afterState: { stockQty: product.stockQty, addedQty: addQty },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_H_GRN', 'product', product.id, `Restocked +${addQty} units -> ${product.stockQty}.`),
    });
  } else if (scenarioId === 'I') {
    // I: Recurring 3-week booking -> Reschedule -> Cancel using Policy Snapshot -> Refund
    const dates = expandRecurringDates(today, 3);
    const ids = dates.map((d, idx) => {
      const id = `apt_wfi_${idx}_${crypto.randomUUID().slice(0, 4)}`;
      ds.appointments.unshift({
        id,
        organizationId: org.id,
        branchId: branch.id,
        serviceId: service.id,
        serviceNameSnapshot: service.name,
        professionalId: pro.id,
        professionalName: pro.fullName,
        userId: actorId,
        customerId: ds.customers[0]?.id ?? 'cust_wfi',
        customerName: actorName,
        date: d,
        timeSlot: '10:00',
        endTime: '11:00',
        durationMinutes: service.durationMinutes,
        status: 'confirmed',
        basePriceVnd: service.priceVnd,
        discountVnd: 0,
        finalPriceVnd: service.priceVnd,
        pointsAwarded: 0,
        paymentStatus: 'sandbox_paid',
        createdAt: now,
      });
      createdRecordIds.push(id);
      return id;
    });
    relatedRecords.appointments = ids;
    recon.grossVnd = service.priceVnd * 3;
    recon.netCollectedVnd = recon.grossVnd;
    steps.push({
      step: 1,
      code: 'I1_RECURRING_SERIES_CREATED',
      recordId: ids[0],
      status: 'COMPLETED',
      beforeState: { seriesCount: 0 },
      afterState: { dates, createdIds: ids },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_I_SERIES', 'appointment', ids[0], `Created 3-week series: ${dates.join(', ')}.`),
    });
    const first = ds.appointments.find((a) => a.id === ids[0])!;
    first.timeSlot = '15:00';
    first.endTime = '16:00';
    steps.push({
      step: 2,
      code: 'I2_SLOT_RESCHEDULED',
      recordId: first.id,
      status: 'COMPLETED',
      beforeState: { timeSlot: '10:00' },
      afterState: { timeSlot: '15:00' },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_I_RESCHEDULE', 'appointment', first.id, 'Rescheduled first appointment to 15:00.'),
    });
    const refund = calculateRefundPolicyVnd({
      paidAmountVnd: first.finalPriceVnd,
      hoursBeforeAppointment: 12,
      fullRefundHours: policySnapshot.cancellationPolicy.fullRefundHours,
      partialRefundHours: policySnapshot.cancellationPolicy.partialRefundHours,
      partialRefundPercent: policySnapshot.cancellationPolicy.partialRefundPercent,
      noShowRefundPercent: policySnapshot.cancellationPolicy.noShowRefundPercent,
    });
    first.status = 'refunded';
    first.paymentStatus = 'refunded';
    recon.refundedVnd = refund.refundVnd;
    steps.push({
      step: 3,
      code: 'I3_CANCELLED_WITH_SNAPSHOT',
      recordId: first.id,
      status: 'COMPLETED',
      beforeState: { status: 'confirmed' },
      afterState: { status: 'refunded', snapshotId: policySnapshot.snapshotId },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_I_CANCEL', 'appointment', first.id, `Cancelled using policy snapshot ${policySnapshot.snapshotId}.`),
    });
    steps.push({
      step: 4,
      code: 'I4_REFUND_CALCULATED',
      recordId: first.id,
      status: 'COMPLETED',
      beforeState: { refundVnd: 0 },
      afterState: { refundVnd: refund.refundVnd, refundPercent: refund.refundPercent },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_I_REFUND', 'appointment', first.id, `Calculated refund ${refund.refundVnd} VND (${refund.refundPercent}%).`),
    });
  } else if (scenarioId === 'J') {
    // J: Staff Attendance -> Commission Calculation -> Branch Summary
    const shiftId = `shf_wfj_${crypto.randomUUID().slice(0, 6)}`;
    const revenue = service.priceVnd;
    const commPct = policySnapshot.commissionPolicy.staffServicePercent;
    const commVnd = Math.floor((revenue * commPct) / 100);
    recon.grossVnd = revenue;
    recon.netCollectedVnd = revenue;
    recon.commissionVnd = commVnd;
    createdRecordIds.push(shiftId);
    steps.push({
      step: 1,
      code: 'J1_SHIFT_CHECKIN',
      recordId: shiftId,
      status: 'COMPLETED',
      beforeState: { checkedIn: false },
      afterState: { checkedIn: true, professionalId: pro.id },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_J_SHIFT', 'shift', shiftId, `Recorded check-in for ${pro.fullName}.`),
    });
    steps.push({
      step: 2,
      code: 'J2_COMMISSION_CALCULATED',
      recordId: shiftId,
      status: 'COMPLETED',
      beforeState: { commissionVnd: 0 },
      afterState: { commissionPercent: commPct, commissionVnd: commVnd },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_J_COMMISSION', 'shift', shiftId, `Calculated ${commPct}% commission = ${commVnd} VND.`),
    });
    steps.push({
      step: 3,
      code: 'J3_BRANCH_PERFORMANCE',
      recordId: branch.id,
      status: 'COMPLETED',
      beforeState: { branchId: branch.id },
      afterState: { appointmentsCount: ds.appointments.length, ordersCount: ds.orders.length, netVnd: revenue - commVnd },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_J_SUMMARY', 'branch', branch.id, 'Computed branch performance summary.'),
    });
  } else if (scenarioId === 'K') {
    // K: Tier Upgrade -> Referral Reward -> Loyalty Redemption Guard
    const beforeTier = acct.tierId;
    const beforePts = acct.availablePoints;
    const refId = `ref_wfk_${crypto.randomUUID().slice(0, 6)}`;
    ds.referrals.unshift({
      id: refId,
      referrerUserId: actorId,
      referredEmail: `friend.${crypto.randomUUID().slice(0, 4)}@demo.vivora.asia`,
      code: acct.referralCode,
      status: 'qualified',
      rewardPoints: 200,
      createdAt: now,
    });
    createdRecordIds.push(refId);
    relatedRecords.referrals = [refId];
    const refMut = applyLoyaltyMutation(acct, ds.loyaltyTransactions, {
      idempotencyKey: `wfk_ref_${refId}`,
      type: 'earn',
      pointsDelta: 200,
      sourceType: 'referral',
      sourceId: refId,
      eligibleSpendDeltaVnd: 2_500_000,
      description: multiLocale(`Referral bonus ${refId}`),
    });
    steps.push({
      step: 1,
      code: 'K1_TIER_EVALUATED',
      recordId: acct.userId,
      status: 'COMPLETED',
      beforeState: { tierId: beforeTier },
      afterState: { tierId: resolveTier(acct.annualEligibleSpendVnd), annualSpendVnd: acct.annualEligibleSpendVnd },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_K_TIER', 'loyalty_account', acct.userId, `Tier ${beforeTier} -> ${acct.tierId}.`),
    });
    steps.push({
      step: 2,
      code: 'K2_REFERRAL_CREDITED',
      recordId: refMut.transaction.id,
      status: 'COMPLETED',
      beforeState: { availablePoints: beforePts },
      afterState: { availablePoints: acct.availablePoints },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_K_REFERRAL', 'referral', refId, 'Credited +200 VP referral reward.'),
    });
    const redeemMut = applyLoyaltyMutation(acct, ds.loyaltyTransactions, {
      idempotencyKey: `wfk_redeem_${refId}`,
      type: 'redeem',
      pointsDelta: -100,
      sourceType: 'manual',
      sourceId: runId,
      description: multiLocale(`Sandbox loyalty redemption ${runId}`),
    });
    recon.pointsDelta = 100;
    createdRecordIds.push(redeemMut.transaction.id);
    steps.push({
      step: 3,
      code: 'K3_POINTS_REDEEMED',
      recordId: redeemMut.transaction.id,
      status: 'COMPLETED',
      beforeState: { availablePoints: beforePts + 200 },
      afterState: { availablePoints: acct.availablePoints },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_K_REDEEM', 'loyalty_tx', redeemMut.transaction.id, 'Redeemed 100 VP safely.'),
    });
  } else {
    // L: Customer Support Dispute -> Recovery Credit -> Close
    const ticketId = `tkt_wfl_${crypto.randomUUID().slice(0, 6)}`;
    createdRecordIds.push(ticketId);
    steps.push({
      step: 1,
      code: 'L1_DISPUTE_OPENED',
      recordId: ticketId,
      status: 'COMPLETED',
      beforeState: { status: 'none' },
      afterState: { ticketId, status: 'open' },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_L_OPEN', 'support_ticket', ticketId, 'Opened sandbox customer dispute ticket.'),
    });
    const beforePts = acct.availablePoints;
    const recMut = applyLoyaltyMutation(acct, ds.loyaltyTransactions, {
      idempotencyKey: `wfl_rec_${ticketId}`,
      type: 'adjustment',
      pointsDelta: 150,
      sourceType: 'manual',
      sourceId: ticketId,
      description: multiLocale(`Service recovery goodwill credit ${ticketId}`),
    });
    recon.pointsDelta = 150;
    createdRecordIds.push(recMut.transaction.id);
    steps.push({
      step: 2,
      code: 'L2_RECOVERY_CREDIT_ISSUED',
      recordId: recMut.transaction.id,
      status: 'COMPLETED',
      beforeState: { availablePoints: beforePts },
      afterState: { availablePoints: acct.availablePoints, goodwillVp: 150 },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_L_CREDIT', 'loyalty_tx', recMut.transaction.id, 'Issued 150 VP service recovery credit.'),
    });
    const smsLog = runAdapterSimulation({
      appMode,
      adapterId: 'sms',
      scenario: 'SUCCESS',
      actorId,
      scopeKey,
      dataset: ds,
      linkedRecordId: ticketId,
      subject: `Dispute Resolved (${ticketId})`,
      body: '150 VP goodwill credit has been added to your account.',
    });
    steps.push({
      step: 3,
      code: 'L3_DISPUTE_RESOLVED',
      recordId: smsLog.id,
      status: 'COMPLETED',
      beforeState: { status: 'open' },
      afterState: { status: 'resolved', smsOutboxId: smsLog.id },
      auditEventId: recordAudit(ds, actorId, actorName, 'WORKFLOW_L_CLOSE', 'support_ticket', ticketId, 'Resolved dispute and recorded SMS outbox notice.'),
    });
  }

  const limit = params.stepLimit ? Math.max(1, Math.min(steps.length, params.stepLimit)) : steps.length;
  const visibleSteps = steps.slice(0, limit);
  const result: WorkflowExecutionResult = {
    runId,
    scenarioId,
    scopeKey,
    recommendedRole: meta.recommendedRole,
    status,
    simulated: true,
    externalCallMade: false,
    executedAt: now,
    stepMode: params.stepLimit ? 'step' : 'full',
    completedStepCount: visibleSteps.length,
    totalSteps: meta.totalSteps,
    createdRecordIds,
    steps: visibleSteps,
    financialReconciliation: recon,
    policySnapshot,
    relatedRecords,
    recoveryAction,
  };

  const list = runsByScope.get(scopeKey || 'default') || [];
  list.unshift(result);
  if (list.length > 40) list.length = 40;
  runsByScope.set(scopeKey || 'default', list);
  return result;
}
