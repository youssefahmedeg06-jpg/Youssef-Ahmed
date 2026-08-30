import React, { useState, useEffect } from 'react';
import { useQc } from '../context/QcContext';
import { ExecutingCompany } from '../types';
import { X, Building2, User, Phone, Mail, Sparkles, Check, AlertCircle } from 'lucide-react';

interface ManageCompanyModalProps {
  isOpen: boolean;
  onClose: () => void;
  companyToEdit?: ExecutingCompany | null;
}

export const ManageCompanyModal: React.FC<ManageCompanyModalProps> = ({
  isOpen,
  onClose,
  companyToEdit,
}) => {
  const { addCompany, updateCompany, companies } = useQc();

  const [name, setName] = useState('');
  const [managerName, setManagerName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [specialty, setSpecialty] = useState('');
  const [defaultDepartment, setDefaultDepartment] = useState('');
  const [status, setStatus] = useState<'active' | 'inactive'>('active');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (companyToEdit && isOpen) {
      setName(companyToEdit.name || '');
      setManagerName(companyToEdit.managerName || '');
      setPhone(companyToEdit.phone || '');
      setEmail(companyToEdit.email || '');
      setSpecialty(companyToEdit.specialty || '');
      setDefaultDepartment(companyToEdit.defaultDepartment || '');
      setStatus(companyToEdit.status || 'active');
      setNotes(companyToEdit.notes || '');
    } else if (isOpen) {
      setName('');
      setManagerName('');
      setPhone('');
      setEmail('');
      setSpecialty('');
      setDefaultDepartment('إعلانات ممولة وسوشيال ميديا');
      setStatus('active');
      setNotes('');
    }
    setError(null);
  }, [companyToEdit?.id, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('يرجى إدخال اسم الشركة المنفذة');
      return;
    }

    // Check duplicate name
    const isDuplicate = companies.some(
      c => c.name.trim().toLowerCase() === name.trim().toLowerCase() && c.id !== companyToEdit?.id
    );
    if (isDuplicate) {
      setError('يوجد بالفعل شركة مسجلة بهذا الاسم');
      return;
    }

    if (companyToEdit) {
      updateCompany(
        companyToEdit.id,
        {
          name: name.trim(),
          managerName: managerName.trim(),
          phone: phone.trim(),
          email: email.trim(),
          specialty: specialty.trim(),
          defaultDepartment: defaultDepartment.trim(),
          status,
          notes: notes.trim(),
        },
        companyToEdit.name
      );
    } else {
      addCompany({
        name: name.trim(),
        managerName: managerName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        specialty: specialty.trim(),
        defaultDepartment: defaultDepartment.trim(),
        status,
        notes: notes.trim(),
      });
    }

    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-xl w-full overflow-hidden animate-scaleUp">
        {/* Header */}
        <div className="bg-slate-900 text-white p-6 flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-2xl border border-emerald-500/30">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-black text-white">
                {companyToEdit ? 'تعديل بيانات الشركة المنفذة' : 'إضافة شركة منفذة جديدة'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {companyToEdit
                  ? 'تحديث بيانات واعتماد وتفاصيل الفريق أو الشركة المسؤولة عن التنفيذ'
                  : 'تسجيل جهة تنفيذية جديدة لإسناد المشاريع ومتابعة مؤشرات جودتها'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl bg-slate-800/80 hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Company Name */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              اسم الشركة أو الفريق المنفذ <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="مثال: شركة ألفا للإنتاج والتسويق، ميديا سكيلز..."
                required
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 pr-10 text-xs sm:text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 transition"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Manager Name */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                اسم المدير المسؤول / جهة الاتصال
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={managerName}
                  onChange={e => setManagerName(e.target.value)}
                  placeholder="مثال: أحمد عبد العزيز"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 pr-10 text-xs sm:text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 transition"
                />
              </div>
            </div>

            {/* Phone Number */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                رقم الهاتف / الواتساب
              </label>
              <div className="relative">
                <Phone className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  placeholder="+966 50 123 4567"
                  dir="ltr"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 pr-10 text-xs sm:text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 transition text-right"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                البريد الإلكتروني
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  placeholder="contact@company.com"
                  dir="ltr"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 pr-10 text-xs sm:text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 transition text-right"
                />
              </div>
            </div>

            {/* Status */}
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">حالة الشريك</label>
              <select
                value={status}
                onChange={e => setStatus(e.target.value as 'active' | 'inactive')}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-xs sm:text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 transition"
              >
                <option value="active">نشطة ومستمرة (Active)</option>
                <option value="inactive">متوقفة مؤقتاً (Inactive)</option>
              </select>
            </div>
          </div>

          {/* Specialty */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              التخصص والخدمات المنفذة الرئيسية
            </label>
            <input
              type="text"
              value={specialty}
              onChange={e => setSpecialty(e.target.value)}
              placeholder="مثال: إعلانات ممولة، كتابة محتوى، تصاميم موشن جرافيك، إدارة منصات..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-4 text-xs sm:text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 transition"
            />
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1.5">
              ملاحظات إدارية وتقييم أولي
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="أي ملاحظات حول نطاق العمل أو شروط التعاقد أو الكفاءة..."
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs sm:text-sm text-slate-900 focus:bg-white focus:ring-2 focus:ring-emerald-500 transition resize-none"
            />
          </div>

          {/* Footer Buttons */}
          <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition"
            >
              إلغاء
            </button>
            <button
              type="submit"
              className="flex items-center gap-2 px-6 py-2.5 text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-md transition"
            >
              <Check className="w-4 h-4" />
              <span>{companyToEdit ? 'حفظ التعديلات' : 'إضافة الشركة المنفذة'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
