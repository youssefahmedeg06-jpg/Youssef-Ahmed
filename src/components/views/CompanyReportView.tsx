import React, { useState } from 'react';
import { useQc } from '../../context/QcContext';
import {
  Building2,
  FileSpreadsheet,
  FileText,
  Award,
  AlertTriangle,
  CheckCircle2,
  Users,
  TrendingUp,
  Percent,
  Plus,
  Edit3,
  Trash2,
  Phone,
  Mail,
  User,
  Sparkles,
} from 'lucide-react';
import { exportCompanyReportToExcel } from '../../utils/excelExport';
import { exportCompanyReportToPdf } from '../../utils/pdfExport';
import { ManageCompanyModal } from '../ManageCompanyModal';
import { ExecutingCompany } from '../../types';

export const CompanyReportView: React.FC = () => {
  const { companyMetrics, companies, clients, setSelectedClientId, deleteCompany } = useQc();
  const [isManageModalOpen, setIsManageModalOpen] = useState(false);
  const [companyToEdit, setCompanyToEdit] = useState<ExecutingCompany | null>(null);

  const handleOpenAddModal = () => {
    setCompanyToEdit(null);
    setIsManageModalOpen(true);
  };

  const handleOpenEditModal = (companyName: string) => {
    const existing = companies.find(c => c.name === companyName) || {
      id: `COMP-${Date.now()}`,
      name: companyName,
      status: 'active' as const,
    };
    setCompanyToEdit(existing);
    setIsManageModalOpen(true);
  };

  const handleDeleteCompany = (companyName: string) => {
    const existing = companies.find(c => c.name === companyName);
    const assignedCount = clients.filter(c => c.company === companyName).length;

    if (assignedCount > 0) {
      if (
        !window.confirm(
          `هذه الشركة مرتبطة حالياً بـ (${assignedCount}) عميل. هل أنت متأكد من حذفها من قائمة الشركات؟`
        )
      ) {
        return;
      }
    } else {
      if (!window.confirm(`هل أنت متأكد من حذف الشركة المنفذة "${companyName}"؟`)) {
        return;
      }
    }

    if (existing) {
      deleteCompany(existing.id, companyName);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-md bg-indigo-100 text-indigo-800 border border-indigo-300">
              Executing Companies & Teams
            </span>
            <h1 className="text-xl font-black text-slate-900">
              إدارة وتقرير جودة الشركات وفرق التنفيذ
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            متابعة شاملة وإدارة للشركات والفرق المنفذة للمشاريع، وتقييم مستوى الالتزام ومعدل إغلاق الملاحظات ونسب الجودة.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleOpenAddModal}
            className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md transition"
            title="إضافة شركة منفذة جديدة"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة شركة منفذة</span>
          </button>

          <button
            onClick={() => exportCompanyReportToPdf(companyMetrics)}
            className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-xl shadow-md transition"
            title="تصدير تقرير الشركات كملف PDF"
          >
            <FileText className="w-4 h-4 text-rose-100" />
            <span>تصدير PDF</span>
          </button>

          <button
            onClick={() => exportCompanyReportToExcel(companyMetrics)}
            className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-md transition"
            title="تصدير تقرير الشركات كملف Excel"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>تصدير Excel (.xlsx)</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Grid for Companies */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {companyMetrics.map(company => {
          const companyClients = clients.filter(c => c.company === company.companyName);

          return (
            <div
              key={company.companyName}
              className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-5 hover:shadow-md transition flex flex-col justify-between"
            >
              {/* Card Top & Actions */}
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-indigo-50 text-indigo-700 shrink-0">
                      <Building2 className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-base font-black text-slate-900">{company.companyName}</h3>
                        {company.status === 'inactive' ? (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-slate-100 text-slate-600 border border-slate-200">
                            متوقفة
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                            نشطة
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-slate-400">
                        عدد المشاريع المسندة: {company.clientCount} عميل
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleOpenEditModal(company.companyName)}
                      className="p-1.5 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                      title="تعديل بيانات الشركة"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteCompany(company.companyName)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                      title="حذف الشركة"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <div className="text-left mr-2">
                      <span className="text-2xl font-black text-indigo-700">{company.avgQcScore}</span>
                      <span className="text-xs text-slate-400 block">/ 100 الجودة</span>
                    </div>
                  </div>
                </div>

                {/* Optional Company Details (Manager, Phone, Specialty) */}
                {(company.managerName || company.phone || company.specialty) && (
                  <div className="p-3 bg-indigo-50/50 rounded-2xl border border-indigo-100/70 text-xs space-y-1 text-slate-600">
                    {company.managerName && (
                      <div className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span>المدير المسؤول: <strong className="text-slate-800">{company.managerName}</strong></span>
                      </div>
                    )}
                    {company.phone && (
                      <div className="flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span dir="ltr" className="text-slate-700 font-mono text-[11px]">{company.phone}</span>
                      </div>
                    )}
                    {company.specialty && (
                      <div className="text-[11px] text-slate-500 line-clamp-1">
                        <strong>التخصص:</strong> {company.specialty}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Stats Bar */}
              <div className="grid grid-cols-4 gap-2 text-center p-3 bg-slate-50 rounded-2xl border border-slate-100 text-xs">
                <div>
                  <span className="text-slate-400 text-[10px] block">المشاريع</span>
                  <strong className="text-slate-800 text-sm font-bold">{company.clientCount}</strong>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">الملاحظات</span>
                  <strong className="text-slate-800 text-sm font-bold">{company.totalIssues}</strong>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">المتكررة</span>
                  <strong
                    className={`text-sm font-bold ${
                      company.repeatIssuesCount > 0 ? 'text-rose-600' : 'text-slate-800'
                    }`}
                  >
                    {company.repeatIssuesCount}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block">نسبة الإغلاق</span>
                  <strong className="text-emerald-700 text-sm font-bold">
                    {company.resolutionRatePercent}%
                  </strong>
                </div>
              </div>

              {/* Criteria Progress */}
              <div className="space-y-2 text-xs">
                <div>
                  <div className="flex justify-between text-slate-600 mb-1">
                    <span>الالتزام بالمواعيد والتسليمات:</span>
                    <span className="font-bold text-slate-900">{company.adherenceRatePercent}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div
                      className="bg-indigo-600 h-2 rounded-full"
                      style={{ width: `${company.adherenceRatePercent}%` }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-slate-600 mb-1">
                    <span>معدل حل المشاكل:</span>
                    <span className="font-bold text-emerald-700">{company.resolutionRatePercent}%</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div
                      className="bg-emerald-500 h-2 rounded-full"
                      style={{ width: `${company.resolutionRatePercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Client List Chips */}
              <div>
                <span className="text-[11px] font-bold text-slate-500 block mb-2">
                  قائمة العملاء التابعين للشركة ({companyClients.length}):
                </span>
                {companyClients.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
                    {companyClients.map(c => (
                      <button
                        key={c.id}
                        onClick={() => setSelectedClientId(c.id)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 text-[11px] font-semibold transition border border-slate-200"
                      >
                        [{c.clientNumber}] {c.name}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-400 italic bg-slate-50 p-2 rounded-xl border border-slate-100 text-center">
                    لا يوجد عملاء مسندين حالياً لهذه الشركة
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal */}
      <ManageCompanyModal
        isOpen={isManageModalOpen}
        onClose={() => {
          setIsManageModalOpen(false);
          setCompanyToEdit(null);
        }}
        companyToEdit={companyToEdit}
      />
    </div>
  );
};
