import React, { useState } from 'react';
import { useQc } from '../context/QcContext';
import { X, AlertTriangle, Check, ShieldAlert } from 'lucide-react';
import { IssueSeverity, IssueStatus } from '../types';

interface NewIssueModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultClientId?: string | null;
}

export const NewIssueModal: React.FC<NewIssueModalProps> = ({
  isOpen,
  onClose,
  defaultClientId,
}) => {
  const { clients, addIssue } = useQc();

  const [clientId, setClientId] = useState(defaultClientId || (clients[0]?.id ?? ''));
  const [issueText, setIssueText] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [severity, setSeverity] = useState<IssueSeverity>('Medium');
  const [responsibleParty, setResponsibleParty] = useState('');
  const [status, setStatus] = useState<IssueStatus>('Open');
  const [isRepeatIssue, setIsRepeatIssue] = useState(false);
  const [rootCause, setRootCause] = useState('');
  const [escalatedToManagement, setEscalatedToManagement] = useState(false);

  React.useEffect(() => {
    if (defaultClientId) {
      setClientId(defaultClientId);
    }
  }, [defaultClientId]);

  React.useEffect(() => {
    const selected = clients.find(c => c.id === clientId);
    if (selected) {
      setResponsibleParty(`${selected.projectManager} (PM) - ${selected.company}`);
    }
  }, [clientId, clients]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selected = clients.find(c => c.id === clientId);
    if (!selected) return;

    addIssue({
      clientId: selected.id,
      clientName: selected.name,
      company: selected.company,
      department: selected.department,
      issue: issueText,
      date,
      severity,
      responsibleParty: responsibleParty || selected.projectManager,
      status,
      isRepeatIssue,
      rootCause: rootCause || undefined,
      escalatedToManagement: escalatedToManagement || severity === 'Critical',
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/80 backdrop-blur-sm animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-rose-800 to-red-950 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-rose-500/30 border border-rose-400/30">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-black">تسجيل ملاحظة / مشكلة جديدة (Issue Tracker)</h2>
              <p className="text-rose-200 text-xs mt-0.5">
                رصد وتصنيف المشاكل وإسنادها للجهة المسؤولة وتحديد مستوى الخطورة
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
          {/* Client & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                العميل المعني *
              </label>
              <select
                value={clientId}
                onChange={e => setClientId(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                required
              >
                {clients.map(c => (
                  <option key={c.id} value={c.id}>
                    [{c.clientNumber}] {c.name} - {c.company}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                تاريخ الرصد *
              </label>
              <input
                type="date"
                value={date}
                onChange={e => setDate(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Issue Description */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              وصف الملاحظة / المشكلة بدقة *
            </label>
            <textarea
              value={issueText}
              onChange={e => setIssueText(e.target.value)}
              placeholder="اكتب هنا تفاصيل المشكلة المكتشفة، مثل تأخير في التسليم، خطأ في التصميم، توقف حملة، نقص محتوى..."
              rows={3}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
              required
            />
          </div>

          {/* Severity & Status */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                مستوى الخطورة (Severity) *
              </label>
              <select
                value={severity}
                onChange={e => {
                  const val = e.target.value as IssueSeverity;
                  setSeverity(val);
                  if (val === 'Critical') {
                    setEscalatedToManagement(true);
                  }
                }}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-bold text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
              >
                <option value="Low">Low - منخفض (تعديلات بسيطة غير مؤثرة)</option>
                <option value="Medium">Medium - متوسط (تأخير طفيف دون ضرر كبير)</option>
                <option value="High">High - عالي (تأخير مؤثر أو خلل في المخرجات)</option>
                <option value="Critical">Critical - حرج (توقف عمل، شكوى حادة، تهديد بالعقد)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                حالة المشكلة *
              </label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as IssueStatus)}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
              >
                <option value="Open">Open - مفتوحة وقيد المتابعة</option>
                <option value="In Progress">In Progress - قيد المعالجة من الفريق</option>
                <option value="Resolved">Resolved - تم الحل والإغلاق</option>
                <option value="Escalated">Escalated - مصعدة للإدارة</option>
              </select>
            </div>
          </div>

          {/* Responsible Party & Root Cause */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                الجهة المسؤولة عن المعالجة *
              </label>
              <input
                type="text"
                value={responsibleParty}
                onChange={e => setResponsibleParty(e.target.value)}
                placeholder="اسم مدير المشروع أو الشركة المسؤولة"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                السبب الجذري للمشكلة (Root Cause)
              </label>
              <input
                type="text"
                value={rootCause}
                onChange={e => setRootCause(e.target.value)}
                placeholder="مثال: ضغط مهام، غياب تدقيق لغوي، خطأ استهداف..."
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-rose-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Flags: Repeat issue & Escalation */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-800 block">
                  هل هذه الملاحظة متكررة؟ (Repeat Issue)
                </span>
                <span className="text-[11px] text-slate-500">
                  الملاحظات المتكررة تؤثر سلباً على تقييم الشركة الشهري
                </span>
              </div>
              <input
                type="checkbox"
                checked={isRepeatIssue}
                onChange={e => setIsRepeatIssue(e.target.checked)}
                className="w-5 h-5 rounded text-rose-600 focus:ring-rose-500 cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div>
                <span className="text-xs font-bold text-rose-700 block flex items-center gap-1">
                  <ShieldAlert className="w-3.5 h-3.5" />
                  تصعيد الحالة مباشرة للإدارة التنفيذية
                </span>
                <span className="text-[11px] text-slate-500">
                  الحالات الحرجة (Critical) تُرفع فوراً دون انتظار التقرير الأسبوعي
                </span>
              </div>
              <input
                type="checkbox"
                checked={escalatedToManagement}
                onChange={e => setEscalatedToManagement(e.target.checked)}
                className="w-5 h-5 rounded text-rose-600 focus:ring-rose-500 cursor-pointer"
              />
            </div>
          </div>

          {/* Form Actions */}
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
              className="px-6 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-md transition flex items-center gap-1.5"
            >
              <Check className="w-4 h-4" />
              <span>تسجيل الملاحظة والمتابعة</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
