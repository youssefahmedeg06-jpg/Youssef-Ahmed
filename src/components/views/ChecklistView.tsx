import React, { useState } from 'react';
import { useQc } from '../../context/QcContext';
import {
  ClipboardCheck,
  Plus,
  Search,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ExternalLink,
  Calendar,
  User,
  FileSpreadsheet,
  Printer,
} from 'lucide-react';
import { exportChecklistAuditsToExcel } from '../../utils/excelExport';

interface ChecklistViewProps {
  onOpenNewAudit: () => void;
}

const CHECKLIST_STANDARDS = [
  { id: 1, title: 'سير المشروع (Workflow Regularity)', desc: 'انتظام العمل والتنفيذ دون توقف أو انقطاع في النشر أو الحملات.' },
  { id: 2, title: 'الالتزام بالخطة (Plan Adherence)', desc: 'مطابقة الأنشطة المنفذة لما ورد في الخطة التسويقية الاستراتيجية المعتمدة.' },
  { id: 3, title: 'الالتزام بالمواعيد (Deadlines)', desc: 'تسليم المواد وجداول النشر والتقارير في التواريخ المقررة مسبقاً.' },
  { id: 4, title: 'جودة المحتوى (Content Quality)', desc: 'صياغة جذابة وخالية من الأخطاء الإملائية واللغوية ومناسبة لجمهور البراند.' },
  { id: 5, title: 'جودة التصميم (Design Quality)', desc: 'التزام تام بأدلة الهوية البصرية، جودة دقة الصور والألوان الاحترافية.' },
  { id: 6, title: 'جودة الفيديو (Video Quality)', desc: 'مونتاج احترافي، سرعة إيقاع ملائمة، نقاء الصوت ومطابقة المقاسات للمنصات.' },
  { id: 7, title: 'الحملات الإعلانية (Paid Ads)', desc: 'تحقيق مستهدفات الـ ROAS، سلامة بكسل التتبع، تحسين الميزانيات والاستهداف.' },
  { id: 8, title: 'محركات البحث (SEO)', desc: 'تحسين الكلمات المفتاحية، بناء الروابط وسرعة أرشفة المقالات والصفحات.' },
  { id: 9, title: 'الموقع الإلكتروني (Website)', desc: 'سرعة التحميل، تجربة مستخدم خالية من أخطاء الروابط وملاءمة الجوال.' },
  { id: 10, title: 'التقارير (Reporting)', desc: 'تسليم تقارير تحليلية شاملة للأداء والنتائج مع بداية كل شهر دون تأخير.' },
  { id: 11, title: 'ملاحظات العميل (Client Feedback)', desc: 'متابعة قناة الواتساب المستقلة وحصر أي شكوى ومعالجتها فورياً.' },
  { id: 12, title: 'الالتزامات التعاقدية (SOW)', desc: 'التأكد من تقديم كل الخدمات المتفق عليها في العقد بدون أي نقص.' },
];

export const ChecklistView: React.FC<ChecklistViewProps> = ({ onOpenNewAudit }) => {
  const { audits, clients, setSelectedClientId } = useQc();
  const [searchTerm, setSearchTerm] = useState('');

  const filteredAudits = audits.filter(a => {
    const clean = searchTerm.trim().toLowerCase();
    return (
      !clean ||
      a.clientName.toLowerCase().includes(clean) ||
      a.auditorName.toLowerCase().includes(clean) ||
      a.generalRecommendations.toLowerCase().includes(clean)
    );
  });

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 text-xs font-bold rounded-md bg-blue-100 text-blue-800 border border-blue-300">
              QC Unified Checklist
            </span>
            <h1 className="text-xl font-black text-slate-900">
              قائمة الفحص الموحدة للـ Quality Control (الـ 12 بنداً الرقابياً)
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            معايير التدقيق الأسبوعي والشامل لتقييم مخرجات جميع الفرق وضمان مطابقة عقود العملاء.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onOpenNewAudit}
            className="flex items-center gap-1.5 px-4 py-2.5 text-xs font-bold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md transition"
          >
            <Plus className="w-4 h-4" />
            <span>بدء تدقيق وفحص جديد</span>
          </button>

          <button
            onClick={() => exportChecklistAuditsToExcel(filteredAudits)}
            className="flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white rounded-xl shadow-md transition"
            title="تصدير سجل الفحوصات والتدقيق إلى ملف إكسل"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>تصدير Excel (.xlsx)</span>
          </button>
        </div>
      </div>

      {/* 12 Standards Reference Grid */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-sm font-black text-slate-900">
          معايير الـ Checklist الـ 12 المعتمدة لمراقبة وضمان الجودة:
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {CHECKLIST_STANDARDS.map(item => (
            <div key={item.id} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex gap-3 items-start">
              <span className="w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">
                {item.id}
              </span>
              <div>
                <h3 className="font-bold text-xs text-slate-900">{item.title}</h3>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Audits List */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-sm font-black text-slate-900">
            سجل مراجعات وتدقيقات الـ Checklist المنجزة ({audits.length} مراجعة)
          </h2>

          <div className="relative min-w-[240px]">
            <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="بحث باسم العميل أو المدقق..."
              className="w-full pr-10 pl-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
            />
          </div>
        </div>

        <div className="space-y-3">
          {filteredAudits.map(audit => (
            <div
              key={audit.id}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-900 text-sm">{audit.clientName}</span>
                  <span className="text-xs text-slate-400">• {audit.auditDate}</span>
                  <span className="text-xs text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                    المدقق: {audit.auditorName}
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  <strong>التوصيات:</strong> {audit.generalRecommendations}
                </p>
              </div>

              <div className="flex items-center gap-4 shrink-0">
                <div className="text-left">
                  <span className="text-xl font-black text-emerald-700">{audit.calculatedScore}</span>
                  <span className="text-xs text-slate-400">/100</span>
                </div>

                <button
                  onClick={() => setSelectedClientId(audit.clientId)}
                  className="p-2 bg-white text-slate-700 hover:text-emerald-700 rounded-xl border border-slate-200 shadow-sm transition"
                  title="عرض بطاقة العميل"
                >
                  <ExternalLink className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
