import * as XLSX from 'xlsx';
import { Client, QcIssue, CompanyMetrics } from '../types';
import { getScoreCategoryLabel, getRiskLevelLabel, getStatusLabel } from './qcScoring';

export function exportMasterFileToExcel(clients: Client[], fileName = 'ملف_الـQC_الرئيسي_سبعة_للتسويق.xlsx') {
  const data = clients.map((c, index) => {
    const category = getScoreCategoryLabel(c.scoreCategory);
    const risk = getRiskLevelLabel(c.riskLevel);
    const status = getStatusLabel(c.status);

    return {
      'م': index + 1,
      'رقم العميل': c.clientNumber,
      'معرف النظام': c.id,
      'اسم العميل / البراند': `${c.name} (${c.brandName})`,
      'الشركة / الفريق المسؤول': c.company,
      'القسم الرئيسي': c.department,
      'مدير المشروع (PM)': c.projectManager,
      'الخدمات المتعاقد عليها': c.contractedServices.join('، '),
      'تاريخ بداية المشروع': c.startDate,
      'تاريخ نهاية العقد': c.endDate,
      'حالة المشروع': status.label,
      'آخر مراجعة QC': c.lastQcReviewDate,
      'تاريخ آخر تواصل': c.lastClientContactDate,
      'تقييم العميل (/10)': c.clientRating,
      'تقييم الـ QC الإجمالي (/100)': c.qcScore,
      'تصنيف الجودة': `${category.icon} ${category.label}`,
      'جودة المخرجات (30%)': c.scoreBreakdown.deliverableQuality,
      'الالتزام بالمواعيد (20%)': c.scoreBreakdown.deadlineAdherence,
      'الالتزام بالخطة والعقد (20%)': c.scoreBreakdown.scopeAdherence,
      'انتظام سير العمل (15%)': c.scoreBreakdown.workflowRegularity,
      'معالجة الملاحظات (10%)': c.scoreBreakdown.issueResolution,
      'رضا العميل (5%)': c.scoreBreakdown.clientSatisfaction,
      'الملاحظات المفتوحة': c.openIssuesCount,
      'الملاحظات المغلقة': c.closedIssuesCount,
      'الملاحظات المتكررة': c.repeatIssuesCount,
      'مستوى الخطورة': risk.label,
      'الحالة النهائية للمشروع': c.finalState,
      'ملاحظات إضافية': c.notes || '',
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(data);
  worksheet['!dir'] = 'rtl';

  // Set column widths
  const colWidths = [
    { wch: 5 },  // م
    { wch: 12 }, // رقم العميل
    { wch: 12 }, // معرف النظام
    { wch: 28 }, // اسم العميل
    { wch: 22 }, // الشركة
    { wch: 18 }, // القسم
    { wch: 20 }, // PM
    { wch: 35 }, // الخدمات
    { wch: 14 }, // بداية
    { wch: 14 }, // نهاية
    { wch: 14 }, // الحالة
    { wch: 14 }, // آخر مراجعة
    { wch: 14 }, // آخر تواصل
    { wch: 12 }, // تقييم العميل
    { wch: 15 }, // تقييم QC
    { wch: 16 }, // تصنيف الجودة
    { wch: 14 }, // جودة
    { wch: 14 }, // مواعيد
    { wch: 14 }, // خطة
    { wch: 14 }, // سير العمل
    { wch: 14 }, // معالجة
    { wch: 14 }, // رضا
    { wch: 12 }, // مفتوحة
    { wch: 12 }, // مغلقة
    { wch: 12 }, // متكررة
    { wch: 14 }, // مستوى الخطورة
    { wch: 22 }, // الحالة النهائية
    { wch: 30 }, // ملاحظات
  ];
  worksheet['!cols'] = colWidths;

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Master QC File');
  XLSX.writeFile(workbook, fileName);
}

export function exportIssueTrackerToExcel(issues: QcIssue[], fileName = 'سجل_الملاحظات_والمشاكل_QC.xlsx') {
  const data = issues.map((iss, index) => ({
    'م': index + 1,
    'رقم المشكلة': iss.id,
    'اسم العميل': iss.clientName,
    'كود العميل': iss.clientId,
    'الشركة / الفريق المسؤول': iss.company,
    'القسم': iss.department,
    'تفاصيل الملاحظة / المشكلة': iss.issue,
    'تاريخ الرصد': iss.date,
    'مستوى الخطورة (Severity)': iss.severity,
    'الجهة المسؤولة': iss.responsibleParty,
    'الحالة': iss.status,
    'تاريخ الإغلاق': iss.closingDate || 'قيد المعالجة',
    'ملاحظة متكررة': iss.isRepeatIssue ? 'نعم (متكررة)' : 'لا',
    'مصعدة للإدارة': iss.escalatedToManagement ? 'نعم' : 'لا',
    'السبب الجذري': iss.rootCause || '',
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  worksheet['!dir'] = 'rtl';
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Issue Tracker');
  XLSX.writeFile(workbook, fileName);
}

export const exportIssuesToExcel = exportIssueTrackerToExcel;

export function exportWeeklyReportToExcel(
  clients: Client[],
  issues: QcIssue[],
  fileName = 'التقرير_الأسبوعي_لمراقبة_الجودة_للإدارة.xlsx'
) {
  // Summary worksheet
  const totalReviewed = clients.length;
  const avgScore = (clients.reduce((acc, c) => acc + c.qcScore, 0) / (clients.length || 1)).toFixed(1);
  const scoreDropClients = clients.filter(c => c.qcScore < c.previousScore);
  const criticalClients = clients.filter(c => c.scoreCategory === 'critical' || c.riskLevel === 'critical');
  const openIssues = issues.filter(i => i.status === 'Open' || i.status === 'In Progress' || i.status === 'Escalated');
  const closedIssues = issues.filter(i => i.status === 'Resolved');
  const repeatIssues = issues.filter(i => i.isRepeatIssue);
  const criticalIssues = issues.filter(i => i.severity === 'Critical' || i.severity === 'High');

  const summaryData = [
    { 'البند الرقابي': 'إجمالي العملاء النشطين والمراجعين هذا الأسبوع', 'القيمة / النتيجة': `${totalReviewed} عميل (نسبة التغطية 100%)` },
    { 'البند الرقابي': 'متوسط تقييم الجودة العام لجميع العملاء', 'القيمة / النتيجة': `${avgScore} من 100` },
    { 'البند الرقابي': 'عدد العملاء الذين انخفض تقييمهم عن الأسبوع السابق', 'القيمة / النتيجة': `${scoreDropClients.length} عملاء` },
    { 'البند الرقابي': 'عدد العملاء في المنطقة الحرجة (أقل من 70)', 'القيمة / النتيجة': `${criticalClients.length} عملاء` },
    { 'البند الرقابي': 'إجمالي الملاحظات المفتوحة قيد المتابعة', 'القيمة / النتيجة': `${openIssues.length} ملاحظة` },
    { 'البند الرقابي': 'إجمالي الملاحظات المغلقة والمعالجة', 'القيمة / النتيجة': `${closedIssues.length} ملاحظة` },
    { 'البند الرقابي': 'الملاحظات المتكررة (Repeat Issues)', 'القيمة / النتيجة': `${repeatIssues.length} ملاحظة متكررة` },
    { 'البند الرقابي': 'حالات High و Critical تتطلب تدخل الإدارة', 'القيمة / النتيجة': `${criticalIssues.length} حالة مصعدة` },
  ];

  const workbook = XLSX.utils.book_new();

  // Summary Sheet
  const summarySheet = XLSX.utils.json_to_sheet(summaryData);
  summarySheet['!dir'] = 'rtl';
  summarySheet['!cols'] = [{ wch: 45 }, { wch: 35 }];
  XLSX.utils.book_append_sheet(workbook, summarySheet, 'ملخص تقرير الإدارة');

  // Client Status Sheet
  const clientData = clients.map(c => ({
    'رقم العميل': c.clientNumber,
    'العميل': c.name,
    'الشركة': c.company,
    'مدير المشروع': c.projectManager,
    'التقييم الحالي': c.qcScore,
    'التقييم السابق': c.previousScore,
    'التغير': c.qcScore - c.previousScore >= 0 ? `+${(c.qcScore - c.previousScore).toFixed(1)}` : `${(c.qcScore - c.previousScore).toFixed(1)}`,
    'تصنيف الجودة': getScoreCategoryLabel(c.scoreCategory).label,
    'مستوى الخطورة': getRiskLevelLabel(c.riskLevel).label,
    'الملاحظات المفتوحة': c.openIssuesCount,
    'الملاحظات المتكررة': c.repeatIssuesCount,
    'الحالة النهائية': c.finalState,
  }));
  const clientSheet = XLSX.utils.json_to_sheet(clientData);
  clientSheet['!dir'] = 'rtl';
  XLSX.utils.book_append_sheet(workbook, clientSheet, 'تقييم العملاء الأسبوعي');

  // Critical Action Items Sheet
  const criticalData = issues
    .filter(i => i.severity === 'Critical' || i.severity === 'High' || i.status === 'Escalated')
    .map(i => ({
      'رقم البلاغ': i.id,
      'العميل': i.clientName,
      'الشركة المسؤولة': i.company,
      'القسم': i.department,
      'وصف الحالة والمشكلة': i.issue,
      'مستوى الخطورة': i.severity,
      'الحالة': i.status,
      'ملاحظة متكررة': i.isRepeatIssue ? 'نعم' : 'لا',
      'الإجراء المطلوب من الإدارة': i.severity === 'Critical' ? 'تدخل فوري مع إدارة الشركة وفرق التنفيذ' : 'متابعة تصعيد مع مدير المشروع',
    }));
  const criticalSheet = XLSX.utils.json_to_sheet(criticalData);
  criticalSheet['!dir'] = 'rtl';
  XLSX.utils.book_append_sheet(workbook, criticalSheet, 'الحالات الحرجة وتدخل الإدارة');

  XLSX.writeFile(workbook, fileName);
}

export function exportCompanyReportToExcel(companies: CompanyMetrics[], fileName = 'تقرير_تقييم_شركات_وفرق_التنفيذ.xlsx') {
  const data = companies.map((comp, index) => ({
    'م': index + 1,
    'الشركة / فريق التنفيذ': comp.companyName,
    'عدد العملاء المسندين': comp.clientCount,
    'متوسط تقييم الجودة العام (/100)': comp.avgQcScore,
    'متوسط جودة المخرجات (/30)': comp.avgDeliverableQuality,
    'متوسط الالتزام بالمواعيد (/20)': comp.avgDeadlineAdherence,
    'إجمالي الملاحظات المرصودة': comp.totalIssues,
    'الملاحظات المتكررة': comp.repeatIssuesCount,
    'شكاوى العملاء': comp.clientComplaintsCount,
    'الحالات الحرجة (Critical)': comp.criticalIssuesCount,
    'الملاحظات المغلقة': comp.closedIssuesCount,
    'نسبة إغلاق الملاحظات (%)': `${comp.resolutionRatePercent}%`,
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  worksheet['!dir'] = 'rtl';
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Company Quality Report');
  XLSX.writeFile(workbook, fileName);
}

export function exportWhatsAppFeedbacksToExcel(feedbacks: any[], fileName = 'سجل_تواصل_ورضا_العملاء_واتساب.xlsx') {
  const data = feedbacks.map((fb, index) => ({
    'م': index + 1,
    'معرف التواصل': fb.id,
    'العميل': fb.clientName,
    'رقم العميل': fb.clientNumber,
    'الشخص المسؤول لدى العميل': fb.contactPerson,
    'رقم الواتساب': fb.whatsappNumber,
    'تاريخ التواصل': fb.date,
    'تقييم الرضا (/10)': fb.satisfactionRating,
    'تفاصيل المحادثة والملاحظات': fb.feedbackDetails,
    'يوجد ملاحظات؟': fb.hasNotes ? 'نعم' : 'لا',
    'ملاحظات سابقة غير معالجة': fb.hasUnresolvedPreviousNotes ? 'نعم (تنبيه)' : 'لا',
    'موثق بسكرين شوت': fb.screenshotUrl ? 'نعم' : 'لا',
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  worksheet['!dir'] = 'rtl';
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'WhatsApp Feedback Log');
  XLSX.writeFile(workbook, fileName);
}

export function exportChecklistAuditsToExcel(audits: any[], fileName = 'سجل_فحوصات_وتدقيق_الجودة.xlsx') {
  const data = audits.map((a, index) => ({
    'م': index + 1,
    'معرف الفحص': a.id,
    'العميل': a.clientName,
    'كود العميل': a.clientId,
    'تاريخ التدقيق': a.auditDate,
    'اسم المراقب (QC Inspector)': a.auditorName,
    'الدرجة المحسوبة (/100)': a.calculatedScore,
    'التوصيات العامة': a.generalRecommendations || '',
    'سير المشروع (/15)': a.standardsScores?.workflowRegularity ?? '-',
    'الالتزام بالخطة (/20)': a.standardsScores?.planAdherence ?? '-',
    'الالتزام بالمواعيد (/20)': a.standardsScores?.deadlines ?? '-',
    'جودة المحتوى والتصاميم (/30)': a.standardsScores?.deliverableQuality ?? '-',
    'معالجة الملاحظات (/10)': a.standardsScores?.issueResolution ?? '-',
    'رضا العميل (/5)': a.standardsScores?.clientSatisfaction ?? '-',
  }));

  const worksheet = XLSX.utils.json_to_sheet(data);
  worksheet['!dir'] = 'rtl';
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Audits and Checklists');
  XLSX.writeFile(workbook, fileName);
}

export function exportToCsv(data: Record<string, unknown>[], fileName = 'qc_export.csv') {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const csvOutput = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob(['\ufeff' + csvOutput], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
