import React from 'react';
import { useQc } from '../../context/QcContext';
import {
  FileSpreadsheet,
  FileText,
  Printer,
  ShieldAlert,
  Award,
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  Building2,
  Calendar,
  Sparkles,
  ExternalLink,
  Download,
} from 'lucide-react';
import { exportWeeklyReportToExcel } from '../../utils/excelExport';
import { exportWeeklyReportToPdf } from '../../utils/pdfExport';
import { getScoreCategoryLabel, getRiskLevelLabel, getSeverityLabel } from '../../utils/qcScoring';

export const WeeklyReportView: React.FC = () => {
  const { clients, issues, setSelectedClientId } = useQc();

  const compliantClients = clients.filter(c => c.scoreCategory === 'excellent');
  const delayedOrProblemClients = clients.filter(c => c.scoreCategory === 'needs_improvement' || c.scoreCategory === 'critical');
  const criticalImmediateIssues = issues.filter(i => (i.severity === 'Critical' || i.severity === 'High') && i.status !== 'Resolved');
  const resolvedIssues = issues.filter(i => i.status === 'Resolved');
  const repeatUnresolvedIssues = issues.filter(i => i.isRepeatIssue && i.status !== 'Resolved');

  const avgScore = (clients.reduce((acc, c) => acc + c.qcScore, 0) / clients.length).toFixed(1);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 animate-fadeIn max-w-6xl mx-auto print:p-0">
      {/* Report Action Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-md bg-blue-100 text-blue-800 border border-blue-300">
              Executive Weekly Report
            </span>
            <h1 className="text-xl font-black text-slate-900">
              التقرير الرقابي الأسبوعي المرفوع للإدارة التنفيذية
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            صادر عن إدارة مراقبة الجودة (Quality Control System)
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => exportWeeklyReportToPdf(clients, issues)}
            className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md transition"
            title="تحميل التقرير كملف PDF رسمي"
          >
            <FileText className="w-4 h-4 text-rose-100" />
            <span>تصدير PDF (رسمي)</span>
          </button>

          <button
            onClick={() => exportWeeklyReportToExcel(clients, issues)}
            className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md transition"
            title="تصدير بيانات التقرير إلى ملف Excel"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>تصدير Excel (.xlsx)</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-md transition"
          >
            <Printer className="w-4 h-4" />
            <span>طباعة</span>
          </button>
        </div>
      </div>

      {/* Official Report Document Paper Style */}
      <div className="bg-white rounded-3xl p-8 sm:p-12 border border-slate-200 shadow-lg space-y-8 print:border-none print:shadow-none print:p-0">
        {/* Document Header */}
        <div className="border-b-2 border-slate-900 pb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <Sparkles className="w-4 h-4" />
              إدارة مراقبة الجودة المستقلة
            </div>
            <h2 className="text-2xl font-black text-slate-900 mt-1">
              تقرير مراقبة الجودة الأسبوعي الشامل (Weekly QC Executive Report)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              الفترة: الأسبوع الحالي • عدد المشاريع المفحوصة: {clients.length} عميل
            </p>
          </div>

          <div className="text-left bg-slate-50 p-3 rounded-2xl border border-slate-200 text-xs">
            <div><strong>تاريخ الإصدار:</strong> {new Date().toLocaleDateString('ar-SA')}</div>
            <div><strong>المسؤول:</strong> مدير مراقبة الجودة</div>
            <div><strong>الجهة المستلمة:</strong> الإدارة التنفيذية</div>
          </div>
        </div>

        {/* 1. Executive Summary & KPIs */}
        <div className="space-y-3">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2 border-r-4 border-slate-900 pr-2">
            1. نظرة عامة على أداء ومؤشرات جودة جميع المشاريع
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            تمت مراجعة ومتابعة كافة المشاريع النشطة البالغ عددها <strong>{clients.length} عميل</strong>، وبلغ متوسط مؤشر الجودة العام <strong>{avgScore}/100</strong>. تم رصد استقرار في أداء معظم الفرق مع وجود بعض الحالات التي تستدعي تدخلاً لتفادي تأخير التسليمات.
          </p>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center pt-2">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-[11px] text-slate-500 block">إجمالي العملاء</span>
              <strong className="text-lg font-black text-slate-900">{clients.length}</strong>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <span className="text-[11px] text-emerald-800 block">مشاريع نموذجية (ممتاز)</span>
              <strong className="text-lg font-black text-emerald-700">{compliantClients.length}</strong>
            </div>
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200">
              <span className="text-[11px] text-amber-800 block">مشاريع تحت الملاحظة</span>
              <strong className="text-lg font-black text-amber-700">{delayedOrProblemClients.length}</strong>
            </div>
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200">
              <span className="text-[11px] text-rose-800 block">حالات حرجة تتطلب تدخلاً</span>
              <strong className="text-lg font-black text-rose-700">{criticalImmediateIssues.length}</strong>
            </div>
          </div>
        </div>

        {/* 2. Critical Issues Requiring Immediate Management Intervention */}
        {criticalImmediateIssues.length > 0 && (
          <div className="space-y-3 p-5 rounded-2xl bg-rose-50/80 border-2 border-rose-400">
            <h3 className="text-sm font-black text-rose-950 flex items-center gap-2">
              <ShieldAlert className="w-5 h-5 text-rose-600" />
              10. المشاكل والشكاوى الحرجة التي تتطلب تدخلاً إدارياً فورياً
            </h3>
            <p className="text-xs text-rose-900 leading-relaxed">
              توصي إدارة مراقبة الجودة باتخاذ إجراء تنفيذي عاجل لمعالجة هذه الحالات لتجنب إلغاء العقود:
            </p>

            <div className="space-y-2">
              {criticalImmediateIssues.map(issue => (
                <div key={issue.id} className="p-3.5 bg-white rounded-xl border border-rose-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <strong className="text-xs text-rose-900 font-black">{issue.clientName}</strong>
                      <span className="px-2 py-0.5 text-[10px] font-bold rounded bg-rose-100 text-rose-800">
                        {issue.severity}
                      </span>
                      <span className="text-[10px] text-slate-500">({issue.company})</span>
                    </div>
                    <p className="text-xs text-slate-700 mt-1">{issue.issue}</p>
                  </div>
                  <span className="text-xs text-slate-500 shrink-0 font-semibold">
                    المسؤول: {issue.responsibleParty}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Compliant & Top Performing Clients */}
        <div className="space-y-3">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2 border-r-4 border-emerald-600 pr-2">
            2. قائمة العملاء الملتزمين بالمواعيد والخطة (Top Performers - Excellent)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {compliantClients.slice(0, 9).map(c => (
              <div key={c.id} className="p-3 bg-emerald-50/40 rounded-xl border border-emerald-200 flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-xs text-slate-900">{c.name}</h4>
                  <span className="text-[10px] text-slate-500">{c.company}</span>
                </div>
                <div className="text-left">
                  <span className="text-xs font-black text-emerald-700">{c.qcScore}/100</span>
                  <span className="text-[10px] text-emerald-600 block">رضا: {c.clientRating}/10</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 4. Clients Facing Delays / Issues */}
        <div className="space-y-3">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2 border-r-4 border-amber-500 pr-2">
            3. قائمة المشاريع التي تواجه ملاحظات أو تأخيرات (Attention Needed)
          </h3>
          <div className="space-y-2">
            {delayedOrProblemClients.map(c => (
              <div key={c.id} className="p-3.5 bg-amber-50/40 rounded-xl border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <strong className="text-xs text-slate-900 font-bold">[{c.clientNumber}] {c.name}</strong>
                    <span className="text-[10px] text-slate-500">({c.company} • PM: {c.projectManager})</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{c.finalState}</p>
                </div>
                <div className="text-left shrink-0">
                  <span className="text-xs font-bold text-amber-800">تقييم QC: {c.qcScore}/100</span>
                  <span className="text-[10px] text-rose-600 block">ملاحظات مفتوحة: {c.openIssuesCount}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 5. Repeat & Unresolved Issues */}
        {repeatUnresolvedIssues.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-2 border-r-4 border-rose-600 pr-2">
              6. الملاحظات المتكررة التي لم تُعالج من فرق التنفيذ (Repeat Issues)
            </h3>
            <div className="space-y-2">
              {repeatUnresolvedIssues.map(issue => (
                <div key={issue.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-slate-900">{issue.clientName} - {issue.issue}</div>
                    <div className="text-[10px] text-slate-500">الجهة المسؤولة: {issue.responsibleParty}</div>
                  </div>
                  <span className="px-2 py-1 bg-rose-100 text-rose-800 text-[10px] font-black rounded-lg">
                    تكرار رصد المشكلة
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 6. Strategic Recommendations */}
        <div className="space-y-3 bg-slate-50 p-5 rounded-2xl border border-slate-200">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider">
            9. التوصيات المقترحة من إدارة مراقبة الجودة لتحسين الأداء
          </h3>
          <ul className="space-y-2 text-xs text-slate-700 leading-relaxed list-disc list-inside">
            <li>
              <strong>التشديد على مراجعة المحتوى والتصاميم قبل الإرسال للعميل:</strong> لوحظ تكرار طلب التعديلات اللغوية في شركتين.
            </li>
            <li>
              <strong>الالتزام بتسليم جدول النشر الشهري قبل بداية الشهر بـ 5 أيام عمل:</strong> لضمان أخذ موافقة العميل دون انقطاع الحسابات.
            </li>
            <li>
              <strong>عقد اجتماع تنسيقي فوري بين مديري المشاريع وفرق الحملات الإعلانية:</strong> لمعالجة الحملات التي لم تحقق مستهدف الـ ROAS.
            </li>
            <li>
              <strong>متابعة قناة الواتساب المستقلة أسبوعياً:</strong> للتأكد من رصد أي ملاحظة ومعالجتها خلال 24 ساعة كحد أقصى.
            </li>
          </ul>
        </div>

        {/* Signature & Stamp */}
        <div className="pt-8 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 text-xs text-slate-600">
          <div>
            <strong>إعداد وتوثيق:</strong>
            <p className="font-bold text-slate-900 text-sm mt-1">مدير مراقبة الجودة (Quality Control Manager)</p>
            <p className="text-[11px] text-slate-400">إدارة مستقلة ومباشرة</p>
          </div>

          <div className="text-left sm:text-right">
            <strong>اعتماد الإدارة التنفيذية:</strong>
            <div className="h-10 mt-2 border-b border-dashed border-slate-400 w-48" />
          </div>
        </div>
      </div>
    </div>
  );
};
