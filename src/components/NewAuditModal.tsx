import React, { useState } from 'react';
import { useQc } from '../context/QcContext';
import { X, CheckCircle2, ClipboardCheck, AlertCircle, Check } from 'lucide-react';
import { ChecklistItemAudit, QcAudit } from '../types';

interface NewAuditModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultClientId?: string | null;
}

const CHECKLIST_SECTIONS = [
  { key: 'workflow', label: '1. سير المشروع وانتظام التنفيذ', weight: 15 },
  { key: 'planAdherence', label: '2. الالتزام بالخطة المعتمدة', weight: 10 },
  { key: 'deadlineAdherence', label: '3. الالتزام بالمواعيد وجدول النشر', weight: 20 },
  { key: 'contentQuality', label: '4. جودة المحتوى والصياغة والتدقيق', weight: 15 },
  { key: 'designQuality', label: '5. جودة التصميم والهوية البصرية', weight: 15 },
  { key: 'videoQuality', label: '6. جودة الفيديو والموشن جرافيك', weight: 10 },
  { key: 'adCampaigns', label: '7. نتائج الحملات الإعلانية الممولة', weight: 15 },
  { key: 'seo', label: '8. تحسين محركات البحث (SEO)', weight: 10 },
  { key: 'website', label: '9. كفاءة الموقع / المتجر الإلكتروني', weight: 10 },
  { key: 'reports', label: '10. تسليم التقارير التحليلية الشهرية', weight: 10 },
  { key: 'clientFeedback', label: '11. رضا وملاحظات العميل (WhatsApp)', weight: 10 },
  { key: 'contractualObligations', label: '12. مطابقة الالتزامات التعاقدية (SOW)', weight: 15 },
] as const;

