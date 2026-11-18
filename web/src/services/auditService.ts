import { collection, doc, setDoc, onSnapshot, deleteDoc } from 'firebase/firestore';
import { db, auth } from './firebase';
import { AuditLogEntry, AuditActionType } from '../../../shared/types/audit';

const AUDIT_STORAGE_KEY = 'smart_kaam_audit_logs';

class AuditService {
  private logs: AuditLogEntry[] = [];
  private listeners: (() => void)[] = [];
  private isBrowser: boolean = typeof window !== 'undefined';
  private unsubscribe: (() => void) | null = null;

  constructor() {
    this.initLogs();
  }

  private initLogs() {
    if (this.isBrowser && window.localStorage) {
      try {
        const stored = localStorage.getItem(AUDIT_STORAGE_KEY);
        this.logs = stored ? JSON.parse(stored) : [];
      } catch {
        this.logs = [];
      }

      // Connect real-time to Cloud Firestore "audit_logs" only when an authenticated user (admin) is signed in
      try {
        auth.onAuthStateChanged((user) => {
          if (user) {
            this.startFirestoreSync();
          } else if (this.unsubscribe) {
            this.unsubscribe();
            this.unsubscribe = null;
          }
        });
      } catch (err) {
        // Fallback gracefully
      }
    }
  }

  private startFirestoreSync() {
    if (this.unsubscribe) return;
    try {
      const auditCol = collection(db, 'audit_logs');
      this.unsubscribe = onSnapshot(
        auditCol,
        (snapshot) => {
          const liveList: AuditLogEntry[] = [];
          snapshot.forEach((snap) => {
            liveList.push(snap.data() as AuditLogEntry);
          });
          liveList.sort(
            (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
          );
          this.logs = liveList;
          this.saveState();
        },
        () => {
          // Graceful non-spamming error handler
        }
      );
    } catch (err) {
      // Graceful fallback
    }
  }

  private saveState() {
    if (this.isBrowser && window.localStorage) {
      try {
        localStorage.setItem(AUDIT_STORAGE_KEY, JSON.stringify(this.logs));
      } catch {}
    }
    this.notifyListeners();
  }

  private notifyListeners() {
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  public getAuditLogs(): AuditLogEntry[] {
    return [...this.logs];
  }

  public async logAdminAction(
    action: AuditActionType | string,
    targetType: AuditLogEntry['targetType'],
    targetId: string,
    details: string,
    targetName?: string,
    adminId?: string,
    adminName?: string
  ): Promise<AuditLogEntry> {
    const entryId = `audit_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;
    const newEntry: AuditLogEntry = {
      id: entryId,
      timestamp: new Date().toISOString(),
      adminId: adminId || 'admin_super_root',
      adminName: adminName || 'Super Administrator',
      action,
      targetType,
      targetId,
      targetName: targetName || targetId,
      details
    };

    this.logs.unshift(newEntry);
    this.saveState();

    // Write to Firestore "audit_logs" collection
    if (this.isBrowser) {
      try {
        await setDoc(doc(db, 'audit_logs', entryId), newEntry, { merge: true });
      } catch (e) {
        console.warn('Failed to sync audit log to Firestore:', e);
      }
    }

    return newEntry;
  }

  public async deleteLogEntry(id: string): Promise<void> {
    this.logs = this.logs.filter((l) => l.id !== id);
    this.saveState();

    if (this.isBrowser) {
      try {
        await deleteDoc(doc(db, 'audit_logs', id));
      } catch (e) {
        console.warn('Failed to delete audit log from Firestore:', e);
      }
    }
  }

  public clearAllLocalAuditLogs(): void {
    this.logs = [];
    if (this.isBrowser && window.localStorage) {
      localStorage.removeItem(AUDIT_STORAGE_KEY);
    }
    this.notifyListeners();
  }
}

export const auditService = new AuditService();

