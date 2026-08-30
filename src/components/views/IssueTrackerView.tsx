import React, { useState } from 'react';
import { useQc } from '../../context/QcContext';
import {
  AlertTriangle,
  Plus,
  Search,
  Filter,
  FileSpreadsheet,
  FileText,
  CheckCircle2,
  Clock,
  ShieldAlert,
  ExternalLink,
  RotateCcw,
} from 'lucide-react';
import { IssueSeverity, IssueStatus, QcIssue } from '../../types';
import { getSeverityLabel, getStatusLabel } from '../../utils/qcScoring';
import { exportIssuesToExcel } from '../../utils/excelExport';
import { exportIssuesToPdf } from '../../utils/pdfExport';

interface IssueTrackerViewProps {
  onOpenNewIssue: () => void;
}

export const IssueTrackerView: React.FC<IssueTrackerViewProps> = ({ onOpenNewIssue }) => {
  const { issues, updateIssueStatus, setSelectedClientId } = useQc();

  const [searchTerm, setSearchTerm] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [repeatOnly, setRepeatOnly] = useState(false);

  const filteredIssues = issues.filter(issue => {
    const clean = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !clean ||
      issue.clientName.toLowerCase().includes(clean) ||
      issue.issue.toLowerCase().includes(clean) ||
      issue.responsibleParty.toLowerCase().includes(clean) ||
      issue.company.toLowerCase().includes(clean);

    const matchesSeverity = severityFilter === 'all' || issue.severity === severityFilter;
    const matchesStatus = statusFilter === 'all' || issue.status === statusFilter;
    const matchesRepeat = !repeatOnly || issue.isRepeatIssue;

    return matchesSearch && matchesSeverity && matchesStatus && matchesRepeat;
  });

  const openCount = issues.filter(i => i.status === 'Open').length;
  const inProgressCount = issues.filter(i => i.status === 'In Progress').length;
  const criticalCount = issues.filter(i => i.severity === 'Critical' && i.status !== 'Resolved').length;
  const resolvedCount = issues.filter(i => i.status === 'Resolved').length;

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-md bg-rose-100 text-rose-800 border border-rose-300">
              Issue Tracker
            </span>
            <h1 className="text-xl font-black text-slate-900">
              سجل الملاحظات والمشاكل المركزي ({issues.length} مشكلة مسجلة)
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            رصد وتصنيف المشاكل وتحديد مستوى الخطورة (Low, Medium, High, Critical) ومتابعة الإغلاق مع مديري المشاريع وفرق التنفيذ.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onOpenNewIssue}
            className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>تسجيل ملاحظة / مشكلة جديدة</span>
          </button>

          <button
            onClick={() => exportIssuesToPdf(filteredIssues)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold bg-rose-700 hover:bg-rose-800 text-white rounded-xl shadow-md transition"
            title="تصدير سجل الملاحظات الحالي كملف PDF"
          >
            <FileText className="w-4 h-4 text-rose-200" />
            <span>تصدير PDF</span>
          </button>

          <button
            onClick={() => exportIssuesToExcel(filteredIssues)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-md transition"
            title="تصدير سجل الملاحظات كملف Excel"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>تصدير Excel (.xlsx)</span>
          </button>
        </div>
      </div>

      {/* Quick Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-rose-900 block">حالات حرجة (Critical)</span>
            <span className="text-2xl font-black text-rose-700">{criticalCount}</span>
          </div>
          <ShieldAlert className="w-8 h-8 text-rose-400 opacity-80" />
        </div>

        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-amber-900 block">مفتوحة (Open)</span>
            <span className="text-2xl font-black text-amber-700">{openCount}</span>
          </div>
          <Clock className="w-8 h-8 text-amber-400 opacity-80" />
        </div>

        <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-blue-900 block">قيد المعالجة (In Progress)</span>
            <span className="text-2xl font-black text-blue-700">{inProgressCount}</span>
          </div>
          <RotateCcw className="w-8 h-8 text-blue-400 opacity-80" />
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-emerald-900 block">تم الحل والإغلاق</span>
            <span className="text-2xl font-black text-emerald-700">{resolvedCount}</span>
          </div>
          <CheckCircle2 className="w-8 h-8 text-emerald-400 opacity-80" />
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="بحث بوصف المشكلة، العميل، الشركة، أو الجهة المسؤولة..."
            className="w-full pr-10 pl-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white focus:ring-2 focus:ring-rose-500 focus:outline-none"
          />
        </div>

        <select
          value={severityFilter}
          onChange={e => setSeverityFilter(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
        >
          <option value="all">جميع مستويات الخطورة</option>
          <option value="Critical">🔴 حرج (Critical)</option>
          <option value="High">🟠 عالي (High)</option>
          <option value="Medium">🟡 متوسط (Medium)</option>
          <option value="Low">🟢 منخفض (Low)</option>
        </select>

        <select
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700"
        >
          <option value="all">جميع الحالات</option>
          <option value="Open">مفتوحة (Open)</option>
          <option value="In Progress">قيد المعالجة (In Progress)</option>
          <option value="Resolved">تم الحل (Resolved)</option>
          <option value="Escalated">مصعدة للإدارة (Escalated)</option>
        </select>

        <button
          type="button"
          onClick={() => setRepeatOnly(!repeatOnly)}
          className={`px-3 py-2 rounded-xl text-xs font-semibold border transition ${
            repeatOnly
              ? 'bg-rose-600 text-white border-rose-600'
              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
          }`}
        >
          🔄 ملاحظات متكررة فقط
        </button>
      </div>

      {/* Issues Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900 text-white font-bold">
                <th className="p-3.5 whitespace-nowrap">العميل المعني</th>
                <th className="p-3.5 whitespace-nowrap">تاريخ الرصد</th>
                <th className="p-3.5 min-w-[280px]">وصف الملاحظة / المشكلة</th>
                <th className="p-3.5 whitespace-nowrap text-center">مستوى الخطورة</th>
                <th className="p-3.5 whitespace-nowrap">الجهة المسؤولة</th>
                <th className="p-3.5 whitespace-nowrap text-center">الحالة الحالية</th>
                <th className="p-3.5 whitespace-nowrap text-center">تحديث الحالة</th>
                <th className="p-3.5 whitespace-nowrap text-center">ملف العميل</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-medium text-slate-800">
              {filteredIssues.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 text-xs">
                    لا توجد ملاحظات تطابق معايير البحث والفلترة.
                  </td>
                </tr>
              ) : (
                filteredIssues.map(issue => {
                  const sev = getSeverityLabel(issue.severity);
                  const stat = getStatusLabel(issue.status);

                  return (
                    <tr key={issue.id} className="hover:bg-slate-50 transition">
                      {/* Client */}
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{issue.clientName}</div>
                        <div className="text-[11px] text-slate-500">{issue.company}</div>
                      </td>

                      {/* Date */}
                      <td className="p-3.5 whitespace-nowrap text-[11px] text-slate-500">
                        {issue.date}
                      </td>

                      {/* Issue Description */}
                      <td className="p-3.5">
                        <div className="text-slate-900 leading-relaxed font-semibold">
                          {issue.issue}
                        </div>
                        {issue.isRepeatIssue && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded bg-rose-100 text-rose-800 text-[10px] font-black">
                            ⚠️ ملاحظة متكررة تؤثر على تقييم الشركة
                          </span>
                        )}
                        {issue.rootCause && (
                          <div className="text-[11px] text-slate-500 mt-1">
                            <strong>السبب الجذري:</strong> {issue.rootCause}
                          </div>
                        )}
                      </td>

                      {/* Severity */}
                      <td className="p-3.5 text-center whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${sev.badgeClass} border`}>
                          {sev.label}
                        </span>
                      </td>

                      {/* Responsible */}
                      <td className="p-3.5 whitespace-nowrap text-slate-700 font-medium">
                        {issue.responsibleParty}
                      </td>

                      {/* Current Status */}
                      <td className="p-3.5 text-center whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-lg text-[10px] font-bold ${stat.badgeClass} border`}>
                          {stat.label}
                        </span>
                      </td>

                      {/* Update Status Dropdown */}
                      <td className="p-3.5 text-center whitespace-nowrap">
                        <select
                          value={issue.status}
                          onChange={e => updateIssueStatus(issue.id, e.target.value as IssueStatus)}
                          className="px-2 py-1 bg-slate-100 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 focus:bg-white focus:outline-none focus:ring-1 focus:ring-rose-500"
                        >
                          <option value="Open">Open (مفتوحة)</option>
                          <option value="In Progress">In Progress (قيد المعالجة)</option>
                          <option value="Resolved">Resolved (تم الحل)</option>
                          <option value="Escalated">Escalated (مصعدة للإدارة)</option>
                        </select>
                      </td>

                      {/* Link to Dossier */}
                      <td className="p-3.5 text-center whitespace-nowrap">
                        <button
                          onClick={() => setSelectedClientId(issue.clientId)}
                          className="p-1.5 text-slate-500 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition"
                          title="عرض ملف العميل"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
