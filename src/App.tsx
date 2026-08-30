/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { QcProvider, useQc } from './context/QcContext';
import {
  LayoutDashboard,
  FileSpreadsheet,
  MessageCircle,
  AlertTriangle,
  ClipboardCheck,
  FileText,
  Building2,
  Scale,
  Search,
  RotateCcw,
  CheckCircle2,
  Cloud,
  RefreshCw,
  Download,
  Upload,
  Database,
  Check,
} from 'lucide-react';

import { DashboardView } from './components/views/DashboardView';
import { MasterFileView } from './components/views/MasterFileView';
import { WhatsAppFeedbackView } from './components/views/WhatsAppFeedbackView';
import { IssueTrackerView } from './components/views/IssueTrackerView';
import { ChecklistView } from './components/views/ChecklistView';
import { WeeklyReportView } from './components/views/WeeklyReportView';
import { CompanyReportView } from './components/views/CompanyReportView';
import { EscalationMatrixView } from './components/views/EscalationMatrixView';

import { ClientDossierModal } from './components/ClientDossierModal';
import { NewFeedbackModal } from './components/NewFeedbackModal';
import { NewIssueModal } from './components/NewIssueModal';
import { NewAuditModal } from './components/NewAuditModal';
import { NewClientModal } from './components/NewClientModal';

