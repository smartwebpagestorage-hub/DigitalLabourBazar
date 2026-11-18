import React, { useState, useEffect } from 'react';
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
  FileText
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { platformBankingService } from '../../services/platformBankingService';
import { 
  PlatformBankingConfig, 
  PlatformTransaction, 
  TransactionType 
} from '../../../../shared/types/platformBanking';
import { auditService } from '../../services/auditService';

export const PlatformBankingManager: React.FC = () => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();
  const isHi = language === 'hi';

  const [config, setConfig] = useState<PlatformBankingConfig>(platformBankingService.getBankingConfig());
  const [transactions, setTransactions] = useState<PlatformTransaction[]>(platformBankingService.getAllTransactions());
  
  // Local edit states
  const [isEditingInbound, setIsEditingInbound] = useState(false);
  const [inboundForm, setInboundForm] = useState(config.inbound);

  const [isEditingOutbound, setIsEditingOutbound] = useState(false);
  const [outboundForm, setOutboundForm] = useState(config.outbound);

  // Active sub-tab
  const [activeTab, setActiveTab] = useState<'inbound' | 'outbound' | 'gateway' | 'transactions'>('inbound');

  // Transaction filters
  const [txSearchQuery, setTxSearchQuery] = useState('');
  const [txTypeFilter, setTxTypeFilter] = useState<string>('ALL');
  const [txStatusFilter, setTxStatusFilter] = useState<string>('ALL');

  // Copy feedback
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  useEffect(() => {
    const unsub = platformBankingService.subscribe(() => {
      const c = platformBankingService.getBankingConfig();
      setConfig(c);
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
      `Inbound bank account updated: ${inboundForm.bankName} - A/C ${inboundForm.accountNumber}, UPI: ${inboundForm.primaryUpiId}`,
      'Inbound Bank'
    );
    setIsEditingInbound(false);
    setNotification(
      isHi ? 'आवक बैंक खाता व UPI विवरण सफलतापूर्वक अपडेट हुआ!' : 'Inbound bank and UPI details updated successfully!'
    );
    setTimeout(() => setNotification(null), 3500);
  };

  const handleSaveOutbound = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated: PlatformBankingConfig = {
      ...config,
      outbound: outboundForm
    };
    await platformBankingService.updateBankingConfig(updated, currentUser?.email || 'admin');
    await auditService.logAdminAction(
      'UPDATE_PAYOUT_CONFIG',
      'SYSTEM',
      'outbound_bank',
      `Outbound payout account updated: Mode ${outboundForm.payoutMode}, Auto: ${outboundForm.autoPayoutEnabled}, Limit: ₹${outboundForm.dailyDisbursementLimit}`,
      'Outbound Payouts'
    );
    setIsEditingOutbound(false);
    setNotification(
      isHi ? 'जावक निकासी व मजदूरी वितरण खाता अपडेट हुआ!' : 'Outbound disbursement account rules updated successfully!'
    );
    setTimeout(() => setNotification(null), 3500);
  };

  const handleVerifyTx = async (tx: PlatformTransaction, status: 'SUCCESS' | 'FAILED') => {
    await platformBankingService.verifyTransaction(tx.id, currentUser?.email || 'admin', status);
    await auditService.logAdminAction(
      'VERIFY_TRANSACTION',
      'RECEIPT',
      tx.id,
      `Transaction ${tx.invoiceNumber} (${tx.purpose}, ₹${tx.amount}, UTR: ${tx.utrNumber}) marked as ${status}`,
      tx.invoiceNumber
    );
    setNotification(
      isHi 
        ? `ट्रांजेक्शन #${tx.invoiceNumber} (UTR: ${tx.utrNumber}) ${status === 'SUCCESS' ? 'सत्यापित' : 'अस्वीकृत'} किया गया!` 
        : `Transaction #${tx.invoiceNumber} marked as ${status}!`
    );
    setTimeout(() => setNotification(null), 3500);
  };

  // Filtered transactions
  const filteredTransactions = transactions.filter((tx) => {
    if (txSearchQuery) {
      const q = txSearchQuery.toLowerCase();
      const match = 
        tx.invoiceNumber.toLowerCase().includes(q) ||
        tx.payerName.toLowerCase().includes(q) ||
        tx.utrNumber.toLowerCase().includes(q) ||
        tx.purpose.toLowerCase().includes(q);
      if (!match) return false;
    }
    if (txTypeFilter !== 'ALL' && tx.type !== txTypeFilter) return false;
    if (txStatusFilter !== 'ALL' && tx.status !== txStatusFilter) return false;
    return true;
  });

  const totalInbound = transactions
    .filter(t => t.type.startsWith('INBOUND') && t.status === 'SUCCESS')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalOutbound = transactions
    .filter(t => t.type.startsWith('OUTBOUND') && t.status === 'SUCCESS')
    .reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="space-y-6">
      {/* Top Banner & Summary Cards */}
      <div className="bg-gradient-to-r from-blue-900 via-sky-950 to-indigo-950 text-white p-6 rounded-3xl shadow-lg border border-sky-800">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-bold text-sky-300 uppercase tracking-wider">
              <Landmark className="w-4 h-4 text-emerald-400" />
              <span>{isHi ? 'प्लेटफॉर्म आधिकारिक बैंक खाता व UPI पेमेंट गेटवे' : 'Official Platform Banking & UPI Gateway'}</span>
              <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-2 py-0.5 rounded text-[10px]">
                {config.inbound.paymentGateway.isLiveMode ? 'LIVE MODE' : 'TEST / SANDBOX MODE'}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black mt-1">
              {isHi ? 'वित्तीय लेनदेन, आवक-जावक खाता एवं गेटवे नियंत्रण' : 'Treasury, Settlement Accounts & Payment Gateway'}
            </h2>
            <p className="text-xs text-sky-200 mt-1 max-w-2xl leading-relaxed">
              {isHi 
                ? 'यहाँ से वह बैंक खाता और UPI आईडी प्रबंधित करें जहाँ ग्राहकों/ठेकेदारों से भुगतान प्राप्त होगा (आवक) और जहाँ से कामगारों को दैनिक मजदूरी का भुगतान होगा (जावक)।' 
                : 'Configure platform inbound collection bank account, UPI ID & QR code, payment gateways, and outbound worker wage payout engine.'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                const c = platformBankingService.getBankingConfig();
                setConfig(c);
                setTransactions(platformBankingService.getAllTransactions());
              }}
              className="px-3.5 py-2 bg-sky-800/80 hover:bg-sky-700 text-white rounded-xl text-xs font-semibold flex items-center space-x-1.5 transition"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>{isHi ? 'रिफ्रेश' : 'Refresh'}</span>
            </button>
          </div>
        </div>

        {/* 3 Metric Pills */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-5 pt-4 border-t border-sky-800/60">
          <div className="bg-white/10 backdrop-blur-xs p-3.5 rounded-2xl border border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-sky-200 uppercase">
                {isHi ? 'कुल आवक संग्रह (Inflow)' : 'Total Inflow (Collections)'}
              </span>
              <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-emerald-400 mt-1">
              ₹{totalInbound.toLocaleString('en-IN')}
            </p>
            <p className="text-[10px] text-slate-300 mt-0.5">
              {isHi ? 'सदस्यता शुल्क व सत्यापित जॉब्स' : 'Subscriptions, job listings & escrow'}
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-xs p-3.5 rounded-2xl border border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-sky-200 uppercase">
                {isHi ? 'कुल जावक भुगतान (Outflow)' : 'Total Outflow (Disbursements)'}
              </span>
              <ArrowUpRight className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-amber-300 mt-1">
              ₹{totalOutbound.toLocaleString('en-IN')}
            </p>
            <p className="text-[10px] text-slate-300 mt-0.5">
              {isHi ? 'मजदूरों की दैनिक हाजिरी व रिफंड' : 'Worker wages & verified refunds'}
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-xs p-3.5 rounded-2xl border border-white/10">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-sky-200 uppercase">
                {isHi ? 'वर्तमान निकासी कोष शेष' : 'Disbursement Reserve'}
              </span>
              <Landmark className="w-4 h-4 text-sky-300" />
            </div>
            <p className="text-xl sm:text-2xl font-black text-white mt-1">
              ₹{config.outbound.currentBalance.toLocaleString('en-IN')}
            </p>
            <p className="text-[10px] text-slate-300 mt-0.5">
              {isHi ? 'दैनिक सीमा: ₹' + (config.outbound.dailyDisbursementLimit / 100000) + ' लाख' : 'Daily Payout Cap: ₹' + config.outbound.dailyDisbursementLimit}
            </p>
          </div>
        </div>
      </div>

      {notification && (
        <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Sub Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-sky-200 pb-2">
        <button
          onClick={() => setActiveTab('inbound')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition shadow-2xs ${
            activeTab === 'inbound'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-slate-700 hover:bg-sky-50 border border-sky-200'
          }`}
        >
          <ArrowDownLeft className="w-3.5 h-3.5" />
          <span>{isHi ? '📥 आवक खाता व UPI (Inbound)' : '📥 Inbound Bank & UPI'}</span>
        </button>

        <button
          onClick={() => setActiveTab('outbound')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition shadow-2xs ${
            activeTab === 'outbound'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-slate-700 hover:bg-sky-50 border border-sky-200'
          }`}
        >
          <ArrowUpRight className="w-3.5 h-3.5" />
          <span>{isHi ? '📤 जावक मजदूरी वितरण (Outbound)' : '📤 Outbound Wage Payouts'}</span>
        </button>

        <button
          onClick={() => setActiveTab('gateway')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition shadow-2xs ${
            activeTab === 'gateway'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-slate-700 hover:bg-sky-50 border border-sky-200'
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          <span>{isHi ? '⚙️ पेमेंट गेटवे (Razorpay/Cashfree)' : '⚙️ Payment Gateway API'}</span>
        </button>

        <button
          onClick={() => setActiveTab('transactions')}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl text-xs font-bold transition shadow-2xs ${
            activeTab === 'transactions'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-slate-700 hover:bg-sky-50 border border-sky-200'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>{isHi ? '🧾 लेनदेन लेजर व UTR सत्यापन' : '🧾 Transactions Ledger'}</span>
          <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-sky-100 text-blue-900 font-bold">
            {transactions.length}
          </span>
        </button>
      </div>

      {/* ========================================================================= */}
      {/* 1. INBOUND BANK ACCOUNT & UPI QR CONFIGURATION */}
      {/* ========================================================================= */}
      {activeTab === 'inbound' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Account Details & Edit Form */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-sky-200 p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4 border-b pb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-base">
                  {isHi ? 'आधिकारिक भुगतान प्राप्ति बैंक खाता (Inbound Account)' : 'Official Collection Bank Account (Inbound)'}
                </h3>
                <p className="text-xs text-slate-500">
                  {isHi ? 'ग्राहक, ठेकेदार व सदस्य इस खाते व UPI में सीधा भुगतान भेजते हैं।' : 'Where customers and members transfer subscription and job fees.'}
                </p>
              </div>

              {!isEditingInbound ? (
                <button
                  onClick={() => setIsEditingInbound(true)}
                  className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition"
                >
                  {isHi ? 'खाता बदलें / एडिट करें' : 'Edit Account'}
                </button>
              ) : (
                <button
                  onClick={() => {
                    setInboundForm(config.inbound);
                    setIsEditingInbound(false);
                  }}
                  className="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg transition"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
              )}
            </div>

            {!isEditingInbound ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 bg-sky-50/60 rounded-xl border border-sky-200/80">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                    {isHi ? 'खाता धारक का नाम (Beneficiary Name)' : 'Beneficiary Name'}
                  </span>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 text-sm">{config.inbound.accountHolderName}</span>
                    <button
                      onClick={() => handleCopy(config.inbound.accountHolderName, 'holder')}
                      className="text-blue-600 hover:text-blue-800 p-1"
                      title="Copy"
                    >
                      {copiedKey === 'holder' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="p-3.5 bg-sky-50/60 rounded-xl border border-sky-200/80">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                    {isHi ? 'बैंक का नाम व शाखा' : 'Bank Name & Branch'}
                  </span>
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-slate-900 text-sm block">{config.inbound.bankName}</span>
                      <span className="text-[11px] text-slate-600">{config.inbound.branchName}</span>
                    </div>
                  </div>
                </div>

                <div className="p-3.5 bg-sky-50/60 rounded-xl border border-sky-200/80">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                    {isHi ? 'खाता संख्या (Account Number)' : 'Account Number'}
                  </span>
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-slate-900 text-sm">{config.inbound.accountNumber}</span>
                    <button
                      onClick={() => handleCopy(config.inbound.accountNumber, 'acc')}
                      className="text-blue-600 hover:text-blue-800 p-1"
                      title="Copy"
                    >
                      {copiedKey === 'acc' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="p-3.5 bg-sky-50/60 rounded-xl border border-sky-200/80">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                    {isHi ? 'IFSC कोड' : 'IFSC Code'}
                  </span>
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-slate-900 text-sm">{config.inbound.ifscCode}</span>
                    <button
                      onClick={() => handleCopy(config.inbound.ifscCode, 'ifsc')}
                      className="text-blue-600 hover:text-blue-800 p-1"
                      title="Copy"
                    >
                      {copiedKey === 'ifsc' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="p-3.5 bg-sky-50/60 rounded-xl border border-sky-200/80">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                    {isHi ? 'प्राथमिक UPI आईडी (VPA)' : 'Primary Platform UPI ID'}
                  </span>
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-blue-900 text-sm">{config.inbound.primaryUpiId}</span>
                    <button
                      onClick={() => handleCopy(config.inbound.primaryUpiId, 'upi')}
                      className="text-blue-600 hover:text-blue-800 p-1"
                      title="Copy"
                    >
                      {copiedKey === 'upi' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                <div className="p-3.5 bg-sky-50/60 rounded-xl border border-sky-200/80">
                  <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                    {isHi ? 'खाता प्रकार' : 'Account Type'}
                  </span>
                  <span className="font-bold text-slate-800">
                    {config.inbound.accountType === 'CURRENT' ? 'CURRENT ACCOUNT (चालू खाता)' : 'SAVINGS ACCOUNT (बचत खाता)'}
                  </span>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSaveInbound} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {isHi ? 'खाता धारक का नाम *' : 'Beneficiary Account Holder Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={inboundForm.accountHolderName}
                      onChange={(e) => setInboundForm({ ...inboundForm, accountHolderName: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl font-medium focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {isHi ? 'बैंक का नाम *' : 'Bank Name *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={inboundForm.bankName}
                      onChange={(e) => setInboundForm({ ...inboundForm, bankName: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl font-medium focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {isHi ? 'खाता संख्या (A/C No) *' : 'Account Number *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={inboundForm.accountNumber}
                      onChange={(e) => setInboundForm({ ...inboundForm, accountNumber: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl font-mono focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {isHi ? 'IFSC कोड *' : 'IFSC Code *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={inboundForm.ifscCode}
                      onChange={(e) => setInboundForm({ ...inboundForm, ifscCode: e.target.value.toUpperCase() })}
                      className="w-full px-3 py-2 border rounded-xl font-mono uppercase focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {isHi ? 'प्राथमिक UPI आईडी (e.g. labourbazar@hdfcbank) *' : 'Primary UPI ID *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={inboundForm.primaryUpiId}
                      onChange={(e) => setInboundForm({ ...inboundForm, primaryUpiId: e.target.value.toLowerCase() })}
                      className="w-full px-3 py-2 border rounded-xl font-mono text-blue-900 font-bold focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {isHi ? 'शाखा का नाम व पता *' : 'Branch Name & City *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={inboundForm.branchName}
                      onChange={(e) => setInboundForm({ ...inboundForm, branchName: e.target.value })}
                      className="w-full px-3 py-2 border rounded-xl font-medium focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex justify-end space-x-2 pt-2 border-t">
                  <button
                    type="button"
                    onClick={() => setIsEditingInbound(false)}
                    className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
                  >
                    {isHi ? 'रद्द करें' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center space-x-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>{isHi ? 'सहेजें व अपडेट करें' : 'Save Changes'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Right: Live Dynamic UPI QR Code Preview */}
          <div className="bg-gradient-to-b from-sky-50 to-white rounded-2xl border border-sky-200 p-6 shadow-sm flex flex-col items-center justify-between text-center">
            <div className="w-full">
              <span className="text-[10px] font-black uppercase tracking-wider text-blue-900 bg-blue-100 px-2.5 py-1 rounded-full border border-blue-200">
                {isHi ? 'लाइव UPI QR कोड प्रीव्यू' : 'Dynamic UPI QR Code'}
              </span>
              <h4 className="font-black text-slate-900 text-base mt-2">
                {config.inbound.upiMerchantName}
              </h4>
              <p className="text-xs font-mono text-blue-900 font-bold mt-0.5">
                {config.inbound.primaryUpiId}
              </p>

              {/* Render Beautiful Visual UPI QR Code */}
              <div className="my-4 p-3 bg-white rounded-2xl border-2 border-blue-600 shadow-md inline-block">
                <svg className="w-44 h-44" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                  {/* Outer Frame */}
                  <rect width="100" height="100" fill="white" />
                  {/* Top-Left Corner Block */}
                  <rect x="10" y="10" width="24" height="24" rx="3" fill="#1e3a8a" />
                  <rect x="14" y="14" width="16" height="16" fill="white" />
                  <rect x="18" y="18" width="8" height="8" fill="#1e3a8a" />
                  {/* Top-Right Corner Block */}
                  <rect x="66" y="10" width="24" height="24" rx="3" fill="#1e3a8a" />
                  <rect x="70" y="14" width="16" height="16" fill="white" />
                  <rect x="74" y="18" width="8" height="8" fill="#1e3a8a" />
                  {/* Bottom-Left Corner Block */}
                  <rect x="10" y="66" width="24" height="24" rx="3" fill="#1e3a8a" />
                  <rect x="14" y="70" width="16" height="16" fill="white" />
                  <rect x="18" y="74" width="8" height="8" fill="#1e3a8a" />
                  {/* Pattern Dots */}
                  <rect x="38" y="12" width="6" height="6" fill="#0f172a" />
                  <rect x="48" y="12" width="6" height="6" fill="#0f172a" />
                  <rect x="38" y="24" width="6" height="6" fill="#0f172a" />
                  <rect x="52" y="24" width="8" height="8" fill="#0f172a" />
                  <rect x="12" y="42" width="6" height="6" fill="#0f172a" />
                  <rect x="22" y="46" width="6" height="6" fill="#0f172a" />
                  <rect x="34" y="38" width="8" height="8" fill="#2563eb" />
                  <rect x="46" y="38" width="8" height="8" fill="#0f172a" />
                  <rect x="60" y="38" width="6" height="6" fill="#0f172a" />
                  <rect x="74" y="42" width="8" height="6" fill="#0f172a" />
                  <rect x="38" y="52" width="6" height="6" fill="#0f172a" />
                  <rect x="48" y="52" width="6" height="6" fill="#2563eb" />
                  <rect x="60" y="52" width="6" height="6" fill="#0f172a" />
                  <rect x="74" y="56" width="6" height="6" fill="#0f172a" />
                  <rect x="40" y="68" width="6" height="6" fill="#0f172a" />
                  <rect x="52" y="68" width="6" height="6" fill="#0f172a" />
                  <rect x="66" y="68" width="8" height="8" fill="#0f172a" />
                  <rect x="78" y="68" width="6" height="6" fill="#0f172a" />
                  <rect x="40" y="80" width="8" height="8" fill="#0f172a" />
                  <rect x="54" y="80" width="6" height="6" fill="#2563eb" />
                  <rect x="68" y="80" width="6" height="6" fill="#0f172a" />
                  <rect x="80" y="80" width="6" height="6" fill="#0f172a" />
                  {/* Center Rupee Badge */}
                  <circle cx="50" cy="50" r="10" fill="#2563eb" />
                  <text x="50" y="54" fill="white" fontSize="11" fontWeight="bold" textAnchor="middle">₹</text>
                </svg>
              </div>

              <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-slate-600">
                <span>GPay</span>
                <span>•</span>
                <span>PhonePe</span>
                <span>•</span>
                <span>Paytm</span>
                <span>•</span>
                <span>BHIM</span>
                <span>•</span>
                <span>Cred</span>
              </div>
            </div>

            <div className="w-full mt-4 pt-3 border-t border-sky-100">
              <button
                onClick={() => handleCopy(config.inbound.primaryUpiId, 'qr_upi')}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5"
              >
                {copiedKey === 'qr_upi' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{isHi ? 'UPI आईडी कॉपी करें' : 'Copy Official UPI ID'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 2. OUTBOUND PAYOUT ACCOUNT & AUTOMATED WAGE DISTRIBUTION RULES */}
      {/* ========================================================================= */}
      {activeTab === 'outbound' && (
        <div className="bg-white rounded-2xl border border-sky-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b pb-3">
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                {isHi ? 'जावक मजदूरी व रिफंड वितरण खाता (Disbursement Account)' : 'Outbound Wage Payout & Settlement Account'}
              </h3>
              <p className="text-xs text-slate-500">
                {isHi ? 'मजदूरों की दैनिक हाजिरी का भुगतान और ग्राहकों को रिफंड इस खाते से ट्रांसफर होता है।' : 'Account used for releasing automated daily wages to workers and refunds.'}
              </p>
            </div>

            {!isEditingOutbound ? (
              <button
                onClick={() => setIsEditingOutbound(true)}
                className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition"
              >
                {isHi ? 'निकासी नियम बदलें' : 'Edit Payout Rules'}
              </button>
            ) : (
              <button
                onClick={() => {
                  setOutboundForm(config.outbound);
                  setIsEditingOutbound(false);
                }}
                className="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-lg transition"
              >
                {isHi ? 'रद्द करें' : 'Cancel'}
              </button>
            )}
          </div>

          {!isEditingOutbound ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-4 bg-sky-50/60 rounded-xl border border-sky-200/80">
                <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                  {isHi ? 'निकासी बैंक व खाता' : 'Disbursement Bank & A/C'}
                </span>
                <span className="font-bold text-slate-900 text-sm block">{config.outbound.disbursementBankName}</span>
                <span className="font-mono text-slate-700 text-xs mt-0.5 block">A/C: {config.outbound.disbursementAccountNumber}</span>
                <span className="font-mono text-[11px] text-slate-500">IFSC: {config.outbound.disbursementIfsc}</span>
              </div>

              <div className="p-4 bg-sky-50/60 rounded-xl border border-sky-200/80">
                <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                  {isHi ? 'भुगतान माध्यम (Payout Mode)' : 'Payout Mode'}
                </span>
                <span className="font-bold text-emerald-800 text-sm block">{config.outbound.payoutMode} (Instant 24x7)</span>
                <span className="text-[11px] text-slate-600 mt-1 block">
                  {config.outbound.autoPayoutEnabled 
                    ? (isHi ? '✅ ऑटोमेटिक मजदूरी रिलीज चालू' : '✅ Auto-Payout Active')
                    : (isHi ? '⏸️ केवल सुपर एडमिन मंजूरी के बाद' : '⏸️ Manual Admin Approval')}
                </span>
              </div>

              <div className="p-4 bg-sky-50/60 rounded-xl border border-sky-200/80">
                <span className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                  {isHi ? 'दैनिक सुरक्षा सीमा (Daily Limit)' : 'Daily Security Cap'}
                </span>
                <span className="font-bold text-slate-900 text-base block">
                  ₹{config.outbound.dailyDisbursementLimit.toLocaleString('en-IN')}
                </span>
                <span className="text-[11px] text-slate-500 mt-0.5 block">
                  {isHi ? 'अतिरिक्त सुरक्षा के लिए प्रतिदिन की अधिकतम सीमा' : 'Maximum cumulative payouts permitted per day'}
                </span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSaveOutbound} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {isHi ? 'निकासी बैंक का नाम *' : 'Disbursement Bank Name *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={outboundForm.disbursementBankName}
                    onChange={(e) => setOutboundForm({ ...outboundForm, disbursementBankName: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl font-medium focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {isHi ? 'निकासी खाता संख्या *' : 'Disbursement Account Number *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={outboundForm.disbursementAccountNumber}
                    onChange={(e) => setOutboundForm({ ...outboundForm, disbursementAccountNumber: e.target.value })}
                    className="w-full px-3 py-2 border rounded-xl font-mono focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {isHi ? 'IFSC कोड *' : 'Disbursement IFSC Code *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={outboundForm.disbursementIfsc}
                    onChange={(e) => setOutboundForm({ ...outboundForm, disbursementIfsc: e.target.value.toUpperCase() })}
                    className="w-full px-3 py-2 border rounded-xl font-mono uppercase focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {isHi ? 'भुगतान मोड (Payout Mechanism)' : 'Payout Mechanism'}
                  </label>
                  <select
                    value={outboundForm.payoutMode}
                    onChange={(e) => setOutboundForm({ ...outboundForm, payoutMode: e.target.value as any })}
                    className="w-full px-3 py-2 border rounded-xl font-medium focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="IMPS">IMPS (तत्काल बैंक ट्रांसफर 24x7)</option>
                    <option value="UPI">UPI Payouts (तत्काल VPA पर)</option>
                    <option value="NEFT">NEFT (बैंकिंग समय में)</option>
                    <option value="MANUAL_OFFLINE">MANUAL / OFFLINE CHEQUE</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {isHi ? 'दैनिक भुगतान सीमा (INR) *' : 'Daily Disbursement Cap (INR) *'}
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={outboundForm.dailyDisbursementLimit}
                    onChange={(e) => setOutboundForm({ ...outboundForm, dailyDisbursementLimit: Number(e.target.value) })}
                    className="w-full px-3 py-2 border rounded-xl font-medium focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center space-x-2 pt-6">
                  <input
                    type="checkbox"
                    id="autoPayoutToggle"
                    checked={outboundForm.autoPayoutEnabled}
                    onChange={(e) => setOutboundForm({ ...outboundForm, autoPayoutEnabled: e.target.checked })}
                    className="w-4 h-4 text-blue-600 rounded"
                  />
                  <label htmlFor="autoPayoutToggle" className="text-xs font-bold text-slate-800">
                    {isHi ? 'दैनिक हाजिरी स्वीकृति पर ऑटो-मजदूरी रिलीज सक्षम करें' : 'Enable automated wage release on attendance approval'}
                  </label>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t">
                <button
                  type="button"
                  onClick={() => setIsEditingOutbound(false)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-sm flex items-center space-x-1.5"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{isHi ? 'निकासी नियम सहेजें' : 'Save Payout Rules'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* 3. PAYMENT GATEWAY API INTEGRATION SETTINGS */}
      {/* ========================================================================= */}
      {activeTab === 'gateway' && (
        <div className="bg-white rounded-2xl border border-sky-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4 border-b pb-3">
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                {isHi ? 'पेमेंट गेटवे इंटीग्रेशन व API क्रेडेंशियल्स' : 'Online Payment Gateway API Integration'}
              </h3>
              <p className="text-xs text-slate-500">
                {isHi ? 'क्रेडिट/डेबिट कार्ड, नेट बैंकिंग व यूपीआई ऑटो-पे के लिए गेटवे सेटिंग्स।' : 'Configure Razorpay, Cashfree or PayU merchant credentials.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 bg-sky-50/60 rounded-xl border border-sky-200/80 space-y-2">
              <span className="text-[11px] font-semibold text-slate-500 uppercase block">
                {isHi ? 'सक्रिय गेटवे प्रदाता' : 'Gateway Provider'}
              </span>
              <span className="font-bold text-blue-900 text-base block">{config.inbound.paymentGateway.provider}</span>
              <p className="text-[11px] text-slate-600">
                {isHi ? 'भारत का अग्रणी पेमेंट गेटवे - क्रेडिट कार्ड, डेबिट कार्ड व 50+ बैंकों से नेट बैंकिंग।' : 'Supports Cards, Netbanking, UPI Apps & Wallets.'}
              </p>
            </div>

            <div className="p-4 bg-sky-50/60 rounded-xl border border-sky-200/80 space-y-2">
              <span className="text-[11px] font-semibold text-slate-500 uppercase block">
                {isHi ? 'गेटवे स्थिति व मोड' : 'Environment Mode'}
              </span>
              <span className={`px-2.5 py-1 rounded-full font-bold text-xs inline-block ${
                config.inbound.paymentGateway.isLiveMode 
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  : 'bg-amber-100 text-amber-900 border border-amber-300'
              }`}>
                {config.inbound.paymentGateway.isLiveMode ? '🟢 LIVE PRODUCTION' : '🟡 TEST / SANDBOX'}
              </span>
              <p className="text-[11px] text-slate-600">
                {config.inbound.paymentGateway.isLiveMode 
                  ? (isHi ? 'वास्तविक बैंक खातों से वास्तविक पैसे काटे जाएंगे।' : 'Real money will be transacted.')
                  : (isHi ? 'परीक्षण मोड: डमी कार्ड्स और टेस्ट यूपीआई सक्रिय है।' : 'Test transactions with zero financial risk.')}
              </p>
            </div>

            <div className="sm:col-span-2 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <span className="font-bold text-slate-900 text-sm block">
                {isHi ? 'API कुंजी विवरण (API Keys)' : 'API Key Identifiers'}
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <span className="text-[11px] text-slate-500 block">Key ID:</span>
                  <span className="font-mono font-bold text-slate-800 text-xs block">{config.inbound.paymentGateway.keyId}</span>
                </div>
                <div>
                  <span className="text-[11px] text-slate-500 block">Key Secret:</span>
                  <span className="font-mono text-slate-500 text-xs block">••••••••••••••••••••••••</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 4. TRANSACTION AUDIT LEDGER & UTR VERIFICATION */}
      {/* ========================================================================= */}
      {activeTab === 'transactions' && (
        <div className="bg-white rounded-2xl border border-sky-200 p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-3">
            <div>
              <h3 className="font-bold text-slate-900 text-base">
                {isHi ? 'मास्टर लेनदेन लेजर व UTR सत्यापन' : 'Platform Transaction Ledger & UTR Verification'}
              </h3>
              <p className="text-xs text-slate-500">
                {isHi ? 'सभी आवक सदस्यताएं, जॉब फीस, व जावक मजदूरी भुगतान की सूची।' : 'Comprehensive log of all inbound subscription fees and outbound wage payouts.'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input
                  type="text"
                  value={txSearchQuery}
                  onChange={(e) => setTxSearchQuery(e.target.value)}
                  placeholder={isHi ? 'रसीद #, नाम या UTR खोजें...' : 'Search Invoice, UTR, Name...'}
                  className="pl-8 pr-3 py-1.5 text-xs border rounded-xl w-48 focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <select
                value={txTypeFilter}
                onChange={(e) => setTxTypeFilter(e.target.value)}
                className="text-xs border rounded-xl px-2.5 py-1.5 bg-white font-medium"
              >
                <option value="ALL">{isHi ? 'सभी प्रकार (All Types)' : 'All Types'}</option>
                <option value="INBOUND_SUBSCRIPTION">{isHi ? '📥 सदस्यता (Subscriptions)' : 'Subscriptions'}</option>
                <option value="INBOUND_JOB_FEE">{isHi ? '📥 जॉब फीस (Job Fees)' : 'Job Fees'}</option>
                <option value="OUTBOUND_WAGE_PAYOUT">{isHi ? '📤 मजदूरी भुगतान (Wages)' : 'Wage Payouts'}</option>
                <option value="OUTBOUND_REFUND">{isHi ? '📤 रिफंड (Refunds)' : 'Refunds'}</option>
              </select>

              <select
                value={txStatusFilter}
                onChange={(e) => setTxStatusFilter(e.target.value)}
                className="text-xs border rounded-xl px-2.5 py-1.5 bg-white font-medium"
              >
                <option value="ALL">{isHi ? 'सभी स्थिति' : 'All Status'}</option>
                <option value="SUCCESS">{isHi ? 'सफल (Success)' : 'Success'}</option>
                <option value="PENDING_VERIFICATION">{isHi ? 'सत्यापन लंबित (Pending)' : 'Pending'}</option>
                <option value="FAILED">{isHi ? 'असफल (Failed)' : 'Failed'}</option>
              </select>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-sky-50/80 text-blue-950 font-bold border-b border-sky-200">
                <tr>
                  <th className="py-2.5 px-3">{isHi ? 'रसीद संख्या' : 'Invoice #'}</th>
                  <th className="py-2.5 px-3">{isHi ? 'प्रकार व उद्देश्य' : 'Type & Purpose'}</th>
                  <th className="py-2.5 px-3">{isHi ? 'राशि (GST सहित)' : 'Amount'}</th>
                  <th className="py-2.5 px-3">{isHi ? 'भुगतानकर्ता / प्राप्तकर्ता' : 'Party'}</th>
                  <th className="py-2.5 px-3">{isHi ? 'माध्यम व UTR' : 'Method & UTR'}</th>
                  <th className="py-2.5 px-3">{isHi ? 'स्थिति' : 'Status'}</th>
                  <th className="py-2.5 px-3 text-right">{isHi ? 'कार्रवाई' : 'Action'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-sky-50/40 transition">
                    <td className="py-3 px-3 font-mono font-bold text-slate-800">
                      {tx.invoiceNumber}
                      <span className="text-[10px] text-slate-400 block font-sans">
                        {new Date(tx.createdAt).toLocaleDateString('en-IN')}
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold inline-block mb-0.5 ${
                        tx.type.startsWith('INBOUND') 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : 'bg-amber-100 text-amber-900'
                      }`}>
                        {tx.type.startsWith('INBOUND') ? '📥 INBOUND' : '📤 OUTBOUND'}
                      </span>
                      <p className="font-semibold text-slate-800">{tx.purpose}</p>
                    </td>

                    <td className="py-3 px-3 font-mono font-black text-slate-900 text-sm">
                      ₹{tx.amount.toLocaleString('en-IN')}
                      {tx.gstAmount > 0 && (
                        <span className="text-[10px] font-normal text-slate-400 block">
                          (GST: ₹{tx.gstAmount})
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      <span className="font-bold text-slate-900 block">{tx.payerName}</span>
                      <span className="text-[11px] text-slate-500 font-mono">{tx.payerMobile}</span>
                      {tx.payeeName && (
                        <span className="text-[10px] text-blue-700 block">
                          → {tx.payeeName}
                        </span>
                      )}
                    </td>

                    <td className="py-3 px-3">
                      <span className="text-[11px] font-bold text-slate-700 block">
                        {tx.paymentMethod}
                      </span>
                      <span className="font-mono text-[11px] text-blue-900 bg-sky-100 px-1.5 py-0.5 rounded">
                        UTR: {tx.utrNumber}
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                        tx.status === 'SUCCESS' 
                          ? 'bg-emerald-100 text-emerald-800'
                          : tx.status === 'PENDING_VERIFICATION'
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-rose-100 text-rose-800'
                      }`}>
                        {tx.status}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-right">
                      {tx.status === 'PENDING_VERIFICATION' ? (
                        <div className="flex items-center justify-end space-x-1">
                          <button
                            onClick={() => handleVerifyTx(tx, 'SUCCESS')}
                            className="px-2 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded text-[10px] font-bold"
                          >
                            {isHi ? 'स्वीकारें' : 'Approve'}
                          </button>
                          <button
                            onClick={() => handleVerifyTx(tx, 'FAILED')}
                            className="px-2 py-1 bg-rose-600 hover:bg-rose-700 text-white rounded text-[10px] font-bold"
                          >
                            {isHi ? 'अस्वीकार' : 'Reject'}
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-400">
                          {isHi ? 'सत्यापित' : 'Audited'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredTransactions.length === 0 && (
              <div className="text-center py-8 text-xs text-slate-500">
                {isHi ? 'कोई ट्रांजेक्शन नहीं मिला।' : 'No transactions found matching your criteria.'}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

