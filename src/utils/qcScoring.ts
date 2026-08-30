import { ScoreBreakdown, ScoreCategory, RiskLevel } from '../types';

export function calculateTotalQcScore(breakdown: ScoreBreakdown): number {
  const total =
    breakdown.deliverableQuality +
    breakdown.deadlineAdherence +
    breakdown.scopeAdherence +
    breakdown.workflowRegularity +
    breakdown.issueResolution +
    breakdown.clientSatisfaction;

  return Math.round(Math.min(100, Math.max(0, total)) * 10) / 10;
}

export function getScoreCategory(score: number): ScoreCategory {
  if (score >= 90) return 'excellent';
  if (score >= 80) return 'good';
  if (score >= 70) return 'needs_improvement';
  return 'critical';
}

export function getScoreCategoryLabel(category: ScoreCategory): {
  label: string;
  badgeClass: string;
  bgClass: string;
  borderClass: string;
  textClass: string;
  icon: string;
} {
  switch (category) {
    case 'excellent':
      return {
        label: 'ممتاز',
        badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300',
        bgClass: 'bg-emerald-500',
        borderClass: 'border-emerald-500',
        textClass: 'text-emerald-700',
        icon: '🟢',
      };
    case 'good':
      return {
        label: 'جيد',
        badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
        bgClass: 'bg-amber-500',
        borderClass: 'border-amber-500',
        textClass: 'text-amber-700',
        icon: '🟡',
      };
    case 'needs_improvement':
      return {
        label: 'يحتاج تحسين',
        badgeClass: 'bg-orange-100 text-orange-800 border-orange-300',
        bgClass: 'bg-orange-500',
        borderClass: 'border-orange-500',
        textClass: 'text-orange-700',
        icon: '🟠',
      };
    case 'critical':
      return {
        label: 'حرج',
        badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
        bgClass: 'bg-rose-500',
        borderClass: 'border-rose-500',
        textClass: 'text-rose-700',
        icon: '🔴',
      };
  }
}

export function getRiskLevelLabel(risk: RiskLevel): {
  label: string;
  badgeClass: string;
  color: string;
} {
  switch (risk) {
    case 'low':
      return { label: 'منخفض', badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200', color: '#10b981' };
    case 'medium':
      return { label: 'متوسط', badgeClass: 'bg-amber-50 text-amber-700 border-amber-200', color: '#f59e0b' };
    case 'high':
      return { label: 'مرتفع', badgeClass: 'bg-orange-50 text-orange-700 border-orange-200', color: '#f97316' };
    case 'critical':
      return { label: 'حرج جداً', badgeClass: 'bg-rose-50 text-rose-700 border-rose-300 font-bold', color: '#ef4444' };
  }
}

export function getSeverityLabel(severity: 'Low' | 'Medium' | 'High' | 'Critical'): {
  label: string;
  badgeClass: string;
} {
  switch (severity) {
    case 'Low':
      return { label: 'منخفض (Low)', badgeClass: 'bg-slate-100 text-slate-700 border-slate-300' };
    case 'Medium':
      return { label: 'متوسط (Medium)', badgeClass: 'bg-amber-100 text-amber-800 border-amber-300' };
    case 'High':
      return { label: 'عالي (High)', badgeClass: 'bg-orange-100 text-orange-800 border-orange-400 font-semibold' };
    case 'Critical':
      return { label: 'حرج (Critical)', badgeClass: 'bg-rose-100 text-rose-800 border-rose-400 font-bold animate-pulse' };
  }
}

export function getStatusLabel(status: string): { label: string; badgeClass: string } {
  switch (status) {
    case 'active':
      return { label: 'نشط', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
    case 'paused':
      return { label: 'موقوف مؤقتاً', badgeClass: 'bg-slate-100 text-slate-700 border-slate-300' };
    case 'at_risk':
      return { label: 'مهدد بالخسارة', badgeClass: 'bg-rose-100 text-rose-800 border-rose-300 font-bold' };
    case 'completed':
      return { label: 'مكتمل', badgeClass: 'bg-blue-100 text-blue-800 border-blue-300' };
    case 'onboarding':
      return { label: 'قيد التهيئة', badgeClass: 'bg-indigo-100 text-indigo-800 border-indigo-300' };
    case 'Open':
      return { label: 'مفتوحة', badgeClass: 'bg-rose-100 text-rose-800 border-rose-300' };
    case 'In Progress':
      return { label: 'قيد المعالجة', badgeClass: 'bg-amber-100 text-amber-800 border-amber-300' };
    case 'Resolved':
      return { label: 'تمت المعالجة', badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
    case 'Escalated':
      return { label: 'مصعدة للإدارة', badgeClass: 'bg-purple-100 text-purple-800 border-purple-300 font-bold' };
    default:
      return { label: status, badgeClass: 'bg-slate-100 text-slate-700 border-slate-300' };
  }
}
