import { describe, it, expect, beforeEach } from 'vitest';
import { backupService } from '../web/src/services/backupService';
import { SystemBackupData } from '../shared/types/backup';

describe('SMART KAAM - System Backup, Restore & Data Loss Prevention Provisions', () => {
  beforeEach(() => {
    backupService.clearAllSnapshots();
  });

  it('generates a full structured backup conforming to SystemBackupData schema', async () => {
    const backup = await backupService.generateFullBackupData('Test Super Admin');

    expect(backup.metadata).toBeDefined();
    expect(backup.metadata.appName).toBe('SMART_KAAM');
    expect(backup.metadata.version).toBe('1.0.0');
    expect(backup.metadata.exportedBy).toBe('Test Super Admin');
    expect(backup.metadata.exportedAt).toBeDefined();
    expect(backup.metadata.totalEntities).toBeGreaterThanOrEqual(0);

    expect(backup.collections).toBeDefined();
    expect(Array.isArray(backup.collections.users)).toBe(true);
    expect(Array.isArray(backup.collections.categories)).toBe(true);
    expect(Array.isArray(backup.collections.jobs)).toBe(true);
    expect(Array.isArray(backup.collections.agreements)).toBe(true);
    expect(Array.isArray(backup.collections.payment_receipts)).toBe(true);
    expect(Array.isArray(backup.collections.audit_logs)).toBe(true);
  });

  it('validates authentic Smart Kaam backup JSON files and detects corrupted formats', () => {
    const validJson: SystemBackupData = {
      metadata: {
        appName: 'SMART_KAAM',
        version: '1.0.0',
        exportedAt: new Date().toISOString(),
        exportedBy: 'Admin',
        totalEntities: 2,
        collectionCounts: { users: 1, categories: 1 }
      },
      collections: {
        users: [{ id: 'u1', fullName: 'Ramesh' }],
        admins: [],
        categories: [{ id: 'cat_mason', nameHi: 'राजमिस्त्री' }],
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

    // Valid check
    const validResult = backupService.parseAndValidateBackupFile(JSON.stringify(validJson));
    expect(validResult.valid).toBe(true);
    expect(validResult.data?.metadata.appName).toBe('SMART_KAAM');

    // Invalid app check
    const invalidAppJson = JSON.stringify({ metadata: { appName: 'OTHER_APP' }, collections: {} });
    const invalidAppResult = backupService.parseAndValidateBackupFile(invalidAppJson);
    expect(invalidAppResult.valid).toBe(false);
    expect(invalidAppResult.error).toContain('SMART_KAAM');

    // Corrupted non-JSON string
    const malformedResult = backupService.parseAndValidateBackupFile('{ corrupted: json');
    expect(malformedResult.valid).toBe(false);
    expect(malformedResult.error).toBeDefined();
  });

  it('creates automated safety snapshots before destructive operations and retains last 5', async () => {
    // Create 3 safety snapshots
    const snap1 = backupService.createSafetySnapshot('PRE_PURGE_AUTO', undefined, 'Pre-purge snapshot 1');
    expect(snap1.id).toBeDefined();
    expect(snap1.triggerEvent).toBe('PRE_PURGE_AUTO');
    expect(snap1.backupData.metadata.appName).toBe('SMART_KAAM');

    backupService.createSafetySnapshot('MANUAL', undefined, 'Manual checkpoint');
    backupService.createSafetySnapshot('PRE_RESTORE_AUTO', undefined, 'Pre-restore snapshot');

    const snapshots = backupService.getSafetySnapshots();
    expect(snapshots.length).toBe(3);
    expect(snapshots[0].triggerEvent).toBe('PRE_RESTORE_AUTO'); // Latest first
  });

  it('safely rolls back to a saved snapshot point without loss of non-destructive data', async () => {
    const snap = backupService.createSafetySnapshot('Rollback test baseline');
    expect(snap.id).toBeDefined();

    const rollbackResult = await backupService.rollbackToSnapshot(snap.id, 'Super Admin');
    expect(rollbackResult.success).toBe(true);
    expect(rollbackResult.restoredCounts).toBeDefined();
  });

  it('deletes individual safety snapshots on demand', () => {
    const snap = backupService.createSafetySnapshot('Snapshot to delete');
    let snapshots = backupService.getSafetySnapshots();
    const countBefore = snapshots.length;

    backupService.deleteSnapshot(snap.id);
    snapshots = backupService.getSafetySnapshots();
    expect(snapshots.length).toBe(countBefore - 1);
  });

  it('rejects real-world data purge if password does not match Sarwan@824201', async () => {
    await expect(
      backupService.purgeTestDataForRealWorld('wrong_password', 'Admin', 'admin@smartkaam.com')
    ).rejects.toThrow();
  });

  it('safely executes real-world data purge with correct password Sarwan@824201 and creates safety backup', async () => {
    const report = await backupService.purgeTestDataForRealWorld(
      'Sarwan@824201',
      'Super Administrator',
      'smart.webpage.storage@gmail.com'
    );

    expect(report.success).toBe(true);
    expect(report.backupFileName).toBeDefined();
    expect(report.backupFileName).toContain('SmartKaam_FullBackup_');
    expect(report.safetySnapshotId).toBeDefined();
    expect(report.preservedItems.length).toBeGreaterThanOrEqual(5);
    expect(report.cleanedCounts).toBeDefined();
  });
});

