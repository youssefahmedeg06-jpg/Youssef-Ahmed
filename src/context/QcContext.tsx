import React, { createContext, useContext, useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Client, QcIssue, ClientFeedback, QcAudit, CompanyMetrics, ScoreBreakdown, RiskLevel, ExecutingCompany } from '../types';
import { initialClients, initialIssues, initialFeedbacks, initialAudits, initialCompanies } from '../data/initialData';
import { calculateTotalQcScore, getScoreCategory } from '../utils/qcScoring';

export interface QcDatabasePayload {
  clients: Client[];
  issues: QcIssue[];
  feedbacks: ClientFeedback[];
  audits: QcAudit[];
  companies: ExecutingCompany[];
  lastUpdated?: string;
  version?: number;
}

interface QcContextType {
  clients: Client[];
  issues: QcIssue[];
  feedbacks: ClientFeedback[];
  audits: QcAudit[];
  companies: ExecutingCompany[];
  selectedClientId: string | null;
  setSelectedClientId: (id: string | null) => void;
  activeView: string;
  setActiveView: (view: string) => void;
  
  // Cloud Sync state
  isSyncing: boolean;
  isCloudSynced: boolean;
  lastSyncedAt: Date | null;
  syncError: string | null;
  syncNow: () => Promise<void>;
  exportBackupJson: () => void;
  importBackupJson: (file: File) => Promise<boolean>;

  // Client Actions
  addClient: (client: Omit<Client, 'id' | 'qcScore' | 'scoreCategory'>) => void;
  updateClient: (id: string, updates: Partial<Client>) => void;
  deleteClient: (id: string) => void;
  getClientByIdOrNumber: (query: string) => Client | undefined;
  
  // Company Actions
  addCompany: (company: Omit<ExecutingCompany, 'id'>) => void;
  updateCompany: (id: string, updates: Partial<ExecutingCompany>, oldName?: string) => void;
  deleteCompany: (id: string, companyName: string) => void;

  // Issue Actions
  addIssue: (issue: Omit<QcIssue, 'id'>) => void;
  updateIssueStatus: (issueId: string, status: QcIssue['status'], closingDate?: string) => void;
  updateIssue: (issueId: string, updates: Partial<QcIssue>) => void;
  deleteIssue: (issueId: string) => void;

  // Feedback Actions
  addFeedback: (feedback: Omit<ClientFeedback, 'id'>) => void;
  deleteFeedback: (feedbackId: string) => void;

  // Audit Actions
  addAudit: (audit: Omit<QcAudit, 'id'>) => void;

  // Analytics & Aggregates
  companyMetrics: CompanyMetrics[];
  resetToDefaultData: () => void;
  resetToInitialData: () => void;
}

const QcContext = createContext<QcContextType | undefined>(undefined);

const STORAGE_KEYS = {
  CLIENTS: 'sabaa_qc_clients_v2',
  ISSUES: 'sabaa_qc_issues_v2',
  FEEDBACKS: 'sabaa_qc_feedbacks_v2',
  AUDITS: 'sabaa_qc_audits_v2',
  COMPANIES: 'sabaa_qc_companies_v2',
  LAST_SYNC: 'sabaa_qc_last_sync_v2',
};

