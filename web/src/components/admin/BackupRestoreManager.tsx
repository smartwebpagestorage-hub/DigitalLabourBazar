import React, { useState, useEffect, useRef } from 'react';
import { 
  Download, 
  Upload, 
  RotateCcw, 
  ShieldCheck, 
  Database, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Clock, 
  Trash2, 
  HardDrive,
  Users,
  Briefcase,
  FileSpreadsheet,
  Receipt,
  Layers,
  History,
  AlertCircle,
  X,
  Lock,
  KeyRound,
  Eye,
  EyeOff,
  Sparkles,
  Check
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { backupService, CleanTestDataReport } from '../../services/backupService';
import { SystemBackupData, SafetySnapshot, RestoreResult } from '../../../../shared/types/backup';

export const BackupRestoreManager: React.FC = () => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();
  const isHi = language === 'hi';
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [loadingExport, setLoadingExport] = useState<boolean>(false);
  const [loadingImport, setLoadingImport] = useState<boolean>(false);
  const [snapshots, setSnapshots] = useState<SafetySnapshot[]>(backupService.getSafetySnapshots());

  // Uploaded File Staging
  const [stagedJson, setStagedJson] = useState<string | null>(null);
  const [stagedFileName, setStagedFileName] = useState<string>('');
  const [stagedBackupData, setStagedBackupData] = useState<SystemBackupData | null>(null);

  // Status & Notification messages
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [restoreReport, setRestoreReport] = useState<RestoreResult | null>(null);

  // Real-world Clean Test Data State (Protected by 'Sarwan@824201')
  const [isCleanModalOpen, setIsCleanModalOpen] = useState<boolean>(false);
  const [cleanPassword, setCleanPassword] = useState<string>('');
  const [showCleanPassword, setShowCleanPassword] = useState<boolean>(false);
  const [isCleaning, setIsCleaning] = useState<boolean>(false);
  const [cleanError, setCleanError] = useState<string>('');
  const [cleanReport, setCleanReport] = useState<CleanTestDataReport | null>(null);

  useEffect(() => {
    const unsub = backupService.subscribe(() => {
      setSnapshots(backupService.getSafetySnapshots());
    });
    return () => unsub();
  }, []);

  const handleExportBackup = async () => {
    setLoadingExport(true);
    setStatusMessage(null);
    try {
      const result = await backupService.exportAndDownloadBackup('Super Administrator');
      setStatusMessage({
        type: 'success',
        text: language === 'hi'
          ? `बैकअप फ़ाइल '${result.filename}' (${result.totalEntities} रिकॉर्ड्स) सफलतापूर्वक डाउनलोड हो गई!`
          : `Backup '${result.filename}' (${result.totalEntities} items) exported and downloaded successfully!`
      });
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: `Export failed: ${err.message}`
      });
    } finally {
      setLoadingExport(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setStagedFileName(file.name);
    setStatusMessage(null);
    setRestoreReport(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const text = event.target?.result as string;
        const parsed = JSON.parse(text) as SystemBackupData;

        if (!parsed.metadata || !parsed.collections) {
          throw new Error('Invalid schema: Missing metadata or collections.');
        }

        setStagedJson(text);
        setStagedBackupData(parsed);
      } catch (err: any) {
        setStatusMessage({
          type: 'error',
          text: language === 'hi' 
            ? 'अमान्य बैकअप फ़ाइल: ' + err.message 
            : 'Invalid backup file: ' + err.message
        });
        setStagedJson(null);
        setStagedBackupData(null);
      }
    };
    reader.readAsText(file);
  };

  const handleConfirmRestore = async () => {
    if (!stagedJson) return;

    const confirmed = window.confirm(
      language === 'hi'
        ? '⚠️ क्या आप सचमुच इस बैकअप फ़ाइल से डेटाबेस में सभी रिकॉर्ड्स रीस्टोर करना चाहते हैं? (डेटा सुरक्षा के लिए वर्तमान स्थिति का एक ऑटो-स्नैपशॉट पहले से सुरक्षित कर लिया जाएगा)'
        : '⚠️ Are you sure you want to restore all records to Firestore from this backup? (A pre-restore safety snapshot will be automatically created first)'
    );
    if (!confirmed) return;

    setLoadingImport(true);
    setStatusMessage(null);

    try {
      const result = await backupService.importAndRestoreBackup(stagedJson, 'Super Administrator');
      setRestoreReport(result);
      setStatusMessage({
        type: 'success',
        text: language === 'hi'
          ? `डेटा रीस्टोर सफल! कुल ${result.totalRestored} रिकॉर्ड्स Firestore व ऐप में पुनर्स्थापित किए गए।`
          : `Restore successful! Restored ${result.totalRestored} records across all collections.`
      });
      setStagedJson(null);
      setStagedBackupData(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: `Restore failed: ${err.message}`
      });
    } finally {
      setLoadingImport(false);
    }
  };

  const handleRollbackSnapshot = async (snap: SafetySnapshot) => {
    const confirmed = window.confirm(
      language === 'hi'
        ? `क्या आप सचमुच ${new Date(snap.timestamp).toLocaleString()} के ऑटो-स्नैपशॉट (${snap.triggerEvent}) पर सिस्टम को वापस (Rollback) ले जाना चाहते हैं?`
        : `Roll back entire system state to snapshot taken on ${new Date(snap.timestamp).toLocaleString()}?`
    );
    if (!confirmed) return;

    setLoadingImport(true);
    setStatusMessage(null);
    try {
      const result = await backupService.rollbackToSnapshot(snap.id, 'Super Administrator');
      setStatusMessage({
        type: 'success',
        text: language === 'hi'
          ? `सिस्टम सफलतापूर्वक स्नैपशॉट (${new Date(snap.timestamp).toLocaleTimeString()}) पर रोलबैक हो गया!`
          : `System rolled back successfully to ${new Date(snap.timestamp).toLocaleTimeString()}!`
      });
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: `Rollback error: ${err.message}`
      });
    } finally {
      setLoadingImport(false);
    }
  };

  const handleExecuteCleanData = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cleanPassword.trim() !== 'Sarwan@824201') {
      setCleanError(isHi ? 'अमान्य सुरक्षा पासवर्ड (Invalid Password)! कृपया सही मास्टर पासवर्ड दर्ज करें।' : 'Invalid security password. Please try again.');
      return;
    }

    setIsCleaning(true);
    setCleanError('');
    try {
      const report = await backupService.purgeTestDataForRealWorld(
        cleanPassword.trim(),
        currentUser?.fullName || 'Super Administrator',
        currentUser?.email || 'smart.webpage.storage@gmail.com'
      );
      setCleanReport(report);
      setIsCleanModalOpen(false);
      setStatusMessage({
        type: 'success',
        text: isHi
          ? `⚡ सभी टेस्ट डेटा सफलतापूर्वक साफ़ कर दिया गया! सिस्टम बैकअप फ़ाइल '${report.backupFileName}' डाउनलोड हो गई।`
          : `⚡ Test data purged successfully! Automated backup '${report.backupFileName}' downloaded.`
      });
    } catch (err: any) {
      setCleanError(err?.message || (isHi ? 'डेटा साफ़ करने में त्रुटि हुई।' : 'Error purging test data.'));
    } finally {
      setIsCleaning(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-sky-950 via-slate-900 to-blue-950 p-6 rounded-3xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-sky-800">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
            <span>{language === 'hi' ? 'डेटा लॉस रोकथाम व बैकअप सिस्टम' : 'Data Loss Prevention & Enterprise Recovery'}</span>
          </div>
          <h2 className="text-2xl font-bold text-slate-100">
            {language === 'hi' ? 'डेटा बैकअप, रीस्टोर व सुरक्षा स्नैपशॉट्स' : 'System Backup, Restore & Safety Snapshots'}
          </h2>
          <p className="text-xs text-sky-200 mt-1 max-w-2xl leading-relaxed">
            {language === 'hi'
              ? 'क्लाउड फायरबेस और स्थानीय डेटा का संपूर्ण JSON बैकअप डाउनलोड करें, कभी भी डेटा आयात (Import) करें और ऑटो-स्नैपशॉट से डेटा लॉस से बचें।'
              : 'Export full database snapshots across all Firestore collections, import/restore with schema verification, and protect against data loss.'}
          </p>
        </div>

        <button
          onClick={handleExportBackup}
          disabled={loadingExport}
          className="flex items-center justify-center gap-2 px-5 py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-2xl text-xs font-bold transition shadow-md shrink-0 cursor-pointer disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>{loadingExport ? (language === 'hi' ? 'बैकअप तैयार हो रहा है...' : 'Generating...') : (language === 'hi' ? '⬇️ संपूर्ण बैकअप डाउनलोड करें' : '⬇️ Download Full Backup')}</span>
        </button>
      </div>

      {statusMessage && (
        <div className={`p-4 rounded-2xl text-xs font-semibold flex items-center gap-2 border ${
          statusMessage.type === 'success' 
            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-800' 
            : 'bg-rose-500/10 border-rose-500/30 text-rose-800'
        }`}>
          {statusMessage.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{statusMessage.text}</span>
        </div>
      )}

      {/* Main Grid: Export and Import */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Panel 1: Full Export Overview */}
        <div className="bg-white p-6 rounded-3xl border border-sky-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-sky-100 mb-4">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Database className="w-4 h-4 text-blue-600" />
                <span>{language === 'hi' ? '1. संपूर्ण डेटाबेस एक्सपोर्ट (JSON)' : '1. Full System Export (JSON)'}</span>
              </h3>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                14 Collections
              </span>
            </div>

            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              {language === 'hi'
                ? 'यह सुविधा Cloud Firestore में मौजूद सभी 14 कलेक्शंस को एक संरचित JSON फ़ाइल में पैक करके आपके कंप्यूटर पर सहेजती है:'
                : 'Packs all 14 Firestore collections into a validated single JSON archive for offline storage:'}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 mb-6 text-xs font-medium text-slate-700">
              <div className="bg-sky-50/60 p-2.5 rounded-xl border border-sky-100 flex items-center gap-2">
                <Users className="w-3.5 h-3.5 text-blue-600" />
                <span>पंजीकृत कामगार (Users)</span>
              </div>
              <div className="bg-sky-50/60 p-2.5 rounded-xl border border-sky-100 flex items-center gap-2">
                <Layers className="w-3.5 h-3.5 text-blue-600" />
                <span>22 कार्य श्रेणियां (Categories)</span>
              </div>
              <div className="bg-sky-50/60 p-2.5 rounded-xl border border-sky-100 flex items-center gap-2">
                <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                <span>सक्रिय नौकरियां व बोलियां (Jobs)</span>
              </div>
              <div className="bg-sky-50/60 p-2.5 rounded-xl border border-sky-100 flex items-center gap-2">
                <FileText className="w-3.5 h-3.5 text-blue-600" />
                <span>कार्य अनुबंध (Agreements)</span>
              </div>
              <div className="bg-sky-50/60 p-2.5 rounded-xl border border-sky-100 flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-amber-600" />
                <span>दैनिक हाजिरी (Attendance)</span>
              </div>
              <div className="bg-sky-50/60 p-2.5 rounded-xl border border-sky-100 flex items-center gap-2">
                <Receipt className="w-3.5 h-3.5 text-emerald-600" />
                <span>भुगतान रसीदें व पेशगी (Ledger)</span>
              </div>
              <div className="bg-sky-50/60 p-2.5 rounded-xl border border-sky-100 flex items-center gap-2">
                <History className="w-3.5 h-3.5 text-purple-600" />
                <span>सिस्टम ऑडिट लॉग (Audit Logs)</span>
              </div>
              <div className="bg-sky-50/60 p-2.5 rounded-xl border border-sky-100 flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5 text-rose-600" />
                <span>KYC व विवाद (Disputes)</span>
              </div>
              <div className="bg-sky-50/60 p-2.5 rounded-xl border border-sky-100 flex items-center gap-2">
                <HardDrive className="w-3.5 h-3.5 text-slate-600" />
                <span>प्रशासनिक रिकॉर्ड्स (Admins)</span>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-sky-100 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">
              {language === 'hi' ? 'फ़ाइल प्रकार: .json (UTF-8)' : 'Format: Validated JSON (.json)'}
            </span>
            <button
              onClick={handleExportBackup}
              disabled={loadingExport}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer disabled:opacity-50"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{loadingExport ? 'तैयार हो रहा है...' : (language === 'hi' ? 'बैकअप डाउनलोड करें' : 'Export JSON')}</span>
            </button>
          </div>
        </div>

        {/* Panel 2: Import & Restore */}
        <div className="bg-white p-6 rounded-3xl border border-sky-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-sky-100 mb-4">
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <Upload className="w-4 h-4 text-emerald-600" />
                <span>{language === 'hi' ? '2. बैकअप फ़ाइल से डेटा रीस्टोर (Import)' : '2. Restore from Backup (Import)'}</span>
              </h3>
              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                Safe Recovery
              </span>
            </div>

            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              {language === 'hi'
                ? 'पहले से डाउनलोड की गई बैकअप JSON फ़ाइल को चुनकर डेटाबेस में पुनः अपलोड करें। रीस्टोर करने से पहले डेटा सुरक्षा हेतु एक ऑटो-स्नैपशॉट स्वतः सुरक्षित किया जाता है।'
                : 'Upload a previously exported Labour Bazar backup file. An automated safety snapshot is recorded prior to applying restore.'}
            </p>

            {/* File Upload Box */}
            <div className="border-2 border-dashed border-sky-200 hover:border-blue-400 bg-sky-50/30 rounded-2xl p-6 text-center transition cursor-pointer mb-4">
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,application/json"
                onChange={handleFileChange}
                className="hidden"
                id="backup-file-upload"
              />
              <label htmlFor="backup-file-upload" className="cursor-pointer block">
                <Upload className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <span className="text-xs font-bold text-blue-900 block">
                  {stagedFileName 
                    ? stagedFileName 
                    : (language === 'hi' ? 'बैकअप JSON फ़ाइल चुनें या यहाँ खींचें' : 'Click to select or drag .json backup file')}
                </span>
                <span className="text-[10px] text-slate-400 mt-1 block">
                  {language === 'hi' ? 'केवल .json समर्थित है' : 'Accepts verified Labour Bazar JSON snapshots'}
                </span>
              </label>
            </div>

            {/* Inspection preview if file staged */}
            {stagedBackupData && (
              <div className="bg-blue-50/70 p-4 rounded-2xl border border-blue-200 mb-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-blue-950">
                    {language === 'hi' ? 'फ़ाइल सत्यापन सफल:' : 'Verified Archive Summary:'}
                  </span>
                  <span className="text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                    ✓ Valid Labour Bazar v{stagedBackupData.metadata.version}
                  </span>
                </div>
                <div className="text-[11px] text-slate-600 space-y-1">
                  <div>
                    <span className="font-semibold text-slate-700">{language === 'hi' ? 'निर्यात समय:' : 'Exported:'} </span>
                    {new Date(stagedBackupData.metadata.exportedAt).toLocaleString()}
                  </div>
                  <div>
                    <span className="font-semibold text-slate-700">{language === 'hi' ? 'कुल रिकॉर्ड्स:' : 'Total Items:'} </span>
                    <span className="font-bold text-blue-900">{stagedBackupData.metadata.totalEntities}</span>
                  </div>
                  <div className="text-[10px] text-slate-500 truncate mt-1">
                    {Object.entries(stagedBackupData.metadata.collectionCounts || {})
                      .filter(([_, c]) => c > 0)
                      .map(([k, c]) => `${k}: ${c}`)
                      .join(' • ')}
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-sky-100 flex items-center justify-between">
            <span className="text-[11px] text-slate-500">
              {stagedJson ? (language === 'hi' ? 'फ़ाइल लोड हो गई है' : 'Ready to restore') : (language === 'hi' ? 'कोई फ़ाइल चयनित नहीं' : 'No file selected')}
            </span>
            <button
              onClick={handleConfirmRestore}
              disabled={!stagedJson || loadingImport}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{loadingImport ? (language === 'hi' ? 'डेटाबेस में रीस्टोर हो रहा है...' : 'Restoring...') : (language === 'hi' ? 'रीस्टोर शुरू करें' : 'Apply Restore')}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Restore Breakdown Report if available */}
      {restoreReport && (
        <div className="bg-white p-5 rounded-3xl border border-emerald-200 shadow-sm">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-600" />
            <h4 className="font-bold text-slate-900 text-xs sm:text-sm">
              {language === 'hi' ? 'डेटा पुनर्स्थापना रिपोर्ट (Restore Report)' : 'Restore Execution Report'}
            </h4>
            <span className="text-[10px] text-emerald-800 bg-emerald-100 font-bold px-2 py-0.5 rounded-full ml-auto">
              Total Restored: {restoreReport.totalRestored} records
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
            {Object.entries(restoreReport.restoredCounts).map(([col, count]) => (
              <div key={col} className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 flex justify-between items-center">
                <span className="text-slate-600 text-[11px] truncate">{col}</span>
                <span className="font-black text-slate-900 bg-white px-2 py-0.5 rounded border border-slate-200 text-[11px]">
                  {count}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 2.5: PASSWORD-PROTECTED REAL-WORLD DATA PURGE (Sarwan@824201)     */}
      {/* ========================================================================= */}
      <div className="bg-gradient-to-r from-rose-950 via-slate-900 to-rose-950 p-6 sm:p-8 rounded-3xl text-white shadow-xl border border-rose-800/60 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40 text-xs font-bold">
              <Lock className="w-3.5 h-3.5" />
              <span>{isHi ? 'मास्टर पासवर्ड संरक्षित (Protected by Sarwan@824201)' : 'Master Password Protected'}</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2">
              <span>⚡</span>
              <span>{isHi ? 'रियल-वर्ल्ड फ्रेश स्टार्ट: क्लीन ऑल टेस्ट डेटा' : 'Real-World Clean Slate: Purge Test Data'}</span>
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              {isHi
                ? 'परीक्षण (Testing) पूरा होने के बाद सभी टेस्ट यूज़र्स, नौकरियां, अनुबंध, हाजिरी, रसीदों और चैट्स को साफ़ करें ताकि प्लेटफ़ॉर्म वास्तविक यूज़र्स (Real World) के लिए 100% फ्रेश शुरू हो सके। साफ़ करने से पहले सिस्टम अपने आप एक पूर्ण JSON बैकअप फ़ाइल डाउनलोड करेगा।'
                : 'Purge all test transactional data (users, jobs, agreements, receipts, attendance) to start with a clean slate for real-world launch. An automated safety backup is downloaded before purge.'}
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] text-slate-300">
              <span className="flex items-center gap-1 text-emerald-400 font-bold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isHi ? 'सुपर एडमिन, कस्टमाइज़र व श्रेणियां सुरक्षित रहेंगी' : 'Super Admin, CMS & Categories preserved'}</span>
              </span>
              <span className="flex items-center gap-1 text-amber-400 font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{isHi ? 'ऑटो बैकअप JSON डाउनलोड होगा' : 'Auto backup JSON downloaded'}</span>
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setIsCleanModalOpen(true);
              setCleanPassword('');
              setCleanError('');
            }}
            className="flex items-center justify-center space-x-2 px-6 py-3.5 bg-rose-600 hover:bg-rose-500 text-white font-black rounded-2xl text-xs sm:text-sm transition shadow-lg shrink-0 cursor-pointer border border-rose-400/40"
          >
            <Trash2 className="w-4 h-4" />
            <span>{isHi ? '🧹 टेस्ट डेटा साफ़ करें (Clean Data)' : '🧹 Clean Test Data'}</span>
          </button>
        </div>
      </div>

      {/* Section 3: Safety Snapshots & Rollback (Data Loss Protection) */}
      <div className="bg-white p-6 rounded-3xl border border-sky-200 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 pb-3 border-b border-sky-100">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-amber-700 uppercase">
              <Clock className="w-4 h-4 text-amber-600" />
              <span>{language === 'hi' ? 'ऑटो डेटा सुरक्षा स्नैपशॉट्स' : 'Automated Safety Snapshots'}</span>
            </div>
            <h3 className="text-lg font-bold text-slate-900 mt-0.5">
              {language === 'hi' ? 'तत्काल रोलबैक व रिकवरी स्नैपशॉट्स' : 'Instant Recovery Snapshots'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'hi'
                ? 'किसी भी बड़े प्रशासनिक बदलाव, बैकअप या रीस्टोर से पहले सिस्टम स्वतः स्थानीय स्नैपशॉट ले लेता है जिससे डेटा लॉस कभी न हो।'
                : 'Automated local state snapshots captured prior to destructive actions or restores to guarantee zero data loss.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 bg-sky-50 px-3 py-1 rounded-full font-bold border border-sky-200">
              {snapshots.length} / 5 Snapshots
            </span>
            {snapshots.length > 0 && (
              <button
                onClick={() => backupService.clearAllSnapshots()}
                className="text-xs text-rose-600 hover:text-rose-800 font-bold px-2 py-1 rounded hover:bg-rose-50 transition"
              >
                {language === 'hi' ? 'सभी हटाएं' : 'Clear All'}
              </button>
            )}
          </div>
        </div>

        {snapshots.length === 0 ? (
          <div className="p-8 text-center bg-sky-50/40 rounded-2xl text-xs text-slate-500">
            <ShieldCheck className="w-8 h-8 text-slate-300 mx-auto mb-2" />
            <p className="font-semibold text-slate-700">
              {language === 'hi' ? 'अभी कोई स्थानीय सेफ्टी स्नैपशॉट नहीं है' : 'No safety snapshots stored yet'}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              {language === 'hi'
                ? 'जब आप बैकअप डाउनलोड करेंगे या रीस्टोर करेंगे, तो सुरक्षा हेतु स्नैपशॉट यहाँ स्वतः जुड़ जाएगा।'
                : 'Snapshots are automatically recorded before any major data mutation.'}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {snapshots.map((snap) => (
              <div 
                key={snap.id}
                className="bg-sky-50/40 hover:bg-sky-50/80 p-4 rounded-2xl border border-sky-200 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded font-black text-[10px] bg-amber-100 text-amber-900 border border-amber-300 uppercase">
                      {snap.triggerEvent}
                    </span>
                    <span className="text-slate-500 font-mono text-[11px]">
                      {new Date(snap.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-slate-700 font-semibold mt-1">
                    {snap.summary}
                  </p>
                  <p className="text-[10px] text-slate-400 font-mono mt-0.5">
                    Snapshot ID: {snap.id} • Total Entities: {snap.backupData?.metadata?.totalEntities || 0}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleRollbackSnapshot(snap)}
                    disabled={loadingImport}
                    className="flex items-center gap-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-xs cursor-pointer disabled:opacity-50"
                    title="Roll back database to this exact point"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>{language === 'hi' ? 'रोलबैक करें' : 'Rollback'}</span>
                  </button>

                  <button
                    onClick={() => backupService.deleteSnapshot(snap.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition"
                    title="Delete snapshot"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 4: Data Loss Prevention Rules & Protocol Card */}
      <div className="bg-gradient-to-br from-amber-50 to-orange-50 p-6 rounded-3xl border border-amber-200 text-xs text-amber-950 space-y-3">
        <div className="flex items-center gap-2 font-bold text-amber-900 text-sm">
          <AlertTriangle className="w-4 h-4 text-amber-700" />
          <span>{language === 'hi' ? 'डेटा लॉस रोकथाम व सुरक्षा दिशानिर्देश' : 'Data Loss Avoidance & Security Principles'}</span>
        </div>
        <ul className="list-disc list-inside space-y-1.5 text-amber-900/90 leading-relaxed">
          <li>
            <strong>{language === 'hi' ? 'नियमित साप्ताहिक बैकअप:' : 'Periodic Snapshots:'} </strong>
            {language === 'hi' 
              ? 'प्रत्येक शुक्रवार या बड़े बदलाव के बाद "बैकअप डाउनलोड करें" बटन दबाकर JSON फ़ाइल अपने सुरक्षित ड्राइव / स्टोरेज में रखें।'
              : 'Keep verified weekly JSON snapshots stored securely in your private cloud storage.'}
          </li>
          <li>
            <strong>{language === 'hi' ? 'ऑटो-स्नैपशॉट सुरक्षा:' : 'Automatic Safety Guard:'} </strong>
            {language === 'hi'
              ? 'डेटाबेस में रीस्टोर करने या कैश खाली करने से पहले सिस्टम वर्तमान स्थिति का बैकअप स्वतः सहेजता है, जिसे कभी भी 1-क्लिक में रोलबैक किया जा सकता है।'
              : 'The system automatically snapshots state before imports or cache purges to allow instant rollback.'}
          </li>
          <li>
            <strong>{language === 'hi' ? 'मर्जर व नो-डेटा-लॉस पॉलिसी:' : 'Non-destructive Merge:'} </strong>
            {language === 'hi'
              ? 'रीस्टोर प्रक्रिया Firestore में मौजूद डेटा को नष्ट नहीं करती, बल्कि मौजूदा आईडी के साथ सुरक्षित रूप से मर्ज (Merge) करती है।'
              : 'Restore procedures execute with merge parameters to protect non-conflicting documents.'}
          </li>
        </ul>
      </div>

      {/* ========================================================================= */}
      {/* MODAL 1: PASSWORD CONFIRMATION MODAL (Protected by 'Sarwan@824201')      */}
      {/* ========================================================================= */}
      {isCleanModalOpen && (
        <div 
          className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-rose-200 relative overflow-hidden">
            <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-rose-500 via-red-500 to-rose-600" />

            <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
              <div className="flex items-center space-x-2">
                <div className="w-10 h-10 rounded-2xl bg-rose-100 text-rose-700 flex items-center justify-center">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-sm sm:text-base">
                    {isHi ? 'मास्टर सुरक्षा पासवर्ड प्रमाणीकरण' : 'Master Security Authentication'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {isHi ? 'रियल-वर्ल्ड फ्रेश स्टार्ट हेतु पासवर्ड दर्ज करें' : 'Enter master password to purge test data'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsCleanModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-left">
              {/* Detailed Breakdown Banner */}
              <div className="p-3.5 bg-rose-50 rounded-2xl border border-rose-200 text-xs text-rose-950 space-y-2">
                <div className="font-bold flex items-center space-x-1.5 text-rose-900">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{isHi ? 'सावधानी: यह कार्रवाई सभी टेस्ट डेटा को हटा देगी' : 'Caution: This purges all test data'}</span>
                </div>
                <div className="text-[11px] space-y-1 text-slate-700 leading-relaxed">
                  <p>🗑️ <strong>{isHi ? 'क्या साफ़ होगा:' : 'Will be cleaned:'}</strong> {isHi ? 'सभी टेस्ट कामगार/ग्राहक, नौकरियां/बोलियां, अनुबंध, हाजिरी, पेमेंट्स व एस्क्रो लेन-देन (अमित शर्मा, सुनीता देवी, आदि), सामग्री बाज़ार के नमूना सप्लायर व सामग्रियां, विवाद व चैट्स।' : 'All non-admin test users, jobs, agreements, attendance, escrow/platform payments (Amit Sharma, Sunita Devi, etc.), marketplace sample suppliers & products, disputes & chats.'}</p>
                  <p>🛡️ <strong>{isHi ? 'क्या सुरक्षित रहेगा:' : 'Will be preserved:'}</strong> {isHi ? 'सुपर एडमिन खाता, वेबसाइट कस्टमाइज़र, 22 कार्य श्रेणियां, बीओक्यू मंडी दरें, बैंक व UPI पेमेंट गेटवे खाते।' : 'Super Admin account, CMS settings, categories, BOQ rates & platform banking.'}</p>
                  <p>💾 <strong>{isHi ? 'डेटा सुरक्षा गारंटी:' : 'Safety Guarantee:'}</strong> {isHi ? 'साफ़ करने से ठीक पहले सिस्टम एक पूर्ण JSON बैकअप फ़ाइल डाउनलोड करेगा।' : 'A full JSON backup is automatically downloaded prior to deletion.'}</p>
                </div>
              </div>

              {/* Password Input Form */}
              <form onSubmit={handleExecuteCleanData} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {isHi ? 'मास्टर सुरक्षा पासवर्ड दर्ज करें (Enter Password):' : 'Master Security Password:'}
                  </label>
                  <div className="relative">
                    <KeyRound className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                    <input
                      type={showCleanPassword ? 'text' : 'password'}
                      required
                      value={cleanPassword}
                      onChange={(e) => {
                        setCleanPassword(e.target.value);
                        setCleanError('');
                      }}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-10 py-2.5 text-xs sm:text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500 font-mono font-bold"
                    />
                    <button
                      type="button"
                      onClick={() => setShowCleanPassword(!showCleanPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showCleanPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {cleanError && (
                    <p className="text-xs text-rose-600 font-bold mt-1.5 flex items-center space-x-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{cleanError}</span>
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    disabled={isCleaning}
                    onClick={() => setIsCleanModalOpen(false)}
                    className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 text-xs font-bold hover:bg-slate-50 transition"
                  >
                    {isHi ? 'रद्द करें (Cancel)' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    disabled={isCleaning || !cleanPassword}
                    className="px-5 py-2.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl text-xs transition shadow-md flex items-center space-x-1.5 disabled:opacity-50 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{isCleaning ? (isHi ? 'सुरक्षा बैकअप ले रहे हैं व साफ़ कर रहे हैं...' : 'Backing up & cleaning...') : (isHi ? 'सुरक्षा बैकअप लें व डेटा साफ़ करें' : 'Backup & Purge Now')}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: SUCCESS CLEAN DATA & REAL-WORLD READINESS REPORT                 */}
      {/* ========================================================================= */}
      {cleanReport && (
        <div 
          className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-emerald-200 relative overflow-hidden text-center">
            <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600" />

            <div className="w-16 h-16 bg-emerald-50 border-2 border-emerald-200 rounded-3xl flex items-center justify-center mx-auto mb-3 shadow-inner text-emerald-600">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-slate-900 mb-1">
              {isHi ? '🎉 रियल-वर्ल्ड फ्रेश स्टार्ट सफल!' : '🎉 Clean Slate Ready for Launch!'}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 mb-4">
              {isHi
                ? 'सभी परीक्षण डेटा सुरक्षित रूप से साफ़ कर दिए गए हैं। आपका प्लेटफ़ॉर्म वास्तविक उपयोगकर्ताओं के लिए 100% तैयार है।'
                : 'All test data has been safely cleared. Your platform is 100% pristine and ready for real-world launch.'}
            </p>

            {/* Backup Notification Card */}
            <div className="p-3 bg-sky-50 border border-sky-200 rounded-2xl text-left text-xs mb-4 flex items-center space-x-2">
              <HardDrive className="w-5 h-5 text-blue-600 shrink-0" />
              <div className="truncate">
                <span className="font-bold text-slate-800">{isHi ? 'स्वचालित सुरक्षा बैकअप फ़ाइल डाउनलोड:' : 'Auto Backup Saved:'} </span>
                <span className="font-mono text-blue-700 text-[11px] block truncate">{cleanReport.backupFileName}</span>
              </div>
            </div>

            {/* Cleaned Counts Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4 text-left">
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <div className="text-[10px] text-slate-500 font-bold">{isHi ? 'टेस्ट कामगार/यूजर' : 'Test Users'}</div>
                <div className="text-lg font-black text-slate-900">{cleanReport.cleanedCounts.users}</div>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <div className="text-[10px] text-slate-500 font-bold">{isHi ? 'टेस्ट नौकरियां' : 'Test Jobs'}</div>
                <div className="text-lg font-black text-slate-900">{cleanReport.cleanedCounts.jobs}</div>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <div className="text-[10px] text-slate-500 font-bold">{isHi ? 'अनुबंध व हाजिरी' : 'Agreements'}</div>
                <div className="text-lg font-black text-slate-900">{cleanReport.cleanedCounts.agreements + cleanReport.cleanedCounts.attendance}</div>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <div className="text-[10px] text-slate-500 font-bold">{isHi ? 'रसीदें व चैट्स' : 'Receipts & Chats'}</div>
                <div className="text-lg font-black text-slate-900">{cleanReport.cleanedCounts.receipts + cleanReport.cleanedCounts.chatMessages}</div>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <div className="text-[10px] text-slate-500 font-bold">{isHi ? 'टेस्ट पेमेंट्स / एस्क्रो' : 'Test Payments'}</div>
                <div className="text-lg font-black text-slate-900">{cleanReport.cleanedCounts.bankingTransactions || 0}</div>
              </div>
              <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <div className="text-[10px] text-slate-500 font-bold">{isHi ? 'सामग्री व सप्लायर' : 'Materials / Suppliers'}</div>
                <div className="text-lg font-black text-slate-900">{(cleanReport.cleanedCounts.materialProducts || 0) + (cleanReport.cleanedCounts.materialSuppliers || 0)}</div>
              </div>
            </div>

            {/* Preserved list */}
            <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-left text-xs mb-6">
              <div className="font-bold text-slate-800 mb-1 flex items-center space-x-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>{isHi ? 'सुरक्षित रखे गए सिस्टम घटक:' : 'Preserved System Modules:'}</span>
              </div>
              <ul className="text-[11px] text-slate-600 space-y-0.5">
                {cleanReport.preservedItems.map((item, idx) => (
                  <li key={idx} className="flex items-center space-x-1.5">
                    <span>✓</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <button
              type="button"
              onClick={() => setCleanReport(null)}
              className="w-full py-3 bg-gradient-to-r from-slate-900 to-indigo-950 text-white font-bold rounded-2xl text-xs sm:text-sm hover:from-slate-800 hover:to-indigo-900 transition shadow-md"
            >
              {isHi ? 'उत्कृष्ट! रियल-वर्ल्ड के लिए तैयार (Done & Ready)' : 'Done & Ready for Launch'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

