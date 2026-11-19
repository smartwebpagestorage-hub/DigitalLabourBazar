import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  deleteDoc,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from './firebase';
import { SystemBackupData, BackupMetadata, SafetySnapshot, RestoreResult } from '../../../shared/types/backup';
import { SUPER_ADMIN_EMAIL } from '../../../shared/types/user';
import { auditService } from './auditService';
import { categoriesService } from './categoriesService';
import { jobsService } from './jobsService';
import { agreementService } from './agreementService';
import { ledgerService } from './ledgerService';
import { adminService } from './adminService';
import { platformBankingService } from './platformBankingService';
import { materialMarketplaceService } from './materialMarketplaceService';

export interface CleanTestDataReport {
  success: boolean;
  timestamp: string;
  backupFileName: string;
  backupTotalEntities: number;
  safetySnapshotId: string;
  cleanedCounts: {
    users: number;
    jobs: number;
    agreements: number;
    attendance: number;
    advances: number;
    receipts: number;
    disputes: number;
    verifications: number;
    chatMessages: number;
    bankingTransactions?: number;
    materialProducts?: number;
    materialSuppliers?: number;
  };
  preservedItems: string[];
  message: string;
}

const SNAPSHOTS_STORAGE_KEY = 'smart_kaam_safety_snapshots';
const MAX_SNAPSHOTS = 5;

class BackupService {
  private isBrowser: boolean = typeof window !== 'undefined';
  private listeners: (() => void)[] = [];
  private memorySnapshots: SafetySnapshot[] = [];

