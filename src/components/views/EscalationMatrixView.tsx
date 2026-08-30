import React from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  FileCheck,
  Scale,
  Sparkles,
  CheckCircle2,
  XCircle,
  HelpCircle,
} from 'lucide-react';

export const EscalationMatrixView: React.FC = () => {
  return (
    <div className="space-y-8 animate-fadeIn max-w-5xl mx-auto">
      {/* Header */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-2">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-0.5 text-xs font-bold rounded-md bg-purple-100 text-purple-800 border border-purple-300">
            QC Governance & Escalation
          </span>
          <h1 className="text-xl sm:text-2xl font-black text-slate-900">
            مصفوفة التصعيد وحدود الصلاحيات الرقابية المستقلة
          </h1>
        </div>
        <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
          إدارة مراقبة الجودة هي جهة رقابية وتقييمية وليست جهة تنفيذية، ولا تتدخل في إدارة المشاريع أو توزيع المهام أو تنفيذ الأعمال. دورها الأساسي: <strong>المراقبة ← التقييم ← تسجيل الملاحظات ← متابعة الملاحظات ← رفع التقارير للإدارة</strong>.
        </p>
      </div>

      {/* Two Columns: Do's and Don'ts for QC */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* QC Scope - What QC Does */}
        <div className="bg-emerald-50/70 border-2 border-emerald-300 rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-emerald-600 text-white">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-black text-emerald-950">صلاحيات ومسؤوليات الـ QC</h2>
              <p className="text-xs text-emerald-800">الدور الرقابي المعتمد</p>
            </div>
          </div>

          <ul className="space-y-2.5 text-xs text-emerald-950 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="text-emerald-600 font-black">✓</span>
              <span>متابعة جميع العملاء (30 عميل) وسير العمل أسبوعياً.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-600 font-black">✓</span>
              <span>مراجعة جودة المخرجات (محتوى، تصاميم، فيديوهات، حملات، تقارير).</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-600 font-black">✓</span>
              <span>التأكد من التزام كل جهة مسؤولة بتقديم الخدمات المتفق عليها.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-600 font-black">✓</span>
              <span>التواصل الأسبوعي مع العملاء عبر WhatsApp لقياس الرضا وتوثيق السكرين شوت.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-600 font-black">✓</span>
              <span>رصد وتصنيف المشاكل وإسنادها للمسؤولين ومتابعة حلها.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-emerald-600 font-black">✓</span>
              <span>رفع تقرير رقابي أسبوعي للإدارة التنفيذية وشهري للشركات.</span>
            </li>
          </ul>
        </div>

        {/* QC Boundaries - What QC NEVER does */}
        <div className="bg-rose-50/70 border-2 border-rose-300 rounded-3xl p-6 space-y-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-rose-600 text-white">
              <XCircle className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-base font-black text-rose-950">حدود الصلاحيات (محظورات التدخل)</h2>
              <p className="text-xs text-rose-800">حفاظاً على استقلالية الرقابة</p>
            </div>
          </div>

          <ul className="space-y-2.5 text-xs text-rose-950 leading-relaxed">
            <li className="flex items-start gap-2">
              <span className="text-rose-600 font-black">✕</span>
              <span>عدم إدارة المشاريع أو توجيه فرق العمل بتنفيذ مهام معينة.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-rose-600 font-black">✕</span>
              <span>عدم توزيع المهام على الموظفين أو التدخل في آلية عملهم اليومية.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-rose-600 font-black">✕</span>
              <span>عدم تقديم وعود تنفيذية أو زمنية للعملاء خلال التواصل.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-rose-600 font-black">✕</span>
              <span>أي طلب تنفيذ جديد من العميل يُحال فوراً لمدير المشروع دون التدخل فيه.</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="text-rose-600 font-black">✕</span>
              <span>الـ QC لا يستبدل عمل مديري المشاريع بل يقيم التزامهم ومخرجاتهم.</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Escalation Matrix Table */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <h2 className="text-base font-black text-slate-900 flex items-center gap-2">
          <Scale className="w-5 h-5 text-purple-600" />
          مصفوفة التصعيد الرقابي حسب مستوى الخطورة (Escalation Matrix)
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900 text-white font-bold">
                <th className="p-3.5 whitespace-nowrap">مستوى الخطورة</th>
                <th className="p-3.5 whitespace-nowrap">التعريف والأمثلة</th>
                <th className="p-3.5 whitespace-nowrap">زمن الاستجابة والتسجيل</th>
                <th className="p-3.5 whitespace-nowrap">جهة المعالجة والتصعيد</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-slate-800">
              <tr className="bg-emerald-50/40">
                <td className="p-3.5 font-bold text-emerald-800 whitespace-nowrap">
                  🟢 Low (منخفض)
                </td>
                <td className="p-3.5">
                  تعديلات لغوية بسيطة، استفسار عابر، ملاحظة تصميم طفيفة لا تؤثر على الجدول.
                </td>
                <td className="p-3.5 whitespace-nowrap">خلال 24-48 ساعة</td>
                <td className="p-3.5">مدير المشروع (PM) ومصمم/كاتب المحتوى</td>
              </tr>
              <tr className="bg-amber-50/40">
                <td className="p-3.5 font-bold text-amber-800 whitespace-nowrap">
                  🟡 Medium (متوسط)
                </td>
                <td className="p-3.5">
                  تأخير يوم إلى يومين في تسليم الخطة، خلل غير مؤثر في حملة إعلانية، عدم رد مؤقت.
                </td>
                <td className="p-3.5 whitespace-nowrap">خلال 24 ساعة</td>
                <td className="p-3.5">مدير المشروع والشركة المنفذة</td>
              </tr>
              <tr className="bg-orange-50/40">
                <td className="p-3.5 font-bold text-orange-800 whitespace-nowrap">
                  🟠 High (عالي)
                </td>
                <td className="p-3.5">
                  تأخير أكثر من 3 أيام، شكوى صريحة من العميل، انقطاع النشر، انخفاض حاد في الـ ROAS.
                </td>
                <td className="p-3.5 whitespace-nowrap">خلال 12 ساعة</td>
                <td className="p-3.5">مدير المشروع + إدارة الشركة المنفذة + إدراج في التقرير الأسبوعي</td>
              </tr>
              <tr className="bg-rose-50/60">
                <td className="p-3.5 font-black text-rose-800 whitespace-nowrap">
                  🔴 Critical (حرج)
                </td>
                <td className="p-3.5 font-semibold text-rose-950">
                  تهديد بفسخ العقد، توقف العمل تماماً، ملاحظات متكررة دون حل، انخفاض تقييم الـ QC لأقل من 70.
                </td>
                <td className="p-3.5 whitespace-nowrap font-bold text-rose-700">
                  فوري (مباشرة دون انتظار)
                </td>
                <td className="p-3.5 font-bold text-rose-900">
                  الإدارة التنفيذية والرقابية فوراً + اجتماع طارئ
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
