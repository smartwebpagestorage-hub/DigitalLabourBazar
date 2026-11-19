import React, { useState, useEffect, useMemo } from 'react';
import { 
  Landmark, 
  CreditCard, 
  QrCode, 
  Send, 
  ArrowDownLeft, 
  ArrowUpRight, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  Save, 
  ExternalLink,
  ShieldCheck, 
  Building, 
  RefreshCw, 
  Search, 
  Filter, 
  Check, 
  X, 
  FileText,
  Download,
  Users,
  UserCheck,
  Percent,
  Sliders,
  DollarSign,
  AlertTriangle,
  HelpCircle,
  Trash2,
  RotateCcw
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { platformBankingService } from '../../services/platformBankingService';
import { 
  PlatformBankingConfig, 
  PlatformTransaction, 
  PaymentSettlementMode,
  TransactionStatus,
  TransactionType
} from '../../../../shared/types/platformBanking';
import { auditService } from '../../services/auditService';

export const PlatformBankingManager: React.FC = () => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();
  const isHi = language === 'hi';

  const [config, setConfig] = useState<PlatformBankingConfig>(platformBankingService.getBankingConfig());
  const [transactions, setTransactions] = useState<PlatformTransaction[]>(platformBankingService.getAllTransactions());
  
  // Commission inline edit
  const [commissionInput, setCommissionInput] = useState<number>(config.platformCommissionPercent || 5.0);

  // Local edit states for banking
  const [isEditingInbound, setIsEditingInbound] = useState(false);
  const [inboundForm, setInboundForm] = useState(config.inbound);

  const [isEditingOutbound, setIsEditingOutbound] = useState(false);
  const [outboundForm, setOutboundForm] = useState(config.outbound);

  // Active sub-tab
  const [activeTab, setActiveTab] = useState<
    'master_ledger' | 'worker_reports' | 'customer_reports' | 'disputes' | 'inbound' | 'outbound'
  >('master_ledger');

  // Master Transaction filters
  const [txSearchQuery, setTxSearchQuery] = useState('');
  const [txTypeFilter, setTxTypeFilter] = useState<string>('ALL');
  const [txStatusFilter, setTxStatusFilter] = useState<string>('ALL');

  // Worker-wise selection
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>('ALL');

  // Customer-wise selection
  const [selectedCustomerId, setSelectedCustomerId] = useState<string>('ALL');

  // Dispute modal / resolution state
  const [selectedTxForDispute, setSelectedTxForDispute] = useState<PlatformTransaction | null>(null);
  const [disputeReasonInput, setDisputeReasonInput] = useState('');
  const [disputeResolutionNotes, setDisputeResolutionNotes] = useState('');

  // Payout release modal
  const [selectedTxForPayout, setSelectedTxForPayout] = useState<PlatformTransaction | null>(null);
  const [payoutUtrInput, setPayoutUtrInput] = useState('');

  // Copy feedback & Notifications
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    const unsub = platformBankingService.subscribe(() => {
      const c = platformBankingService.getBankingConfig();
      setConfig(c);
      setCommissionInput(c.platformCommissionPercent || 5.0);
      setInboundForm(c.inbound);
      setOutboundForm(c.outbound);
      setTransactions(platformBankingService.getAllTransactions());
    });
    return () => unsub();
  }, []);

  const handleCopy = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleToggleMode = async (newMode: PaymentSettlementMode) => {
    await platformBankingService.toggleSettlementMode(newMode, currentUser?.email || 'admin');
    await auditService.logAdminAction(
      'UPDATE_BANKING_CONFIG',
      'SYSTEM',
      'settlement_mode',
      `Payment settlement mode switched to: ${newMode}`,
      'Super Admin'
    );
    setNotification(
      isHi 
        ? `भुगतान व्यवस्था मोड सफलतापूर्वक बदला गया: ${newMode === 'ESCROW_COMMISSION' ? 'कंपनी एस्क्रो व कमीशन मॉडल' : 'सीधा कामगार भुगतान मॉडल'}`
        : `Payment settlement mode switched to: ${newMode}`
    );
    setTimeout(() => setNotification(null), 4000);
  };

  const handleSaveCommission = async () => {
    const val = Number(commissionInput);
    if (isNaN(val) || val < 0 || val > 100) {
      alert(isHi ? 'कृपया 0 से 100% के बीच मान्य कमीशन दर दर्ज करें।' : 'Enter a valid percentage between 0 and 100.');
      return;
    }
    await platformBankingService.updateCommissionPercent(val, currentUser?.email || 'admin');
    setNotification(
      isHi ? `प्लेटफॉर्म कमीशन दर ₹${val}% पर अपडेट कर दी गई!` : `Commission rate updated to ${val}%!`
    );
    setTimeout(() => setNotification(null), 3500);
  };

  const handleSaveInbound = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated: PlatformBankingConfig = {
      ...config,
      inbound: inboundForm
    };
    await platformBankingService.updateBankingConfig(updated, currentUser?.email || 'admin');
    await auditService.logAdminAction(
      'UPDATE_BANKING_CONFIG',
      'SYSTEM',
      'inbound_bank',
      `Inbound bank updated: ${inboundForm.bankName} - A/C ${inboundForm.accountNumber}, UPI: ${inboundForm.primaryUpiId}`,
      'Inbound Bank'
    );
    setIsEditingInbound(false);
    setNotification(isHi ? 'आवक बैंक खाता व UPI विवरण अपडेट हुआ!' : 'Inbound bank & UPI updated!');
    setTimeout(() => setNotification(null), 3500);
  };

  const handleSaveOutbound = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated: PlatformBankingConfig = {
      ...config,
      outbound: outboundForm
    };
    await platformBankingService.updateBankingConfig(updated, currentUser?.email || 'admin');
    setIsEditingOutbound(false);
    setNotification(isHi ? 'जावक पेआउट खाता नियम अपडेट हुए!' : 'Outbound payout rules updated!');
    setTimeout(() => setNotification(null), 3500);
  };

  const handleVerifyTx = async (tx: PlatformTransaction, status: TransactionStatus) => {
    await platformBankingService.verifyTransaction(tx.id, currentUser?.email || 'admin', status);
    setNotification(
      isHi ? `ट्रांजेक्शन #${tx.invoiceNumber} स्थिति: ${status}` : `Transaction #${tx.invoiceNumber} status: ${status}`
    );
    setTimeout(() => setNotification(null), 3500);
  };

  const handleConfirmWorkerPayout = async () => {
    if (!selectedTxForPayout) return;
    await platformBankingService.releaseWorkerPayout(
      selectedTxForPayout.id, 
      payoutUtrInput || `PAY-${Date.now()}`, 
      currentUser?.email || 'admin'
    );
    setNotification(
      isHi 
        ? `₹${selectedTxForPayout.netWorkerAmount} का शुद्ध भुगतान कामगार (${selectedTxForPayout.payeeName}) को जारी किया गया!`
        : `Payout of ₹${selectedTxForPayout.netWorkerAmount} released to ${selectedTxForPayout.payeeName}!`
    );
    setSelectedTxForPayout(null);
    setPayoutUtrInput('');
    setTimeout(() => setNotification(null), 4000);
  };

  const handleOpenDispute = async () => {
    if (!selectedTxForDispute || !disputeReasonInput.trim()) return;
    await platformBankingService.markDispute(
      selectedTxForDispute.id, 
      disputeReasonInput.trim(), 
      currentUser?.email || 'admin'
    );
    setNotification(
      isHi ? `ट्रांजेक्शन #${selectedTxForDispute.invoiceNumber} पर विवाद दर्ज किया गया। राशि एस्क्रो में सुरक्षित है।` : `Dispute marked on transaction #${selectedTxForDispute.invoiceNumber}`
    );
    setSelectedTxForDispute(null);
    setDisputeReasonInput('');
    setTimeout(() => setNotification(null), 4000);
  };

  const handleResolveDispute = async (txId: string, resolution: 'RESOLVED_WORKER' | 'RESOLVED_CUSTOMER') => {
    await platformBankingService.resolveDispute(
      txId, 
      resolution, 
      disputeResolutionNotes.trim() || 'Admin mediated resolution', 
      currentUser?.email || 'admin'
    );
    setNotification(
      isHi 
        ? `विवाद का निस्तारण किया गया: ${resolution === 'RESOLVED_WORKER' ? 'कामगार को भुगतान जारी' : 'ग्राहक को रिफंड'}`
        : `Dispute resolved (${resolution})`
    );
    setDisputeResolutionNotes('');
    setTimeout(() => setNotification(null), 4000);
  };

  const handleClearAllTestPayments = () => {
    if (window.confirm(
      isHi 
        ? 'क्या आप सभी टेस्ट पेमेंट्स (अमित शर्मा, सुनीता देवी, राहुल बिल्डर्स, आदि) को पूरी तरह साफ़ करके खाली करना चाहते हैं?'
        : 'Clear all demo payments (Amit Sharma, Sunita Devi, etc.) to start completely clean?'
    )) {
      platformBankingService.clearAllMockData();
      setNotification(isHi ? 'सभी टेस्ट पेमेंट्स साफ़ हो गए! बहीखाता अब पूरी तरह खाली है।' : 'All test transactions cleared!');
      setTimeout(() => setNotification(null), 4000);
    }
  };

  const handleSeedDemoPayments = () => {
    platformBankingService.seedDemoData();
    setNotification(isHi ? 'परीक्षण हेतु नमूना पेमेंट्स लोड कर दिए गए हैं।' : 'Demo transactions loaded.');
    setTimeout(() => setNotification(null), 4000);
  };

  const handleDeleteSingleTx = (txId: string) => {
    if (window.confirm(isHi ? 'क्या आप इस लेन-देन को हटाना चाहते हैं?' : 'Delete this transaction?')) {
      platformBankingService.deleteTransaction(txId);
      setNotification(isHi ? 'लेन-देन हटा दिया गया' : 'Transaction deleted');
      setTimeout(() => setNotification(null), 4000);
    }
  };

  // Filtered Master Transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((tx) => {
      if (txSearchQuery) {
        const q = txSearchQuery.toLowerCase();
        const match = 
          tx.invoiceNumber.toLowerCase().includes(q) ||
          (tx.payerName && tx.payerName.toLowerCase().includes(q)) ||
          (tx.payeeName && tx.payeeName.toLowerCase().includes(q)) ||
          (tx.utrNumber && tx.utrNumber.toLowerCase().includes(q)) ||
          (tx.agreementId && tx.agreementId.toLowerCase().includes(q)) ||
          (tx.purpose && tx.purpose.toLowerCase().includes(q));
        if (!match) return false;
      }
      if (txTypeFilter !== 'ALL' && tx.type !== txTypeFilter) return false;
      if (txStatusFilter !== 'ALL' && tx.status !== txStatusFilter) return false;
      return true;
    });
  }, [transactions, txSearchQuery, txTypeFilter, txStatusFilter]);

  // Unique Workers list with metrics
  const uniqueWorkers = useMemo(() => {
    const map = new Map<string, { id: string; name: string; mobile?: string; txs: PlatformTransaction[] }>();
    transactions.forEach(t => {
      if (t.payeeName) {
        const key = t.payeeId || t.payeeName;
        if (!map.has(key)) {
          map.set(key, { id: key, name: t.payeeName, mobile: t.payeeMobile, txs: [] });
        }
        map.get(key)!.txs.push(t);
      }
    });
    return Array.from(map.values());
  }, [transactions]);

  // Unique Customers list with metrics
  const uniqueCustomers = useMemo(() => {
    const map = new Map<string, { id: string; name: string; mobile?: string; txs: PlatformTransaction[] }>();
    transactions.forEach(t => {
      if (t.payerName) {
        const key = t.payerId || t.payerName;
        if (!map.has(key)) {
          map.set(key, { id: key, name: t.payerName, mobile: t.payerMobile, txs: [] });
        }
        map.get(key)!.txs.push(t);
      }
    });
    return Array.from(map.values());
  }, [transactions]);

  // Worker-wise transactions
  const workerFilteredTxs = useMemo(() => {
    if (selectedWorkerId === 'ALL') return transactions.filter(t => !!t.payeeName);
    return transactions.filter(t => (t.payeeId === selectedWorkerId || t.payeeName === selectedWorkerId));
  }, [transactions, selectedWorkerId]);

  // Customer-wise transactions
  const customerFilteredTxs = useMemo(() => {
    if (selectedCustomerId === 'ALL') return transactions.filter(t => !!t.payerName);
    return transactions.filter(t => (t.payerId === selectedCustomerId || t.payerName === selectedCustomerId));
  }, [transactions, selectedCustomerId]);

  // Disputed transactions
  const disputedTransactions = useMemo(() => {
    return transactions.filter(t => t.status === 'DISPUTED' || t.disputeStatus === 'DISPUTED');
  }, [transactions]);

  // Financial KPI Aggregations
  const totalEscrowLocked = transactions
    .filter(t => t.type === 'INBOUND_ESCROW' && t.status === 'ESCROW_HOLD')
    .reduce((sum, t) => sum + (t.grossAmount || t.amount), 0);

  const totalCommissionEarned = transactions
    .filter(t => t.commissionAmount)
    .reduce((sum, t) => sum + (t.commissionAmount || 0), 0);

  const totalPayoutsReleased = transactions
    .filter(t => t.payoutUtr || (t.type === 'INBOUND_ESCROW' && t.status === 'SUCCESS'))
    .reduce((sum, t) => sum + (t.netWorkerAmount || t.amount), 0);

  return (
    <div className="space-y-6">
      
      {/* ========================================================================= */}
      {/* 1. MASTER TOGGLE CARD: METHOD 1 (ESCROW) VS METHOD 2 (DIRECT WORKER SETTLEMENT) */}
      {/* ========================================================================= */}
      <div className="bg-gradient-to-r from-slate-900 via-sky-950 to-blue-950 text-white p-6 rounded-3xl shadow-xl border-2 border-sky-500/40 relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center space-x-2 bg-sky-500/20 text-sky-300 border border-sky-400/30 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
              <Sliders className="w-3.5 h-3.5 text-amber-400" />
              <span>{isHi ? 'मास्टर भुगतान व्यवस्था नियंत्रण (Dual Settlement Engine)' : 'Dual Payment Settlement Engine'}</span>
            </div>
            
            <h2 className="text-xl sm:text-2xl font-black text-white">
              {isHi ? 'एडवांस भुगतान व कमीशन व्यवस्था मोड' : 'Payment Mode & Commission Switch'}
            </h2>
            
            <p className="text-xs text-slate-300 leading-relaxed">
              {config.settlementMode === 'ESCROW_COMMISSION' ? (
                <span>
                  🛡️ <strong>{isHi ? 'तरीका 1 सक्रिय है (Platform Escrow & Commission):' : 'Method 1 Active (Escrow):'}</strong> {isHi ? 'ग्राहक का एडवांस पैसा पहले कंपनी/एडमिन के आधिकारिक खाते में जमा होता है। काम पूरा होने पर एडमिन कमीशन काटकर कामगार को भुगतान करता है।' : 'Customer advances go to Admin account. Admin deducts platform commission and disburses net earnings to worker.'}
                </span>
              ) : (
                <span>
                  🤝 <strong>{isHi ? 'तरीका 2 सक्रिय है (Direct Worker Settlement):' : 'Method 2 Active (Direct):'}</strong> {isHi ? 'ग्राहक सीधे कामगार के व्यक्तिगत UPI या नकद में भुगतान करता है। ऐप में डिजिटल रसीद दर्ज होती है और एडमिन केवल जॉब पोस्टिंग फ़ीस लेता है।' : 'Customer pays directly to worker via UPI/Cash. Digital ledger voucher is generated, 0% escrow liability.'}
                </span>
              )}
            </p>
          </div>

          {/* Toggle Button Box */}
          <div className="bg-slate-900/90 p-4 rounded-2xl border border-sky-400/40 space-y-3 shrink-0">
            <span className="text-[11px] font-bold text-sky-200 block text-center uppercase tracking-wider">
              {isHi ? 'मोड चुनें (Click to Switch):' : 'Select Active System:'}
            </span>

            <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1.5 rounded-xl border border-slate-700">
              <button
                type="button"
                onClick={() => handleToggleMode('ESCROW_COMMISSION')}
                className={`px-3 py-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                  config.settlementMode === 'ESCROW_COMMISSION'
                    ? 'bg-blue-600 text-white shadow-md ring-2 ring-blue-300'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>{isHi ? 'तरीका 1: एस्क्रो व कमीशन' : 'Method 1: Escrow'}</span>
              </button>

              <button
                type="button"
                onClick={() => handleToggleMode('DIRECT_WORKER_SETTLEMENT')}
                className={`px-3 py-2.5 rounded-lg text-xs font-bold transition flex items-center justify-center space-x-1.5 cursor-pointer ${
                  config.settlementMode === 'DIRECT_WORKER_SETTLEMENT'
                    ? 'bg-emerald-600 text-white shadow-md ring-2 ring-emerald-300'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800'
                }`}
              >
                <Users className="w-4 h-4 text-amber-300" />
                <span>{isHi ? 'तरीका 2: सीधा भुगतान' : 'Method 2: Direct'}</span>
              </button>
            </div>

            {/* Platform Commission Percent Configurator */}
            <div className="pt-2 border-t border-slate-800 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center space-x-1 text-slate-300 font-semibold">
                <Percent className="w-3.5 h-3.5 text-amber-400" />
                <span>{isHi ? 'प्लेटफॉर्म कमीशन दर:' : 'Commission:'}</span>
              </div>
              <div className="flex items-center space-x-1.5">
                <input
                  type="number"
                  min="0"
                  max="100"
                  step="0.5"
                  value={commissionInput}
                  onChange={(e) => setCommissionInput(Number(e.target.value))}
                  className="w-16 px-2 py-1 bg-slate-950 border border-slate-700 rounded-lg text-right font-mono font-bold text-amber-300 text-xs focus:ring-1 focus:ring-sky-400"
                />
                <span className="font-bold text-slate-300">%</span>
                <button
                  type="button"
                  onClick={handleSaveCommission}
                  className="px-2 py-1 bg-amber-600 hover:bg-amber-500 text-white font-bold rounded-lg text-[11px] transition"
                  title="Save Commission"
                >
                  सेव
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Live Treasury Stat Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-6 pt-5 border-t border-sky-800/60">
          <div className="bg-white/10 backdrop-blur-xs p-3.5 rounded-2xl border border-white/10">
            <span className="text-[11px] text-sky-200 block">{isHi ? '🔒 एस्क्रो में सुरक्षित जमा (Escrow Locked)' : 'Escrow Funds Held'}</span>
            <span className="text-xl font-black text-amber-300 font-mono mt-0.5 block">₹{totalEscrowLocked.toLocaleString('en-IN')}</span>
            <span className="text-[10px] text-sky-300 block">{isHi ? 'काम पूरा होने पर कामगारों को देय' : 'Pending stage signoffs'}</span>
          </div>

          <div className="bg-white/10 backdrop-blur-xs p-3.5 rounded-2xl border border-white/10">
            <span className="text-[11px] text-sky-200 block">{isHi ? '💰 कंपनी कमीशन कमाई (Net Commission)' : 'Total Commission Earned'}</span>
            <span className="text-xl font-black text-emerald-400 font-mono mt-0.5 block">₹{totalCommissionEarned.toLocaleString('en-IN')}</span>
            <span className="text-[10px] text-emerald-300 block">{isHi ? 'कंपनी का शुद्ध लाभ' : 'Platform profit retainage'}</span>
          </div>

          <div className="bg-white/10 backdrop-blur-xs p-3.5 rounded-2xl border border-white/10">
            <span className="text-[11px] text-sky-200 block">{isHi ? '🚀 कामगारों को वितरित राशि (Released Payouts)' : 'Disbursed to Workers'}</span>
            <span className="text-xl font-black text-sky-200 font-mono mt-0.5 block">₹{totalPayoutsReleased.toLocaleString('en-IN')}</span>
            <span className="text-[10px] text-sky-300 block">{isHi ? 'सत्यापित कामगार बैंक/UPI पेआउट' : 'Via IMPS/UPI reference'}</span>
          </div>
        </div>
      </div>

      {notification && (
        <div className="bg-emerald-50 border-2 border-emerald-400 text-emerald-900 p-4 rounded-2xl font-bold text-xs flex items-center space-x-2 shadow-sm animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. SUB-NAVIGATION TABS - Fully Justified */}
      {/* ========================================================================= */}
      <div className="flex flex-wrap items-stretch justify-between gap-2 border-b border-slate-200 pb-2 text-xs font-bold w-full">
        <button
          onClick={() => setActiveTab('master_ledger')}
          className={`flex-1 min-w-[150px] sm:min-w-[180px] px-3.5 py-2.5 rounded-xl transition flex items-center justify-between space-x-2 cursor-pointer ${
            activeTab === 'master_ledger'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <span className="flex items-center space-x-1.5 truncate">
            <FileText className="w-4 h-4 shrink-0" />
            <span className="truncate">{isHi ? 'समग्र बहीखाता (Master)' : 'Master Ledger'}</span>
          </span>
          <span className="bg-white/20 px-2 py-0.5 rounded-full text-[10px] shrink-0">{transactions.length}</span>
        </button>

        <button
          onClick={() => setActiveTab('worker_reports')}
          className={`flex-1 min-w-[150px] sm:min-w-[180px] px-3.5 py-2.5 rounded-xl transition flex items-center justify-between space-x-2 cursor-pointer ${
            activeTab === 'worker_reports'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <span className="flex items-center space-x-1.5 truncate">
            <UserCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="truncate">{isHi ? 'कामगार रिपोर्ट (Worker-Wise)' : 'Worker-Wise'}</span>
          </span>
          <span className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded-full text-[10px] shrink-0">{uniqueWorkers.length}</span>
        </button>

        <button
          onClick={() => setActiveTab('customer_reports')}
          className={`flex-1 min-w-[150px] sm:min-w-[180px] px-3.5 py-2.5 rounded-xl transition flex items-center justify-between space-x-2 cursor-pointer ${
            activeTab === 'customer_reports'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <span className="flex items-center space-x-1.5 truncate">
            <Users className="w-4 h-4 text-sky-400 shrink-0" />
            <span className="truncate">{isHi ? 'ग्राहक रिपोर्ट (Customer-Wise)' : 'Customer-Wise'}</span>
          </span>
          <span className="bg-slate-200 text-slate-800 px-2 py-0.5 rounded-full text-[10px] shrink-0">{uniqueCustomers.length}</span>
        </button>

        <button
          onClick={() => setActiveTab('disputes')}
          className={`flex-1 min-w-[150px] sm:min-w-[180px] px-3.5 py-2.5 rounded-xl transition flex items-center justify-between space-x-2 cursor-pointer ${
            activeTab === 'disputes'
              ? 'bg-rose-600 text-white shadow-xs'
              : 'text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200'
          }`}
        >
          <span className="flex items-center space-x-1.5 truncate">
            <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
            <span className="truncate">{isHi ? 'विवाद निवारण (Disputes)' : 'Disputes'}</span>
          </span>
          {disputedTransactions.length > 0 && (
            <span className="bg-white text-rose-700 px-2 py-0.5 rounded-full text-[10px] font-black shrink-0">{disputedTransactions.length}</span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('inbound')}
          className={`flex-1 min-w-[150px] sm:min-w-[180px] px-3.5 py-2.5 rounded-xl transition flex items-center justify-between space-x-2 cursor-pointer ${
            activeTab === 'inbound'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <span className="flex items-center space-x-1.5 truncate">
            <CreditCard className="w-4 h-4 shrink-0" />
            <span className="truncate">{isHi ? 'आवक बैंक खाता व UPI' : 'Inbound Setup'}</span>
          </span>
        </button>

        <button
          onClick={() => setActiveTab('outbound')}
          className={`flex-1 min-w-[150px] sm:min-w-[180px] px-3.5 py-2.5 rounded-xl transition flex items-center justify-between space-x-2 cursor-pointer ${
            activeTab === 'outbound'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100 border border-slate-200'
          }`}
        >
          <span className="flex items-center space-x-1.5 truncate">
            <ArrowUpRight className="w-4 h-4 shrink-0" />
            <span className="truncate">{isHi ? 'जावक पेआउट खाता' : 'Outbound Setup'}</span>
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 3. TAB 1: MASTER COMBINED PAYMENT LEDGER */}
      {/* ========================================================================= */}
      {activeTab === 'master_ledger' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center space-x-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <span>{isHi ? 'समग्र प्लेटफॉर्म भुगतान बहीखाता (Master Combined Ledger)' : 'All Financial Transactions'}</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isHi ? 'सभी एडवांस, एस्क्रो, कमीशन, पेआउट और सब्सक्रिप्शन का संपूर्ण बहीखाता (All Payments)' : 'Unified financial transaction trail for disputes, audits, and payouts.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {transactions.length === 0 ? (
                <button
                  type="button"
                  onClick={handleSeedDemoPayments}
                  className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-amber-300 px-3 py-2 rounded-xl text-xs font-bold border border-amber-500/30 transition cursor-pointer"
                  title="Load demo data for testing"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{isHi ? 'डेमो पेमेंट्स लोड करें' : 'Load Demo Data'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleClearAllTestPayments}
                  className="flex items-center space-x-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 px-3 py-2 rounded-xl text-xs font-bold transition cursor-pointer"
                  title="Clear all test records like Amit Sharma, Sunita Devi"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>{isHi ? 'सभी टेस्ट पेमेंट्स साफ़ करें' : 'Clear All Test Payments'}</span>
                </button>
              )}

              {/* Export All CSV Button */}
              <button
                type="button"
                onClick={() => platformBankingService.exportToCsv(filteredTransactions, 'Master_Combined_Payments')}
                className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>{isHi ? '📥 Excel (CSV) एक्सपोर्ट' : 'Export Excel (CSV)'}</span>
              </button>
            </div>
          </div>

          {/* Search & Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={txSearchQuery}
                onChange={(e) => setTxSearchQuery(e.target.value)}
                placeholder={isHi ? 'ग्राहक, कामगार, UTR या इनवॉइस सर्च करें...' : 'Search payer, payee, UTR, ref...'}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={txStatusFilter}
              onChange={(e) => setTxStatusFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">{isHi ? 'सभी स्थिति (All Statuses)' : 'All Statuses'}</option>
              <option value="ESCROW_HOLD">{isHi ? '🔒 एस्क्रो में सुरक्षित (Escrow Locked)' : 'Escrow Locked'}</option>
              <option value="SUCCESS">{isHi ? '✅ सफल / पेआउट पूरा (Completed)' : 'Completed'}</option>
              <option value="DISPUTED">{isHi ? '⚠️ विवादित (Disputed)' : 'Disputed'}</option>
              <option value="PENDING_VERIFICATION">{isHi ? '🟡 सत्यापन प्रतीक्षित (Pending)' : 'Pending Verification'}</option>
            </select>

            <select
              value={txTypeFilter}
              onChange={(e) => setTxTypeFilter(e.target.value)}
              className="px-3 py-2 bg-slate-50 border border-slate-300 rounded-xl text-xs font-medium text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">{isHi ? 'सभी लेनदेन प्रकार (All Types)' : 'All Types'}</option>
              <option value="INBOUND_ESCROW">{isHi ? '🛡️ काम एडवांस (Escrow Advance)' : 'Escrow Advances'}</option>
              <option value="OUTBOUND_WAGE_PAYOUT">{isHi ? '🚀 कामगार पेआउट (Worker Payout)' : 'Worker Payouts'}</option>
              <option value="INBOUND_SUBSCRIPTION">{isHi ? '👑 सदस्यता शुल्क (Subscription)' : 'Subscriptions'}</option>
              <option value="INBOUND_JOB_FEE">{isHi ? '💼 जॉब लीड फ़ीस (Job Fee)' : 'Job Fees'}</option>
            </select>
          </div>

          {/* Transactions Master Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-2xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100/80 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">{isHi ? 'इनवॉइस / तारीख' : 'Invoice / Date'}</th>
                  <th className="p-3">{isHi ? 'काम / प्रोजेक्ट' : 'Job / Purpose'}</th>
                  <th className="p-3">{isHi ? 'ग्राहक (Payer)' : 'Customer (Payer)'}</th>
                  <th className="p-3">{isHi ? 'कामगार (Payee)' : 'Worker (Payee)'}</th>
                  <th className="p-3 text-right">{isHi ? 'कुल एडवांस' : 'Gross Amount'}</th>
                  <th className="p-3 text-right">{isHi ? 'कमीशन (5%)' : 'Commission'}</th>
                  <th className="p-3 text-right">{isHi ? 'कामगार शुद्ध' : 'Net to Worker'}</th>
                  <th className="p-3 text-center">{isHi ? 'बैंक UTR' : 'UTR / Ref'}</th>
                  <th className="p-3 text-center">{isHi ? 'स्थिति' : 'Status'}</th>
                  <th className="p-3 text-right">{isHi ? 'कार्रवाई' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {filteredTransactions.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="p-8 text-center text-slate-400 font-bold">
                      {isHi ? 'कोई रिकॉर्ड नहीं मिला।' : 'No transactions found.'}
                    </td>
                  </tr>
                ) : (
                  filteredTransactions.map((tx) => (
                    <tr key={tx.id} className="hover:bg-slate-50/80 transition">
                      <td className="p-3">
                        <span className="font-mono font-bold text-blue-900 block">{tx.invoiceNumber}</span>
                        <span className="text-[10px] text-slate-400 block">{new Date(tx.createdAt).toLocaleDateString('hi-IN')}</span>
                      </td>

                      <td className="p-3">
                        <span className="font-bold text-slate-900 block truncate max-w-[180px]">{tx.jobTitle || tx.purpose}</span>
                        {tx.agreementId && (
                          <span className="text-[10px] font-mono text-slate-500 block">Ref: {tx.agreementId}</span>
                        )}
                      </td>

                      <td className="p-3">
                        <span className="font-bold text-slate-900 block">{tx.payerName}</span>
                        <span className="text-[10px] text-slate-500 block">{tx.payerMobile}</span>
                      </td>

                      <td className="p-3">
                        <span className="font-bold text-emerald-800 block">{tx.payeeName || '—'}</span>
                        <span className="text-[10px] text-slate-500 block">{tx.payeeMobile || ''}</span>
                      </td>

                      <td className="p-3 text-right font-mono font-bold text-slate-900">
                        ₹{(tx.grossAmount || tx.amount).toLocaleString('en-IN')}
                      </td>

                      <td className="p-3 text-right font-mono text-amber-700 font-bold">
                        {tx.commissionAmount ? `₹${tx.commissionAmount.toLocaleString('en-IN')}` : '—'}
                      </td>

                      <td className="p-3 text-right font-mono font-black text-emerald-700">
                        {tx.netWorkerAmount ? `₹${tx.netWorkerAmount.toLocaleString('en-IN')}` : `₹${tx.amount.toLocaleString('en-IN')}`}
                      </td>

                      <td className="p-3 text-center">
                        <span className="font-mono text-[11px] bg-slate-100 px-2 py-1 rounded border border-slate-200 block text-slate-700 truncate max-w-[120px]" title={tx.utrNumber}>
                          {tx.utrNumber || '—'}
                        </span>
                        {tx.payoutUtr && (
                          <span className="text-[10px] font-mono text-emerald-700 block mt-0.5">Pay: {tx.payoutUtr}</span>
                        )}
                      </td>

                      <td className="p-3 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-black inline-flex items-center space-x-1 ${
                          tx.status === 'ESCROW_HOLD'
                            ? 'bg-amber-100 text-amber-900 border border-amber-300'
                            : tx.status === 'SUCCESS'
                            ? 'bg-emerald-100 text-emerald-900 border border-emerald-300'
                            : tx.status === 'DISPUTED'
                            ? 'bg-rose-100 text-rose-900 border border-rose-300'
                            : 'bg-slate-100 text-slate-700'
                        }`}>
                          <span>
                            {tx.status === 'ESCROW_HOLD' ? '🔒 एस्क्रो सुरक्षित' :
                             tx.status === 'SUCCESS' ? '✅ पेआउट सफल' :
                             tx.status === 'DISPUTED' ? '⚠️ विवादित' : tx.status}
                          </span>
                        </span>
                      </td>

                      <td className="p-3 text-right space-y-1">
                        {tx.status === 'ESCROW_HOLD' && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTxForPayout(tx);
                              setPayoutUtrInput(`PAY-${Date.now().toString().slice(-8)}`);
                            }}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-2.5 py-1 rounded-lg text-[11px] shadow-xs block w-full transition cursor-pointer"
                          >
                            {isHi ? 'पेआउट दें' : 'Disburse'}
                          </button>
                        )}

                        {tx.status !== 'DISPUTED' && (
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedTxForDispute(tx);
                              setDisputeReasonInput('');
                            }}
                            className="text-rose-600 hover:text-rose-800 text-[10px] font-bold underline block w-full text-right"
                          >
                            {isHi ? 'विवाद फ्लैग करें' : 'Flag Dispute'}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => handleDeleteSingleTx(tx.id)}
                          className="text-slate-400 hover:text-rose-600 text-[10px] font-semibold block w-full text-right cursor-pointer pt-0.5"
                          title="Delete transaction"
                        >
                          {isHi ? 'हटाएं (Delete)' : 'Delete'}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. TAB 2: WORKER-WISE REPORT & EXPORT */}
      {/* ========================================================================= */}
      {activeTab === 'worker_reports' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center space-x-2">
                <UserCheck className="w-5 h-5 text-emerald-600" />
                <span>{isHi ? 'कामगार-वार भुगतान रिपोर्ट व बहीखाता (Worker-Wise Payments)' : 'Worker-Wise Settlement Ledger'}</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isHi ? 'प्रत्येक कामगार को कुल कितना एडवांस मिला, कितना कमीशन कटा और कितना भुगतान दिया गया।' : 'Per-worker gross advance, platform commission retainage and net disbursed breakdown.'}
              </p>
            </div>

            {/* Export Worker CSV */}
            <button
              type="button"
              onClick={() => platformBankingService.exportToCsv(workerFilteredTxs, `Worker_Payments_${selectedWorkerId}`)}
              className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{isHi ? '📥 इस कामगार की रिपोर्ट Excel में डाउनलोड करें' : 'Export Worker Excel (CSV)'}</span>
            </button>
          </div>

          {/* Worker Selector Dropdown */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center gap-3">
            <span className="text-xs font-bold text-slate-700 whitespace-nowrap">
              {isHi ? 'कामगार चुनें (Select Worker):' : 'Select Worker:'}
            </span>
            <select
              value={selectedWorkerId}
              onChange={(e) => setSelectedWorkerId(e.target.value)}
              className="flex-1 px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">{isHi ? '— सभी कामगार (All Workers Overview) —' : '— All Workers —'}</option>
              {uniqueWorkers.map((w) => (
                <option key={w.id} value={w.id}>
                  👷 {w.name} {w.mobile ? `(${w.mobile})` : ''} — {w.txs.length} लेनदेन
                </option>
              ))}
            </select>
          </div>

          {/* Worker Specific Summary Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-sky-50 border border-sky-200 p-4 rounded-2xl">
              <span className="text-[11px] text-sky-800 font-bold block">{isHi ? 'कुल ग्रॉस एडवांस' : 'Total Gross Advances'}</span>
              <span className="text-lg font-black text-sky-950 font-mono mt-1 block">
                ₹{workerFilteredTxs.reduce((s, t) => s + (t.grossAmount || t.amount), 0).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl">
              <span className="text-[11px] text-amber-800 font-bold block">{isHi ? 'काटा गया कुल कमीशन' : 'Platform Commission'}</span>
              <span className="text-lg font-black text-amber-950 font-mono mt-1 block">
                ₹{workerFilteredTxs.reduce((s, t) => s + (t.commissionAmount || 0), 0).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl">
              <span className="text-[11px] text-emerald-800 font-bold block">{isHi ? 'कामगार को जारी शुद्ध राशि' : 'Net Disbursed to Worker'}</span>
              <span className="text-lg font-black text-emerald-950 font-mono mt-1 block">
                ₹{workerFilteredTxs.filter(t => t.payoutUtr || t.status === 'SUCCESS').reduce((s, t) => s + (t.netWorkerAmount || t.amount), 0).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="bg-purple-50 border border-purple-200 p-4 rounded-2xl">
              <span className="text-[11px] text-purple-800 font-bold block">{isHi ? 'लंबित एस्क्रो बैलेंस' : 'Pending Escrow Balance'}</span>
              <span className="text-lg font-black text-purple-950 font-mono mt-1 block">
                ₹{workerFilteredTxs.filter(t => t.status === 'ESCROW_HOLD').reduce((s, t) => s + (t.netWorkerAmount || t.amount), 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Worker Records Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-2xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">{isHi ? 'काम / प्रोजेक्ट' : 'Job / Project'}</th>
                  <th className="p-3">{isHi ? 'ग्राहक का नाम' : 'Customer'}</th>
                  <th className="p-3 text-right">{isHi ? 'कुल एडवांस' : 'Gross'}</th>
                  <th className="p-3 text-right">{isHi ? 'कमीशन' : 'Commission'}</th>
                  <th className="p-3 text-right">{isHi ? 'कामगार शुद्ध राशि' : 'Net Payout'}</th>
                  <th className="p-3 text-center">{isHi ? 'पेआउट UTR' : 'Payout UTR'}</th>
                  <th className="p-3 text-center">{isHi ? 'स्थिति' : 'Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {workerFilteredTxs.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="p-3 font-bold text-slate-900">{t.jobTitle || t.purpose}</td>
                    <td className="p-3 text-slate-700">{t.payerName}</td>
                    <td className="p-3 text-right font-mono font-bold">₹{(t.grossAmount || t.amount).toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-mono text-amber-700 font-bold">₹{(t.commissionAmount || 0).toLocaleString('en-IN')}</td>
                    <td className="p-3 text-right font-mono text-emerald-700 font-black">₹{(t.netWorkerAmount || t.amount).toLocaleString('en-IN')}</td>
                    <td className="p-3 text-center font-mono text-slate-600">{t.payoutUtr || '—'}</td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 border">
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 5. TAB 3: CUSTOMER-WISE REPORT & EXPORT */}
      {/* ========================================================================= */}
      {activeTab === 'customer_reports' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base flex items-center space-x-2">
                <Users className="w-5 h-5 text-sky-600" />
                <span>{isHi ? 'ग्राहक-वार भुगतान रसीद रिपोर्ट (Customer-Wise Payments)' : 'Customer-Wise Statement'}</span>
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isHi ? 'ग्राहक द्वारा कुल कितना भुगतान किया गया, कितना एस्क्रो में सुरक्षित है और कितना कामगारों को दिया गया।' : 'Per-customer total spend, active escrow guarantees and payment receipts.'}
              </p>
            </div>

            {/* Export Customer CSV */}
            <button
              type="button"
              onClick={() => platformBankingService.exportToCsv(customerFilteredTxs, `Customer_Payments_${selectedCustomerId}`)}
              className="flex items-center space-x-2 bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>{isHi ? '📥 इस ग्राहक की रसीदें Excel में डाउनलोड करें' : 'Export Customer Excel (CSV)'}</span>
            </button>
          </div>

          {/* Customer Selector Dropdown */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center gap-3">
            <span className="text-xs font-bold text-slate-700 whitespace-nowrap">
              {isHi ? 'ग्राहक चुनें (Select Customer):' : 'Select Customer:'}
            </span>
            <select
              value={selectedCustomerId}
              onChange={(e) => setSelectedCustomerId(e.target.value)}
              className="flex-1 px-3.5 py-2.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-blue-500"
            >
              <option value="ALL">{isHi ? '— सभी ग्राहक (All Customers Overview) —' : '— All Customers —'}</option>
              {uniqueCustomers.map((c) => (
                <option key={c.id} value={c.id}>
                  💼 {c.name} {c.mobile ? `(${c.mobile})` : ''} — {c.txs.length} रसीदें
                </option>
              ))}
            </select>
          </div>

          {/* Customer Specific Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-sky-50 border border-sky-200 p-4 rounded-2xl">
              <span className="text-[11px] text-sky-800 font-bold block">{isHi ? 'ग्राहक द्वारा कुल भुगतान' : 'Total Paid by Customer'}</span>
              <span className="text-xl font-black text-sky-950 font-mono mt-1 block">
                ₹{customerFilteredTxs.reduce((s, t) => s + (t.grossAmount || t.amount), 0).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl">
              <span className="text-[11px] text-amber-800 font-bold block">{isHi ? 'वर्तमान में एस्क्रो में सुरक्षित' : 'Active Escrow Locked'}</span>
              <span className="text-xl font-black text-amber-950 font-mono mt-1 block">
                ₹{customerFilteredTxs.filter(t => t.status === 'ESCROW_HOLD').reduce((s, t) => s + (t.grossAmount || t.amount), 0).toLocaleString('en-IN')}
              </span>
            </div>

            <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-2xl">
              <span className="text-[11px] text-emerald-800 font-bold block">{isHi ? 'कामगारों को जारी' : 'Released to Workers'}</span>
              <span className="text-xl font-black text-emerald-950 font-mono mt-1 block">
                ₹{customerFilteredTxs.filter(t => t.status === 'SUCCESS').reduce((s, t) => s + (t.grossAmount || t.amount), 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>

          {/* Customer Records Table */}
          <div className="overflow-x-auto border border-slate-200 rounded-2xl">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">{isHi ? 'रसीद संख्या' : 'Receipt / Inv'}</th>
                  <th className="p-3">{isHi ? 'काम / प्रोजेक्ट' : 'Job / Project'}</th>
                  <th className="p-3">{isHi ? 'कामगार (Worker)' : 'Worker'}</th>
                  <th className="p-3 text-right">{isHi ? 'भुगतान राशि' : 'Amount Paid'}</th>
                  <th className="p-3 text-center">{isHi ? 'ग्राहक बैंक UTR' : 'Customer UTR'}</th>
                  <th className="p-3 text-center">{isHi ? 'सुरक्षा स्थिति' : 'Escrow Status'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {customerFilteredTxs.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50">
                    <td className="p-3 font-mono font-bold text-blue-900">{t.invoiceNumber}</td>
                    <td className="p-3 font-bold text-slate-900">{t.jobTitle || t.purpose}</td>
                    <td className="p-3 text-emerald-800 font-semibold">{t.payeeName}</td>
                    <td className="p-3 text-right font-mono font-black text-slate-900">₹{(t.grossAmount || t.amount).toLocaleString('en-IN')}</td>
                    <td className="p-3 text-center font-mono">{t.utrNumber}</td>
                    <td className="p-3 text-center">
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 border">
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 6. TAB 4: DISPUTE RESOLUTION & AUDIT SHIELD */}
      {/* ========================================================================= */}
      {activeTab === 'disputes' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div>
            <h3 className="font-bold text-slate-900 text-base flex items-center space-x-2">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <span>{isHi ? 'विवाद निवारण केंद्र (Dispute Resolution Center)' : 'Payment Disputes & Mediation'}</span>
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {isHi ? 'ग्राहक या कामगार द्वारा फ्लैग किए गए किसी भी विवाद की रिपोर्ट निकालें और एडमिन स्तर पर समाधान करें।' : 'Review contested escrow deposits, inspect UTR audit trails, and execute resolutions.'}
            </p>
          </div>

          {disputedTransactions.length === 0 ? (
            <div className="p-12 text-center bg-emerald-50/50 rounded-2xl border border-emerald-200">
              <ShieldCheck className="w-12 h-12 text-emerald-600 mx-auto mb-2" />
              <h4 className="font-bold text-emerald-900 text-sm">
                {isHi ? '🎉 वर्तमान में कोई भुगतान विवाद लंबित नहीं है!' : 'No Active Disputes!'}
              </h4>
              <p className="text-xs text-emerald-700 mt-1">
                {isHi ? 'सभी भुगतान व एस्क्रो फंड्स 100% सुचारू रूप से चल रहे हैं।' : 'All payments and escrow disbursements are operating smoothly.'}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {disputedTransactions.map((dt) => (
                <div key={dt.id} className="p-5 rounded-2xl border-2 border-rose-200 bg-rose-50/40 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-rose-200 pb-3">
                    <div>
                      <span className="text-[10px] bg-rose-600 text-white font-black px-2.5 py-0.5 rounded-full uppercase">
                        {isHi ? 'विवाद लंबित (Dispute Active)' : 'Dispute Active'}
                      </span>
                      <h4 className="font-black text-slate-900 text-sm mt-1">
                        {dt.jobTitle || dt.purpose} (Ref: {dt.agreementId || dt.invoiceNumber})
                      </h4>
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-slate-500 block">{isHi ? 'सुरक्षित विवादित राशि' : 'Disputed Amount'}</span>
                      <span className="text-lg font-black text-rose-800 font-mono">₹{(dt.grossAmount || dt.amount).toLocaleString('en-IN')}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <span className="text-slate-500 block">{isHi ? 'शिकायतकर्ता / ग्राहक:' : 'Customer (Payer):'}</span>
                      <span className="font-bold text-slate-900">{dt.payerName} ({dt.payerMobile})</span>
                    </div>

                    <div>
                      <span className="text-slate-500 block">{isHi ? 'कामगार / पक्ष:' : 'Worker (Payee):'}</span>
                      <span className="font-bold text-slate-900">{dt.payeeName} ({dt.payeeMobile || '—'})</span>
                    </div>

                    <div>
                      <span className="text-slate-500 block">{isHi ? 'बैंक UTR नंबर:' : 'Bank UTR Reference:'}</span>
                      <span className="font-mono font-bold text-blue-900">{dt.utrNumber}</span>
                    </div>
                  </div>

                  <div className="bg-white p-3 rounded-xl border border-rose-200 text-xs">
                    <span className="font-bold text-rose-800 block">{isHi ? 'विवाद का कारण (Dispute Reason):' : 'Reason for Dispute:'}</span>
                    <p className="text-slate-700 mt-0.5">{dt.disputeReason || 'Work execution dispute'}</p>
                  </div>

                  {/* Resolution Controls */}
                  <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                    <input
                      type="text"
                      placeholder={isHi ? 'समाधान टिप्पणी दर्ज करें (Admin Notes)...' : 'Enter admin mediation notes...'}
                      value={disputeResolutionNotes}
                      onChange={(e) => setDisputeResolutionNotes(e.target.value)}
                      className="flex-1 px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-rose-500"
                    />

                    <div className="flex items-center space-x-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleResolveDispute(dt.id, 'RESOLVED_WORKER')}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-2 rounded-xl text-xs shadow-xs transition cursor-pointer"
                      >
                        {isHi ? '✅ कामगार को भुगतान दें' : 'Release to Worker'}
                      </button>

                      <button
                        type="button"
                        onClick={() => handleResolveDispute(dt.id, 'RESOLVED_CUSTOMER')}
                        className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-3 py-2 rounded-xl text-xs shadow-xs transition cursor-pointer"
                      >
                        {isHi ? '🔄 ग्राहक को रिफंड करें' : 'Refund to Customer'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 7. TAB 5: INBOUND SETUP (ADMIN COLLECTION BANK & UPI QR) */}
      {/* ========================================================================= */}
      {activeTab === 'inbound' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                {isHi ? 'कंपनी आवक बैंक खाता व UPI QR कोड' : 'Official Inbound Bank & UPI QR'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isHi ? 'वह बैंक खाता और UPI आईडी जहाँ ग्राहकों/ठेकेदारों से एडवांस जमा होगा।' : 'Platform treasury destination for advances, escrow and fees.'}
              </p>
            </div>

            {!isEditingInbound ? (
              <button
                type="button"
                onClick={() => setIsEditingInbound(true)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition"
              >
                {isHi ? 'खाता संपादित करें' : 'Edit Inbound Account'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditingInbound(false)}
                className="px-4 py-2 bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition"
              >
                {isHi ? 'रद्द करें' : 'Cancel'}
              </button>
            )}
          </div>

          {!isEditingInbound ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3 text-xs">
                <div>
                  <span className="text-slate-400 uppercase text-[10px] block">{isHi ? 'खाता धारक का नाम' : 'Account Holder'}</span>
                  <span className="font-bold text-slate-900 text-sm">{config.inbound.accountHolderName}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase text-[10px] block">{isHi ? 'बैंक का नाम' : 'Bank Name'}</span>
                  <span className="font-bold text-slate-900">{config.inbound.bankName}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase text-[10px] block">{isHi ? 'खाता संख्या (A/C No)' : 'Account Number'}</span>
                  <span className="font-mono font-bold text-slate-900 text-sm">{config.inbound.accountNumber}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase text-[10px] block">{isHi ? 'IFSC कोड' : 'IFSC Code'}</span>
                  <span className="font-mono font-bold text-slate-900">{config.inbound.ifscCode}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase text-[10px] block">{isHi ? 'शाखा का पता' : 'Branch Address'}</span>
                  <span className="font-semibold text-slate-800">{config.inbound.branchName}</span>
                </div>
              </div>

              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3 text-xs">
                <div>
                  <span className="text-slate-400 uppercase text-[10px] block">{isHi ? 'आधिकारिक प्राथमिक UPI आईडी' : 'Primary UPI ID'}</span>
                  <span className="font-mono font-black text-blue-900 text-sm">{config.inbound.primaryUpiId}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase text-[10px] block">{isHi ? 'UPI मर्चेंट नाम' : 'UPI Merchant Name'}</span>
                  <span className="font-bold text-slate-900">{config.inbound.upiMerchantName}</span>
                </div>
                <div>
                  <span className="text-slate-400 uppercase text-[10px] block">{isHi ? 'पेमेंट गेटवे प्रोवाइडर' : 'Gateway Provider'}</span>
                  <span className="font-bold text-slate-900">{config.inbound.paymentGateway.provider}</span>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveInbound} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">खाता धारक का नाम (Company / Admin Name):</label>
                  <input
                    type="text"
                    required
                    value={inboundForm.accountHolderName}
                    onChange={(e) => setInboundForm({ ...inboundForm, accountHolderName: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">बैंक का नाम (Bank Name):</label>
                  <input
                    type="text"
                    required
                    value={inboundForm.bankName}
                    onChange={(e) => setInboundForm({ ...inboundForm, bankName: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">खाता संख्या (A/C Number):</label>
                  <input
                    type="text"
                    required
                    value={inboundForm.accountNumber}
                    onChange={(e) => setInboundForm({ ...inboundForm, accountNumber: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">IFSC कोड:</label>
                  <input
                    type="text"
                    required
                    value={inboundForm.ifscCode}
                    onChange={(e) => setInboundForm({ ...inboundForm, ifscCode: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">आधिकारिक UPI आईडी (उदा. labourbazar@hdfcbank):</label>
                  <input
                    type="text"
                    required
                    value={inboundForm.primaryUpiId}
                    onChange={(e) => setInboundForm({ ...inboundForm, primaryUpiId: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl font-mono font-bold text-blue-900"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">शाखा का पता (Branch Location):</label>
                  <input
                    type="text"
                    value={inboundForm.branchName}
                    onChange={(e) => setInboundForm({ ...inboundForm, branchName: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border rounded-xl"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-3">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl transition"
                >
                  {isHi ? 'परिवर्तन सुरक्षित करें' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 8. TAB 6: OUTBOUND PAYOUT SETUP */}
      {/* ========================================================================= */}
      {activeTab === 'outbound' && (
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                {isHi ? 'कामगार जावक पेआउट खाता व नियम' : 'Worker Outbound Wage Payouts'}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {isHi ? 'कंपनी के जिस बैंक खाते से कामगारों के UPI/खाते में शुद्ध रकम भेजी जाएगी।' : 'Disbursement source account for worker payouts.'}
              </p>
            </div>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-3 text-xs max-w-xl">
            <div>
              <span className="text-slate-400 uppercase text-[10px] block">{isHi ? 'वितरण बैंक का नाम' : 'Disbursement Bank'}</span>
              <span className="font-bold text-slate-900 text-sm">{config.outbound.disbursementBankName}</span>
            </div>
            <div>
              <span className="text-slate-400 uppercase text-[10px] block">{isHi ? 'पेआउट माध्यम' : 'Payout Mode'}</span>
              <span className="font-bold text-emerald-800 font-mono text-sm">{config.outbound.payoutMode} (Instant IMPS / UPI)</span>
            </div>
            <div>
              <span className="text-slate-400 uppercase text-[10px] block">{isHi ? 'दैनिक अधिकतम वितरण सीमा' : 'Daily Payout Limit'}</span>
              <span className="font-mono font-bold text-slate-900">₹{config.outbound.dailyDisbursementLimit.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 9. MODALS: PAYOUT DISBURSEMENT MODAL */}
      {/* ========================================================================= */}
      {selectedTxForPayout && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-slate-900 text-sm flex items-center space-x-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                <span>{isHi ? 'कामगार को शुद्ध पेआउट जारी करें' : 'Release Worker Payout'}</span>
              </h3>
              <button onClick={() => setSelectedTxForPayout(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-200 text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">{isHi ? 'कामगार का नाम:' : 'Worker:'}</span>
                <span className="font-bold text-slate-900">{selectedTxForPayout.payeeName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{isHi ? 'कुल ग्राहक एडवांस:' : 'Gross Advance:'}</span>
                <span className="font-mono font-bold text-slate-800">₹{(selectedTxForPayout.grossAmount || selectedTxForPayout.amount).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{isHi ? 'काटा गया कमीशन (5%):' : 'Commission (5%):'}</span>
                <span className="font-mono font-bold text-amber-700">₹{(selectedTxForPayout.commissionAmount || 0).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between border-t border-emerald-200 pt-2 font-bold text-sm">
                <span className="text-emerald-950">{isHi ? 'कामगार को शुद्ध देय:' : 'Net to Worker:'}</span>
                <span className="font-mono text-emerald-700 text-base">₹{(selectedTxForPayout.netWorkerAmount || selectedTxForPayout.amount).toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="space-y-1 text-xs">
              <label className="font-bold text-slate-700 block">
                {isHi ? 'बैंक पेआउट IMPS / UPI UTR नंबर दर्ज करें *:' : 'Enter Disbursement Bank UTR *:'}
              </label>
              <input
                type="text"
                value={payoutUtrInput}
                onChange={(e) => setPayoutUtrInput(e.target.value)}
                placeholder="उदा. PAY-4299109283"
                className="w-full p-2.5 border rounded-xl font-mono font-bold focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedTxForPayout(null)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
              >
                {isHi ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleConfirmWorkerPayout}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition shadow-md"
              >
                {isHi ? 'पेआउट पूर्ण मार्क करें' : 'Confirm Payout'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 10. MODALS: FLAG DISPUTE MODAL */}
      {/* ========================================================================= */}
      {selectedTxForDispute && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4">
          <div className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-6 space-y-4 border border-slate-200 animate-in fade-in zoom-in-95">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="font-bold text-rose-700 text-sm flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-rose-600" />
                <span>{isHi ? 'लेनदेन पर विवाद दर्ज करें (Flag Dispute)' : 'Open Payment Dispute'}</span>
              </h3>
              <button onClick={() => setSelectedTxForDispute(null)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              {isHi 
                ? 'विवाद दर्ज करने पर यह एडवांस राशि एस्क्रो में फ्रीज हो जाएगी और एडमिन के अंतिम निर्णय तक किसी को नहीं भेजी जाएगी।' 
                : 'Freezes escrow release pending mediation by administrator.'}
            </p>

            <div className="space-y-1 text-xs">
              <label className="font-bold text-slate-700 block">
                {isHi ? 'विवाद का कारण (Reason for dispute) *:' : 'Reason for dispute *:'}
              </label>
              <textarea
                rows={3}
                required
                value={disputeReasonInput}
                onChange={(e) => setDisputeReasonInput(e.target.value)}
                placeholder={isHi ? 'उदा. कामगार समय पर नहीं आया या काम अधूरा छोड़ा...' : 'e.g. Worker failed to attend site...'}
                className="w-full p-2.5 border rounded-xl font-medium focus:ring-2 focus:ring-rose-500 text-xs"
              />
            </div>

            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedTxForDispute(null)}
                className="px-4 py-2 bg-slate-100 text-slate-700 font-bold rounded-xl text-xs"
              >
                {isHi ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="button"
                disabled={!disputeReasonInput.trim()}
                onClick={handleOpenDispute}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs transition shadow-md"
              >
                {isHi ? 'विवाद दर्ज करें (Freeze Escrow)' : 'Confirm Dispute'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
