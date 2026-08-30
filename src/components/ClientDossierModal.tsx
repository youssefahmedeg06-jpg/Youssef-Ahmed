import React, { useState } from 'react';
import { useQc } from '../context/QcContext';
import {
  X,
  Building2,
  User,
  Calendar,
  Layers,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  MessageCircle,
  Image as ImageIcon,
  Plus,
  FileSpreadsheet,
  FileText,
  Clock,
  ShieldAlert,
  Edit3,
  ExternalLink,
} from 'lucide-react';
import { getScoreCategoryLabel, getRiskLevelLabel, getSeverityLabel, getStatusLabel } from '../utils/qcScoring';
import { ImageLightboxModal } from './ImageLightboxModal';
import { EditClientModal } from './EditClientModal';
import { exportMasterFileToExcel } from '../utils/excelExport';
import { exportClientDossierToPdf } from '../utils/pdfExport';

interface ClientDossierModalProps {
  clientId: string | null;
  onClose: () => void;
  onOpenNewFeedback?: (clientId: string) => void;
  onOpenNewIssue?: (clientId: string) => void;
  onOpenNewAudit?: (clientId: string) => void;
}

export const ClientDossierModal: React.FC<ClientDossierModalProps> = ({
  clientId,
  onClose,
  onOpenNewFeedback,
  onOpenNewIssue,
  onOpenNewAudit,
}) => {
  const { clients, issues, feedbacks, audits, updateIssueStatus } = useQc();
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [selectedScreenshot, setSelectedScreenshot] = useState<{
    url: string;
    title: string;
    clientName: string;
    date: string;
  } | null>(null);

  if (!clientId) return null;

  const client = clients.find(c => c.id === clientId);
  if (!client) return null;

  const clientIssues = issues.filter(i => i.clientId === client.id);
  const clientFeedbacks = feedbacks.filter(f => f.clientId === client.id);
  const clientAudits = audits.filter(a => a.clientId === client.id);

  const category = getScoreCategoryLabel(client.scoreCategory);
  const risk = getRiskLevelLabel(client.riskLevel);
  const status = getStatusLabel(client.status);

  const scoreDiff = Math.round((client.qcScore - client.previousScore) * 10) / 10;

  const handleExportClient = () => {
    exportMasterFileToExcel([client], `ملف_العميل_${client.clientNumber}_${client.name}.xlsx`);
  };

  return (
    <>
      <div className="fixed inset-0 z-40 flex items-center justify-center p-3 sm:p-6 bg-slate-900/80 backdrop-blur-sm animate-fadeIn overflow-y-auto">
        <div className="relative w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col my-auto max-h-[92vh]">
          {/* Top Banner Header */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 text-white p-6 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />

            <div className="flex flex-wrap items-start justify-between gap-4 relative z-10">
              <div className="flex items-start gap-4">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 flex flex-col items-center justify-center shadow-lg border border-emerald-300/30 shrink-0">
                  <span className="text-[10px] uppercase font-bold text-emerald-100 tracking-wider">رقم العميل</span>
                  <span className="text-2xl font-black text-white">{client.clientNumber}</span>
                </div>

                <div>
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-2xl font-black text-white">{client.name}</h2>
                    <span className="px-2.5 py-0.5 text-xs font-semibold rounded-md bg-white/10 text-emerald-300 border border-white/10">
                      {client.brandName}
                    </span>
                    <span className={`px-2.5 py-0.5 text-xs font-bold rounded-md ${category.badgeClass} border`}>
                      {category.icon} {category.label} ({client.qcScore}/100)
                    </span>
                    <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-md ${risk.badgeClass} border`}>
                      خطورة: {risk.label}
                    </span>
                  </div>

                  <p className="text-slate-300 text-xs mt-1.5 flex items-center gap-4 flex-wrap">
                    <span className="flex items-center gap-1">
                      <Building2 className="w-3.5 h-3.5 text-emerald-400" />
                      الشركة: <strong className="text-white">{client.company}</strong>
                    </span>
                    <span className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-emerald-400" />
                      مدير المشروع (PM): <strong className="text-white">{client.projectManager}</strong>
                    </span>
                    <span className="flex items-center gap-1">
                      <Layers className="w-3.5 h-3.5 text-emerald-400" />
                      القسم: <strong className="text-white">{client.department}</strong>
                    </span>
                  </p>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsEditModalOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white rounded-xl shadow-md transition"
                  title="تعديل بيانات العميل والشركة المنفذة والخدمات"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>تعديل العميل</span>
                </button>
                <button
                  onClick={() => exportClientDossierToPdf(client, issues)}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-rose-600 hover:bg-rose-500 text-white rounded-xl shadow-md transition"
                  title="تصدير الملف المرجعي الشامل للعميل كملف PDF"
                >
                  <FileText className="w-4 h-4 text-rose-200" />
                  <span>تصدير PDF</span>
                </button>
                <button
                  onClick={handleExportClient}
                  className="flex items-center gap-1.5 px-3 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl shadow-md transition"
                  title="تصدير بيانات هذا العميل لإكسل"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>تصدير Excel</span>
                </button>
                <button
                  onClick={onClose}
                  className="p-2 text-slate-400 hover:text-white rounded-xl bg-white/5 hover:bg-white/10 transition"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>
          </div>

          {/* Modal Body Scrollable */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/60">
            {/* Quick Stats Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {/* Overall Score */}
              <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                <span className="text-xs font-semibold text-slate-500">تقييم الجودة العام (QC Score)</span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className={`text-3xl font-black ${category.textClass}`}>{client.qcScore}</span>
                  <span className="text-xs text-slate-400">/ 100</span>
                </div>
                <div className="flex items-center gap-1 mt-2 text-xs">
                  {scoreDiff >= 0 ? (
                    <span className="text-emerald-600 font-semibold flex items-center gap-0.5">
                      <TrendingUp className="w-3.5 h-3.5" /> +{scoreDiff} عن السابق
                    </span>
                  ) : (
                    <span className="text-rose-600 font-semibold flex items-center gap-0.5">
                      <TrendingDown className="w-3.5 h-3.5" /> {scoreDiff} انخفاض
                    </span>
                  )}
                </div>
              </div>

              {/* Client CSAT */}
              <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                <span className="text-xs font-semibold text-slate-500">رضا وتواصل العميل (WhatsApp)</span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span className="text-3xl font-black text-teal-700">{client.clientRating}</span>
                  <span className="text-xs text-slate-400">/ 10</span>
                </div>
                <span className="text-xs text-slate-500 mt-2">
                  آخر تواصل: <strong>{client.lastClientContactDate}</strong>
                </span>
              </div>

              {/* Open Issues */}
              <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                <span className="text-xs font-semibold text-slate-500">الملاحظات المفتوحة</span>
                <div className="flex items-baseline gap-2 mt-2">
                  <span
                    className={`text-3xl font-black ${
                      client.openIssuesCount > 0 ? 'text-rose-600' : 'text-emerald-600'
                    }`}
                  >
                    {client.openIssuesCount}
                  </span>
                  <span className="text-xs text-slate-400">
                    ملاحظة ({client.repeatIssuesCount} متكررة)
                  </span>
                </div>
                <span className="text-xs text-slate-500 mt-2">
                  تم إغلاق: <strong>{client.closedIssuesCount}</strong>
                </span>
              </div>

              {/* Contract Status */}
              <div className="p-4 bg-white rounded-2xl border border-slate-200/80 shadow-sm flex flex-col justify-between">
                <span className="text-xs font-semibold text-slate-500">حالة العقد والمشروع</span>
                <div className="mt-2">
                  <span className={`inline-block px-3 py-1 text-xs font-bold rounded-lg ${status.badgeClass} border`}>
                    {status.label}
                  </span>
                </div>
                <span className="text-xs text-slate-500 mt-2">
                  نهاية العقد: <strong>{client.endDate}</strong>
                </span>
              </div>
            </div>

            {/* Score 6 Pillars Breakdown */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  توزيع نقاط تقييم الجودة (100 نقطة)
                </h3>
                <span className="text-xs text-slate-500">
                  المعادلة المعتمدة لإدارة مراقبة الجودة
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {/* 1. Deliverables (30%) */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-700">جودة المخرجات (30%)</span>
                    <span className="font-black text-slate-900">
                      {client.scoreBreakdown.deliverableQuality} / 30
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-emerald-500 h-2 rounded-full transition-all"
                      style={{ width: `${(client.scoreBreakdown.deliverableQuality / 30) * 100}%` }}
                    />
                  </div>
                </div>

                {/* 2. Deadlines (20%) */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-700">الالتزام بالمواعيد (20%)</span>
                    <span className="font-black text-slate-900">
                      {client.scoreBreakdown.deadlineAdherence} / 20
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all"
                      style={{ width: `${(client.scoreBreakdown.deadlineAdherence / 20) * 100}%` }}
                    />
                  </div>
                </div>

                {/* 3. Scope & Plan (20%) */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-700">الالتزام بالخطة والعقد (20%)</span>
                    <span className="font-black text-slate-900">
                      {client.scoreBreakdown.scopeAdherence} / 20
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-indigo-500 h-2 rounded-full transition-all"
                      style={{ width: `${(client.scoreBreakdown.scopeAdherence / 20) * 100}%` }}
                    />
                  </div>
                </div>

                {/* 4. Workflow regularity (15%) */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-700">انتظام سير العمل (15%)</span>
                    <span className="font-black text-slate-900">
                      {client.scoreBreakdown.workflowRegularity} / 15
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-amber-500 h-2 rounded-full transition-all"
                      style={{ width: `${(client.scoreBreakdown.workflowRegularity / 15) * 100}%` }}
                    />
                  </div>
                </div>

                {/* 5. Issue Resolution (10%) */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-700">معالجة الملاحظات (10%)</span>
                    <span className="font-black text-slate-900">
                      {client.scoreBreakdown.issueResolution} / 10
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-purple-500 h-2 rounded-full transition-all"
                      style={{ width: `${(client.scoreBreakdown.issueResolution / 10) * 100}%` }}
                    />
                  </div>
                </div>

                {/* 6. Client Satisfaction (5%) */}
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70">
                  <div className="flex justify-between text-xs font-semibold mb-1.5">
                    <span className="text-slate-700">رضا العميل (5%)</span>
                    <span className="font-black text-slate-900">
                      {client.scoreBreakdown.clientSatisfaction} / 5
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-teal-500 h-2 rounded-full transition-all"
                      style={{ width: `${(client.scoreBreakdown.clientSatisfaction / 5) * 100}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Background & Contract Reference Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Contract & SOW Background */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                  <Layers className="w-4 h-4 text-emerald-600" />
                  خلفية المشروع ونطاق الخدمات المتعاقد عليها (Scope of Work)
                </h3>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">فترة التعاقد:</span>
                    <span className="font-semibold text-slate-800">
                      من {client.startDate} إلى {client.endDate}
                    </span>
                  </div>

                  {client.contractValueMonthly && (
                    <div className="flex justify-between py-1.5 border-b border-slate-100">
                      <span className="text-slate-500">قيمة العقد الشهرية:</span>
                      <span className="font-bold text-emerald-700">
                        {client.contractValueMonthly.toLocaleString()} ر.س / شهرياً
                      </span>
                    </div>
                  )}

                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">مسؤول التواصل بالواتساب:</span>
                    <span className="font-semibold text-slate-800">
                      {client.whatsappContactPerson || 'غير محدد'} ({client.whatsappNumber || '-'})
                    </span>
                  </div>

                  <div className="flex justify-between py-1.5 border-b border-slate-100">
                    <span className="text-slate-500">الحالة النهائية للمشروع:</span>
                    <span className="font-bold text-slate-900">{client.finalState}</span>
                  </div>
                </div>

                <div>
                  <span className="text-xs font-semibold text-slate-600 block mb-2">
                    الخدمات المتعاقد عليها (يتم مطابقتها مع التنفيذ الفعلي):
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {client.contractedServices.map((service, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-1 text-xs font-medium bg-emerald-50 text-emerald-800 rounded-lg border border-emerald-200"
                      >
                        ✓ {service}
                      </span>
                    ))}
                  </div>
                </div>

                {client.notes && (
                  <div className="p-3 bg-amber-50/70 border border-amber-200/80 rounded-xl text-xs text-amber-900">
                    <strong className="block mb-1">ملاحظات مسؤول الـ QC:</strong>
                    {client.notes}
                  </div>
                )}
              </div>

              {/* Action Buttons & Quick Audit triggers */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2 mb-3">
                    <ShieldAlert className="w-4 h-4 text-slate-700" />
                    إجراءات الجودة المباشرة لهذا العميل
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    من خلال هذه اللوحة يمكنك تسجيل نتائج التواصل مع العميل عبر الواتساب ورفع السكرين شوت، أو إضافة ملاحظة/مشكلة جديدة للمتابعة، أو إجراء مراجعة قائمة الفحص (QC Checklist).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
                  <button
                    onClick={() => onOpenNewFeedback?.(client.id)}
                    className="flex flex-col items-center justify-center p-3 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition font-bold text-xs gap-1.5 shadow-sm text-center"
                  >
                    <MessageCircle className="w-5 h-5 text-emerald-600" />
                    <span>تسجيل تواصل واتساب + صورة</span>
                  </button>

                  <button
                    onClick={() => onOpenNewIssue?.(client.id)}
                    className="flex flex-col items-center justify-center p-3 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-800 border border-rose-200 transition font-bold text-xs gap-1.5 shadow-sm text-center"
                  >
                    <AlertTriangle className="w-5 h-5 text-rose-600" />
                    <span>رصد ملاحظة / مشكلة</span>
                  </button>

                  <button
                    onClick={() => onOpenNewAudit?.(client.id)}
                    className="flex flex-col items-center justify-center p-3 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-800 border border-blue-200 transition font-bold text-xs gap-1.5 shadow-sm text-center"
                  >
                    <CheckCircle2 className="w-5 h-5 text-blue-600" />
                    <span>فحص Checklist موحدة</span>
                  </button>
                </div>
              </div>
            </div>

            {/* WhatsApp Feedbacks & Screenshots Gallery Section */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-emerald-600" />
                    سجل محادثات الواتساب وسكرين شوتس قياس الرضا ({clientFeedbacks.length})
                  </h3>
                  <span className="text-xs text-slate-500">
                    توثيق مباشر لنتائج تواصل مسؤول الـ QC مع العميل
                  </span>
                </div>

                <button
                  onClick={() => onOpenNewFeedback?.(client.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>إضافة محادثة / سكرين شوت جديدة</span>
                </button>
              </div>

              {clientFeedbacks.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs text-slate-500">
                  <MessageCircle className="w-8 h-8 mx-auto text-slate-400 mb-2 opacity-50" />
                  لا يوجد سجل تواصل واتساب مسجل لهذا العميل بعد. انقر على &quot;إضافة محادثة&quot; لتسجيل التقييم وسكرين شوت الشات.
                </div>
              ) : (
                <div className="space-y-4">
                  {clientFeedbacks.map(fb => (
                    <div
                      key={fb.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 hover:bg-slate-50 transition flex flex-col md:flex-row gap-4 justify-between items-start"
                    >
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-3 flex-wrap">
                          <span className="font-bold text-slate-900 text-sm">{fb.contactPerson}</span>
                          <span className="text-xs text-slate-500 font-mono">{fb.whatsappNumber}</span>
                          <span className="text-xs text-slate-400 flex items-center gap-1">
                            <Clock className="w-3 h-3" /> {fb.contactDate}
                          </span>
                        </div>

                        {/* Scores row */}
                        <div className="flex items-center gap-2 flex-wrap text-xs">
                          <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold border border-emerald-200">
                            رضا العميل: {fb.csatScore}/10
                          </span>
                          <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold border border-blue-200">
                            تقييم الجودة: {fb.qualityScore}/10
                          </span>
                          <span className="px-2 py-0.5 rounded bg-purple-100 text-purple-800 font-bold border border-purple-200">
                            سرعة التجاوب: {fb.communicationScore}/10
                          </span>
                          {fb.hasUnresolvedPreviousNotes && (
                            <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold border border-rose-200">
                              ⚠️ ملاحظات سابقة لم تعالج
                            </span>
                          )}
                          {fb.hasUnfulfilledServices && (
                            <span className="px-2 py-0.5 rounded bg-rose-100 text-rose-800 font-bold border border-rose-200">
                              🚨 خدمة متفق عليها لم تنفذ
                            </span>
                          )}
                        </div>

                        <p className="text-xs text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200">
                          <strong>ملاحظات العميل:</strong> {fb.feedbackDetails}
                        </p>

                        {fb.actionTaken && (
                          <p className="text-xs text-emerald-800">
                            <strong>الإجراء المتخذ من الـ QC:</strong> {fb.actionTaken}
                          </p>
                        )}
                      </div>

                      {/* Screenshot thumbnail if available */}
                      {fb.screenshotUrl && (
                        <div className="shrink-0 flex flex-col items-center gap-1.5">
                          <div
                            onClick={() =>
                              setSelectedScreenshot({
                                url: fb.screenshotUrl!,
                                title: fb.screenshotName || 'WhatsApp Screenshot',
                                clientName: client.name,
                                date: fb.contactDate,
                              })
                            }
                            className="w-40 h-28 bg-white rounded-xl border border-slate-300 shadow-sm overflow-hidden cursor-pointer hover:ring-2 hover:ring-emerald-500 transition relative group"
                          >
                            <img
                              src={fb.screenshotUrl}
                              alt="Screenshot preview"
                              className="w-full h-full object-cover group-hover:scale-105 transition"
                              referrerPolicy="no-referrer"
                            />
                            <div className="absolute inset-0 bg-slate-900/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-bold gap-1">
                              <ExternalLink className="w-4 h-4" />
                              <span>تكبير الصورة</span>
                            </div>
                          </div>
                          <span className="text-[11px] text-slate-500 flex items-center gap-1">
                            <ImageIcon className="w-3 h-3 text-emerald-600" />
                            سكرين شوت الشات
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Client Issues Tracker */}
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-600" />
                    الملاحظات والمشاكل المرصودة لهذا العميل ({clientIssues.length})
                  </h3>
                  <span className="text-xs text-slate-500">
                    متابعة المعالجة والإغلاق والتصعيد للإدارة
                  </span>
                </div>

                <button
                  onClick={() => onOpenNewIssue?.(client.id)}
                  className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>تسجيل ملاحظة جديدة</span>
                </button>
              </div>

              {clientIssues.length === 0 ? (
                <div className="p-6 text-center bg-slate-50 rounded-xl border border-dashed border-slate-200 text-xs text-slate-500">
                  <CheckCircle2 className="w-7 h-7 mx-auto text-emerald-500 mb-1" />
                  لا توجد مشاكل أو ملاحظات مفتوحة لهذا العميل. الأداء مستقر وممتاز!
                </div>
              ) : (
                <div className="space-y-3">
                  {clientIssues.map(iss => {
                    const sev = getSeverityLabel(iss.severity);
                    const issStatus = getStatusLabel(iss.status);

                    return (
                      <div
                        key={iss.id}
                        className="p-3.5 rounded-xl border border-slate-200 bg-slate-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-3"
                      >
                        <div className="space-y-1 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-xs font-bold text-slate-600">{iss.id}</span>
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${sev.badgeClass} border`}>
                              {sev.label}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-xs font-semibold ${issStatus.badgeClass} border`}>
                              {issStatus.label}
                            </span>
                            {iss.isRepeatIssue && (
                              <span className="px-2 py-0.5 rounded text-xs font-bold bg-red-100 text-red-800 border border-red-300">
                                🔄 ملاحظة متكررة
                              </span>
                            )}
                            <span className="text-xs text-slate-400">تاريخ الرصد: {iss.date}</span>
                          </div>

                          <p className="text-xs text-slate-800 font-medium">{iss.issue}</p>
                          <p className="text-[11px] text-slate-500">
                            الجهة المسؤولة: <strong>{iss.responsibleParty}</strong> • القسم: {iss.department}
                            {iss.closingDate && ` • تاريخ الإغلاق: ${iss.closingDate}`}
                          </p>
                        </div>

                        {/* Inline Status Actions */}
                        <div className="flex items-center gap-1.5 shrink-0">
                          {iss.status !== 'Resolved' && (
                            <button
                              onClick={() => updateIssueStatus(iss.id, 'Resolved')}
                              className="px-2.5 py-1 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition"
                            >
                              ✓ تم الحل والإغلاق
                            </button>
                          )}
                          {iss.status !== 'Escalated' && (
                            <button
                              onClick={() => updateIssueStatus(iss.id, 'Escalated')}
                              className="px-2.5 py-1 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition"
                            >
                              🚨 تصعيد للإدارة
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Modal Footer */}
          <div className="px-6 py-4 bg-slate-100 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600">
            <span>
              نظام إدارة مراقبة الجودة المستقل (الرقابة → التقييم → تسجيل الملاحظات → متابعة الملاحظات → رفع التقارير للإدارة)
            </span>
            <button
              onClick={onClose}
              className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition"
            >
              إغلاق
            </button>
          </div>
        </div>
      </div>

      {/* Edit Client Modal */}
      <EditClientModal
        client={client}
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
      />

      {/* Screenshot Lightbox Modal */}
      <ImageLightboxModal
        isOpen={!!selectedScreenshot}
        onClose={() => setSelectedScreenshot(null)}
        imageUrl={selectedScreenshot?.url || null}
        imageTitle={selectedScreenshot?.title}
        clientName={selectedScreenshot?.clientName}
        date={selectedScreenshot?.date}
      />
    </>
  );
};