  constructor() {
    // Initialize
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  /**
   * Reads all platform data from Cloud Firestore & local fallback services
   */
  public async generateFullBackupData(adminName: string = 'Super Administrator'): Promise<SystemBackupData> {
    const collectionsData: SystemBackupData['collections'] = {
      users: [],
      admins: [],
      categories: [],
      jobs: [],
      job_applications: [],
      agreements: [],
      daily_site_logs: [],
      attendance_records: [],
      advance_records: [],
      payment_receipts: [],
      audit_logs: [],
      cities: [],
      disputes: [],
      verifications: []
    };

    const targetCollections = [
      'users',
      'admins',
      'categories',
      'jobs',
      'job_applications',
      'agreements',
      'daily_site_logs',
      'attendance_records',
      'advance_records',
      'payment_receipts',
      'audit_logs',
      'cities',
      'disputes',
      'verifications'
    ] as const;

    // 1. Fetch from Firestore if browser environment
    if (this.isBrowser) {
      await Promise.allSettled(
        targetCollections.map(async (colName) => {
          try {
            const colRef = collection(db, colName);
            const snap = await getDocs(colRef);
            const docs: any[] = [];
            snap.forEach((d) => {
              docs.push({ id: d.id, ...d.data() });
            });
            if (docs.length > 0) {
              (collectionsData as any)[colName] = docs;
            }
          } catch (err) {
            console.warn(`Firestore read notice for ${colName}:`, err);
          }
        })
      );
    }

    // 2. Local Fallback & Merge: Ensure no local/in-memory records are missed
    try {
      // Categories
      const localCats = categoriesService.getAllCategories();
      if (localCats.length > 0 && collectionsData.categories.length === 0) {
        collectionsData.categories = localCats;
      }

      // Jobs
      const localJobs = jobsService.getAllJobs();
      if (localJobs.length > 0 && collectionsData.jobs.length === 0) {
        collectionsData.jobs = localJobs;
      }

      // Agreements
      const localAgrs = agreementService.getAllAgreements();
      if (localAgrs.length > 0 && collectionsData.agreements.length === 0) {
        collectionsData.agreements = localAgrs;
      }

      // Attendance
      const localAtt = ledgerService.getAllAttendanceRecords();
      if (localAtt.length > 0 && collectionsData.attendance_records.length === 0) {
        collectionsData.attendance_records = localAtt;
      }

      // Advances
      const localAdv = ledgerService.getAllAdvanceRecords();
      if (localAdv.length > 0 && collectionsData.advance_records.length === 0) {
        collectionsData.advance_records = localAdv;
      }

      // Receipts
      const localRcp = ledgerService.getAllPaymentReceipts();
      if (localRcp.length > 0 && collectionsData.payment_receipts.length === 0) {
        collectionsData.payment_receipts = localRcp;
      }

      // Audit Logs
      const localAudit = auditService.getAuditLogs();
      if (localAudit.length > 0 && collectionsData.audit_logs.length === 0) {
        collectionsData.audit_logs = localAudit;
      }
    } catch (fallbackErr) {
      console.warn('Local service merge notice:', fallbackErr);
    }

    // 3. Compute Entity Counts
    const collectionCounts: Record<string, number> = {};
    let totalEntities = 0;
    Object.entries(collectionsData).forEach(([key, items]) => {
      const count = Array.isArray(items) ? items.length : 0;
      collectionCounts[key] = count;
      totalEntities += count;
    });

    const metadata: BackupMetadata = {
      version: '1.0.0',
      appName: 'SMART_KAAM',
      exportedAt: new Date().toISOString(),
      exportedBy: adminName,
      totalEntities,
      collectionCounts
    };

    return {
      metadata,
      collections: collectionsData
    };
  }

  /**
   * Generates and downloads a complete JSON backup file to the admin's machine
   */
  public async exportAndDownloadBackup(adminName: string = 'Super Administrator'): Promise<{ filename: string; totalEntities: number }> {
    const backupData = await this.generateFullBackupData(adminName);
    const dateStr = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `SmartKaam_FullBackup_${dateStr}.json`;

    if (this.isBrowser) {
      const jsonStr = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', filename);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
    }

    // Record in Audit Trail
    await auditService.logAdminAction(
      'BACKUP_EXPORT',
      'BACKUP',
      filename,
      `Full system backup exported (${backupData.metadata.totalEntities} entities across ${Object.keys(backupData.metadata.collectionCounts).length} collections)`,
      filename,
      'admin_root',
      adminName
    );

    // Also automatically create a safety snapshot before export
    this.createSafetySnapshot('Manual Backup Export', backupData, `Exported ${backupData.metadata.totalEntities} items`);

    return { filename, totalEntities: backupData.metadata.totalEntities };
  }

  /**
   * Validates a backup JSON string or object against Smart Kaam schema
   */
  public parseAndValidateBackupFile(jsonString: string): { valid: boolean; data?: SystemBackupData; error?: string } {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object' || !parsed.metadata || !parsed.collections) {
        return { valid: false, error: 'Incompatible backup schema: missing metadata or collections root.' };
      }
      if (parsed.metadata.appName !== 'SMART_KAAM') {
        return {
          valid: false,
          error: `Incompatible application file. Expected 'SMART_KAAM', found '${parsed.metadata?.appName || 'unknown'}'.`
        };
      }
      return { valid: true, data: parsed as SystemBackupData };
    } catch (err: any) {
      return { valid: false, error: err.message || 'Invalid JSON format. Please upload a valid JSON backup file.' };
    }
  }

  /**
   * Validates and imports a JSON backup into Firestore & local application state
   */
  public async importAndRestoreBackup(
    jsonContent: string,
    adminName: string = 'Super Administrator'
  ): Promise<RestoreResult> {
    const validation = this.parseAndValidateBackupFile(jsonContent);
    if (!validation.valid || !validation.data) {
      throw new Error(validation.error || 'Invalid JSON format. Please upload a valid JSON backup file.');
    }
    const parsed = validation.data;

    // 2. Automatic Pre-Restore Safety Snapshot to AVOID DATA LOSS!
    try {
      const currentBackup = await this.generateFullBackupData('Pre-Restore Auto Snapshot');
      this.createSafetySnapshot(
        'Auto Snapshot Before Import',
        currentBackup,
        `Captured current state (${currentBackup.metadata.totalEntities} items) before importing external backup`
      );
    } catch (snapErr) {
      console.warn('Could not create pre-restore snapshot:', snapErr);
    }

    // 3. Restore Collections
    const restoredCounts: Record<string, number> = {};
    const errors: string[] = [];
    let totalRestored = 0;

    const collections = parsed.collections as SystemBackupData['collections'];

    for (const [colName, docs] of Object.entries(collections)) {
      if (!Array.isArray(docs)) continue;

      let colSuccessCount = 0;

      for (const item of docs) {
        if (!item || typeof item !== 'object') continue;
        const docId = item.id || `doc_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`;

        try {
          if (this.isBrowser) {
            await setDoc(doc(db, colName, String(docId)), {
              ...item,
              _restoredAt: new Date().toISOString()
            }, { merge: true });
          }
          colSuccessCount++;
          totalRestored++;
        } catch (itemErr: any) {
          errors.push(`Failed restoring ${colName}/${docId}: ${itemErr.message}`);
        }
      }

      restoredCounts[colName] = colSuccessCount;
    }

    // 4. Update local service caches with restored collections
    try {
      if (collections.categories && collections.categories.length > 0) {
        for (const cat of collections.categories) {
          categoriesService.addCategory({
            id: cat.id || cat.code || `cat_${Date.now()}`,
            nameEn: cat.nameEn || '',
            nameHi: cat.nameHi || '',
            descriptionEn: cat.descriptionEn || cat.description || '',
            descriptionHi: cat.descriptionHi || cat.description || '',
            icon: cat.icon || 'Hammer',
            displayOrder: cat.displayOrder
          });
        }
      }
    } catch {}

    // 5. Log in Audit Trail
    await auditService.logAdminAction(
      'BACKUP_IMPORT',
      'BACKUP',
      parsed.metadata.exportedAt || 'imported_file',
      `Restored ${totalRestored} entities across ${Object.keys(restoredCounts).length} collections from backup created at ${parsed.metadata.exportedAt}`,
      'System Restore',
      'admin_root',
      adminName
    );

    this.notify();

    return {
      success: true,
      timestamp: new Date().toISOString(),
      restoredCounts,
      totalRestored,
      message: `Successfully restored ${totalRestored} records!`,
      errors
    };
  }

  /**
   * Creates a safety snapshot in local storage to prevent data loss
   */
  public createSafetySnapshot(
    triggerEvent: string,
    backupData?: SystemBackupData,
    summary?: string
  ): SafetySnapshot {
    const data: SystemBackupData = backupData || {
      metadata: {
        version: '1.0.0',
        appName: 'SMART_KAAM',
        exportedAt: new Date().toISOString(),
        exportedBy: 'Auto Snapshot',
        totalEntities: 0,
        collectionCounts: {}
      },
      collections: {
        users: [],
        admins: [],
        categories: [],
        jobs: [],
        job_applications: [],
        agreements: [],
        daily_site_logs: [],
        attendance_records: [],
        advance_records: [],
        payment_receipts: [],
        audit_logs: []
      }
    };

    const snapshot: SafetySnapshot = {
      id: `snap_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      timestamp: new Date().toISOString(),
      triggerEvent,
      backupData: data,
      summary: summary || triggerEvent
    };

    this.memorySnapshots.unshift(snapshot);
    this.memorySnapshots = this.memorySnapshots.slice(0, MAX_SNAPSHOTS);

    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.setItem(SNAPSHOTS_STORAGE_KEY, JSON.stringify(this.memorySnapshots));
      } catch (err) {
        console.warn('Could not write snapshot to localStorage:', err);
      }
    }

    this.notify();
    return snapshot;
  }

  /**
   * Retrieves all local safety snapshots
   */
  public getSafetySnapshots(): SafetySnapshot[] {
    if (typeof localStorage !== 'undefined') {
      try {
        const stored = localStorage.getItem(SNAPSHOTS_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            return parsed;
          }
        }
      } catch {
        return this.memorySnapshots;
      }
    }
    return this.memorySnapshots;
  }

  /**
   * Rolls back the system to a previous safety snapshot
   */
  public async rollbackToSnapshot(
    snapshotId: string,
    adminName: string = 'Super Administrator'
  ): Promise<RestoreResult> {
    const snapshots = this.getSafetySnapshots();
    const target = snapshots.find((s) => s.id === snapshotId);
    if (!target) {
      throw new Error(`Snapshot with ID '${snapshotId}' not found.`);
    }

    const jsonStr = JSON.stringify(target.backupData);
    const result = await this.importAndRestoreBackup(jsonStr, adminName);

    await auditService.logAdminAction(
      'RESTORE_SNAPSHOT',
      'BACKUP',
      snapshotId,
      `Rolled back platform data to safety snapshot created on ${target.timestamp} (${target.triggerEvent})`,
      target.id,
      'admin_root',
      adminName
    );

    this.notify();
    return result;
  }

  /**
   * Deletes a local safety snapshot
   */
  public deleteSnapshot(snapshotId: string): void {
    this.memorySnapshots = this.memorySnapshots.filter((s) => s.id !== snapshotId);
    if (typeof localStorage !== 'undefined') {
      try {
        const stored = this.getSafetySnapshots().filter((s) => s.id !== snapshotId);
        localStorage.setItem(SNAPSHOTS_STORAGE_KEY, JSON.stringify(stored));
      } catch {}
    }
    this.notify();
  }

  /**
   * Master Real-World Data Purge:
   * Protected by master password 'Sarwan@824201'.
   * 1. Automatically exports and downloads a full JSON safety backup before any deletion.
   * 2. Takes an automatic local Safety Snapshot.
   * 3. Cleans all non-admin test users, jobs, bids, agreements, attendance, advances, receipts, disputes, chats.
   * 4. Preserves Super Admin account, site customization, categories, BOQ rates, fee engine, banking UPI.
   */
  public async purgeTestDataForRealWorld(
    password: string,
    adminName: string = 'Super Administrator',
    adminEmail: string = SUPER_ADMIN_EMAIL
  ): Promise<CleanTestDataReport> {
    if (password.trim() !== 'Sarwan@824201') {
      throw new Error('अमान्य सुरक्षा पासवर्ड (Invalid Security Password)! डेटा साफ़ करने की अनुमति नहीं दी गई।');
    }

    // Step 1: Automatic Full System Backup & Safety Snapshot (Keep all data safe)
    const backupExport = await this.exportAndDownloadBackup(adminName);
    const latestSnapshot = this.getSafetySnapshots()[0];

    const cleanedCounts: CleanTestDataReport['cleanedCounts'] = {
      users: 0,
      jobs: 0,
      agreements: 0,
      attendance: 0,
      advances: 0,
      receipts: 0,
      disputes: 0,
      verifications: 0,
      chatMessages: 0,
      bankingTransactions: 0,
      materialProducts: 0,
      materialSuppliers: 0
    };

    // Step 2: Clean Firestore Test Data if running in browser
    if (this.isBrowser) {
      // 1. Users (Clean all EXCEPT Super Admin)
      try {
        const usersSnap = await getDocs(collection(db, 'users'));
        for (const userDoc of usersSnap.docs) {
          const data = userDoc.data();
          const email = (data.email || '').trim().toLowerCase();
          const userType = data.userType || '';
          const isSuper = email === SUPER_ADMIN_EMAIL.toLowerCase() || 
                          email === 'admin@smartkaam.com' || 
                          email === adminEmail.toLowerCase() ||
                          userType === 'SUPER_ADMIN';
          if (!isSuper) {
            await deleteDoc(doc(db, 'users', userDoc.id)).catch(() => {});
            await deleteDoc(doc(db, 'workerProfiles', userDoc.id)).catch(() => {});
            cleanedCounts.users++;
          }
        }
      } catch (err) {
        console.warn('Firestore users purge note:', err);
      }

      // 2. Helper to clean entire test collections
      const purgeEntireCollection = async (colName: string): Promise<number> => {
        let count = 0;
        try {
          const snap = await getDocs(collection(db, colName));
          for (const d of snap.docs) {
            await deleteDoc(doc(db, colName, d.id)).catch(() => {});
            count++;
          }
        } catch (err) {
          console.warn(`Firestore purge note for ${colName}:`, err);
        }
        return count;
      };

      // 3. Purge transactional collections
      cleanedCounts.jobs += await purgeEntireCollection('jobs');
      cleanedCounts.jobs += await purgeEntireCollection('job_applications');
      cleanedCounts.agreements += await purgeEntireCollection('agreements');
      cleanedCounts.agreements += await purgeEntireCollection('daily_site_logs');
      cleanedCounts.attendance += await purgeEntireCollection('attendance_records');
      cleanedCounts.attendance += await purgeEntireCollection('attendance');
      cleanedCounts.advances += await purgeEntireCollection('advance_records');
      cleanedCounts.advances += await purgeEntireCollection('advances');
      cleanedCounts.receipts += await purgeEntireCollection('payment_receipts');
      cleanedCounts.receipts += await purgeEntireCollection('receipts');
      cleanedCounts.disputes += await purgeEntireCollection('disputes');
      cleanedCounts.disputes += await purgeEntireCollection('fraud_alerts');
      cleanedCounts.verifications += await purgeEntireCollection('verifications');
      cleanedCounts.chatMessages += await purgeEntireCollection('conversations');
      cleanedCounts.chatMessages += await purgeEntireCollection('chat_conversations');
      cleanedCounts.bankingTransactions = await purgeEntireCollection('platform_transactions');
      cleanedCounts.materialProducts = await purgeEntireCollection('marketplace_products');
      cleanedCounts.materialSuppliers = await purgeEntireCollection('marketplace_suppliers');
    }

    // Step 3: Clear all local service caches & mock data
    try {
      ledgerService.clearAllMockData();
      agreementService.clearAllMockData();
      jobsService.clearAllMockData();
      adminService.clearAllMockData();
      platformBankingService.clearAllMockData();
      await materialMarketplaceService.clearAllMockData();
    } catch (e) {
      console.warn('Local service cache clear note:', e);
    }

    // Step 4: Clean test localStorage keys while preserving critical data
    if (typeof localStorage !== 'undefined') {
      try {
        const keysToClean = [
          'smart_kaam_jobs',
          'smart_kaam_agreements',
          'smart_kaam_daily_logs',
          'smart_kaam_attendance',
          'smart_kaam_advances',
          'smart_kaam_receipts',
          'smart_kaam_disputes',
          'smart_kaam_fraud',
          'smart_kaam_verifications',
          'lb_chat_messages',
          'lb_chat_conversations',
          'labour_bazar_platform_transactions',
          'labour_bazar_marketplace_products',
          'labour_bazar_marketplace_suppliers'
        ];
        keysToClean.forEach((k) => localStorage.removeItem(k));
        localStorage.setItem('smart_kaam_banking_cleaned', 'true');
        localStorage.setItem('smart_kaam_materials_cleaned', 'true');
      } catch (e) {
        console.warn('LocalStorage cleanup note:', e);
      }
    }

    // Step 5: Log in system audit log
    await auditService.logAdminAction(
      'SYSTEM_REAL_WORLD_PURGE',
      'BACKUP',
      'master_purge',
      `Master Real-World Data Clean executed by ${adminName} (${adminEmail}). Auto-backup file '${backupExport.filename}' saved. Cleaned: ${cleanedCounts.users} users, ${cleanedCounts.jobs} jobs, ${cleanedCounts.agreements} agreements, ${cleanedCounts.attendance} attendance records, ${cleanedCounts.receipts} receipts.`,
      backupExport.filename,
      'admin_root',
      adminName
    );

    this.notify();

    return {
      success: true,
      timestamp: new Date().toISOString(),
      backupFileName: backupExport.filename,
      backupTotalEntities: backupExport.totalEntities,
      safetySnapshotId: latestSnapshot?.id || '',
      cleanedCounts,
      preservedItems: [
        '👑 सुपर एडमिन खाता (Super Admin Account & Credentials)',
        '✨ वेबसाइट कस्टमाइज़र सेटिंग्स (Banners, Headlines, Branding, CMS)',
        '🏷️ राष्ट्रीय व स्थानीय कार्य श्रेणियां (22 Master Work Categories)',
        '📐 बीओक्यू मंडी दरें (BOQ Mandi Benchmark Rates)',
        '⚙️ प्लेटफॉर्म शुल्क व कमीशन दरें (Platform Pricing & Fee Engine)',
        '🏦 प्लेटफॉर्म बैंक खाता व UPI पेमेंट गेटवे (Banking & QR Configuration)',
        '🧭 नेविगेशन टैब CMS (Navigation Tabs)',
        '💾 सिस्टम सुरक्षा स्नैपशॉट्स (Safety Snapshots for 1-click restore)'
      ],
      message: 'सभी टेस्ट डेटा सफलतापूर्वक साफ़ कर दिया गया है। प्लेटफॉर्म रियल-वर्ल्ड उपयोग के लिए 100% तैयार है!'
    };
  }

  /**
   * Clears all safety snapshots
   */
  public clearAllSnapshots(): void {
    this.memorySnapshots = [];
    if (typeof localStorage !== 'undefined') {
      try {
        localStorage.removeItem(SNAPSHOTS_STORAGE_KEY);
      } catch {}
    }
    this.notify();
  }
}

export const backupService = new BackupService();

