import React, { useState } from 'react';
import { useQc } from '../../context/QcContext';
import {
  MessageCircle,
  Plus,
  Search,
  Image as ImageIcon,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  ZoomIn,
  Calendar,
  Phone,
  User,
  FileSpreadsheet,
} from 'lucide-react';
import { ImageLightboxModal } from '../ImageLightboxModal';
import { exportWhatsAppFeedbacksToExcel } from '../../utils/excelExport';

interface WhatsAppFeedbackViewProps {
  onOpenNewFeedback: () => void;
}

export const WhatsAppFeedbackView: React.FC<WhatsAppFeedbackViewProps> = ({
  onOpenNewFeedback,
}) => {
  const { feedbacks, setSelectedClientId, clients } = useQc();

  const [searchTerm, setSearchTerm] = useState('');
  const [filterWithScreenshot, setFilterWithScreenshot] = useState(false);
  const [filterWithNotes, setFilterWithNotes] = useState(false);

  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [lightboxTitle, setLightboxTitle] = useState('');

  const filteredFeedbacks = feedbacks.filter(fb => {
    const clean = searchTerm.trim().toLowerCase();
    const matchesSearch =
      !clean ||
      fb.clientName.toLowerCase().includes(clean) ||
      fb.contactPerson.toLowerCase().includes(clean) ||
      fb.whatsappNumber.toLowerCase().includes(clean) ||
      fb.feedbackDetails.toLowerCase().includes(clean);

    const matchesScreenshot = !filterWithScreenshot || !!fb.screenshotUrl;
    const matchesNotes = !filterWithNotes || fb.hasNotes || fb.hasUnresolvedPreviousNotes;

    return matchesSearch && matchesScreenshot && matchesNotes;
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-md bg-teal-100 text-teal-800 border border-teal-300">
              WhatsApp Feedback Channel
            </span>
            <h1 className="text-xl font-black text-slate-900">
              سجل تواصل الواتساب وقياس رضا العملاء والسكرين شوت ({feedbacks.length} تواصل)
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            قناة مستقلة لقياس رضا العميل، توثيق محادثات الواتساب بسكرين شوت رسمي، وحصر الملاحظات غير المعالجة.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onOpenNewFeedback}
            className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white rounded-xl shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>توثيق محادثة جديدة</span>
          </button>

          <button
            onClick={() => exportWhatsAppFeedbacksToExcel(filteredFeedbacks)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-md transition"
            title="تصدير سجل الواتساب إلى ملف إكسل"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>تصدير Excel (.xlsx)</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            placeholder="بحث باسم العميل، المسؤول، رقم الهاتف، أو نص الملاحظة..."
            className="w-full pr-10 pl-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFilterWithScreenshot(!filterWithScreenshot)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
              filterWithScreenshot
                ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            📸 تحتوي على سكرين شوت فقط
          </button>

          <button
            type="button"
            onClick={() => setFilterWithNotes(!filterWithNotes)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
              filterWithNotes
                ? 'bg-rose-600 text-white border-rose-600 shadow-sm'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
            }`}
          >
            ⚠️ تحتوي على ملاحظات أو شكاوى
          </button>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFeedbacks.map(fb => {
          const clientObj = clients.find(c => c.id === fb.clientId);

          return (
            <div
              key={fb.id}
              className="bg-white rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition overflow-hidden flex flex-col justify-between"
            >
              {/* Card Header */}
              <div className="p-5 border-b border-slate-100 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-teal-50 text-teal-700 flex items-center justify-center font-bold text-xs font-mono">
                      {clientObj?.clientNumber || 'QC'}
                    </span>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm">{fb.clientName}</h3>
                      <span className="text-[11px] text-slate-400 flex items-center gap-1">
                        <Calendar className="w-3 h-3" />
                        {fb.contactDate}
                      </span>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-xl bg-teal-50 text-teal-800 font-black text-xs border border-teal-200">
                    {fb.csatScore}/10 CSAT
                  </span>
                </div>

                {/* Contact person details */}
                <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl">
                  <span className="flex items-center gap-1">
                    <User className="w-3.5 h-3.5 text-slate-400" />
                    {fb.contactPerson}
                  </span>
                  <span className="flex items-center gap-1 font-mono text-[11px]" dir="ltr">
                    <Phone className="w-3 h-3 text-slate-400" />
                    {fb.whatsappNumber}
                  </span>
                </div>
              </div>

              {/* Feedback Content */}
              <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                <div>
                  {/* Three Questions Badges */}
                  <div className="grid grid-cols-3 gap-1.5 text-center mb-3">
                    <div
                      className={`p-1.5 rounded-lg text-[10px] font-bold ${
                        fb.hasNotes ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {fb.hasNotes ? 'يوجد ملاحظات' : 'لا ملاحظات'}
                    </div>

                    <div
                      className={`p-1.5 rounded-lg text-[10px] font-bold ${
                        fb.hasUnresolvedPreviousNotes
                          ? 'bg-rose-100 text-rose-800 border border-rose-300 font-black'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {fb.hasUnresolvedPreviousNotes ? 'سوابق معلقة ⚠️' : 'سوابق معالجة ✓'}
                    </div>

                    <div
                      className={`p-1.5 rounded-lg text-[10px] font-bold ${
                        fb.hasUnfulfilledServices
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-emerald-50 text-emerald-700'
                      }`}
                    >
                      {fb.hasUnfulfilledServices ? 'نقص خدمات' : 'خدمات مطابقة'}
                    </div>
                  </div>

                  {/* Feedback Details */}
                  <div className="p-3 bg-slate-50 rounded-xl text-xs text-slate-700 leading-relaxed border border-slate-100">
                    <p className="font-semibold text-slate-900 mb-0.5">رد العميل:</p>
                    <p className="line-clamp-3">{fb.feedbackDetails}</p>
                  </div>
                </div>

                {/* Screenshot Preview */}
                {fb.screenshotUrl && (
                  <div className="mt-3">
                    <div
                      onClick={() => {
                        setLightboxImage(fb.screenshotUrl!);
                        setLightboxTitle(`سكرين شوت محادثة واتساب - ${fb.clientName} (${fb.contactDate})`);
                      }}
                      className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-900/5 aspect-video cursor-pointer"
                    >
                      <img
                        src={fb.screenshotUrl}
                        alt="WhatsApp screenshot preview"
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2 text-white text-xs font-bold">
                        <ZoomIn className="w-5 h-5" />
                        <span>تكبير السكرين شوت</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Card Footer: Action & Dossier link */}
              <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between text-xs">
                <span className="text-slate-500 truncate max-w-[200px]" title={fb.actionTaken}>
                  <strong>QC:</strong> {fb.actionTaken || 'تم التوثيق'}
                </span>

                <button
                  onClick={() => setSelectedClientId(fb.clientId)}
                  className="text-teal-700 hover:text-teal-900 font-bold flex items-center gap-1 hover:underline shrink-0"
                >
                  <span>ملف العميل</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <ImageLightboxModal
          isOpen={true}
          imageUrl={lightboxImage}
          title={lightboxTitle}
          onClose={() => setLightboxImage(null)}
        />
      )}
    </div>
  );
};