const AppContent: React.FC = () => {
  const {
    activeView,
    setActiveView,
    selectedClientId,
    setSelectedClientId,
    issues,
    clients,
    getClientByIdOrNumber,
    resetToInitialData,
    isSyncing,
    isCloudSynced,
    lastSyncedAt,
    syncNow,
    exportBackupJson,
    importBackupJson,
  } = useQc();

  // Modals state
  const [isNewClientOpen, setIsNewClientOpen] = useState(false);
  const [isNewFeedbackOpen, setIsNewFeedbackOpen] = useState(false);
  const [feedbackClientId, setFeedbackClientId] = useState<string | null>(null);

  const [isNewIssueOpen, setIsNewIssueOpen] = useState(false);
  const [issueClientId, setIssueClientId] = useState<string | null>(null);

  const [isNewAuditOpen, setIsNewAuditOpen] = useState(false);
  const [auditClientId, setAuditClientId] = useState<string | null>(null);

  const [isSyncModalOpen, setIsSyncModalOpen] = useState(false);
  const [importSuccess, setImportSuccess] = useState(false);
  const [importError, setImportError] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [navSearch, setNavSearch] = useState('');
  const [searchError, setSearchError] = useState(false);

  const criticalIssuesCount = issues.filter(
    i => (i.severity === 'Critical' || i.severity === 'High') && i.status !== 'Resolved'
  ).length;

  const handleNavSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!navSearch.trim()) return;

    const found = getClientByIdOrNumber(navSearch);
    if (found) {
      setSearchError(false);
      setSelectedClientId(found.id);
      setNavSearch('');
    } else {
      setSearchError(true);
      setTimeout(() => setSearchError(false), 2500);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const ok = await importBackupJson(file);
    if (ok) {
      setImportSuccess(true);
      setTimeout(() => setImportSuccess(false), 3000);
    } else {
      setImportError(true);
      setTimeout(() => setImportError(false), 3000);
    }
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  interface NavItem {
    id: 'dashboard' | 'master' | 'whatsapp' | 'issues' | 'checklist' | 'weekly_report' | 'companies' | 'escalation';
    label: string;
    icon: React.ElementType;
    badge?: string | number;
    badgeColor?: string;
  }

  const navItems: NavItem[] = [
    { id: 'dashboard', label: 'لوحة المراقبة', icon: LayoutDashboard },
    { id: 'master', label: 'ملف الـ QC الرئيسي', icon: FileSpreadsheet, badge: clients.length },
    { id: 'whatsapp', label: 'تواصل الواتساب والسكرين شوت', icon: MessageCircle },
    { id: 'issues', label: 'سجل الملاحظات والمشاكل', icon: AlertTriangle, badge: criticalIssuesCount > 0 ? `${criticalIssuesCount} حرج` : undefined, badgeColor: 'bg-rose-600 text-white' },
    { id: 'checklist', label: 'قائمة الفحص (12 بند)', icon: ClipboardCheck },
    { id: 'weekly_report', label: 'تقرير الإدارة الأسبوعي', icon: FileText },
    { id: 'companies', label: 'تقرير جودة الشركات', icon: Building2 },
    { id: 'escalation', label: 'مصفوفة التصعيد والصلاحيات', icon: Scale },
  ];

  return (
    <div className="min-h-screen bg-[#F3F4F6] text-[#1F2937] flex flex-col font-sans selection:bg-emerald-500 selection:text-white" dir="rtl">
      {/* Top Bento Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 gap-4">
            {/* Logo & Brand */}
            <div className="flex items-center gap-3 shrink-0">
              <div className="bg-[#10B981] p-2 rounded-xl text-white shadow-sm flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5 stroke-[2.5]" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base sm:text-lg font-bold tracking-tight text-gray-900">
                    نظام مراقبة الجودة
                  </h1>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                    QC Command Center
                  </span>
                </div>
                <p className="text-[11px] text-gray-500 font-medium hidden sm:block">
                  النظام الرقابي المستقل المعتمد لتقييم المخرجات وإصدار التقارير
                </p>
              </div>
            </div>

            {/* Quick Header Client Number Search (Bento Pill Search) */}
            <div className="hidden md:flex items-center flex-1 max-w-md mx-4">
              <form onSubmit={handleNavSearch} className="w-full relative">
                <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  value={navSearch}
                  onChange={e => setNavSearch(e.target.value)}
                  placeholder="بحث برقم العميل (مثال: 101، 103)..."
                  className="w-full bg-gray-100 hover:bg-gray-100/80 focus:bg-white border-none rounded-full py-2 px-4 pr-10 text-xs sm:text-sm text-gray-800 placeholder-gray-400 focus:ring-2 focus:ring-emerald-500 transition shadow-inner"
                />
                {searchError && (
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-rose-600 font-bold bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                    غير موجود!
                  </span>
                )}
              </form>
            </div>

            {/* Header Right Actions */}
            <div className="flex items-center gap-2">
              {/* Cloud Sync Status Badge */}
              <button
                onClick={() => setIsSyncModalOpen(true)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition ${
                  isSyncing
                    ? 'bg-amber-50 text-amber-800 border-amber-200'
                    : isCloudSynced
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-gray-50 text-gray-700 border-gray-200 hover:bg-gray-100'
                }`}
                title="حالة المزامنة السحابية وقاعدة البيانات المشتركة"
              >
                {isSyncing ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-amber-600" />
                    <span className="hidden sm:inline">جاري المزامنة...</span>
                  </>
                ) : (
                  <>
                    <Cloud className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="hidden sm:inline">متزامن سحابياً</span>
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  </>
                )}
              </button>

              <button
                onClick={() => {
                  setFeedbackClientId(null);
                  setIsNewFeedbackOpen(true);
                }}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl transition border border-gray-200"
              >
                <MessageCircle className="w-4 h-4 text-teal-600" />
                <span>+ تواصل واتساب</span>
              </button>

              <button
                onClick={() => {
                  setIssueClientId(null);
                  setIsNewIssueOpen(true);
                }}
                className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-xs transition"
              >
                <AlertTriangle className="w-4 h-4" />
                <span>+ تسجيل مشكلة</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Bento Tabs Bar */}
        <div className="bg-white border-t border-gray-100 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto flex items-center gap-1.5 overflow-x-auto py-2.5 no-scrollbar">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeView === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => setActiveView(item.id as any)}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap transition shrink-0 ${
                    isActive
                      ? 'bg-emerald-600 text-white shadow-xs font-bold'
                      : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                  {item.badge !== undefined && (
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${
                        item.badgeColor || (isActive ? 'bg-emerald-700 text-white' : 'bg-gray-200 text-gray-700')
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Bento Grid Content View Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8">
        {activeView === 'dashboard' && (
          <DashboardView
            onOpenNewClient={() => setIsNewClientOpen(true)}
            onOpenNewFeedback={cid => {
              setFeedbackClientId(cid || null);
              setIsNewFeedbackOpen(true);
            }}
            onOpenNewIssue={cid => {
              setIssueClientId(cid || null);
              setIsNewIssueOpen(true);
            }}
            onOpenNewAudit={cid => {
              setAuditClientId(cid || null);
              setIsNewAuditOpen(true);
            }}
            onOpenDossier={cid => setSelectedClientId(cid)}
          />
        )}

        {activeView === 'master' && (
          <MasterFileView
            onOpenDossier={cid => setSelectedClientId(cid)}
            onOpenNewClient={() => setIsNewClientOpen(true)}
          />
        )}

        {activeView === 'whatsapp' && (
          <WhatsAppFeedbackView
            onOpenNewFeedback={cid => {
              setFeedbackClientId(cid || null);
              setIsNewFeedbackOpen(true);
            }}
          />
        )}

        {activeView === 'issues' && (
          <IssueTrackerView
            onOpenNewIssue={cid => {
              setIssueClientId(cid || null);
              setIsNewIssueOpen(true);
            }}
          />
        )}

        {activeView === 'checklist' && (
          <ChecklistView
            onOpenNewAudit={cid => {
              setAuditClientId(cid || null);
              setIsNewAuditOpen(true);
            }}
          />
        )}

        {activeView === 'weekly_report' && <WeeklyReportView />}

        {activeView === 'companies' && <CompanyReportView />}

        {activeView === 'escalation' && <EscalationMatrixView />}
      </main>

      {/* Modals & Dialogs */}

      {/* 1. Client Dossier 360 Modal */}
      {selectedClientId && (
        <ClientDossierModal
          clientId={selectedClientId}
          isOpen={!!selectedClientId}
          onClose={() => setSelectedClientId(null)}
          onOpenNewFeedback={() => {
            setFeedbackClientId(selectedClientId);
            setIsNewFeedbackOpen(true);
          }}
          onOpenNewIssue={() => {
            setIssueClientId(selectedClientId);
            setIsNewIssueOpen(true);
          }}
          onOpenNewAudit={() => {
            setAuditClientId(selectedClientId);
            setIsNewAuditOpen(true);
          }}
        />
      )}

      {/* 2. New Feedback & WhatsApp Screenshot Modal */}
      {isNewFeedbackOpen && (
        <NewFeedbackModal
          isOpen={isNewFeedbackOpen}
          onClose={() => {
            setIsNewFeedbackOpen(false);
            setFeedbackClientId(null);
          }}
          defaultClientId={feedbackClientId}
        />
      )}

      {/* 3. New Issue Tracker Modal */}
      {isNewIssueOpen && (
        <NewIssueModal
          isOpen={isNewIssueOpen}
          onClose={() => {
            setIsNewIssueOpen(false);
            setIssueClientId(null);
          }}
          defaultClientId={issueClientId}
        />
      )}

      {/* 4. New Checklist Audit Modal */}
      {isNewAuditOpen && (
        <NewAuditModal
          isOpen={isNewAuditOpen}
          onClose={() => {
            setIsNewAuditOpen(false);
            setAuditClientId(null);
          }}
          defaultClientId={auditClientId}
        />
      )}

      {/* 5. New Client Creation Modal */}
      {isNewClientOpen && (
        <NewClientModal
          isOpen={isNewClientOpen}
          onClose={() => setIsNewClientOpen(false)}
        />
      )}

      {/* 6. Cloud Database & Sync Management Modal */}
      {isSyncModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 animate-in fade-in zoom-in duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center">
                  <Database className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">
                    مركز مزامنة وقاعدة البيانات السحابية
                  </h3>
                  <p className="text-xs text-slate-500">
                    مزامنة حية بين الهاتف والكمبيوتر وجميع الأجهزة
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsSyncModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 flex items-center justify-center text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs sm:text-sm">
              {/* Status Box */}
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-start gap-3">
                <div className="w-3 h-3 rounded-full bg-emerald-500 mt-1 shrink-0 animate-ping"></div>
                <div className="flex-1">
                  <div className="font-bold text-emerald-950 flex items-center justify-between">
                    <span>حالة المزامنة السحابية: متصل ومحفوظ 🟢</span>
                    {isSyncing && <span className="text-[10px] text-amber-700 font-bold">جاري المزامنة...</span>}
                  </div>
                  <p className="text-xs text-emerald-800 mt-1 leading-relaxed">
                    يتم حفظ كافة التعديلات والإضافات على الخادم السحابي المشترك تلقائياً. عند فتح التطبيق من الهاتف أو الكمبيوتر ستجد أحدث البيانات فوراً.
                  </p>
                  {lastSyncedAt && (
                    <div className="text-[11px] text-emerald-700 mt-2 font-medium">
                      آخر مزامنة ناجحة: {lastSyncedAt.toLocaleTimeString('ar-SA')} ({lastSyncedAt.toLocaleDateString('ar-SA')})
                    </div>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  onClick={async () => {
                    await syncNow();
                  }}
                  disabled={isSyncing}
                  className="flex items-center justify-center gap-2 p-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl transition disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
                  <span>مزامنة فورية الآن</span>
                </button>

                <button
                  onClick={() => exportBackupJson()}
                  className="flex items-center justify-center gap-2 p-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-2xl transition"
                >
                  <Download className="w-4 h-4 text-slate-600" />
                  <span>تصدير نسخة احتياطية (JSON)</span>
                </button>
              </div>

              {/* Import Section */}
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="font-bold text-slate-800">استيراد نسخة احتياطية</div>
                  <div className="text-[11px] text-slate-500">استرجاع البيانات من ملف JSON خارجي</div>
                </div>
                <div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImportFile}
                    accept=".json"
                    className="hidden"
                  />
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 font-bold rounded-xl text-xs transition"
                  >
                    <Upload className="w-3.5 h-3.5 text-blue-600" />
                    <span>رفع ملف</span>
                  </button>
                </div>
              </div>

              {importSuccess && (
                <div className="p-3 bg-emerald-100 text-emerald-900 rounded-xl font-bold text-xs flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-700" />
                  <span>تم استيراد ومزامنة النسخة الاحتياطية بنجاح!</span>
                </div>
              )}

              {importError && (
                <div className="p-3 bg-rose-100 text-rose-900 rounded-xl font-bold text-xs">
                  الملف غير صالح، يرجى التأكد من اختيار ملف JSON صحيح.
                </div>
              )}

              {/* Reset to initial data */}
              <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] text-slate-400">إعادة ضبط البيانات إلى الوضع الافتراضي:</span>
                <button
                  onClick={() => {
                    resetToInitialData();
                    setIsSyncModalOpen(false);
                  }}
                  className="text-xs text-rose-600 hover:text-rose-700 hover:underline font-bold"
                >
                  إعادة ضبط المصنع
                </button>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex justify-end">
              <button
                onClick={() => setIsSyncModalOpen(false)}
                className="px-5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition"
              >
                إغلاق
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function App() {
  return (
    <QcProvider>
      <AppContent />
    </QcProvider>
  );
}