export const NewAuditModal: React.FC<NewAuditModalProps> = ({
  isOpen,
  onClose,
  defaultClientId,
}) => {
  const { clients, addAudit } = useQc();

  const [clientId, setClientId] = useState(defaultClientId || (clients[0]?.id ?? ''));
  const [auditDate, setAuditDate] = useState(new Date().toISOString().split('T')[0]);
  const [auditorName, setAuditorName] = useState('مدير مراقبة الجودة');
  const [generalRecommendations, setGeneralRecommendations] = useState('');

  // Default state for all 12 items
  const [items, setItems] = useState<Record<string, ChecklistItemAudit>>({
    workflow: { status: 'pass', notes: 'سير العمل منتظم بدون انقطاع', scorePercent: 95 },
    planAdherence: { status: 'pass', notes: 'مطابق للخطة المعتمدة', scorePercent: 95 },
    deadlineAdherence: { status: 'pass', notes: 'التزام بالمواعيد المقررة', scorePercent: 95 },
    contentQuality: { status: 'pass', notes: 'المحتوى احترافي وخالي من الأخطاء', scorePercent: 95 },
    designQuality: { status: 'pass', notes: 'تصاميم متميزة بهوية البراند', scorePercent: 95 },
    videoQuality: { status: 'pass', notes: 'مونتاج وجودة عالية', scorePercent: 90 },
    adCampaigns: { status: 'pass', notes: 'مؤشرات الأداء ضمن المستهدف', scorePercent: 90 },
    seo: { status: 'not_applicable', notes: 'غير مشمول بالخدمة', scorePercent: 100 },
    website: { status: 'not_applicable', notes: 'غير مشمول بالخدمة', scorePercent: 100 },
    reports: { status: 'pass', notes: 'التقارير تسلم في مواعيدها', scorePercent: 95 },
    clientFeedback: { status: 'pass', notes: 'تواصل إيجابي ولا شكاوى', scorePercent: 95 },
    contractualObligations: { status: 'pass', notes: 'كافة البنود مطبقة', scorePercent: 100 },
  });

  React.useEffect(() => {
    if (defaultClientId) {
      setClientId(defaultClientId);
    }
  }, [defaultClientId]);

  if (!isOpen) return null;

  const handleItemChange = (key: string, field: keyof ChecklistItemAudit, value: any) => {
    setItems(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value,
      },
    }));
  };

  // Calculate live average score
  const applicableItems = CHECKLIST_SECTIONS.filter(s => items[s.key]?.status !== 'not_applicable');
  const totalScorePercent =
    applicableItems.length > 0
      ? Math.round(
          applicableItems.reduce((acc, s) => {
            const item = items[s.key];
            let factor = 1;
            if (item.status === 'partial') factor = 0.65;
            if (item.status === 'fail') factor = 0.35;
            return acc + (item.scorePercent || 90) * factor;
          }, 0) / applicableItems.length
        )
      : 90;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selected = clients.find(c => c.id === clientId);
    if (!selected) return;

    addAudit({
      clientId: selected.id,
      clientName: selected.name,
      auditDate,
      auditorName,
      calculatedScore: totalScorePercent,
      items: items as any,
      generalRecommendations:
        generalRecommendations || 'تمت المراجعة والتدقيق، ومتابعة تنفيذ التوصيات مع مدير المشروع.',
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/80 backdrop-blur-sm animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 via-indigo-950 to-slate-900 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-500/30 border border-blue-400/30">
              <ClipboardCheck className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-black">قائمة الفحص الموحدة للعميل (QC Checklist Audit)</h2>
              <p className="text-blue-200 text-xs mt-0.5">
                مراجعة الـ 12 بنداً الرقابياً وتحديث تقييم الجودة وتوثيق التوصيات
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="px-3 py-1 bg-white/10 rounded-xl border border-white/20 text-center">
              <span className="text-[10px] text-blue-200 block">النتيجة المحتسبة</span>
              <span className="text-lg font-black text-emerald-400">{totalScorePercent} / 100</span>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6 bg-slate-50/50">
          {/* Client & Metadata Header */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                العميل المعني بالفحص *
              </label>
              <select
                value={clientId}
                onChange={e => setClientId(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                required
              >
                {clients.map(c => (
                  <option key={c.id} value={c.id}>
                    [{c.clientNumber}] {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                تاريخ المراجعة *
              </label>
              <input
                type="date"
                value={auditDate}
                onChange={e => setAuditDate(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                اسم مسؤول الجودة (Auditor)
              </label>
              <input
                type="text"
                value={auditorName}
                onChange={e => setAuditorName(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                required
              />
            </div>
          </div>

          {/* 12 Checklist Items Table/Cards */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center justify-between">
              <span>بنود الفحص الـ 12 الموحدة (يتم تطبيق البنود حسب عقد العميل)</span>
              <span className="text-slate-500 font-normal">مطابق (Pass) / جزئي (Partial) / غير مطابق (Fail) / لا ينطبق (N/A)</span>
            </h3>

            <div className="space-y-2.5">
              {CHECKLIST_SECTIONS.map(sec => {
                const item = items[sec.key] || { status: 'pass', notes: '', scorePercent: 90 };

                return (
                  <div
                    key={sec.key}
                    className="p-3.5 bg-white rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 md:items-center justify-between"
                  >
                    <div className="md:w-1/3">
                      <span className="font-bold text-slate-800 text-xs block">{sec.label}</span>
                    </div>

                    {/* Status Pill Selector */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleItemChange(sec.key, 'status', 'pass')}
                        className={`px-2.5 py-1 text-xs font-bold rounded-lg transition ${
                          item.status === 'pass'
                            ? 'bg-emerald-600 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        ✓ مطابق
                      </button>
                      <button
                        type="button"
                        onClick={() => handleItemChange(sec.key, 'status', 'partial')}
                        className={`px-2.5 py-1 text-xs font-bold rounded-lg transition ${
                          item.status === 'partial'
                            ? 'bg-amber-500 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        ⚠️ جزئي
                      </button>
                      <button
                        type="button"
                        onClick={() => handleItemChange(sec.key, 'status', 'fail')}
                        className={`px-2.5 py-1 text-xs font-bold rounded-lg transition ${
                          item.status === 'fail'
                            ? 'bg-rose-600 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        ✕ غير مطابق
                      </button>
                      <button
                        type="button"
                        onClick={() => handleItemChange(sec.key, 'status', 'not_applicable')}
                        className={`px-2.5 py-1 text-xs font-medium rounded-lg transition ${
                          item.status === 'not_applicable'
                            ? 'bg-slate-700 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-400 hover:bg-slate-200'
                        }`}
                      >
                        N/A
                      </button>
                    </div>

                    {/* Notes input */}
                    <div className="flex-1">
                      <input
                        type="text"
                        value={item.notes}
                        onChange={e => handleItemChange(sec.key, 'notes', e.target.value)}
                        placeholder="ملاحظات التدقيق على هذا البند..."
                        className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recommendations & Next Steps */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              التوصيات الرقابية العامة وخطة المتابعة
            </label>
            <textarea
              value={generalRecommendations}
              onChange={e => setGeneralRecommendations(e.target.value)}
              placeholder="اكتب هنا التوصيات العامة الواجب رفعها لمدير المشروع والإدارة لضمان استقرار الجودة..."
              rows={3}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-blue-500 focus:outline-none"
            />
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
              className="px-6 py-2 text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 rounded-xl shadow-md transition flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>اعتماد الفحص وتحديث التقييم</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
