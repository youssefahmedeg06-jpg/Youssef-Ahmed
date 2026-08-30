import React, { useState } from 'react';
import { useQc } from '../../context/QcContext';
import {
  Users,
  Award,
  AlertTriangle,
  MessageCircle,
  TrendingDown,
  TrendingUp,
  ShieldAlert,
  Search,
  Plus,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Layers,
  Building2,
} from 'lucide-react';
import { getScoreCategoryLabel, getRiskLevelLabel, getSeverityLabel, getStatusLabel } from '../../utils/qcScoring';
import { exportMasterFileToExcel, exportWeeklyReportToExcel } from '../../utils/excelExport';
import { exportWeeklyReportToPdf, exportMasterFileToPdf } from '../../utils/pdfExport';

interface DashboardViewProps {
  onOpenNewClient: () => void;
  onOpenNewFeedback: (clientId?: string) => void;
  onOpenNewIssue: (clientId?: string) => void;
  onOpenNewAudit: (clientId?: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  onOpenNewClient,
  onOpenNewFeedback,
  onOpenNewIssue,
  onOpenNewAudit,
}) => {
  const {
    clients,
    issues,
    feedbacks,
    setSelectedClientId,
    setActiveView,
    companyMetrics,
    getClientByIdOrNumber,
  } = useQc();

  const [quickSearch, setQuickSearch] = useState('');
  const [searchError, setSearchError] = useState(false);

  // KPIs
  const totalClients = clients.length;
  const avgQcScoreNum = totalClients > 0
    ? Math.round(clients.reduce((acc, c) => acc + c.qcScore, 0) / totalClients)
    : 0;
  const avgQcScore = avgQcScoreNum.toString();
  const openIssuesCount = issues.filter(i => i.status !== 'Resolved').length;
  const criticalIssuesCount = issues.filter(
    i => (i.severity === 'Critical' || i.severity === 'High') && i.status !== 'Resolved'
  ).length;
  const repeatIssuesCount = issues.filter(i => i.isRepeatIssue && i.status !== 'Resolved').length;

  const scoreDropClients = clients.filter(c => c.qcScore < c.previousScore);
  const criticalClients = clients.filter(c => c.scoreCategory === 'critical' || c.riskLevel === 'critical');
  const excellentClients = clients.filter(c => c.scoreCategory === 'excellent');
  const goodClients = clients.filter(c => c.scoreCategory === 'good');
  const needsImprovementClients = clients.filter(c => c.scoreCategory === 'needs_improvement');

  // Featured reference client for preview
  const sampleClient = clients[0] || null;

  // Handle Quick Client Number / Code Lookup
  const handleQuickLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickSearch.trim()) return;

    const found = getClientByIdOrNumber(quickSearch);
    if (found) {
      setSearchError(false);
      setSelectedClientId(found.id);
    } else {
      setSearchError(true);
      setTimeout(() => setSearchError(false), 3000);
    }
  };

  // Radial Gauge Calculation
  const strokeDasharray = 364;
  const strokeDashoffset = strokeDasharray - (strokeDasharray * (avgQcScoreNum / 100));

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Bento Header & Action Bar */}
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-emerald-600" />
              لوحة المراقبة الشاملة (Bento Grid)
            </span>
            <span className="text-xs text-gray-500 font-medium">30 عميلاً نشطاً</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-gray-900 tracking-tight">
            نظام المراقبة والتقييم الرقابي الأسبوعي
          </h2>
          <p className="text-xs text-gray-500 mt-1 max-w-2xl leading-relaxed">
            المراقبة والتقييم الدوري الشامل لضمان جودة المخرجات، الالتزام بالمواعيد، وقياس رضا العملاء عبر الواتساب.
          </p>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={() => exportWeeklyReportToPdf(clients, issues)}
            className="bg-rose-600 hover:bg-rose-700 text-white px-3.5 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 shadow-xs transition"
            title="تصدير تقرير الإدارة الرقابي بصيغة PDF"
          >
            <FileText className="w-4 h-4 text-rose-100" />
            <span>تصدير PDF</span>
          </button>
          <button
            onClick={() => exportMasterFileToExcel(clients)}
            className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-xs transition"
            title="تصدير ملف الـ QC الرئيسي بصيغة Excel"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>تصدير Excel (.xlsx)</span>
          </button>
          <button
            onClick={() => setActiveView('weeklyReport')}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition border border-gray-200"
          >
            <span>تقرير الإدارة الأسبوعي</span>
          </button>
        </div>
      </div>

      {/* Bento Fast Search & Quick Select Strip */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl shadow-sm border border-gray-200">
        <form onSubmit={handleQuickLookup} className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={quickSearch}
              onChange={e => {
                setQuickSearch(e.target.value);
                setSearchError(false);
              }}
              placeholder="ابحث برقم العميل (مثال: 101، 103، 108، 115) لعرض ملفه التقييمي الشامل فوراً..."
              className="w-full pr-10 pl-4 py-2.5 bg-gray-50 hover:bg-gray-100/70 focus:bg-white text-gray-800 placeholder-gray-400 rounded-xl text-xs sm:text-sm font-medium border border-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-xs transition flex items-center justify-center gap-2 shrink-0"
          >
            <Search className="w-4 h-4" />
            <span>عرض ملف العميل</span>
          </button>
        </form>

        {searchError && (
          <p className="text-xs text-rose-600 font-semibold mt-2">
            ⚠️ لم يتم العثور على عميل بهذا الرقم. جرب كتابة رقم بين 101 و 130.
          </p>
        )}

        {/* Quick Chips for testing */}
        <div className="flex items-center gap-2 mt-3 flex-wrap text-xs text-gray-500">
          <span className="text-gray-400 font-medium text-[11px]">عملاء مميزون:</span>
          {[
            { num: '101', label: '101 - المروج (ممتاز 94)' },
            { num: '103', label: '103 - وصلها (حرج 62)' },
            { num: '108', label: '108 - ابتسامة (ممتاز 96)' },
            { num: '117', label: '117 - برستيج (تحسين 74)' },
            { num: '129', label: '129 - بيوتي ليزر (حرج 64)' },
          ].map(item => (
            <button
              key={item.num}
              type="button"
              onClick={() => {
                const c = getClientByIdOrNumber(item.num);
                if (c) setSelectedClientId(c.id);
              }}
              className="px-2.5 py-1 rounded-lg bg-gray-100 hover:bg-emerald-50 hover:text-emerald-700 text-gray-700 font-mono text-[11px] transition border border-gray-200"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      {/* Critical Alert Bento Banner */}
      {criticalIssuesCount > 0 && (
        <div className="bg-red-50 p-4 rounded-2xl border border-red-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
          <div className="flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse shrink-0"></span>
            <div>
              <h3 className="text-xs font-bold text-red-700 uppercase tracking-wider">
                تنبيهات حرجة تتطلب تدخلاً فورياً ({criticalIssuesCount})
              </h3>
              <p className="text-xs text-red-800 mt-0.5 leading-relaxed">
                تم رصد ملاحظات بمستوى خطورة عالي / حرج. يتم تصعيدها للإدارة مباشرة لتفادي فقدان العميل أو تعطل المشروع.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveView('issues')}
            className="px-3.5 py-1.5 text-xs font-bold bg-red-600 hover:bg-red-700 text-white rounded-xl shadow-xs transition whitespace-nowrap"
          >
            سجل الملاحظات الحرجة
          </button>
        </div>
      )}

      {/* Main 4-Widget Bento Metric Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">إجمالي العملاء</h3>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-gray-900">{totalClients}</span>
            <span className="text-[11px] text-emerald-600 font-bold">100% مغطى رقابياً</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">مشاريع وعقود العملاء المعتمدة</p>
        </div>

        {/* Metric 2 */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">متوسط تقييم الجودة</h3>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-emerald-600">{avgQcScore}</span>
            <span className="text-xs text-gray-400">/ 100</span>
          </div>
          <div className="flex items-center gap-1.5 mt-1 text-[11px] font-semibold text-emerald-700">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
            <span>المستوى العام: جيد جداً</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">الملاحظات المفتوحة</h3>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-gray-900">{openIssuesCount}</span>
            <span className="text-[11px] text-rose-600 font-bold">({repeatIssuesCount} متكررة)</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">متابعة المعالجة مع مديري المشاريع</p>
        </div>

        {/* Metric 4 */}
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">سجل الواتساب الموثق</h3>
            <div className="p-2 rounded-xl bg-teal-50 text-teal-600">
              <MessageCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-teal-600">{feedbacks.length}</span>
            <span className="text-xs text-gray-400">سكرين شوت</span>
          </div>
          <p className="text-[11px] text-gray-400 mt-1">قياس رضا العميل المستقل</p>
        </div>
      </div>

      {/* Signature 12-Column Bento Grid Section */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        {/* Left Column (Col-span 3) */}
        <div className="md:col-span-3 space-y-5 flex flex-col">
          {/* Bento Card 1: Sample Client Reference Dossier */}
          {sampleClient && (
            <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">بيانات العميل المرجعية</h3>
                <span className="bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-bold">نشط</span>
              </div>
              <div className="space-y-2.5">
                <div>
                  <p className="text-[10px] text-gray-400">اسم العميل ورقم الملف</p>
                  <p
                    onClick={() => setSelectedClientId(sampleClient.id)}
                    className="font-bold text-gray-800 text-sm hover:text-emerald-600 cursor-pointer transition flex items-center justify-between"
                  >
                    <span>{sampleClient.name}</span>
                    <span className="font-mono text-xs text-gray-400">#{sampleClient.clientNumber}</span>
                  </p>
                </div>
                <div className="flex justify-between text-xs pt-1 border-t border-gray-50">
                  <div>
                    <p className="text-[10px] text-gray-400">مدير المشروع</p>
                    <p className="font-medium text-gray-700 text-xs">{sampleClient.projectManager}</p>
                  </div>
                  <div className="text-left">
                    <p className="text-[10px] text-gray-400">شركة التنفيذ</p>
                    <p className="font-medium text-gray-700 text-xs">{sampleClient.company}</p>
                  </div>
                </div>
                <div className="pt-2 border-t border-gray-50">
                  <p className="text-[10px] text-gray-400 mb-1">الخدمات المتعاقد عليها</p>
                  <div className="flex flex-wrap gap-1">
                    {sampleClient.contractedServices.map((srv, sIdx) => (
                      <span key={sIdx} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-[10px] font-medium">
                        {srv}
                      </span>
                    ))}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedClientId(sampleClient.id)}
                  className="w-full mt-2 py-1.5 text-xs text-center font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition"
                >
                  فتح الباكجراوند والريفرنس (360°)
                </button>
              </div>
            </div>
          )}

          {/* Bento Card 2: Radial Gauge Overall Quality Score */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center relative overflow-hidden flex-1 min-h-[210px]">
            <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 self-start">
              معدل الجودة الإجمالي
            </h3>
            <div className="relative flex items-center justify-center w-32 h-32 my-auto">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="58"
                  stroke="currentColor"
                  strokeWidth="10"
                  fill="transparent"
                  className="text-gray-100"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="58"
                  stroke="currentColor"
                  strokeWidth="10"
                  fill="transparent"
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                  className="text-emerald-500 transition-all duration-1000"
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className="text-3xl font-black text-gray-800">{avgQcScore}</span>
                <span className="text-[10px] text-gray-400 font-semibold">ممتاز</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center Column (Col-span 6) */}
        <div className="md:col-span-6 space-y-5 flex flex-col">
          {/* Bento Card 3: 12-Item Checklist Summary */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                مراجعة الجودة وقائمة الفحص (Checklist Audit)
              </h3>
              <button
                onClick={() => setActiveView('checklist')}
                className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800"
              >
                عرض قائمة الـ 12 بنداً
              </button>
            </div>

            <div className="grid grid-cols-2 gap-x-6 gap-y-2.5 flex-1 text-xs">
              <div className="flex items-center justify-between border-b border-gray-50 pb-1.5">
                <span className="text-gray-700">الالتزام بالخطة الأسبوعية</span>
                <span className="text-emerald-600 font-bold">✓ مكتمل</span>
              </div>
              <div className="flex items-center justify-between border-b border-gray-50 pb-1.5">
                <span className="text-gray-700">جودة المحتوى والنصوص</span>
                <span className="text-emerald-600 font-bold">✓ مكتمل</span>
              </div>
              <div className="flex items-center justify-between border-b border-gray-50 pb-1.5">
                <span className="text-gray-700">الالتزام بالمواعيد والتسليم</span>
                <span className="text-amber-600 font-bold">⚠ يحتاج مراجعة</span>
              </div>
              <div className="flex items-center justify-between border-b border-gray-50 pb-1.5">
                <span className="text-gray-700">جودة التصاميم البصرية</span>
                <span className="text-emerald-600 font-bold">✓ مكتمل</span>
              </div>
              <div className="flex items-center justify-between border-b border-gray-50 pb-1.5">
                <span className="text-gray-700">الحملات الإعلانية والميزانية</span>
                <span className="text-emerald-600 font-bold">✓ مطابق</span>
              </div>
              <div className="flex items-center justify-between border-b border-gray-50 pb-1.5">
                <span className="text-gray-700">تقارير الأداء الشهرية</span>
                <span className="text-rose-600 font-bold">✖ مفقود</span>
              </div>
            </div>

            {/* QC Detailed Note Box */}
            <div className="mt-4 bg-gray-50 rounded-xl p-3.5 border border-gray-100 flex flex-col">
              <h4 className="text-[10px] font-bold text-gray-500 mb-1.5">ملاحظات مراقب الجودة بالتفصيل</h4>
              <p className="text-xs text-gray-600 leading-relaxed">
                يوجد التزام عالي في جودة المخرجات البصرية، ولكن لوحظ تكرار ملاحظات في تأخير تسليم تقرير نهاية الشهر لعملاء باقة Ads. تم رفع الملاحظة لمدير المشروع للتصحيح الفوري.
              </p>
            </div>
          </div>

          {/* Bento Card 4: Issue Tracker Mini-Table */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">
                متتبع المشاكل والملاحظات (Issue Tracker)
              </h3>
              <button
                onClick={() => setActiveView('issues')}
                className="text-[11px] font-bold text-emerald-700 hover:text-emerald-800"
              >
                عرض الكل ({issues.length})
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right">
                <thead>
                  <tr className="text-gray-400 border-b border-gray-100 text-[11px]">
                    <th className="pb-2 font-semibold">المشكلة</th>
                    <th className="pb-2 font-semibold">المسؤول</th>
                    <th className="pb-2 font-semibold">الخطورة</th>
                    <th className="pb-2 font-semibold text-left">الحالة</th>
                  </tr>
                </thead>
                <tbody className="text-gray-700 divide-y divide-gray-50">
                  {issues.slice(0, 3).map((iss, iIdx) => (
                    <tr key={iss.id || iIdx} className="hover:bg-gray-50/60 transition">
                      <td className="py-2.5 font-medium text-gray-900 max-w-[180px] truncate" title={iss.title}>
                        {iss.title}
                      </td>
                      <td className="py-2.5 text-gray-600">{iss.assignedTo}</td>
                      <td className="py-2.5">
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-bold border ${
                            iss.severity === 'Critical'
                              ? 'text-red-600 border-red-200 bg-red-50'
                              : iss.severity === 'High'
                              ? 'text-orange-600 border-orange-200 bg-orange-50'
                              : 'text-blue-600 border-blue-200 bg-blue-50'
                          }`}
                        >
                          {iss.severity}
                        </span>
                      </td>
                      <td className="py-2.5 text-left">
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                            iss.status === 'Resolved'
                              ? 'bg-emerald-100 text-emerald-800'
                              : iss.status === 'In Progress'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-gray-100 text-gray-700'
                          }`}
                        >
                          {getStatusLabel(iss.status).label}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right Column (Col-span 3) */}
        <div className="md:col-span-3 space-y-5 flex flex-col">
          {/* Bento Card 5: WhatsApp Screenshot Record Hub */}
          <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col h-full justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider">سجل تواصل الواتساب</h3>
                <span className="text-[10px] bg-teal-100 text-teal-800 px-2 py-0.5 rounded-full font-bold">
                  {feedbacks.length} سكرين شوت
                </span>
              </div>

              {/* Upload Dropzone Styled Box */}
              <div
                onClick={() => onOpenNewFeedback()}
                className="border-2 border-dashed border-gray-200 hover:border-emerald-500 rounded-xl flex flex-col items-center justify-center p-4 bg-gray-50 hover:bg-emerald-50/40 transition cursor-pointer text-center group"
              >
                <div className="p-2.5 rounded-full bg-white shadow-xs text-gray-400 group-hover:text-emerald-600 transition mb-2">
                  <MessageCircle className="w-5 h-5" />
                </div>
                <p className="text-[11px] text-gray-500 font-medium">ارفع سكرين شوت محادثة الواتساب لقياس رضا العميل</p>
                <span className="mt-3 bg-white border border-gray-200 text-gray-700 px-3 py-1.5 rounded-lg text-xs font-bold shadow-2xs group-hover:bg-emerald-600 group-hover:text-white group-hover:border-emerald-600 transition">
                  + تسجيل محادثة جديدة
                </span>
              </div>
            </div>

            {/* Satisfaction Bars */}
            <div className="mt-4 space-y-3 pt-3 border-t border-gray-100">
              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600 font-medium">معدل رضا العملاء</span>
                  <span className="font-bold text-emerald-600">9.2 / 10</span>
                </div>
                <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '92%' }}></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                  <span className="text-gray-600 font-medium">سرعة التجاوب والرد</span>
                  <span className="font-bold text-emerald-600">9.6 / 10</span>
                </div>
                <div className="w-full bg-gray-100 h-1.5 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-1.5 rounded-full" style={{ width: '96%' }}></div>
                </div>
              </div>

              <button
                onClick={() => setActiveView('whatsapp')}
                className="w-full text-center text-xs font-bold text-teal-700 bg-teal-50 hover:bg-teal-100 py-1.5 rounded-xl transition mt-2"
              >
                تصفح معرض سكرين شوت الواتساب
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quality Tier Breakdown Bento Cards */}
      <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h3 className="text-base font-black text-gray-900">
              توزيع تصنيف جودة العملاء (Quality Tier Distribution)
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              مبني على نظام التقييم المعتمد من 100 نقطة (المخرجات 30% + المواعيد 20% + الخطة 20% + الانتظام 15% + الملاحظات 10% + الرضا 5%)
            </p>
          </div>

          <button
            onClick={() => setActiveView('master')}
            className="text-xs font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
          >
            <span>عرض ملف الـ QC الرئيسي كاملاً</span>
            <ArrowRight className="w-3.5 h-3.5 rotate-180" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Tier 1 */}
          <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-black text-emerald-900">🟢 ممتاز (90–100)</span>
                <p className="text-[11px] text-emerald-700 mt-0.5">أداء عالي ورضا تام</p>
              </div>
              <span className="text-2xl font-black text-emerald-800">{excellentClients.length}</span>
            </div>
            <div className="w-full bg-emerald-200 rounded-full h-1.5 mt-3 overflow-hidden">
              <div
                className="bg-emerald-600 h-1.5 rounded-full"
                style={{ width: `${(excellentClients.length / totalClients) * 100}%` }}
              />
            </div>
            <span className="text-[11px] text-emerald-800 font-semibold mt-2">
              {Math.round((excellentClients.length / totalClients) * 100)}% من إجمالي العملاء
            </span>
          </div>

          {/* Tier 2 */}
          <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-black text-amber-900">🟡 جيد (80–89)</span>
                <p className="text-[11px] text-amber-700 mt-0.5">مستقر مع ملاحظات طفيفة</p>
              </div>
              <span className="text-2xl font-black text-amber-800">{goodClients.length}</span>
            </div>
            <div className="w-full bg-amber-200 rounded-full h-1.5 mt-3 overflow-hidden">
              <div
                className="bg-amber-500 h-1.5 rounded-full"
                style={{ width: `${(goodClients.length / totalClients) * 100}%` }}
              />
            </div>
            <span className="text-[11px] text-amber-800 font-semibold mt-2">
              {Math.round((goodClients.length / totalClients) * 100)}% من إجمالي العملاء
            </span>
          </div>

          {/* Tier 3 */}
          <div className="p-4 rounded-2xl bg-orange-50/60 border border-orange-200 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-black text-orange-900">🟠 يحتاج تحسين (70–79)</span>
                <p className="text-[11px] text-orange-700 mt-0.5">تأخيرات وملاحظات قيد المعالجة</p>
              </div>
              <span className="text-2xl font-black text-orange-800">{needsImprovementClients.length}</span>
            </div>
            <div className="w-full bg-orange-200 rounded-full h-1.5 mt-3 overflow-hidden">
              <div
                className="bg-orange-500 h-1.5 rounded-full"
                style={{ width: `${(needsImprovementClients.length / totalClients) * 100}%` }}
              />
            </div>
            <span className="text-[11px] text-orange-800 font-semibold mt-2">
              {Math.round((needsImprovementClients.length / totalClients) * 100)}% من إجمالي العملاء
            </span>
          </div>

          {/* Tier 4 */}
          <div className="p-4 rounded-2xl bg-rose-50/70 border border-rose-300 flex flex-col justify-between">
            <div className="flex justify-between items-start">
              <div>
                <span className="text-xs font-black text-rose-900">🔴 حرج (أقل من 70)</span>
                <p className="text-[11px] text-rose-700 mt-0.5">مهدد بالخسارة وتدخل إداري</p>
              </div>
              <span className="text-2xl font-black text-rose-700">{criticalClients.length}</span>
            </div>
            <div className="w-full bg-rose-200 rounded-full h-1.5 mt-3 overflow-hidden">
              <div
                className="bg-rose-600 h-1.5 rounded-full"
                style={{ width: `${(criticalClients.length / totalClients) * 100}%` }}
              />
            </div>
            <span className="text-[11px] text-rose-800 font-semibold mt-2">
              {Math.round((criticalClients.length / totalClients) * 100)}% تتطلب تصعيداً عاجلاً
            </span>
          </div>
        </div>
      </div>

      {/* Two-Column Bento Grid: Score Drops & Critical Clients + Company Performance Scorecard */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Score Drops & Critical Clients */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-gray-900 text-sm flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-rose-600" />
              العملاء الأكثر حاجة للمتابعة وانخفاض التقييم ({scoreDropClients.length + criticalClients.length})
            </h3>
            <span className="text-xs text-gray-400">تحديث أسبوعي</span>
          </div>

          <div className="space-y-2.5">
            {[...criticalClients, ...scoreDropClients]
              .slice(0, 5)
              .map((c, idx) => {
                const cat = getScoreCategoryLabel(c.scoreCategory);
                const r = getRiskLevelLabel(c.riskLevel);

                return (
                  <div
                    key={`${c.id}-${idx}`}
                    onClick={() => setSelectedClientId(c.id)}
                    className="p-3.5 rounded-xl bg-gray-50 hover:bg-emerald-50/60 border border-gray-200 transition cursor-pointer flex items-center justify-between gap-3 group"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gray-200 flex items-center justify-center font-mono font-bold text-xs text-gray-700 group-hover:bg-emerald-600 group-hover:text-white transition">
                        {c.clientNumber}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-bold text-gray-900 text-xs">{c.name}</h4>
                          <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${r.badgeClass}`}>
                            {r.label}
                          </span>
                        </div>
                        <p className="text-[11px] text-gray-500 mt-0.5">
                          {c.company} • PM: {c.projectManager}
                        </p>
                      </div>
                    </div>

                    <div className="text-left shrink-0">
                      <span className={`text-base font-black ${cat.textClass}`}>
                        {c.qcScore} <span className="text-[10px] text-gray-400 font-normal">/100</span>
                      </span>
                      <span className="text-[10px] text-gray-400 block font-medium">
                        ملاحظات: {c.openIssuesCount}
                      </span>
                    </div>
                  </div>
                );
              })}
          </div>
        </div>

        {/* Execution Companies Performance */}
        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-gray-900 text-sm flex items-center gap-2">
              <Building2 className="w-4 h-4 text-emerald-600" />
              أداء شركات وفرق التنفيذ بالأرقام (Company Quality Report)
            </h3>
            <button
              onClick={() => setActiveView('companies')}
              className="text-xs font-bold text-emerald-700 hover:text-emerald-800"
            >
              عرض التقرير الكامل
            </button>
          </div>

          <div className="space-y-3">
            {companyMetrics.map(comp => (
              <div
                key={comp.companyName}
                className="p-4 rounded-xl bg-gray-50 border border-gray-200 flex flex-col justify-between gap-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-gray-900 text-xs">{comp.companyName}</span>
                  <span className="text-sm font-black text-emerald-700">
                    {comp.avgQcScore} / 100
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2 text-center text-[10px] text-gray-600 bg-white p-2 rounded-lg border border-gray-100">
                  <div>
                    <span className="text-gray-400 block">العملاء</span>
                    <strong className="text-gray-800 text-xs">{comp.clientCount}</strong>
                  </div>
                  <div>
                    <span className="text-gray-400 block">الملاحظات</span>
                    <strong className="text-gray-800 text-xs">{comp.totalIssues}</strong>
                  </div>
                  <div>
                    <span className="text-gray-400 block">المتكررة</span>
                    <strong className={`text-xs ${comp.repeatIssuesCount > 0 ? 'text-rose-600' : 'text-gray-800'}`}>
                      {comp.repeatIssuesCount}
                    </strong>
                  </div>
                  <div>
                    <span className="text-gray-400 block">نسبة الإغلاق</span>
                    <strong className="text-emerald-700 text-xs">{comp.resolutionRatePercent}%</strong>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
