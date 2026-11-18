export type AuditActionType =
  | 'DELETE_USER'
  | 'UPDATE_USER_ROLE'
  | 'VERIFY_USER'
  | 'SUSPEND_USER'
  | 'UNSUSPEND_USER'
  | 'ADD_CATEGORY'
  | 'DELETE_CATEGORY'
  | 'ADD_SKILL'
  | 'DELETE_SKILL'
  | 'DELETE_JOB'
  | 'DELETE_AGREEMENT'
  | 'DELETE_ATTENDANCE'
  | 'DELETE_RECEIPT'
  | 'DELETE_ADVANCE'
  | 'RESOLVE_DISPUTE'
  | 'PURGE_SYSTEM_CACHE'
  | 'ADMIN_LOGIN'
  | 'BACKUP_EXPORT'
  | 'BACKUP_IMPORT'
  | 'RESTORE_SNAPSHOT'
  | 'CREATE_SNAPSHOT';

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  adminId: string;
  adminName: string;
  action: AuditActionType | string;
  targetType: 'USER' | 'CATEGORY' | 'JOB' | 'AGREEMENT' | 'ATTENDANCE' | 'RECEIPT' | 'ADVANCE' | 'DISPUTE' | 'SYSTEM' | 'BACKUP';
  targetId: string;
  targetName?: string;
  details: string;
}