export const QcProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. Initial State from localStorage with safe initialData fallback
  const [clients, setClients] = useState<Client[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.CLIENTS) || localStorage.getItem('sabaa_qc_clients_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return initialClients;
  });

  const [issues, setIssues] = useState<QcIssue[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.ISSUES) || localStorage.getItem('sabaa_qc_issues_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return initialIssues;
  });

  const [feedbacks, setFeedbacks] = useState<ClientFeedback[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.FEEDBACKS) || localStorage.getItem('sabaa_qc_feedbacks_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return initialFeedbacks;
  });

  const [audits, setAudits] = useState<QcAudit[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.AUDITS) || localStorage.getItem('sabaa_qc_audits_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return initialAudits;
  });

  const [companies, setCompanies] = useState<ExecutingCompany[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.COMPANIES) || localStorage.getItem('sabaa_qc_companies_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // fallback
    }
    return initialCompanies;
  });

  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<string>('dashboard');

  // Cloud sync states
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [isCloudSynced, setIsCloudSynced] = useState<boolean>(true);
  const [lastSyncedAt, setLastSyncedAt] = useState<Date | null>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEYS.LAST_SYNC);
      return saved ? new Date(saved) : null;
    } catch {
      return null;
    }
  });
  const [syncError, setSyncError] = useState<string | null>(null);

  // Synchronous State References to prevent stale closures and infinite effect loops
  const clientsRef = useRef<Client[]>(clients);
  const issuesRef = useRef<QcIssue[]>(issues);
  const feedbacksRef = useRef<ClientFeedback[]>(feedbacks);
  const auditsRef = useRef<QcAudit[]>(audits);
  const companiesRef = useRef<ExecutingCompany[]>(companies);

  // Keep refs in sync
  useEffect(() => { clientsRef.current = clients; }, [clients]);
  useEffect(() => { issuesRef.current = issues; }, [issues]);
  useEffect(() => { feedbacksRef.current = feedbacks; }, [feedbacks]);
  useEffect(() => { auditsRef.current = audits; }, [audits]);
  useEffect(() => { companiesRef.current = companies; }, [companies]);

  // Timestamp of last local edit made by the user on this device
  const lastLocalMutationTimeRef = useRef<number>(0);
  const saveDebounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Save to LocalStorage immediately on any state change
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CLIENTS, JSON.stringify(clients));
    } catch (e) {
      console.warn('Storage error', e);
    }
  }, [clients]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ISSUES, JSON.stringify(issues));
    } catch (e) {
      console.warn('Storage error', e);
    }
  }, [issues]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FEEDBACKS, JSON.stringify(feedbacks));
    } catch (e) {
      console.warn('Storage error', e);
    }
  }, [feedbacks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.AUDITS, JSON.stringify(audits));
    } catch (e) {
      console.warn('Storage error', e);
    }
  }, [audits]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.COMPANIES, JSON.stringify(companies));
    } catch (e) {
      console.warn('Storage error', e);
    }
  }, [companies]);

  // Primary Server Push Function
  const pushToServer = useCallback(async (payload: QcDatabasePayload) => {
    try {
      setIsSyncing(true);
      const res = await fetch('/api/qc-data', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        setIsCloudSynced(true);
        setSyncError(null);
        const now = new Date();
        setLastSyncedAt(now);
        localStorage.setItem(STORAGE_KEYS.LAST_SYNC, now.toISOString());
      } else {
        setSyncError('تم الحفظ محلياً');
      }
    } catch (err) {
      console.warn('Sync to server failed (offline mode):', err);
      setSyncError('وضع دون اتصال (تم الحفظ محلياً)');
    } finally {
      setIsSyncing(false);
    }
  }, []);

  // Dispatch change helper: updates state & triggers background save with debounce
  const triggerAutoSave = useCallback((overridePayload?: Partial<QcDatabasePayload>) => {
    lastLocalMutationTimeRef.current = Date.now();

    if (saveDebounceTimeoutRef.current) {
      clearTimeout(saveDebounceTimeoutRef.current);
    }

    saveDebounceTimeoutRef.current = setTimeout(() => {
      const payload: QcDatabasePayload = {
        clients: overridePayload?.clients || clientsRef.current,
        issues: overridePayload?.issues || issuesRef.current,
        feedbacks: overridePayload?.feedbacks || feedbacksRef.current,
        audits: overridePayload?.audits || auditsRef.current,
        companies: overridePayload?.companies || companiesRef.current,
      };
      pushToServer(payload);
    }, 300);
  }, [pushToServer]);

  // Fetch / Sync from Server (Does NOT depend on state, uses refs)
  const fetchFromServer = useCallback(async (isInitial = false) => {
    // If user edited locally in the last 3 seconds, do not overwrite with background polling
    if (!isInitial && Date.now() - lastLocalMutationTimeRef.current < 3000) {
      return;
    }

    try {
      setIsSyncing(true);
      const res = await fetch('/api/qc-data');
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.hasData && json.data) {
          const remoteData = json.data as QcDatabasePayload;
          if (Array.isArray(remoteData.clients) && remoteData.clients.length > 0) {
            setClients(remoteData.clients);
          }
          if (Array.isArray(remoteData.issues)) {
            setIssues(remoteData.issues);
          }
          if (Array.isArray(remoteData.feedbacks)) {
            setFeedbacks(remoteData.feedbacks);
          }
          if (Array.isArray(remoteData.audits)) {
            setAudits(remoteData.audits);
          }
          if (Array.isArray(remoteData.companies) && remoteData.companies.length > 0) {
            setCompanies(remoteData.companies);
          }
          setIsCloudSynced(true);
          setSyncError(null);
          const now = new Date();
          setLastSyncedAt(now);
          localStorage.setItem(STORAGE_KEYS.LAST_SYNC, now.toISOString());
        } else if (isInitial) {
          // Server was empty on first launch, initialize server with current local/default data
          await fetch('/api/qc-data/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              clients: clientsRef.current,
              issues: issuesRef.current,
              feedbacks: feedbacksRef.current,
              audits: auditsRef.current,
              companies: companiesRef.current,
            }),
          });
          setIsCloudSynced(true);
        }
      }
    } catch (err) {
      console.warn('Fetch from server error:', err);
    } finally {
      setIsSyncing(false);
    }
  }, []);

  // Mount Effect & Focus / Visibility Sync (empty dependency array to prevent loops!)
  useEffect(() => {
    // 1. Initial fetch on mount
    fetchFromServer(true);

    // 2. Re-fetch when switching back to tab (e.g. on mobile or after sleep)
    const handleFocus = () => {
      fetchFromServer(false);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        fetchFromServer(false);
      }
    };

    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', handleVisibilityChange);

    // 3. Periodic sync every 25 seconds
    const interval = setInterval(() => {
      fetchFromServer(false);
    }, 25000);

    return () => {
      window.removeEventListener('focus', handleFocus);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      clearInterval(interval);
    };
  }, [fetchFromServer]);

  // Manual sync button trigger
  const syncNow = async () => {
    await fetchFromServer(false);
  };

  // Export JSON Backup
  const exportBackupJson = () => {
    const payload = {
      clients: clientsRef.current,
      issues: issuesRef.current,
      feedbacks: feedbacksRef.current,
      audits: auditsRef.current,
      companies: companiesRef.current,
      exportedAt: new Date().toISOString(),
      version: '2.0',
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QC_Master_Backup_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Import JSON Backup
  const importBackupJson = async (file: File): Promise<boolean> => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed && (Array.isArray(parsed.clients) || Array.isArray(parsed.companies))) {
        const nextClients = Array.isArray(parsed.clients) ? parsed.clients : clientsRef.current;
        const nextIssues = Array.isArray(parsed.issues) ? parsed.issues : issuesRef.current;
        const nextFeedbacks = Array.isArray(parsed.feedbacks) ? parsed.feedbacks : feedbacksRef.current;
        const nextAudits = Array.isArray(parsed.audits) ? parsed.audits : auditsRef.current;
        const nextCompanies = Array.isArray(parsed.companies) ? parsed.companies : companiesRef.current;

        setClients(nextClients);
        setIssues(nextIssues);
        setFeedbacks(nextFeedbacks);
        setAudits(nextAudits);
        setCompanies(nextCompanies);

        const newPayload = {
          clients: nextClients,
          issues: nextIssues,
          feedbacks: nextFeedbacks,
          audits: nextAudits,
          companies: nextCompanies,
        };

        await pushToServer(newPayload);
        return true;
      }
    } catch (e) {
      console.error('Failed to import backup JSON:', e);
    }
    return false;
  };

  // Recalculate Client counts and sync with issues
  const syncClientIssuesCount = (currentClients: Client[], currentIssues: QcIssue[]): Client[] => {
    return currentClients.map(client => {
      const clientIssues = currentIssues.filter(i => i.clientId === client.id);
      const openCount = clientIssues.filter(i => i.status !== 'Resolved').length;
      const closedCount = clientIssues.filter(i => i.status === 'Resolved').length;
      const repeatCount = clientIssues.filter(i => i.isRepeatIssue && i.status !== 'Resolved').length;
      const criticalCount = clientIssues.filter(i => (i.severity === 'Critical' || i.severity === 'High') && i.status !== 'Resolved').length;

      let risk: RiskLevel = 'low';
      if (client.qcScore < 70 || criticalCount > 0) {
        risk = 'critical';
      } else if (client.qcScore < 80 || repeatCount > 0) {
        risk = 'high';
      } else if (client.qcScore < 90 || openCount > 0) {
        risk = 'medium';
      }

      return {
        ...client,
        openIssuesCount: openCount,
        closedIssuesCount: closedCount,
        repeatIssuesCount: repeatCount,
        riskLevel: risk,
      };
    });
  };

  const getClientByIdOrNumber = (query: string): Client | undefined => {
    const clean = query.trim().toLowerCase();
    if (!clean) return undefined;
    return clients.find(
      c =>
        c.clientNumber.toLowerCase() === clean ||
        c.id.toLowerCase() === clean ||
        c.name.toLowerCase().includes(clean) ||
        c.brandName.toLowerCase().includes(clean)
    );
  };

  // ---------------- MUTATIONS ----------------

  const addClient = (newClientData: Omit<Client, 'id' | 'qcScore' | 'scoreCategory'>) => {
    const currentList = clientsRef.current;
    const nextNum = currentList.length > 0 ? Math.max(...currentList.map(c => parseInt(c.clientNumber, 10) || 100)) + 1 : 101;
    const newId = `CLI-${nextNum}`;
    const score = calculateTotalQcScore(newClientData.scoreBreakdown);
    const category = getScoreCategory(score);

    const fullClient: Client = {
      ...newClientData,
      id: newId,
      clientNumber: newClientData.clientNumber || String(nextNum),
      qcScore: score,
      scoreCategory: category,
      previousScore: score,
      openIssuesCount: 0,
      closedIssuesCount: 0,
      repeatIssuesCount: 0,
    };

    const nextClients = [fullClient, ...currentList];
    setClients(nextClients);
    clientsRef.current = nextClients;
    triggerAutoSave({ clients: nextClients });
  };

  const updateClient = (id: string, updates: Partial<Client>) => {
    const currentList = clientsRef.current;
    const nextClients = currentList.map(c => {
      if (c.id !== id) return c;
      const updated = { ...c, ...updates };
      if (updates.scoreBreakdown) {
        updated.qcScore = calculateTotalQcScore(updates.scoreBreakdown);
        updated.scoreCategory = getScoreCategory(updated.qcScore);
      }
      return updated;
    });

    setClients(nextClients);
    clientsRef.current = nextClients;
    triggerAutoSave({ clients: nextClients });
  };

  const deleteClient = (id: string) => {
    const nextClients = clientsRef.current.filter(c => c.id !== id);
    const nextIssues = issuesRef.current.filter(i => i.clientId !== id);
    const nextFeedbacks = feedbacksRef.current.filter(f => f.clientId !== id);
    const nextAudits = auditsRef.current.filter(a => a.clientId !== id);

    setClients(nextClients);
    setIssues(nextIssues);
    setFeedbacks(nextFeedbacks);
    setAudits(nextAudits);

    clientsRef.current = nextClients;
    issuesRef.current = nextIssues;
    feedbacksRef.current = nextFeedbacks;
    auditsRef.current = nextAudits;

    if (selectedClientId === id) {
      setSelectedClientId(null);
    }

    triggerAutoSave({
      clients: nextClients,
      issues: nextIssues,
      feedbacks: nextFeedbacks,
      audits: nextAudits,
    });
  };

  const addIssue = (newIssueData: Omit<QcIssue, 'id'>) => {
    const nextId = `ISS-${1000 + issuesRef.current.length + 1}`;
    const fullIssue: QcIssue = {
      ...newIssueData,
      id: nextId,
    };

    const nextIssues = [fullIssue, ...issuesRef.current];
    const nextClients = syncClientIssuesCount(clientsRef.current, nextIssues);

    setIssues(nextIssues);
    setClients(nextClients);

    issuesRef.current = nextIssues;
    clientsRef.current = nextClients;

    triggerAutoSave({ issues: nextIssues, clients: nextClients });
  };

  const updateIssueStatus = (issueId: string, status: QcIssue['status'], closingDate?: string) => {
    const today = new Date().toISOString().split('T')[0];
    const nextIssues = issuesRef.current.map(iss => {
      if (iss.id !== issueId) return iss;
      return {
        ...iss,
        status,
        closingDate: status === 'Resolved' ? closingDate || today : undefined,
        escalatedToManagement: status === 'Escalated' ? true : iss.escalatedToManagement,
      };
    });

    const nextClients = syncClientIssuesCount(clientsRef.current, nextIssues);

    setIssues(nextIssues);
    setClients(nextClients);

    issuesRef.current = nextIssues;
    clientsRef.current = nextClients;

    triggerAutoSave({ issues: nextIssues, clients: nextClients });
  };

  const updateIssue = (issueId: string, updates: Partial<QcIssue>) => {
    const nextIssues = issuesRef.current.map(iss => (iss.id === issueId ? { ...iss, ...updates } : iss));
    const nextClients = syncClientIssuesCount(clientsRef.current, nextIssues);

    setIssues(nextIssues);
    setClients(nextClients);

    issuesRef.current = nextIssues;
    clientsRef.current = nextClients;

    triggerAutoSave({ issues: nextIssues, clients: nextClients });
  };

  const deleteIssue = (issueId: string) => {
    const nextIssues = issuesRef.current.filter(iss => iss.id !== issueId);
    const nextClients = syncClientIssuesCount(clientsRef.current, nextIssues);

    setIssues(nextIssues);
    setClients(nextClients);

    issuesRef.current = nextIssues;
    clientsRef.current = nextClients;

    triggerAutoSave({ issues: nextIssues, clients: nextClients });
  };

  const addCompany = (companyData: Omit<ExecutingCompany, 'id'>) => {
    const nextCompaniesList = companiesRef.current;
    const newId = `COMP-${String(nextCompaniesList.length + 1).padStart(2, '0')}`;
    const newCompany: ExecutingCompany = {
      ...companyData,
      id: newId,
      createdAt: companyData.createdAt || new Date().toISOString().split('T')[0],
      status: companyData.status || 'active',
    };
    const nextCompanies = [...nextCompaniesList, newCompany];
    setCompanies(nextCompanies);
    companiesRef.current = nextCompanies;
    triggerAutoSave({ companies: nextCompanies });
  };

  const updateCompany = (id: string, updates: Partial<ExecutingCompany>, oldName?: string) => {
    const nextCompanies = companiesRef.current.map(comp => (comp.id === id ? { ...comp, ...updates } : comp));
    setCompanies(nextCompanies);
    companiesRef.current = nextCompanies;

    // If company name was updated, cascade change to all associated clients and issues
    let nextClients = clientsRef.current;
    let nextIssues = issuesRef.current;

    if (updates.name && oldName && updates.name !== oldName) {
      nextClients = nextClients.map(c => (c.company === oldName ? { ...c, company: updates.name! } : c));
      nextIssues = nextIssues.map(i => (i.company === oldName ? { ...i, company: updates.name! } : i));
      setClients(nextClients);
      setIssues(nextIssues);
      clientsRef.current = nextClients;
      issuesRef.current = nextIssues;
    }

    triggerAutoSave({
      companies: nextCompanies,
      clients: nextClients,
      issues: nextIssues,
    });
  };

  const deleteCompany = (id: string) => {
    const nextCompanies = companiesRef.current.filter(c => c.id !== id);
    setCompanies(nextCompanies);
    companiesRef.current = nextCompanies;
    triggerAutoSave({ companies: nextCompanies });
  };

  const addFeedback = (feedbackData: Omit<ClientFeedback, 'id'>) => {
    const newId = `FB-${2000 + feedbacksRef.current.length + 1}`;
    const fullFeedback: ClientFeedback = {
      ...feedbackData,
      id: newId,
    };
    const nextFeedbacks = [fullFeedback, ...feedbacksRef.current];
    setFeedbacks(nextFeedbacks);
    feedbacksRef.current = nextFeedbacks;

    const client = clientsRef.current.find(c => c.id === feedbackData.clientId);
    let nextClients = clientsRef.current;
    let nextIssues = issuesRef.current;

    if (client) {
      const satisfactionPoints = Math.round((feedbackData.csatScore / 10) * 5 * 10) / 10;
      const updatedBreakdown: ScoreBreakdown = {
        ...client.scoreBreakdown,
        clientSatisfaction: satisfactionPoints,
      };
      const updatedScore = calculateTotalQcScore(updatedBreakdown);

      nextClients = nextClients.map(c => {
        if (c.id !== client.id) return c;
        return {
          ...c,
          lastClientContactDate: feedbackData.contactDate,
          clientRating: feedbackData.csatScore,
          scoreBreakdown: updatedBreakdown,
          qcScore: updatedScore,
          scoreCategory: getScoreCategory(updatedScore),
        };
      });

      if (feedbackData.hasNotes && feedbackData.feedbackDetails) {
        const nextIssueId = `ISS-${1000 + nextIssues.length + 1}`;
        const newIssue: QcIssue = {
          id: nextIssueId,
          clientId: client.id,
          clientName: client.name,
          company: client.company,
          department: client.department,
          issue: `[ملاحظة واتساب عميل] ${feedbackData.feedbackDetails}`,
          date: feedbackData.contactDate,
          severity: feedbackData.hasUnfulfilledServices || feedbackData.hasUnresolvedPreviousNotes ? 'High' : 'Medium',
          responsibleParty: `${client.projectManager} (PM)`,
          status: 'Open',
          isRepeatIssue: feedbackData.hasUnresolvedPreviousNotes,
          escalatedToManagement: feedbackData.hasUnfulfilledServices,
        };
        nextIssues = [newIssue, ...nextIssues];
        nextClients = syncClientIssuesCount(nextClients, nextIssues);
      }

      setClients(nextClients);
      setIssues(nextIssues);
      clientsRef.current = nextClients;
      issuesRef.current = nextIssues;
    }

    triggerAutoSave({
      feedbacks: nextFeedbacks,
      clients: nextClients,
      issues: nextIssues,
    });
  };

  const deleteFeedback = (feedbackId: string) => {
    const nextFeedbacks = feedbacksRef.current.filter(f => f.id !== feedbackId);
    setFeedbacks(nextFeedbacks);
    feedbacksRef.current = nextFeedbacks;
    triggerAutoSave({ feedbacks: nextFeedbacks });
  };

  const addAudit = (auditData: Omit<QcAudit, 'id'>) => {
    const newId = `AUD-${3000 + auditsRef.current.length + 1}`;
    const fullAudit: QcAudit = {
      ...auditData,
      id: newId,
    };
    const nextAudits = [fullAudit, ...auditsRef.current];
    setAudits(nextAudits);
    auditsRef.current = nextAudits;

    const nextClients = clientsRef.current.map(c => {
      if (c.id !== auditData.clientId) return c;
      return {
        ...c,
        lastQcReviewDate: auditData.auditDate,
        qcScore: auditData.calculatedScore,
        scoreCategory: getScoreCategory(auditData.calculatedScore),
      };
    });

    setClients(nextClients);
    clientsRef.current = nextClients;

    triggerAutoSave({
      audits: nextAudits,
      clients: nextClients,
    });
  };

  // Aggregated Company Metrics
  const companyMetrics: CompanyMetrics[] = useMemo(() => {
    const map = new Map<string, {
      companyRecord?: ExecutingCompany;
      clients: Client[];
      issues: QcIssue[];
    }>();

    companies.forEach(comp => {
      map.set(comp.name, {
        companyRecord: comp,
        clients: [],
        issues: [],
      });
    });

    clients.forEach(c => {
      if (!map.has(c.company)) {
        map.set(c.company, {
          companyRecord: companies.find(comp => comp.name === c.company),
          clients: [],
          issues: [],
        });
      }
      map.get(c.company)!.clients.push(c);
    });

    issues.forEach(iss => {
      if (!map.has(iss.company)) {
        map.set(iss.company, {
          companyRecord: companies.find(comp => comp.name === iss.company),
          clients: [],
          issues: [],
        });
      }
      map.get(iss.company)!.issues.push(iss);
    });

    const results: CompanyMetrics[] = [];

    map.forEach((data, companyName) => {
      const count = data.clients.length;
      const compRecord = data.companyRecord;

      const totalScore = count > 0 ? data.clients.reduce((acc, c) => acc + c.qcScore, 0) : 100;
      const avgScore = count > 0 ? Math.round((totalScore / count) * 10) / 10 : 100;

      const totalDeliverables = count > 0 ? data.clients.reduce((acc, c) => acc + c.scoreBreakdown.deliverableQuality, 0) : 30;
      const avgDeliverable = count > 0 ? Math.round((totalDeliverables / count) * 10) / 10 : 30;

      const totalDeadline = count > 0 ? data.clients.reduce((acc, c) => acc + c.scoreBreakdown.deadlineAdherence, 0) : 20;
      const avgDeadline = count > 0 ? Math.round((totalDeadline / count) * 10) / 10 : 20;

      const compIssues = data.issues;
      const totalIssues = compIssues.length;
      const repeatCount = compIssues.filter(i => i.isRepeatIssue).length;
      const criticalCount = compIssues.filter(i => i.severity === 'Critical').length;
      const closedCount = compIssues.filter(i => i.status === 'Resolved').length;
      const complaintsCount = feedbacks.filter(f => {
        const client = clients.find(c => c.id === f.clientId);
        return client?.company === companyName && f.hasNotes;
      }).length;

      const resolutionRate = totalIssues > 0 ? Math.round((closedCount / totalIssues) * 100) : 100;
      const adherenceRate = count > 0 ? Math.round((avgDeadline / 20) * 100) : 100;

      results.push({
        companyId: compRecord?.id,
        companyName,
        clientCount: count,
        avgQcScore: avgScore,
        avgDeliverableQuality: avgDeliverable,
        avgDeadlineAdherence: avgDeadline,
        totalIssues,
        repeatIssuesCount: repeatCount,
        clientComplaintsCount: complaintsCount,
        criticalIssuesCount: criticalCount,
        closedIssuesCount: closedCount,
        resolutionRatePercent: resolutionRate,
        adherenceRatePercent: adherenceRate,
        managerName: compRecord?.managerName,
        phone: compRecord?.phone,
        email: compRecord?.email,
        specialty: compRecord?.specialty,
        notes: compRecord?.notes,
        status: compRecord?.status || 'active',
      });
    });

    return results.sort((a, b) => b.clientCount - a.clientCount || b.avgQcScore - a.avgQcScore);
  }, [companies, clients, issues, feedbacks]);

  const resetToDefaultData = async () => {
    if (window.confirm('هل أنت متأكد من إعادة ضبط البيانات إلى الحالة النموذجية الأولية؟')) {
      setClients(initialClients);
      setIssues(initialIssues);
      setFeedbacks(initialFeedbacks);
      setAudits(initialAudits);
      setCompanies(initialCompanies);

      clientsRef.current = initialClients;
      issuesRef.current = initialIssues;
      feedbacksRef.current = initialFeedbacks;
      auditsRef.current = initialAudits;
      companiesRef.current = initialCompanies;

      localStorage.removeItem(STORAGE_KEYS.CLIENTS);
      localStorage.removeItem(STORAGE_KEYS.ISSUES);
      localStorage.removeItem(STORAGE_KEYS.FEEDBACKS);
      localStorage.removeItem(STORAGE_KEYS.AUDITS);
      localStorage.removeItem(STORAGE_KEYS.COMPANIES);
      try {
        await fetch('/api/qc-data/reset', { method: 'POST' });
        await pushToServer({
          clients: initialClients,
          issues: initialIssues,
          feedbacks: initialFeedbacks,
          audits: initialAudits,
          companies: initialCompanies,
        });
      } catch (e) {
        console.warn('Reset server error', e);
      }
    }
  };

  const resetToInitialData = resetToDefaultData;

  return (
    <QcContext.Provider
      value={{
        clients,
        issues,
        feedbacks,
        audits,
        companies,
        selectedClientId,
        setSelectedClientId,
        activeView,
        setActiveView,
        isSyncing,
        isCloudSynced,
        lastSyncedAt,
        syncError,
        syncNow,
        exportBackupJson,
        importBackupJson,
        addClient,
        updateClient,
        deleteClient,
        getClientByIdOrNumber,
        addCompany,
        updateCompany,
        deleteCompany,
        addIssue,
        updateIssueStatus,
        updateIssue,
        deleteIssue,
        addFeedback,
        deleteFeedback,
        addAudit,
        companyMetrics,
        resetToDefaultData,
        resetToInitialData,
      }}
    >
      {children}
    </QcContext.Provider>
  );
};

export const useQc = () => {
  const context = useContext(QcContext);
  if (!context) {
    throw new Error('useQc must be used within a QcProvider');
  }
  return context;
};
