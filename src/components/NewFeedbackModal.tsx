import React, { useState } from 'react';
import { useQc } from '../context/QcContext';
import { X, MessageCircle, Upload, Image as ImageIcon, Sparkles, Check, AlertCircle } from 'lucide-react';
import { createChatScreenshotSvg } from '../data/initialData';

interface NewFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultClientId?: string | null;
}

export const NewFeedbackModal: React.FC<NewFeedbackModalProps> = ({
  isOpen,
  onClose,
  defaultClientId,
}) => {
  const { clients, addFeedback } = useQc();

  const [clientId, setClientId] = useState(defaultClientId || (clients[0]?.id ?? ''));
  const [contactPerson, setContactPerson] = useState('');
  const [whatsappNumber, setWhatsappNumber] = useState('');
  const [contactDate, setContactDate] = useState(new Date().toISOString().split('T')[0]);

  const [csatScore, setCsatScore] = useState<number>(9);
  const [qualityScore, setQualityScore] = useState<number>(9);
  const [communicationScore, setCommunicationScore] = useState<number>(9);

  const [hasNotes, setHasNotes] = useState<boolean>(false);
  const [hasUnresolvedPreviousNotes, setHasUnresolvedPreviousNotes] = useState<boolean>(false);
  const [hasUnfulfilledServices, setHasUnfulfilledServices] = useState<boolean>(false);

  const [feedbackDetails, setFeedbackDetails] = useState('');
  const [actionTaken, setActionTaken] = useState('');

  const [screenshotUrl, setScreenshotUrl] = useState<string>('');
  const [screenshotName, setScreenshotName] = useState<string>('');
  const [isDragOver, setIsDragOver] = useState(false);

  // Auto-fill when client changes
  React.useEffect(() => {
    if (defaultClientId) {
      setClientId(defaultClientId);
    }
  }, [defaultClientId]);

  React.useEffect(() => {
    const selected = clients.find(c => c.id === clientId);
    if (selected) {
      if (selected.whatsappContactPerson) setContactPerson(selected.whatsappContactPerson);
      if (selected.whatsappNumber) setWhatsappNumber(selected.whatsappNumber);
    }
  }, [clientId, clients]);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setScreenshotName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setScreenshotUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setScreenshotName(file.name);
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          setScreenshotUrl(event.target.result as string);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Quick generator for standard QC WhatsApp chat screenshot
  const handleGenerateSimulatedScreenshot = () => {
    const selected = clients.find(c => c.id === clientId);
    const name = selected ? selected.name : 'العميل';

    const clientMsg = feedbackDetails || (hasNotes ? 'لدينا بعض الملاحظات نرجو معالجتها بأسرع وقت' : 'الخدمة ممتازة وفريق العمل متعاون جداً');
    const qcReply = hasNotes ? 'تم استلام ملاحظاتكم وسنقوم بمتابعتها فوراً مع الفريق المختص' : 'شكراً لثقتكم، نسعد دائماً بخدمتكم بأعلى معايير الجودة';

    const generated = createChatScreenshotSvg(name, [
      { sender: 'qc', text: 'مرحباً بكم، نتواصل معكم من إدارة مراقبة الجودة للاطمئنان على مستوى الخدمات وجودة التسليمات.', time: '11:00 ص' },
      { sender: 'client', text: clientMsg, time: '11:08 ص' },
      { sender: 'qc', text: qcReply, time: '11:12 ص' },
    ]);

    setScreenshotUrl(generated);
    setScreenshotName(`whatsapp_chat_${clientId}_${contactDate}.png`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selected = clients.find(c => c.id === clientId);
    if (!selected) return;

    addFeedback({
      clientId: selected.id,
      clientName: selected.name,
      contactDate,
      contactPerson: contactPerson || selected.whatsappContactPerson || 'مسؤول العميل',
      whatsappNumber: whatsappNumber || selected.whatsappNumber || '-',
      csatScore,
      qualityScore,
      communicationScore,
      hasNotes,
      hasUnresolvedPreviousNotes,
      hasUnfulfilledServices,
      feedbackDetails: feedbackDetails || 'تم التواصل ولم يبدِ العميل أي ملاحظات سلبية.',
      actionTaken: actionTaken || (hasNotes ? 'تم تسجيل الملاحظات والمتابعة مع مدير المشروع.' : 'توثيق الرضا في تقرير الـ QC الأسبوعي.'),
      screenshotUrl: screenshotUrl || undefined,
      screenshotName: screenshotName || undefined,
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-900/80 backdrop-blur-sm animate-fadeIn overflow-y-auto">
      <div className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col my-auto max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-emerald-800 to-teal-900 text-white px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-emerald-500/30 border border-emerald-400/30">
              <MessageCircle className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-black">نموذج تواصل العميل عبر WhatsApp (Client Feedback)</h2>
              <p className="text-emerald-200 text-xs mt-0.5">
                قناة تواصل مراقبة الجودة لقياس الرضا وجمع الملاحظات وتوثيق السكرين شوت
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
          {/* Client Selection & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                اختر العميل المستهدف *
              </label>
              <select
                value={clientId}
                onChange={e => setClientId(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                required
              >
                {clients.map(c => (
                  <option key={c.id} value={c.id}>
                    [{c.clientNumber}] {c.name} - ({c.company})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                تاريخ التواصل *
              </label>
              <input
                type="date"
                value={contactDate}
                onChange={e => setContactDate(e.target.value)}
                className="w-full px-3 py-2.5 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                required
              />
            </div>
          </div>

          {/* Contact Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                اسم الشخص المتواصل معه لدى العميل
              </label>
              <input
                type="text"
                value={contactPerson}
                onChange={e => setContactPerson(e.target.value)}
                placeholder="مثال: م. فهد القرشي"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                رقم الواتساب
              </label>
              <input
                type="text"
                value={whatsappNumber}
                onChange={e => setWhatsappNumber(e.target.value)}
                placeholder="مثال: +966501234567"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-sm text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                dir="ltr"
              />
            </div>
          </div>

          {/* Ratings from 10 */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              التقييمات الرقمية المستخلصة من التواصل (من 10)
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* CSAT */}
              <div className="p-3 bg-emerald-50/50 rounded-xl border border-emerald-100">
                <div className="flex justify-between items-center mb-1 text-xs font-bold text-emerald-900">
                  <span>رضا العميل العام (CSAT):</span>
                  <span className="text-base text-emerald-700">{csatScore}/10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={csatScore}
                  onChange={e => setCsatScore(Number(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              {/* Quality */}
              <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-100">
                <div className="flex justify-between items-center mb-1 text-xs font-bold text-blue-900">
                  <span>تقييم جودة الخدمات:</span>
                  <span className="text-base text-blue-700">{qualityScore}/10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={qualityScore}
                  onChange={e => setQualityScore(Number(e.target.value))}
                  className="w-full accent-blue-600 cursor-pointer"
                />
              </div>

              {/* Communication */}
              <div className="p-3 bg-purple-50/50 rounded-xl border border-purple-100">
                <div className="flex justify-between items-center mb-1 text-xs font-bold text-purple-900">
                  <span>سرعة التجاوب والالتزام:</span>
                  <span className="text-base text-purple-700">{communicationScore}/10</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={communicationScore}
                  onChange={e => setCommunicationScore(Number(e.target.value))}
                  className="w-full accent-purple-600 cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Three Mandatory QC Questions */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
              الأسئلة الرقابية الإلزامية (WhatsApp QC Checklist)
            </h3>

            {/* Q1 */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-medium text-slate-800">
                1. هل توجد ملاحظات أو شكاوى من طرف العميل؟
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHasNotes(false)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                    !hasNotes ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  لا
                </button>
                <button
                  type="button"
                  onClick={() => setHasNotes(true)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                    hasNotes ? 'bg-rose-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  نعم
                </button>
              </div>
            </div>

            {/* Q2 */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-medium text-slate-800">
                2. هل توجد ملاحظات سابقة لم تتم معالجتها من فرق التنفيذ؟
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHasUnresolvedPreviousNotes(false)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                    !hasUnresolvedPreviousNotes ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  لا
                </button>
                <button
                  type="button"
                  onClick={() => setHasUnresolvedPreviousNotes(true)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                    hasUnresolvedPreviousNotes ? 'bg-rose-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  نعم (متكررة)
                </button>
              </div>
            </div>

            {/* Q3 */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
              <span className="text-xs font-medium text-slate-800">
                3. هل توجد أي خدمة متفق عليها يشعر العميل بأنها لم تقدم بالشكل المطلوب؟
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setHasUnfulfilledServices(false)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                    !hasUnfulfilledServices ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  لا
                </button>
                <button
                  type="button"
                  onClick={() => setHasUnfulfilledServices(true)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition ${
                    hasUnfulfilledServices ? 'bg-rose-600 text-white' : 'bg-slate-200 text-slate-700'
                  }`}
                >
                  نعم (خلل تعاقدي)
                </button>
              </div>
            </div>
          </div>

          {/* Details & Action */}
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                ملاحظات وردود العميل بالتفصيل *
              </label>
              <textarea
                value={feedbackDetails}
                onChange={e => setFeedbackDetails(e.target.value)}
                placeholder="اكتب هنا ملخص ما ذكره العميل خلال المحادثة بالتفصيل..."
                rows={3}
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                الإجراء المتخذ من فريق الـ Quality Control
              </label>
              <input
                type="text"
                value={actionTaken}
                onChange={e => setActionTaken(e.target.value)}
                placeholder="مثال: تحويل الملاحظة لمدير المشروع للتنفيذ ورفع الحالة للإدارة"
                className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-800 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
              />
            </div>
          </div>

          {/* WhatsApp Chat Screenshot Upload Section */}
          <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <ImageIcon className="w-4 h-4 text-emerald-600" />
                إرفاق سكرين شوت لمحادثة الواتساب (WhatsApp Screenshot)
              </h3>

              <button
                type="button"
                onClick={handleGenerateSimulatedScreenshot}
                className="flex items-center gap-1 text-[11px] font-bold text-emerald-700 hover:text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200"
                title="إنشاء معاينة لمحادثة الواتساب بناءً على المدخلات"
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>توليد سكرين شوت تلقائي</span>
              </button>
            </div>

            {/* Dropzone */}
            <div
              onDragOver={e => {
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={handleDrop}
              className={`p-6 border-2 border-dashed rounded-2xl text-center transition flex flex-col items-center justify-center gap-2 ${
                isDragOver
                  ? 'border-emerald-500 bg-emerald-50'
                  : 'border-slate-300 bg-slate-50 hover:bg-slate-100/70'
              }`}
            >
              {screenshotUrl ? (
                <div className="space-y-3 w-full">
                  <div className="max-h-48 overflow-hidden rounded-xl border border-slate-200 shadow-sm mx-auto max-w-sm">
                    <img
                      src={screenshotUrl}
                      alt="Uploaded Screenshot"
                      className="w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="flex items-center justify-center gap-2">
                    <span className="text-xs text-emerald-700 font-bold flex items-center gap-1">
                      <Check className="w-4 h-4" /> تم إرفاق الصورة ({screenshotName || 'screenshot.png'})
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setScreenshotUrl('');
                        setScreenshotName('');
                      }}
                      className="text-xs text-rose-600 hover:underline font-semibold"
                    >
                      إزالة الصورة
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <Upload className="w-8 h-8 text-slate-400" />
                  <p className="text-xs text-slate-600">
                    اسحب وأفلت صورة السكرين شوت هنا، أو{' '}
                    <label className="text-emerald-600 hover:underline font-bold cursor-pointer">
                      تصفح من جهازك
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </p>
                  <span className="text-[10px] text-slate-400">
                    يدعم جميع صيغ الصور (PNG, JPG, SVG, WebP)
                  </span>
                </>
              )}
            </div>
          </div>

          {/* Boundaries Reminder */}
          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/80 text-[11px] text-amber-900 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <p>
              <strong>تذكير بحدود صلاحيات الـ QC:</strong> أي طلب تنفيذ جديد يرسله العميل للـ QC يتم تحويله للجهة المسؤولة، ولا يقوم فريق الجودة بإدارته أو تنفيذه أو إعطاء أي وعود تنفيذية.
            </p>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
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
              <span>حفظ وتوثيق نتائج التواصل</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
