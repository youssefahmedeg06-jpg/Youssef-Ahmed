export type RiskLevel = 'low' | 'medium' | 'high' | 'critical';
export type ScoreCategory = 'excellent' | 'good' | 'needs_improvement' | 'critical';
export type ClientStatus = 'active' | 'paused' | 'at_risk' | 'completed' | 'onboarding';
export type IssueSeverity = 'Low' | 'Medium' | 'High' | 'Critical';
export type IssueStatus = 'Open' | 'In Progress' | 'Resolved' | 'Escalated';

export interface ScoreBreakdown {
  deliverableQuality: number; // 0 - 30 (30%)
  deadlineAdherence: number;  // 0 - 20 (20%)
  scopeAdherence: number;     // 0 - 20 (20%)
  workflowRegularity: number; // 0 - 15 (15%)
  issueResolution: number;    // 0 - 10 (10%)
  clientSatisfaction: number; // 0 - 5  (5%)
}

export interface Client {
  id: string; // e.g. "CLI-101"
  clientNumber: string; // e.g. "101"
  name: string;
  brandName: string;
  company: string; // الشركة / الفريق المسؤول
  department: string; // القسم
  projectManager: string; // مدير المشروع
  contractedServices: string[]; // الخدمات المتعاقد عليها
  startDate: string; // تاريخ البداية
  endDate: string; // تاريخ النهاية
  contractValueMonthly?: number; // القيمة الشهرية (اختياري)
  status: ClientStatus; // حالة المشروع
  lastQcReviewDate: string; // آخر مراجعة QC
  lastClientContactDate: string; // تاريخ آخر تواصل مع العميل
  clientRating: number; // تقييم العميل من 10
  qcScore: number; // تقييم الـ QC من 100
  scoreBreakdown: ScoreBreakdown;
  scoreCategory: ScoreCategory;
  previousScore: number; // التقييم السابق لمقارنة الانخفاض/الارتفاع
  openIssuesCount: number; // الملاحظات المفتوحة
  closedIssuesCount: number; // الملاحظات المغلقة
  repeatIssuesCount: number; // الملاحظات المتكررة
  riskLevel: RiskLevel; // مستوى الخطورة
  finalState: string; // الحالة النهائية للمشروع
  notes?: string;
  whatsappContactPerson?: string;
  whatsappNumber?: string;
}

export interface ChecklistItemAudit {
  status: 'pass' | 'partial' | 'fail' | 'not_applicable';
  notes: string;
  scorePercent: number; // 0 - 100%
}

export interface QcAudit {
  id: string;
  clientId: string;
  clientName: string;
  auditDate: string;
  auditorName: string;
  calculatedScore: number;
  items: {
    workflow: ChecklistItemAudit;             // سير المشروع
    planAdherence: ChecklistItemAudit;        // الالتزام بالخطة
    deadlineAdherence: ChecklistItemAudit;    // الالتزام بالمواعيد
    contentQuality: ChecklistItemAudit;       // جودة المحتوى
    designQuality: ChecklistItemAudit;        // جودة التصميم
    videoQuality: ChecklistItemAudit;         // جودة الفيديو
    adCampaigns: ChecklistItemAudit;          // الحملات الإعلانية
    seo: ChecklistItemAudit;                  // SEO
    website: ChecklistItemAudit;              // الموقع الإلكتروني
    reports: ChecklistItemAudit;              // التقارير
    clientFeedback: ChecklistItemAudit;       // ملاحظات العميل
    contractualObligations: ChecklistItemAudit; // الالتزامات التعاقدية
  };
  generalRecommendations: string;
}

export interface ClientFeedback {
  id: string;
  clientId: string;
  clientName: string;
  contactDate: string;
  contactPerson: string;
  whatsappNumber: string;
  csatScore: number;           // Customer Satisfaction Score: /10
  qualityScore: number;        // Quality Score: /10
  communicationScore: number;  // Communication Score: /10
  hasNotes: boolean;           // هل توجد ملاحظات؟
  hasUnresolvedPreviousNotes: boolean; // هل توجد ملاحظات سابقة لم تتم معالجتها؟
  hasUnfulfilledServices: boolean;     // هل توجد خدمة متفق عليها لم يتم تنفيذها؟
  feedbackDetails: string;     // ملاحظات العميل بالتفصيل
  actionTaken: string;         // الإجراء المتبع (تحويل للمسؤول / تصعيد)
  screenshotUrl?: string;      // سكرين شوت محادثة الواتساب
  screenshotName?: string;
}

export interface QcIssue {
  id: string;
  clientId: string;
  clientName: string;
  company: string;             // الشركة / الفريق المسؤول
  department: string;          // القسم
  issue: string;               // نص المشكلة / الملاحظة
  date: string;                // تاريخ الرصد
  severity: IssueSeverity;     // Low, Medium, High, Critical
  responsibleParty: string;    // الجهة المسؤولة
  status: IssueStatus;         // Open, In Progress, Resolved, Escalated
  closingDate?: string;        // تاريخ الإغلاق
  isRepeatIssue: boolean;      // ملاحظة متكررة (نعم/لا)
  rootCause?: string;
  escalatedToManagement?: boolean;
}

export interface CompanyMetrics {
  companyId?: string;
  companyName: string;
  clientCount: number;
  avgQcScore: number;
  avgDeliverableQuality: number; // من 30
  avgDeadlineAdherence: number;  // من 20
  totalIssues: number;
  repeatIssuesCount: number;
  clientComplaintsCount: number;
  criticalIssuesCount: number;
  closedIssuesCount: number;
  resolutionRatePercent: number;
  adherenceRatePercent: number;
  managerName?: string;
  phone?: string;
  email?: string;
  specialty?: string;
  notes?: string;
  status?: 'active' | 'inactive';
}

export interface ExecutingCompany {
  id: string;
  name: string;
  managerName?: string;
  email?: string;
  phone?: string;
  specialty?: string;
  defaultDepartment?: string;
  status: 'active' | 'inactive';
  notes?: string;
  createdAt?: string;
}
