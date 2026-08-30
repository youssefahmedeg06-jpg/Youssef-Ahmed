import React, { useState } from 'react';
import { useQc } from '../context/QcContext';
import { X, Building2, Check, Plus } from 'lucide-react';
import { ClientStatus, RiskLevel } from '../types';
import { ManageCompanyModal } from './ManageCompanyModal';

interface NewClientModalProps {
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

export const NewClientModal: React.FC<NewClientModalProps> = ({ isOpen, onClose }) => {
  const { addClient, companies } = useQc();

  const [clientNumber, setClientNumber] = useState('');
  const [name, setName] = useState('');
  const [brandName, setBrandName] = useState('');
  const [company, setCompany] = useState(companies[0]?.name || 'شركة ألفا للإنتاج والتسويق');
  const [department, setDepartment] = useState('إعلانات ممولة وسوشيال ميديا');
  const [projectManager, setProjectManager] = useState('أحمد عبد العزيز');
  const [isAddCompanyOpen, setIsAddCompanyOpen] = useState(false);
  const [selectedServices, setSelectedServices] = useState<string[]>([
    'إدارة منصات التواصل',
    'تصاميم جرافيك',
    'تقارير شهرية',
  ]);
  const [startDate, setStartDate] = useState(new Date().toISOString().split('T')[0]);
  const [endDate, setEndDate] = useState(
    new Date(Date.now() + 180 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
  );
  const [contractValueMonthly, setContractValueMonthly] = useState<number>(15000);
  const [status, setStatus] = useState<ClientStatus>('active');
  const [whatsappContactPerson, setWhatsappContactPerson] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [notes, setNotes] = useState('');

  // Initial Score breakdown
  const [deliverableQuality, setDeliverableQuality] = useState<number>(27);
  const [deadlineAdherence, setDeadlineAdherence] = useState<number>(18);
  const [scopeAdherence, setScopeAdherence] = useState<number>(18);
  const [workflowRegularity, setWorkflowRegularity] = useState<number>(14);
  const [issueResolution, setIssueResolution] = useState<number>(9);
  const [clientSatisfaction, setClientSatisfaction] = useState<number>(4.5);

  if (!isOpen) return null;

  const toggleService = (svc: string) => {
    if (selectedServices.includes(svc)) {
      setSelectedServices(selectedServices.filter(s => s !== svc));
    } else {
      setSelectedServices([...selectedServices, svc]);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    addClient({
      clientNumber: clientNumber.trim() || undefined as any,
      name: name.trim(),
      brandName: brandName.trim() || name.trim(),
      company,
      department,
      projectManager,
      contractedServices: selectedServices,
      startDate,
      endDate,
      contractValueMonthly: Number(contractValueMonthly) || undefined,
      status,
      lastQcReviewDate: startDate,
      lastClientContactDate: startDate,
      clientRating: 9.0,
      scoreBreakdown: {
        deliverableQuality: Number(deliverableQuality),
        deadlineAdherence: Number(deadlineAdherence),
        scopeAdherence: Number(scopeAdherence),
        workflowRegularity: Number(workflowRegularity),
        issueResolution: Number(issueResolution),
        clientSatisfaction: Number(clientSatisfaction),
      },
      previousScore: 90.5,
      openIssuesCount: 0,
      closedIssuesCount: 0,
      repeatIssuesCount: 0,
      riskLevel: 'low' as RiskLevel,
      finalState: 'عميل جديد - تحت المتابعة الأولية',
      notes,
      whatsappContactPerson,
      whatsappNumber,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/80 backdrop-blur-sm animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-900 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/30 border border-emerald-400/30">
              <Building2 className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-black">إضافة عميل جديد لملف الـ QC الرئيسي (Master File)</h2>
              <p className="text-emerald-200 text-xs mt-0.5">
                تسجيل بيانات العقد والخدمات المتعاقد عليها وفرق التنفيذ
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
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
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
                placeholder="تلقائي (e.g. 131)"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                اسم العميل / الشركة *
              </label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="مثال: شركة النور القابضة"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                required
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
                placeholder="مثال: Al-Noor Brand"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Row 2: Team, PM, Department */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-bold text-slate-700">
                  الشركة / فريق التنفيذ *
                </label>
                <button
                  type="button"
                  onClick={() => setIsAddCompanyOpen(true)}
                  className="text-[11px] text-emerald-600 hover:text-emerald-700 font-bold flex items-center gap-0.5"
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
                  if (selectedComp?.defaultDepartment) {
                    setDepartment(selectedComp.defaultDepartment);
                  }
                  if (selectedComp?.managerName) {
                    setProjectManager(selectedComp.managerName);
                  }
                }}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              >
                {companies.map(c => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                مدير المشروع (Project Manager) *
              </label>
              <input
                type="text"
                value={projectManager}
                onChange={e => setProjectManager(e.target.value)}
                placeholder="مثال: أحمد عبد العزيز"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                required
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
                placeholder="مثال: سوشيال ميديا وإعلانات ممولة"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Row 3: Dates & Value */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                تاريخ بداية المشروع
              </label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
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
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                القيمة الشهرية للعقد (ر.س)
              </label>
              <input
                type="number"
                value={contractValueMonthly}
                onChange={e => setContractValueMonthly(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Contracted Services checklist */}
          <div>
            <label className="block text-xs font-bold text-slate-800 mb-2">
              الخدمات المتعاقد عليها (Scope of Work):
            </label>
            <div className="flex flex-wrap gap-2">
              {COMMON_SERVICES.map(svc => {
                const isSelected = selectedServices.includes(svc);
                return (
                  <button
                    key={svc}
                    type="button"
                    onClick={() => toggleService(svc)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-xl border transition ${
                      isSelected
                        ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                        : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                    }`}
                  >
                    {isSelected ? '✓ ' : '+ '}
                    {svc}
                  </button>
                );
              })}
            </div>
          </div>

          {/* WhatsApp Contact */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                اسم ممثل العميل في التواصل
              </label>
              <input
                type="text"
                value={whatsappContactPerson}
                onChange={e => setWhatsappContactPerson(e.target.value)}
                placeholder="مثال: م. فهد القرشي"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                رقم الواتساب للتواصل
              </label>
              <input
                type="text"
                value={whatsappNumber}
                onChange={e => setWhatsappNumber(e.target.value)}
                placeholder="مثال: +966501234567"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                dir="ltr"
              />
            </div>
          </div>

          {/* Initial Scoring Weights */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              نقاط التقييم الأولية (حسب المعادلة المعتمدة من 100 نقطة)
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-slate-600 mb-1">جودة المخرجات (من 30)</label>
                <input
                  type="number"
                  min="0"
                  max="30"
                  value={deliverableQuality}
                  onChange={e => setDeliverableQuality(Number(e.target.value))}
                  className="w-full p-2 border border-slate-200 rounded-lg font-bold"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">المواعيد (من 20)</label>
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={deadlineAdherence}
                  onChange={e => setDeadlineAdherence(Number(e.target.value))}
                  className="w-full p-2 border border-slate-200 rounded-lg font-bold"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">الخطة والعقد (من 20)</label>
                <input
                  type="number"
                  min="0"
                  max="20"
                  value={scopeAdherence}
                  onChange={e => setScopeAdherence(Number(e.target.value))}
                  className="w-full p-2 border border-slate-200 rounded-lg font-bold"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">انتظام العمل (من 15)</label>
                <input
                  type="number"
                  min="0"
                  max="15"
                  value={workflowRegularity}
                  onChange={e => setWorkflowRegularity(Number(e.target.value))}
                  className="w-full p-2 border border-slate-200 rounded-lg font-bold"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">معالجة الملاحظات (من 10)</label>
                <input
                  type="number"
                  min="0"
                  max="10"
                  value={issueResolution}
                  onChange={e => setIssueResolution(Number(e.target.value))}
                  className="w-full p-2 border border-slate-200 rounded-lg font-bold"
                />
              </div>
              <div>
                <label className="block text-slate-600 mb-1">رضا العميل (من 5)</label>
                <input
                  type="number"
                  min="0"
                  max="5"
                  step="0.5"
                  value={clientSatisfaction}
                  onChange={e => setClientSatisfaction(Number(e.target.value))}
                  className="w-full p-2 border border-slate-200 rounded-lg font-bold"
                />
              </div>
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
              className="px-6 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-xl shadow-md transition flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>إضافة العميل للملف الرئيسي</span>
            </button>
          </div>
        </form>
      </div>

      <ManageCompanyModal
        isOpen={isAddCompanyOpen}
        onClose={() => setIsAddCompanyOpen(false)}
      />
    </div>
  );
};
