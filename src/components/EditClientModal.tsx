import React, { useState, useEffect } from 'react';
import { useQc } from '../context/QcContext';
import { Client, ClientStatus, RiskLevel } from '../types';
import { X, Building2, User, Layers, Calendar, Check, Plus, AlertCircle, Sparkles } from 'lucide-react';
import { calculateTotalQcScore, getScoreCategory } from '../utils/qcScoring';
import { ManageCompanyModal } from './ManageCompanyModal';

interface EditClientModalProps {
  client: Client | null;
  isOpen: boolean;
  onClose: () => void;
}

const COMMON_SERVICES = [
  'إدارة منصات التواصل',
  'صناعة المحتوى',
  'تصاميم جرافيك',
  'إنتاج الفيديو والموشن',
  'حملات إعلانية ممولة',
  'SEO',
  'موقع إلكتروني / متجر',
  'تصميم هوية بصرية',
  'تقارير شهرية',
];

export const EditClientModal: React.FC<EditClientModalProps> = ({
  client,
  isOpen,
  onClose,
}) => {
  const { updateClient, companies } = useQc();

  const [clientNumber, setClientNumber] = useState('');
  const [name, setName] = useState('');
  const [brandName, setBrandName] = useState('');
  const [company, setCompany] = useState('');
  const [department, setDepartment] = useState('');
  const [projectManager, setProjectManager] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [contractValueMonthly, setContractValueMonthly] = useState<number>(0);
  const [status, setStatus] = useState<ClientStatus>('active');
  const [whatsappContactPerson, setWhatsappContactPerson] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [finalState, setFinalState] = useState('');

  // Score breakdown
  const [deliverableQuality, setDeliverableQuality] = useState<number>(27);
  const [deadlineAdherence, setDeadlineAdherence] = useState<number>(18);
  const [scopeAdherence, setScopeAdherence] = useState<number>(18);
  const [workflowRegularity, setWorkflowRegularity] = useState<number>(14);
  const [issueResolution, setIssueResolution] = useState<number>(9);
  const [clientSatisfaction, setClientSatisfaction] = useState<number>(4.5);

  const [isAddCompanyOpen, setIsAddCompanyOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (client && isOpen) {
      setClientNumber(client.clientNumber || '');
      setName(client.name || '');
      setBrandName(client.brandName || '');
      setCompany(client.company || (companies.length > 0 ? companies[0].name : ''));
      setDepartment(client.department || '');
      setProjectManager(client.projectManager || '');
      setSelectedServices(client.contractedServices || []);
      setStartDate(client.startDate || '');
      setEndDate(client.endDate || '');
      setContractValueMonthly(client.contractValueMonthly || 0);
      setStatus(client.status || 'active');
      setWhatsappContactPerson(client.whatsappContactPerson || '');
      setWhatsappNumber(client.whatsappNumber || '');
      setNotes(client.notes || '');
      setFinalState(client.finalState || '');

      setDeliverableQuality(client.scoreBreakdown?.deliverableQuality ?? 27);
      setDeadlineAdherence(client.scoreBreakdown?.deadlineAdherence ?? 18);
      setScopeAdherence(client.scoreBreakdown?.scopeAdherence ?? 18);
      setWorkflowRegularity(client.scoreBreakdown?.workflowRegularity ?? 14);
      setIssueResolution(client.scoreBreakdown?.issueResolution ?? 9);
      setClientSatisfaction(client.scoreBreakdown?.clientSatisfaction ?? 4.5);
    }
    setError(null);
  }, [client?.id, isOpen]);

  if (!isOpen || !client) return null;

  const currentCalculatedScore = calculateTotalQcScore({
    deliverableQuality: Number(deliverableQuality),
    deadlineAdherence: Number(deadlineAdherence),
    scopeAdherence: Number(scopeAdherence),
    workflowRegularity: Number(workflowRegularity),
    issueResolution: Number(issueResolution),
    clientSatisfaction: Number(clientSatisfaction),
  });

  const toggleService = (svc: string) => {
    if (selectedServices.includes(svc)) {
      setSelectedServices(selectedServices.filter(s => s !== svc));
    } else {
      setSelectedServices([...selectedServices, svc]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('يرجى كتابة اسم العميل');
      return;
    }

    const updatedScoreBreakdown = {
      deliverableQuality: Number(deliverableQuality),
      deadlineAdherence: Number(deadlineAdherence),
      scopeAdherence: Number(scopeAdherence),
      workflowRegularity: Number(workflowRegularity),
      issueResolution: Number(issueResolution),
      clientSatisfaction: Number(clientSatisfaction),
    };

    const newScore = calculateTotalQcScore(updatedScoreBreakdown);
    const newCategory = getScoreCategory(newScore);

    updateClient(client.id, {
      clientNumber: clientNumber.trim() || client.clientNumber,
      name: name.trim(),
      brandName: brandName.trim() || name.trim(),
      company,
      department: department.trim(),
      projectManager: projectManager.trim(),
      contractedServices: selectedServices,
      startDate,
      endDate,
      contractValueMonthly: Number(contractValueMonthly) || undefined,
      status,
      scoreBreakdown: updatedScoreBreakdown,
      qcScore: newScore,
      scoreCategory: newCategory,
      notes: notes.trim(),
      finalState: finalState.trim() || client.finalState,
      whatsappContactPerson: whatsappContactPerson.trim(),
      whatsappNumber: whatsappNumber.trim(),
    });

    onClose();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/80 backdrop-blur-sm animate-fadeIn overflow-y-auto">
        <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col my-auto max-h-[92vh]">
          {/* Header */}
          <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white px-6 py-5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-indigo-500/30 border border-indigo-400/30 text-indigo-300">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-black text-white">تعديل بيانات العميل والمشروع</h2>
                <p className="text-indigo-200 text-xs mt-0.5">
                  [{client.clientNumber}] {client.name} • تحديث الشركة المنفذة والخدمات والتقييم
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Form Body */}
          <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-5 bg-slate-50/50">
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Row 1: Number, Name, Brand */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  رقم العميل المخصص (Client #)
                </label>
                <input
                  type="text"
                  value={clientNumber}
                  onChange={e => setClientNumber(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  اسم العميل / الشركة <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  اسم البراند التجاري
                </label>
                <input
                  type="text"
                  value={brandName}
                  onChange={e => setBrandName(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Row 2: Company, PM, Department */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    الشركة / فريق التنفيذ <span className="text-rose-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setIsAddCompanyOpen(true)}
                    className="text-[11px] text-indigo-600 hover:text-indigo-700 font-bold flex items-center gap-0.5"
                  >
                    <Plus className="w-3 h-3" />
                    <span>شركة جديدة</span>
                  </button>
                </div>
                <select
                  value={company}
                  onChange={e => {
                    setCompany(e.target.value);
                    const selectedComp = companies.find(c => c.name === e.target.value);
                    if (selectedComp?.defaultDepartment && !department) {
                      setDepartment(selectedComp.defaultDepartment);
                    }
                    if (selectedComp?.managerName && !projectManager) {
                      setProjectManager(selectedComp.managerName);
                    }
                  }}
                  className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  {companies.map(c => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                  {/* Keep old company name if not in list */}
                  {!companies.some(c => c.name === company) && company && (
                    <option value={company}>{company}</option>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  مدير المشروع (Project Manager) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  value={projectManager}
                  onChange={e => setProjectManager(e.target.value)}
                  required
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  القسم الرئيسي
                </label>
                <input
                  type="text"
                  value={department}
                  onChange={e => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Row 3: Dates & Value & Status */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  تاريخ بداية المشروع
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={e => setStartDate(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  تاريخ نهاية العقد
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={e => setEndDate(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">حالة المشروع</label>
                <select
                  value={status}
                  onChange={e => setStatus(e.target.value as ClientStatus)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                >
                  <option value="active">نشط ومنتظم (Active)</option>
                  <option value="at_risk">مهدد بالتعثر / خطورة (At Risk)</option>
                  <option value="paused">متوقف مؤقتاً (Paused)</option>
                  <option value="onboarding">قيد الإعداد والتهيئة (Onboarding)</option>
                  <option value="completed">مكتمل ومنتهي (Completed)</option>
                </select>
              </div>
            </div>

            {/* Row 4: WhatsApp Contacts & Monthly Value */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  مسؤول التواصل من جهة العميل
                </label>
                <input
                  type="text"
                  value={whatsappContactPerson}
                  onChange={e => setWhatsappContactPerson(e.target.value)}
                  placeholder="مثال: أ. طارق العمري"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  رقم الواتساب للتواصل والـ CSAT
                </label>
                <input
                  type="text"
                  value={whatsappNumber}
                  onChange={e => setWhatsappNumber(e.target.value)}
                  placeholder="+966 50 000 0000"
                  dir="ltr"
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none text-right"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  قيمة العقد الشهرية (SAR)
                </label>
                <input
                  type="number"
                  value={contractValueMonthly}
                  onChange={e => setContractValueMonthly(Number(e.target.value))}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Contracted Services Selection */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                الخدمات المتعاقد عليها (اختر الخدمات المشمولة):
              </label>
              <div className="flex flex-wrap gap-2">
                {COMMON_SERVICES.map(svc => {
                  const isSelected = selectedServices.includes(svc);
                  return (
                    <button
                      type="button"
                      key={svc}
                      onClick={() => toggleService(svc)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 ${
                        isSelected
                          ? 'bg-indigo-600 text-white shadow-sm'
                          : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5" />}
                      <span>{svc}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* QC Score Breakdown */}
            <div className="p-4 bg-indigo-50/60 rounded-2xl border border-indigo-100 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-black text-indigo-950">
                    أوزان ومعايير تقييم الجودة (Score Breakdown - 100%)
                  </h4>
                  <span className="text-[11px] text-slate-500">
                    يمكن ضبط الأوزان وفقاً لأحدث مراجعة تدقيق QC
                  </span>
                </div>
                <div className="text-left">
                  <span className="text-xl font-black text-indigo-700">
                    {currentCalculatedScore}
                  </span>
                  <span className="text-xs text-slate-500 block">/ 100 الدرجة الكلية</span>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
                <div>
                  <label className="block text-slate-600 mb-1">جودة المخرجات (من 30)</label>
                  <input
                    type="number"
                    min="0"
                    max="30"
                    step="0.5"
                    value={deliverableQuality}
                    onChange={e => setDeliverableQuality(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">الالتزام بالمواعيد (من 20)</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    step="0.5"
                    value={deadlineAdherence}
                    onChange={e => setDeadlineAdherence(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">الالتزام بنطاق الخطة (من 20)</label>
                  <input
                    type="number"
                    min="0"
                    max="20"
                    step="0.5"
                    value={scopeAdherence}
                    onChange={e => setScopeAdherence(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">انتظام العمل والنشر (من 15)</label>
                  <input
                    type="number"
                    min="0"
                    max="15"
                    step="0.5"
                    value={workflowRegularity}
                    onChange={e => setWorkflowRegularity(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">سرعة معالجة الملاحظات (من 10)</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    step="0.5"
                    value={issueResolution}
                    onChange={e => setIssueResolution(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 mb-1">رضا وتواصل العميل (من 5)</label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.5"
                    value={clientSatisfaction}
                    onChange={e => setClientSatisfaction(Number(e.target.value))}
                    className="w-full p-2 bg-white border border-slate-200 rounded-lg font-bold"
                  />
                </div>
              </div>
            </div>

            {/* Notes & Final State */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  الحالة التشغيلية النهائية
                </label>
                <input
                  type="text"
                  value={finalState}
                  onChange={e => setFinalState(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  ملاحظات وتوجيهات إضافية
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-300 rounded-xl hover:bg-slate-50 transition"
              >
                إلغاء
              </button>
              <button
                type="submit"
                className="px-6 py-2 text-xs sm:text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-xl shadow-md transition flex items-center gap-1.5"
              >
                <Check className="w-4 h-4" />
                <span>حفظ تعديلات العميل</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      <ManageCompanyModal
        isOpen={isAddCompanyOpen}
        onClose={() => setIsAddCompanyOpen(false)}
      />
    </>
  );
};
