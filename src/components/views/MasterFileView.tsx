import React, { useState, useMemo } from 'react';
import { useQc } from '../../context/QcContext';
import {
  Search,
  Filter,
  FileSpreadsheet,
  FileText,
  Plus,
  ArrowUpDown,
  ExternalLink,
  Layers,
  Building2,
  User,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  Download,
  Edit3,
} from 'lucide-react';
import { getScoreCategoryLabel, getRiskLevelLabel, getStatusLabel } from '../../utils/qcScoring';
import { exportMasterFileToExcel, exportToCsv } from '../../utils/excelExport';
import { exportMasterFileToPdf } from '../../utils/pdfExport';
import { Client } from '../../types';
import { EditClientModal } from '../EditClientModal';

interface MasterFileViewProps {
  onOpenNewClient: () => void;
}

export const MasterFileView: React.FC<MasterFileViewProps> = ({ onOpenNewClient }) => {
  const { clients, setSelectedClientId, deleteClient } = useQc();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCompany, setSelectedCompany] = useState<string>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedRisk, setSelectedRisk] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  const [sortField, setSortField] = useState<keyof Client>('qcScore');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  // Filtered & Sorted Clients
  const filteredClients = useMemo(() => {
    return clients
      .filter(c => {
        const clean = searchTerm.trim().toLowerCase();
        const matchesSearch =
          !clean ||
          c.clientNumber.toLowerCase().includes(clean) ||
          c.id.toLowerCase().includes(clean) ||
          c.name.toLowerCase().includes(clean) ||
          c.brandName.toLowerCase().includes(clean) ||
          c.projectManager.toLowerCase().includes(clean) ||
          c.company.toLowerCase().includes(clean);

        const matchesCompany = selectedCompany === 'all' || c.company === selectedCompany;
        const matchesCategory = selectedCategory === 'all' || c.scoreCategory === selectedCategory;
        const matchesRisk = selectedRisk === 'all' || c.riskLevel === selectedRisk;
        const matchesStatus = selectedStatus === 'all' || c.status === selectedStatus;

        return matchesSearch && matchesCompany && matchesCategory && matchesRisk && matchesStatus;
      })
      .sort((a, b) => {
        let valA = a[sortField];
        let valB = b[sortField];

        if (typeof valA === 'string') {
          return sortOrder === 'asc'
            ? (valA as string).localeCompare(valB as string)
            : (valB as string).localeCompare(valA as string);
        }

        valA = Number(valA) || 0;
        valB = Number(valB) || 0;
        return sortOrder === 'asc' ? (valA as number) - (valB as number) : (valB as number) - (valA as number);
      });
  }, [clients, searchTerm, selectedCompany, selectedCategory, selectedRisk, selectedStatus, sortField, sortOrder]);

  const handleSort = (field: keyof Client) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const companiesList = Array.from(new Set(clients.map(c => c.company)));

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-md bg-emerald-100 text-emerald-800 border border-emerald-300">
              Master QC File
            </span>
            <h1 className="text-xl font-black text-slate-900">
              ملف الـ Quality Control الرئيسي لجميع العملاء ({clients.length} عميل)
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            سجل موحد وشامل يحتوي على كافة بيانات التعاقد، المراجعات، تقييمات الجودة، الملاحظات المفتوحة والمغلقة، ومستوى الخطورة.
          </p>
        </div>

        {/* Buttons */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onOpenNewClient}
            className="flex items-center gap-1.5 px-4 py-2 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة عميل جديد</span>
          </button>

          <button
            onClick={() => exportMasterFileToPdf(filteredClients)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-rose-700 hover:bg-rose-800 text-white rounded-xl shadow-md transition"
            title="تصدير جدول العملاء والمشاريع كملف PDF"
          >
            <FileText className="w-4 h-4 text-rose-200" />
            <span>تصدير PDF</span>
          </button>

          <button
            onClick={() => exportMasterFileToExcel(filteredClients)}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-md transition"
            title="تصدير الجدول الحالي إلى إكسل بتنسيق رسمي"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>تصدير Excel (.xlsx)</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {/* Search Input */}
          <div className="relative lg:col-span-2">
            <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="بحث برقم العميل (101)، الاسم، البراند، PM..."
              className="w-full pr-10 pl-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            />
          </div>

          {/* Filter: Company */}
          <div>
            <select
              value={selectedCompany}
              onChange={e => setSelectedCompany(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="all">جميع الشركات وفرق التنفيذ</option>
              {companiesList.map(comp => (
                <option key={comp} value={comp}>
                  {comp}
                </option>
              ))}
            </select>
          </div>

          {/* Filter: Category */}
          <div>
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="all">جميع تصنيفات الجودة</option>
              <option value="excellent">🟢 ممتاز (90–100)</option>
              <option value="good">🟡 جيد (80–89)</option>
              <option value="needs_improvement">🟠 يحتاج تحسين (70–79)</option>
              <option value="critical">🔴 حرج (أقل من 70)</option>
            </select>
          </div>

          {/* Filter: Risk */}
          <div>
            <select
              value={selectedRisk}
              onChange={e => setSelectedRisk(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:outline-none"
            >
              <option value="all">جميع مستويات الخطورة</option>
              <option value="low">منخفض (Low)</option>
              <option value="medium">متوسط (Medium)</option>
              <option value="high">مرتفع (High)</option>
              <option value="critical">حرج جداً (Critical)</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900 text-white font-bold border-b border-slate-800">
                <th className="p-3.5 whitespace-nowrap text-center">رقم العميل</th>
                <th
                  onClick={() => handleSort('name')}
                  className="p-3.5 whitespace-nowrap cursor-pointer hover:bg-slate-800"
                >
                  <div className="flex items-center gap-1.5">
                    <span>اسم العميل والبراند</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="p-3.5 whitespace-nowrap">الشركة المسؤولة / PM</th>
                <th className="p-3.5 whitespace-nowrap">الخدمات المتعاقد عليها</th>
                <th className="p-3.5 whitespace-nowrap">فترة العقد</th>
                <th className="p-3.5 whitespace-nowrap text-center">آخر مراجعة QC</th>
                <th
                  onClick={() => handleSort('clientRating')}
                  className="p-3.5 whitespace-nowrap text-center cursor-pointer hover:bg-slate-800"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>رضا العميل</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th
                  onClick={() => handleSort('qcScore')}
                  className="p-3.5 whitespace-nowrap text-center cursor-pointer hover:bg-slate-800"
                >
                  <div className="flex items-center justify-center gap-1">
                    <span>تقييم الـ QC</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-400" />
                  </div>
                </th>
                <th className="p-3.5 whitespace-nowrap text-center">ملاحظات (مفتوحة / مغلقة)</th>
                <th className="p-3.5 whitespace-nowrap text-center">مستوى الخطورة</th>
                <th className="p-3.5 whitespace-nowrap">الحالة النهائية للمشروع</th>
                <th className="p-3.5 whitespace-nowrap text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 font-medium text-slate-800">
              {filteredClients.length === 0 ? (
                <tr>
                  <td colSpan={12} className="p-10 text-center text-slate-400 text-xs">
                    لا توجد نتائج مطابقة لمعايير البحث والفلترة.
                  </td>
                </tr>
              ) : (
                filteredClients.map(c => {
                  const cat = getScoreCategoryLabel(c.scoreCategory);
                  const risk = getRiskLevelLabel(c.riskLevel);
                  const status = getStatusLabel(c.status);

                  return (
                    <tr
                      key={c.id}
                      className="hover:bg-emerald-50/40 transition group cursor-pointer"
                      onClick={() => setSelectedClientId(c.id)}
                    >
                      {/* Client Number */}
                      <td className="p-3.5 text-center font-mono font-black text-slate-900">
                        <span className="px-2.5 py-1 rounded-lg bg-slate-100 group-hover:bg-emerald-600 group-hover:text-white transition">
                          {c.clientNumber}
                        </span>
                      </td>

                      {/* Name & Brand */}
                      <td className="p-3.5">
                        <div className="font-bold text-slate-900">{c.name}</div>
                        <div className="text-[11px] text-slate-400">{c.brandName}</div>
                      </td>

                      {/* Company & PM */}
                      <td className="p-3.5">
                        <div className="font-semibold text-slate-800">{c.company}</div>
                        <div className="text-[11px] text-slate-500">PM: {c.projectManager}</div>
                      </td>

                      {/* Services */}
                      <td className="p-3.5 max-w-[200px]">
                        <div className="truncate text-[11px] text-slate-600" title={c.contractedServices.join(', ')}>
                          {c.contractedServices.slice(0, 2).join('، ')}
                          {c.contractedServices.length > 2 && ` (+${c.contractedServices.length - 2})`}
                        </div>
                      </td>

                      {/* Dates */}
                      <td className="p-3.5 whitespace-nowrap text-[11px] text-slate-500">
                        <div>من: {c.startDate}</div>
                        <div>إلى: {c.endDate}</div>
                      </td>

                      {/* Last QC */}
                      <td className="p-3.5 text-center whitespace-nowrap text-[11px] text-slate-600">
                        <div>{c.lastQcReviewDate}</div>
                        <div className="text-[10px] text-slate-400">تواصل: {c.lastClientContactDate}</div>
                      </td>

                      {/* Client Rating */}
                      <td className="p-3.5 text-center">
                        <span className="font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                          {c.clientRating}/10
                        </span>
                      </td>

                      {/* QC Score */}
                      <td className="p-3.5 text-center">
                        <div className="flex flex-col items-center">
                          <span className={`px-2 py-0.5 rounded text-xs font-black ${cat.badgeClass} border`}>
                            {c.qcScore}
                          </span>
                          <span className="text-[10px] text-slate-400 mt-0.5">{cat.label}</span>
                        </div>
                      </td>

                      {/* Issues Count */}
                      <td className="p-3.5 text-center whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1 text-[11px]">
                          <span
                            className={`font-bold px-1.5 py-0.5 rounded ${
                              c.openIssuesCount > 0 ? 'bg-rose-100 text-rose-700 font-bold' : 'text-slate-500'
                            }`}
                          >
                            {c.openIssuesCount} مفتوحة
                          </span>
                          <span className="text-slate-300">/</span>
                          <span className="text-emerald-700 font-semibold">{c.closedIssuesCount} مغلقة</span>
                        </div>
                        {c.repeatIssuesCount > 0 && (
                          <span className="text-[10px] text-rose-600 font-bold block mt-0.5">
                            🔄 {c.repeatIssuesCount} متكررة
                          </span>
                        )}
                      </td>

                      {/* Risk Level */}
                      <td className="p-3.5 text-center whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${risk.badgeClass} border`}>
                          {risk.label}
                        </span>
                      </td>

                      {/* Final State */}
                      <td className="p-3.5 max-w-[180px]">
                        <span className="text-[11px] text-slate-700 truncate block" title={c.finalState}>
                          {c.finalState}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="p-3.5 text-center whitespace-nowrap" onClick={e => e.stopPropagation()}>
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setEditingClient(c)}
                            className="p-1.5 text-indigo-700 hover:bg-indigo-100 rounded-lg transition"
                            title="تعديل بيانات العميل"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setSelectedClientId(c.id)}
                            className="p-1.5 text-emerald-700 hover:bg-emerald-100 rounded-lg transition"
                            title="عرض الباكجراوند والريفرنس والواتساب"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => {
                              if (window.confirm(`هل أنت متأكد من حذف العميل ${c.name}؟`)) {
                                deleteClient(c.id);
                              }
                            }}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg transition"
                            title="حذف"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer Summary */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between text-xs text-slate-500 gap-2">
          <span>
            عرض {filteredClients.length} من أصل {clients.length} عميل في ملف الـ QC
          </span>
          <span>
            انقر على أي صف لفتح بطاقة العميل الشاملة (360° Dossier & Reference) وسجل الواتساب
          </span>
        </div>
      </div>

      {/* Edit Client Modal */}
      <EditClientModal
        client={editingClient}
        isOpen={!!editingClient}
        onClose={() => setEditingClient(null)}
      />
    </div>
  );
};
