import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Calendar, 
  Clock, 
  IndianRupee, 
  FileSpreadsheet, 
  PlusCircle, 
  CheckCircle2, 
  AlertCircle, 
  CreditCard,
  ChevronLeft,
  ChevronRight,
  TrendingDown,
  UserCheck,
  Plus,
  Trash2,
  X
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { ledgerService } from '../../services/ledgerService';
import { agreementService } from '../../services/agreementService';
import { WorkAgreement } from '../../../../shared/types/agreement';
import { 
  AttendanceRecord, 
  WorkerLedgerSummary, 
  AttendanceStatus, 
  PaymentMode 
} from '../../../../shared/types/ledger';

interface AttendanceWageManagerProps {
  agreementId?: string;
  onNavigateToLedger?: () => void;
}

interface SiteWorker {
  id: string;
  name: string;
  role: string;
  dailyRate: number;
  overtimeRate: number;
}

export const AttendanceWageManager: React.FC<AttendanceWageManagerProps> = ({
  agreementId = '',
  onNavigateToLedger
}) => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();

  const [agreements, setAgreements] = useState<WorkAgreement[]>([]);
  const [activeAgrId, setActiveAgrId] = useState<string>(agreementId);
  const [siteWorkers, setSiteWorkers] = useState<SiteWorker[]>([]);

  // Add Worker Modal State
  const [isAddWorkerOpen, setIsAddWorkerOpen] = useState<boolean>(false);
  const [newWorkerName, setNewWorkerName] = useState<string>('');
  const [newWorkerRole, setNewWorkerRole] = useState<string>('Mason / Mistri');
  const [newWorkerDailyRate, setNewWorkerDailyRate] = useState<number>(850);
  const [newWorkerOtRate, setNewWorkerOtRate] = useState<number>(150);

  const [currentDate, setCurrentDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [attendanceList, setAttendanceList] = useState<AttendanceRecord[]>([]);
  const [workerSummaries, setWorkerSummaries] = useState<WorkerLedgerSummary[]>([]);
  const [notification, setNotification] = useState<string | null>(null);

  // Advance modal state
  const [selectedWorkerForAdvance, setSelectedWorkerForAdvance] = useState<WorkerLedgerSummary | null>(null);
  const [advanceAmount, setAdvanceAmount] = useState<number>(500);
  const [advanceMode, setAdvanceMode] = useState<PaymentMode>('CASH');
  const [advanceRef, setAdvanceRef] = useState<string>('');
  const [advanceNotes, setAdvanceNotes] = useState<string>('');

  // Settle modal state
  const [selectedWorkerForSettle, setSelectedWorkerForSettle] = useState<WorkerLedgerSummary | null>(null);
  const [settleAmount, setSettleAmount] = useState<number>(0);
  const [settleMode, setSettleMode] = useState<PaymentMode>('DIRECT_UPI');
  const [settleRef, setSettleRef] = useState<string>('');

  // Daily entry state per worker
  const [workerDailyForms, setWorkerDailyForms] = useState<
    Record<string, { status: AttendanceStatus; otHours: number; notes: string }>
  >({});

  // Sync available agreements and site workers dynamically
  useEffect(() => {
    const allAgrs = agreementService.getAllAgreements();
    setAgreements(allAgrs);

    let curId = activeAgrId;
    if (!curId && allAgrs.length > 0) {
      curId = allAgrs[0].id;
      setActiveAgrId(curId);
    }

    let loadedWorkers: SiteWorker[] = [];
    if (curId) {
      const agr = allAgrs.find((a) => a.id === curId);
      if (agr && agr.workerId && agr.workerName) {
        loadedWorkers.push({
          id: agr.workerId,
          name: agr.workerName,
          role: agr.workerRole || 'Mason / Mistri',
          dailyRate: Math.round(agr.totalAgreedAmount / 15) || 900,
          overtimeRate: agr.overtimeRatePerHour || 150
        });
      }

      try {
        const extra = localStorage.getItem(`smart_kaam_site_workers_${curId}`);
        if (extra) {
          const parsed = JSON.parse(extra) as SiteWorker[];
          parsed.forEach((ew) => {
            if (!loadedWorkers.some((w) => w.id === ew.id)) {
              loadedWorkers.push(ew);
            }
          });
        }
      } catch {}
    }

    setSiteWorkers(loadedWorkers);
  }, [activeAgrId]);

  const refreshData = () => {
    const curId = activeAgrId || agreementId;
    const records = ledgerService.getAttendanceForAgreement(curId, currentDate);
    setAttendanceList(records);
    const summaries = ledgerService.getWorkerLedgerSummaries(curId);
    setWorkerSummaries(summaries);

    const newForms: Record<string, { status: AttendanceStatus; otHours: number; notes: string }> = {};
    siteWorkers.forEach((w) => {
      const existing = records.find((r) => r.workerId === w.id);
      if (existing) {
        newForms[w.id] = {
          status: existing.status,
          otHours: existing.overtimeHours,
          notes: existing.notes || ''
        };
      } else {
        newForms[w.id] = {
          status: 'PRESENT',
          otHours: 0,
          notes: ''
        };
      }
    });
    setWorkerDailyForms(newForms);
  };

  useEffect(() => {
    refreshData();
    const unsub = ledgerService.subscribe(refreshData);
    return () => unsub();
  }, [activeAgrId, currentDate, siteWorkers]);

  const handleDateChange = (daysDelta: number) => {
    const d = new Date(currentDate);
    d.setDate(d.getDate() + daysDelta);
    setCurrentDate(d.toISOString().split('T')[0]);
  };

  const handleAddWorker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorkerName.trim()) return;

    const newW: SiteWorker = {
      id: `wkr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      name: newWorkerName.trim(),
      role: newWorkerRole,
      dailyRate: newWorkerDailyRate,
      overtimeRate: newWorkerOtRate
    };

    const updated = [...siteWorkers, newW];
    setSiteWorkers(updated);

    const curId = activeAgrId || agreementId;
    if (curId) {
      try {
        localStorage.setItem(`smart_kaam_site_workers_${curId}`, JSON.stringify(updated));
      } catch {}
    }

    setIsAddWorkerOpen(false);
    setNewWorkerName('');
    setNotification(
      language === 'hi' ? `${newW.name} को साइट पर जोड़ा गया!` : `${newW.name} added to site!`
    );
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSaveAttendance = (workerId: string) => {
    const worker = siteWorkers.find((w) => w.id === workerId);
    if (!worker) return;
    const form = workerDailyForms[workerId] || { status: 'PRESENT', otHours: 0, notes: '' };
    const curId = activeAgrId || agreementId || 'agr_site_main';

    ledgerService.recordAttendance({
      agreementId: curId,
      workerId: worker.id,
      workerName: worker.name,
      workerRole: worker.role,
      date: currentDate,
      status: form.status,
      overtimeHours: form.otHours,
      dailyRate: worker.dailyRate,
      overtimeRate: worker.overtimeRate,
      notes: form.notes
    });

    setNotification(
      language === 'hi'
        ? `${worker.name} की हाजिरी दर्ज हो गई है!`
        : `Attendance saved for ${worker.name}!`
    );
    setTimeout(() => setNotification(null), 3000);
  };

  const handleMarkAllPresent = () => {
    const curId = activeAgrId || agreementId || 'agr_site_main';
    siteWorkers.forEach((w) => {
      ledgerService.recordAttendance({
        agreementId: curId,
        workerId: w.id,
        workerName: w.name,
        workerRole: w.role,
        date: currentDate,
        status: 'PRESENT',
        overtimeHours: 0,
        dailyRate: w.dailyRate,
        overtimeRate: w.overtimeRate,
        notes: 'Bulk present marked'
      });
    });

    setNotification(
      language === 'hi'
        ? 'सभी कारीगरों की हाजिरी (उपस्थित) दर्ज की गई!'
        : 'All workers marked Present for today!'
    );
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSaveAdvance = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWorkerForAdvance || advanceAmount <= 0) return;
    const curId = activeAgrId || agreementId || 'agr_site_main';

    ledgerService.recordAdvancePayment({
      agreementId: curId,
      customerId: currentUser?.id || 'usr_customer_1',
      workerId: selectedWorkerForAdvance.workerId,
      workerName: selectedWorkerForAdvance.workerName,
      amount: advanceAmount,
      paymentDate: currentDate,
      paymentMode: advanceMode,
      referenceNumber: advanceRef || (advanceMode === 'CASH' ? 'CASH-ADV-VOUCHER' : 'UPI/ADV-DIRECT'),
      notes: advanceNotes
    });

    setSelectedWorkerForAdvance(null);
    setAdvanceAmount(500);
    setAdvanceRef('');
    setAdvanceNotes('');
    setNotification(
      language === 'hi'
        ? `₹${advanceAmount} की पेशगी (Advance) दर्ज की गई!`
        : `Advance payment of ₹${advanceAmount} logged successfully!`
    );
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSaveSettlement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedWorkerForSettle || settleAmount <= 0) return;
    const curId = activeAgrId || agreementId || 'agr_site_main';

    ledgerService.recordDirectPayment({
      agreementId: curId,
      customerId: currentUser?.id || 'usr_customer_1',
      customerName: currentUser?.fullName || (language === 'hi' ? 'साइट मालिक' : 'Site Owner'),
      workerId: selectedWorkerForSettle.workerId,
      workerName: selectedWorkerForSettle.workerName,
      workerRole: selectedWorkerForSettle.workerRole,
      amount: settleAmount,
      paymentMode: settleMode,
      transactionReference: settleRef || (settleMode === 'CASH' ? 'CASH-VOUCHER-SETTLE' : 'UPI/SETTLE-UTR-909'),
      purpose: `Weekly Wage Settlement for ${selectedWorkerForSettle.workerName}`,
      receiptDate: currentDate
    });

    ledgerService.recordAdvancePayment({
      agreementId: curId,
      customerId: currentUser?.id || 'usr_customer_1',
      workerId: selectedWorkerForSettle.workerId,
      workerName: selectedWorkerForSettle.workerName,
      amount: settleAmount,
      paymentDate: currentDate,
      paymentMode: settleMode,
      referenceNumber: settleRef || 'DIRECT-SETTLEMENT',
      notes: 'Full/Partial Wage Settlement Voucher'
    });

    setSelectedWorkerForSettle(null);
    setSettleAmount(0);
    setSettleRef('');
    setNotification(
      language === 'hi'
        ? `₹${settleAmount} का सीधा भुगतान रसीद सहित दर्ज हो गया!`
        : `Settlement of ₹${settleAmount} recorded with formal voucher!`
    );
    setTimeout(() => setNotification(null), 3000);
  };

  const handleDownloadCSV = () => {
    const csvContent = ledgerService.generateHaziriCSV(agreementId);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `SmartKaam_Haziri_Register_${currentDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Aggregated totals
  const totalEarnedAll = workerSummaries.reduce((sum, s) => sum + s.totalWagesEarned, 0);
  const totalAdvanceAll = workerSummaries.reduce((sum, s) => sum + s.totalAdvancePaid, 0);
  const totalNetBalanceAll = workerSummaries.reduce((sum, s) => sum + s.netBalancePayable, 0);

  return (
    <div className="space-y-6">
      {/* Top Banner & Header */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 p-6 rounded-2xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs font-semibold mb-2">
            <Users className="w-3.5 h-3.5 text-amber-400" />
            <span>{language === 'hi' ? 'दैनिक हाजिरी व मजदूरी खाता' : 'Daily Haziri & Wage Khata'}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100">
            {language === 'hi' ? 'दैनिक हाजिरी, ओवरटाइम व पेशगी प्रबंधन' : 'Daily Attendance, Overtime & Wage Ledger'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {language === 'hi' 
              ? 'हरियाणा निर्माण मजदूरी दर (फरीदाबाद) आधारित पारदर्शी हिसाब-किताब | 0% मध्यस्थता'
              : 'Haryana construction wage norms compliant (Faridabad Hub) | Transparent records, zero commission'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleDownloadCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold transition shadow-md"
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>{language === 'hi' ? 'हाजिरी रजिस्टर (CSV/Excel)' : 'Export Haziri Register (CSV)'}</span>
          </button>
          {onNavigateToLedger && (
            <button
              onClick={onNavigateToLedger}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-slate-950 font-bold rounded-xl text-xs transition shadow-md"
            >
              <CreditCard className="w-4 h-4" />
              <span>{language === 'hi' ? 'खाता बही (Ledger)' : 'Payment Ledger'}</span>
            </button>
          )}
        </div>
      </div>

      {notification && (
        <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>{language === 'hi' ? 'सक्रिय मजदूर' : 'Active Workers'}</span>
            <Users className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-xl font-bold text-slate-900">{siteWorkers.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {language === 'hi' ? 'सेक्टर 15 निर्माण स्थल' : 'Sector 15 Site Crew'}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>{language === 'hi' ? 'कुल अर्जित मजदूरी' : 'Total Wages Earned'}</span>
            <IndianRupee className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-xl font-bold text-blue-700">₹{totalEarnedAll.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {language === 'hi' ? 'हाजिरी व ओवरटाइम जोड़कर' : 'Including all OT hours'}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>{language === 'hi' ? 'कुल दी गई पेशगी' : 'Total Advance Paid'}</span>
            <TrendingDown className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-xl font-bold text-amber-700">₹{totalAdvanceAll.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {language === 'hi' ? 'नकद व UPI पेशगी कटौती' : 'Deducted from wages'}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>{language === 'hi' ? 'बाकी भुगतान (Net)' : 'Net Balance Payable'}</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-bold text-emerald-700">₹{totalNetBalanceAll.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {language === 'hi' ? 'हफ्ते के अंत में देय' : 'Remaining to settle'}
          </div>
        </div>
      </div>

      {/* Date Navigation & Bulk Actions */}
      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => handleDateChange(-1)}
            className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700 transition"
            title="Previous Day"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-amber-600" />
            <input
              type="date"
              value={currentDate}
              onChange={(e) => setCurrentDate(e.target.value)}
              className="text-sm font-semibold border border-slate-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-amber-500 text-slate-800"
            />
          </div>

          <button
            onClick={() => handleDateChange(1)}
            className="p-2 border border-slate-300 rounded-lg hover:bg-slate-50 text-slate-700 transition"
            title="Next Day"
          >
            <ChevronRight className="w-4 h-4" />
          </button>

          <span className="text-xs text-slate-500 font-medium hidden md:inline">
            {new Date(currentDate).toLocaleDateString(language === 'hi' ? 'hi-IN' : 'en-IN', {
              weekday: 'long',
              year: 'numeric',
              month: 'long',
              day: 'numeric'
            })}
          </span>
        </div>

        <button
          onClick={handleMarkAllPresent}
          className="flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-amber-400 font-semibold rounded-xl text-xs transition shadow-sm"
        >
          <UserCheck className="w-4 h-4" />
          <span>{language === 'hi' ? 'सभी को उपस्थित (Present) करें' : 'Mark All Present Today'}</span>
        </button>
      </div>

      {/* Daily Attendance Sheet */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-amber-600" />
            <h2 className="text-sm font-bold text-slate-900">
              {language === 'hi' ? 'दैनिक हाजिरी व मजदूरी प्रविष्टि' : 'Daily Attendance & Wage Marker'}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsAddWorkerOpen(true)}
              className="inline-flex items-center gap-1 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-bold transition shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? '+ नया कारीगर जोड़ें' : '+ Add Worker'}</span>
            </button>
            <span className="text-xs text-slate-500">
              {language === 'hi' ? `दिनांक: ${currentDate}` : `Date: ${currentDate}`}
            </span>
          </div>
        </div>

        <div className="divide-y divide-slate-100">
          {siteWorkers.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-xs">
              <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
              <p className="font-bold text-slate-700 text-sm">
                {language === 'hi' ? 'इस साइट पर अभी कोई कारीगर या मजदूर नहीं जुड़ा है' : 'No workers assigned to this site yet'}
              </p>
              <p className="text-xs text-slate-400 mt-1">
                {language === 'hi'
                  ? 'हाजिरी व मजदूरी का हिसाब रखने के लिए ऊपर "+ नया कारीगर जोड़ें" बटन दबाकर कारीगर जोड़ें।'
                  : 'Click "+ Add Worker" above to add mistri or helper to mark attendance.'}
              </p>
              <button
                onClick={() => setIsAddWorkerOpen(true)}
                className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs transition shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? '+ नया कारीगर जोड़ें' : '+ Add Worker to Site'}</span>
              </button>
            </div>
          ) : (
            siteWorkers.map((worker) => {
            const form = workerDailyForms[worker.id] || { status: 'PRESENT', otHours: 0, notes: '' };
            const multiplier = form.status === 'PRESENT' ? 1.0 : form.status === 'HALF_DAY' ? 0.5 : 0;
            const dayBaseWage = worker.dailyRate * multiplier;
            const otWage = form.otHours * worker.overtimeRate;
            const computedWage = dayBaseWage + otWage;

            const existingRecord = attendanceList.find((r) => r.workerId === worker.id);

            return (
              <div key={worker.id} className="p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/70 transition">
                {/* Worker Bio */}
                <div className="w-full lg:w-1/4">
                  <div className="font-bold text-slate-900 text-sm">{worker.name}</div>
                  <div className="text-xs text-amber-700 font-medium">{worker.role}</div>
                  <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-2">
                    <span>{language === 'hi' ? 'दैनिक दर:' : 'Daily:'} ₹{worker.dailyRate}</span>
                    <span>•</span>
                    <span>OT: ₹{worker.overtimeRate}/घंटा</span>
                  </div>
                </div>

                {/* Status Switcher */}
                <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl w-fit">
                  <button
                    type="button"
                    onClick={() => {
                      setWorkerDailyForms((prev) => ({
                        ...prev,
                        [worker.id]: { ...form, status: 'PRESENT' }
                      }));
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      form.status === 'PRESENT'
                        ? 'bg-emerald-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {language === 'hi' ? 'उपस्थित (P)' : 'Present (P)'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setWorkerDailyForms((prev) => ({
                        ...prev,
                        [worker.id]: { ...form, status: 'HALF_DAY' }
                      }));
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      form.status === 'HALF_DAY'
                        ? 'bg-amber-500 text-slate-950 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {language === 'hi' ? 'आधा दिन (1/2)' : 'Half-Day'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setWorkerDailyForms((prev) => ({
                        ...prev,
                        [worker.id]: { ...form, status: 'ABSENT' }
                      }));
                    }}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                      form.status === 'ABSENT'
                        ? 'bg-rose-600 text-white shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {language === 'hi' ? 'अनुपस्थित (A)' : 'Absent (A)'}
                  </button>
                </div>

                {/* Overtime & Notes */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs text-slate-700">
                    <span className="font-semibold text-slate-600">OT (घंटे):</span>
                    <input
                      type="number"
                      min="0"
                      max="8"
                      value={form.otHours}
                      onChange={(e) => {
                        const val = Math.max(0, parseInt(e.target.value) || 0);
                        setWorkerDailyForms((prev) => ({
                          ...prev,
                          [worker.id]: { ...form, otHours: val }
                        }));
                      }}
                      className="w-14 px-2 py-1 border border-slate-300 rounded-lg text-center font-bold text-slate-800 focus:ring-1 focus:ring-amber-500"
                    />
                  </div>

                  <input
                    type="text"
                    placeholder={language === 'hi' ? 'कार्य विवरण / नोट...' : 'Work log / notes...'}
                    value={form.notes}
                    onChange={(e) => {
                      const notesVal = e.target.value;
                      setWorkerDailyForms((prev) => ({
                        ...prev,
                        [worker.id]: { ...form, notes: notesVal }
                      }));
                    }}
                    className="w-44 text-xs px-2.5 py-1.5 border border-slate-300 rounded-lg text-slate-700 focus:ring-1 focus:ring-amber-500"
                  />
                </div>

                {/* Daily Wage preview & Save Action */}
                <div className="flex items-center justify-between lg:justify-end gap-3 min-w-[200px]">
                  <div className="text-right">
                    <div className="text-xs text-slate-500">{language === 'hi' ? 'आज की मजदूरी:' : 'Today Wage:'}</div>
                    <div className="text-base font-bold text-slate-900">
                      ₹{computedWage}
                    </div>
                  </div>

                  <button
                    onClick={() => handleSaveAttendance(worker.id)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1 shadow-sm ${
                      existingRecord
                        ? 'bg-slate-200 hover:bg-slate-300 text-slate-800'
                        : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{existingRecord ? (language === 'hi' ? 'अपडेट' : 'Update') : (language === 'hi' ? 'दर्ज करें' : 'Save')}</span>
                  </button>
                </div>
              </div>
            );
          }))}
        </div>
      </div>

      {/* Complete Worker Khata Ledger (Cumulative) */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <IndianRupee className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">
              {language === 'hi' ? 'कारीगरों का संचयी खाता बही (Khata Ledger)' : 'Worker Cumulative Wage & Advance Ledger'}
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            {language === 'hi' ? 'कुल अर्जित - पेशगी = देय शेष' : 'Earned - Advance = Net Balance'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">{language === 'hi' ? 'कारीगर' : 'Worker'}</th>
                <th className="py-3 px-3">{language === 'hi' ? 'दैनिक दर' : 'Rate'}</th>
                <th className="py-3 px-3 text-center">{language === 'hi' ? 'कुल दिन' : 'Total Days'}</th>
                <th className="py-3 px-3 text-center">{language === 'hi' ? 'OT घंटे' : 'OT Hours'}</th>
                <th className="py-3 px-3 text-right">{language === 'hi' ? 'कुल अर्जित' : 'Earned'}</th>
                <th className="py-3 px-3 text-right">{language === 'hi' ? 'पेशगी (Advance)' : 'Advance'}</th>
                <th className="py-3 px-4 text-right">{language === 'hi' ? 'देय शेष (Net)' : 'Net Balance'}</th>
                <th className="py-3 px-4 text-center">{language === 'hi' ? 'कार्रवाई' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {workerSummaries.map((summary) => (
                <tr key={summary.workerId} className="hover:bg-slate-50/80 transition">
                  <td className="py-3 px-4">
                    <div className="font-bold text-slate-900">{summary.workerName}</div>
                    <div className="text-[11px] text-slate-500">{summary.workerRole}</div>
                  </td>
                  <td className="py-3 px-3 font-medium text-slate-700">
                    ₹{summary.dailyRate}/दिन
                  </td>
                  <td className="py-3 px-3 text-center">
                    <span className="font-bold text-slate-900">{summary.totalWorkDays}</span>
                    <span className="text-[10px] text-slate-400 block">
                      ({summary.presentDays}P + {summary.halfDays}H)
                    </span>
                  </td>
                  <td className="py-3 px-3 text-center font-semibold text-slate-700">
                    {summary.overtimeHours} घंटे
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-blue-700">
                    ₹{summary.totalWagesEarned.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 text-right font-semibold text-amber-700">
                    -₹{summary.totalAdvancePaid.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <span className="text-sm font-extrabold text-emerald-700">
                      ₹{summary.netBalancePayable.toLocaleString('en-IN')}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => {
                          setSelectedWorkerForAdvance(summary);
                          setAdvanceAmount(500);
                        }}
                        className="px-2.5 py-1 bg-amber-100 hover:bg-amber-200 text-amber-900 rounded-lg text-xs font-semibold transition"
                      >
                        {language === 'hi' ? '+ पेशगी' : '+ Advance'}
                      </button>

                      <button
                        onClick={() => {
                          setSelectedWorkerForSettle(summary);
                          setSettleAmount(summary.netBalancePayable);
                        }}
                        disabled={summary.netBalancePayable <= 0}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
                          summary.netBalancePayable > 0
                            ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm'
                            : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        {language === 'hi' ? 'हिसाब चुकता' : 'Settle'}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Advance (Peshgi) Modal */}
      {selectedWorkerForAdvance && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {language === 'hi' ? 'पेशगी (Advance) भुगतान दर्ज करें' : 'Log Advance (Peshgi) Payment'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {language === 'hi' 
                ? `${selectedWorkerForAdvance.workerName} के खाते में कटौती के लिए पेशगी राशि दर्ज करें`
                : `Record advance given to ${selectedWorkerForAdvance.workerName} to be deducted from wages.`}
            </p>

            <form onSubmit={handleSaveAdvance} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'पेशगी राशि (₹)' : 'Advance Amount (₹)'}
                </label>
                <input
                  type="number"
                  min="100"
                  step="50"
                  value={advanceAmount}
                  onChange={(e) => setAdvanceAmount(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl font-bold text-slate-900 focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'भुगतान का माध्यम' : 'Payment Mode'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['CASH', 'DIRECT_UPI', 'BANK_TRANSFER'] as PaymentMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setAdvanceMode(mode)}
                      className={`py-2 text-xs font-bold rounded-lg border transition ${
                        advanceMode === mode
                          ? 'bg-slate-900 text-amber-400 border-slate-900'
                          : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {mode === 'CASH' ? 'Cash' : mode === 'DIRECT_UPI' ? 'UPI' : 'Bank'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'संदर्भ नंबर / UPI UTR / रसीद' : 'Reference Number / UTR'}
                </label>
                <input
                  type="text"
                  placeholder={advanceMode === 'CASH' ? 'Cash receipt / voucher' : 'UPI UTR e.g. 606512398451'}
                  value={advanceRef}
                  onChange={(e) => setAdvanceRef(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'कारण / नोट' : 'Purpose / Notes'}
                </label>
                <input
                  type="text"
                  placeholder="e.g. औजार या राशन के लिए पेशगी"
                  value={advanceNotes}
                  onChange={(e) => setAdvanceNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedWorkerForAdvance(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition shadow-md"
                >
                  {language === 'hi' ? 'पेशगी दर्ज करें' : 'Confirm Advance'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Settle Balance Modal */}
      {selectedWorkerForSettle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {language === 'hi' ? 'मजदूरी हिसाब चुकता (Wage Settlement)' : 'Wage Balance Settlement'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {language === 'hi'
                ? `${selectedWorkerForSettle.workerName} के खाते का बकाया हिसाब चुकता करें और वाउचर प्राप्त करें`
                : `Settle pending balance for ${selectedWorkerForSettle.workerName} and generate formal receipt.`}
            </p>

            <form onSubmit={handleSaveSettlement} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'भुगतान राशि (₹)' : 'Settlement Amount (₹)'}
                </label>
                <input
                  type="number"
                  min="1"
                  max={selectedWorkerForSettle.netBalancePayable}
                  value={settleAmount}
                  onChange={(e) => setSettleAmount(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl font-bold text-emerald-700 focus:ring-2 focus:ring-emerald-500"
                />
                <span className="text-[11px] text-slate-500">
                  {language === 'hi' ? 'कुल बाकी देय:' : 'Max Pending:'} ₹{selectedWorkerForSettle.netBalancePayable}
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'भुगतान का तरीका' : 'Payment Mode'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['DIRECT_UPI', 'CASH', 'BANK_TRANSFER'] as PaymentMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setSettleMode(mode)}
                      className={`py-2 text-xs font-bold rounded-lg border transition ${
                        settleMode === mode
                          ? 'bg-emerald-700 text-white border-emerald-700'
                          : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {mode === 'DIRECT_UPI' ? 'UPI' : mode === 'CASH' ? 'Cash' : 'Bank'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'UPI UTR / चेक / वाउचर संदर्भ' : 'UPI UTR / Voucher Ref'}
                </label>
                <input
                  type="text"
                  placeholder="UPI/606718293041/GPay"
                  value={settleRef}
                  onChange={(e) => setSettleRef(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setSelectedWorkerForSettle(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition shadow-md"
                >
                  {language === 'hi' ? 'भुगतान दर्ज व रसीद बनाएं' : 'Record & Generate Voucher'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add Worker to Site Modal */}
      {isAddWorkerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-200">
              <h3 className="text-base font-bold text-slate-900">
                {language === 'hi' ? '+ नया कारीगर / मजदूर साइट पर जोड़ें' : '+ Add Worker / Helper to Site'}
              </h3>
              <button
                onClick={() => setIsAddWorkerOpen(false)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddWorker} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'कारीगर / मजदूर का नाम:' : 'Worker Full Name:'}
                </label>
                <input
                  type="text"
                  required
                  placeholder="उदा. रमेश कुमार / Sunil"
                  value={newWorkerName}
                  onChange={(e) => setNewWorkerName(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl text-slate-800 focus:outline-amber-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'कार्य / पेशा श्रेणी (Role):' : 'Trade / Role:'}
                </label>
                <input
                  type="text"
                  required
                  placeholder="उदा. राज मिस्त्री (Mason) / हेल्पर (Labour)"
                  value={newWorkerRole}
                  onChange={(e) => setNewWorkerRole(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl text-slate-800 focus:outline-amber-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'hi' ? 'दैनिक दर (₹/दिन):' : 'Daily Rate (₹/day):'}
                  </label>
                  <input
                    type="number"
                    min={100}
                    step={50}
                    required
                    value={newWorkerDailyRate}
                    onChange={(e) => setNewWorkerDailyRate(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl text-slate-800 focus:outline-amber-600"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'hi' ? 'ओवरटाइम दर (₹/घंटा):' : 'Overtime Rate (₹/hr):'}
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={10}
                    required
                    value={newWorkerOtRate}
                    onChange={(e) => setNewWorkerOtRate(Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl text-slate-800 focus:outline-amber-600"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddWorkerOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-xl text-xs transition shadow-md"
                >
                  {language === 'hi' ? 'साइट पर जोड़ें' : 'Add to Site'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

