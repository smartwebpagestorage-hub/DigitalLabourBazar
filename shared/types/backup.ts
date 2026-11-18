export interface BackupMetadata {
  version: string;
  appName: string;
  exportedAt: string;
  exportedBy: string;
  totalEntities: number;
  collectionCounts: Record<string, number>;
  checksum?: string;
}

export interface SystemBackupData {
  metadata: BackupMetadata;
  collections: {
    users: any[];
    admins: any[];
    categories: any[];
    jobs: any[];
    job_applications: any[];
    agreements: any[];
    daily_site_logs: any[];
    attendance_records: any[];
    advance_records: any[];
    payment_receipts: any[];
    audit_logs: any[];
    cities?: any[];
    disputes?: any[];
    verifications?: any[];
  };
}

export interface SafetySnapshot {
  id: string;
  timestamp: string;
  triggerEvent: string;
  backupData: SystemBackupData;
  summary: string;
}

export interface RestoreResult {
  success: boolean;
  timestamp: string;
  restoredCounts: Record<string, number>;
  totalRestored: number;
  message: string;
  errors: string[];
}

