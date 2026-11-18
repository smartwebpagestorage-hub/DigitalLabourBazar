import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  TrendingDown, 
  FileSpreadsheet, 
  Settings, 
  ToggleLeft, 
  ToggleRight, 
  ShieldCheck, 
  Users, 
  Building, 
  Plus, 
  Calendar, 
  CreditCard,
  CheckCircle2,
  AlertTriangle,
  Receipt,
  Server,
  MessageSquare
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { monetizationService } from '../../services/monetizationService';
import { 
  MonetizationSettings, 
  OwnerFinancialSummary, 
  FinancialRecord,
  RevenueSource,
  ExpenseCategory
} from '../../../../shared/types/monetization';

export const OwnerFinancialDashboard: React.FC = () => {
  const { language } = useLanguage();

  const [settings, setSettings] = useState<MonetizationSettings>(monetizationService.getSettings());
  const [summary, setSummary] = useState<OwnerFinancialSummary>(monetizationService.getFinancialSummary());
  const [records, setRecords] = useState<FinancialRecord[]>(monetizationService.getFinancialRecords());
  
  const [notification, setNotification] = useState<string | null>(null);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [isRevenueModalOpen, setIsRevenueModalOpen] = useState(false);

  // Form states
  const [expCategory, setExpCategory] = useState<ExpenseCategory>('MARKETING_FARIDABAD');
  const [expDesc, setExpDesc] = useState('');
  const [expAmount, setExpAmount] = useState(1500);

  const [revSource, setRevSource] = useState<RevenueSource>('ADVERTISEMENT');
  const [revDesc, setRevDesc] = useState('');
  const [revAmount, setRevAmount] = useState(3000);

  const refreshData = () => {
    setSettings(monetizationService.getSettings());
    setSummary(monetizationService.getFinancialSummary());
    setRecords(monetizationService.getFinancialRecords());
  };

  useEffect(() => {
    refreshData();
    const unsub = monetizationService.subscribe(refreshData);
    return () => unsub();
  }, []);

  const handleToggleMode = () => {
    const nextMode = monetizationService.toggleMonetizationMode();
    setNotification(
      language === 'hi'
        ? `प्लेटफ़ॉर्म मोड बदलकर '${nextMode === 'FREE_LAUNCH_MODE' ? '100% मुफ्त लॉन्च मोड' : 'सक्रिय मुद्रीकरण मोड'}' कर दिया गया है।`
        : `Platform mode switched to '${nextMode === 'FREE_LAUNCH_MODE' ? '100% Free Launch Mode' : 'Monetization Active'}'.`
    );
    setTimeout(() => setNotification(null), 4000);
  };

  const handleAddExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expDesc || expAmount <= 0) return;

    monetizationService.recordExpense({
      category: expCategory,
      description: expDesc,
      amount: expAmount
    });

    setIsExpenseModalOpen(false);
    setExpDesc('');
    setNotification(
      language === 'hi' 
        ? `₹${expAmount} का प्लेटफ़ॉर्म खर्च सफलतापूर्वक दर्ज हुआ!` 
        : `Operational expense of ₹${expAmount} logged successfully!`
    );
    setTimeout(() => setNotification(null), 3000);
  };

  const handleAddRevenue = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revDesc || revAmount <= 0) return;

    monetizationService.recordRevenue({
      source: revSource,
      description: revDesc,
      amount: revAmount
    });

    setIsRevenueModalOpen(false);
    setRevDesc('');
    setNotification(
      language === 'hi' 
        ? `₹${revAmount} की आय (18% GST गणना सहित) दर्ज हुई!` 
        : `Revenue of ₹${revAmount} (with 18% GST) logged successfully!`
    );
    setTimeout(() => setNotification(null), 3000);
  };

  const handleExportCSV = () => {
    const csvContent = monetizationService.exportFinancialCSV();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `SmartKaam_Owner_Financial_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const isFreeLaunch = settings.mode === 'FREE_LAUNCH_MODE';

  return (
    <div className="space-y-6">
      {/* Top Banner & Super Admin Controls */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 p-6 rounded-2xl text-white shadow-xl flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 text-xs font-semibold mb-2">
            <Settings className="w-3.5 h-3.5 text-indigo-400" />
            <span>{language === 'hi' ? 'सुपर एडमिन व मालिक वित्तीय नियंत्रण' : 'Super Admin & Owner Financial Portal'}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100">
            {language === 'hi' ? 'प्लेटफ़ॉर्म मुद्रीकरण, GST व लाभ-हानि खाता (P&L)' : 'Platform Monetization, GST & Financial P&L'}
          </h1>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            {language === 'hi'
              ? 'फरीदाबाद हब और हरियाणा राज्य आधारित डिजिटल सेवा कर (18% GST) व मुद्रीकरण स्विच नियंत्रण।'
              : 'Faridabad Hub launch controls, 18% GST compliant digital accounting, and dynamic revenue toggles.'}
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Master Mode Toggle Button */}
          <button
            onClick={handleToggleMode}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition shadow-lg ${
              isFreeLaunch
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/30'
                : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/30'
            }`}
          >
            {isFreeLaunch ? <ToggleLeft className="w-5 h-5" /> : <ToggleRight className="w-5 h-5" />}
            <span>
              {isFreeLaunch
                ? (language === 'hi' ? 'मोड: 100% मुफ्त लॉन्च' : 'Mode: 100% Free Launch')
                : (language === 'hi' ? 'मोड: सशुल्क मुद्रीकरण' : 'Mode: Paid Monetization')}
            </span>
          </button>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-semibold transition"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-400" />
            <span>{language === 'hi' ? 'वित्तीय रिपोर्ट (CSV)' : 'Export P&L (CSV)'}</span>
          </button>
        </div>
      </div>

      {notification && (
        <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Monetization Mode Status Banner */}
      <div className={`p-4 rounded-xl border flex items-center justify-between text-xs font-semibold ${
        isFreeLaunch
          ? 'bg-emerald-50 text-emerald-900 border-emerald-200'
          : 'bg-amber-50 text-amber-900 border-amber-200'
      }`}>
        <div className="flex items-center gap-2">
          {isFreeLaunch ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertTriangle className="w-4 h-4 text-amber-600" />}
          <span>
            {isFreeLaunch
              ? (language === 'hi'
                  ? 'वर्तमान में फ़रीदाबाद लॉन्च रणनीति सक्रिय है: किसी भी मजदूर या ठेकेदार से कोई शुल्क नहीं लिया जा रहा है (0% कमीशन, असीमित बोलियां)।'
                  : 'Currently Faridabad Launch Strategy is active: No fees charged to any worker or contractor (0% commission, unlimited bids).')
              : (language === 'hi'
                  ? 'सशुल्क मुद्रीकरण सक्रिय है: सब्सक्रिप्शन सीमाएं, प्रोफाइल बूस्ट (₹19/दिन) और GST चालान लागू हैं।'
                  : 'Paid Monetization is active: Plan limits, profile boosts (₹19/day), and GST billing are enabled.')}
          </span>
        </div>
        <span className="font-mono font-bold bg-white px-2 py-0.5 rounded border border-slate-200">
          GST 18% (CGST 9% + SGST 9%)
        </span>
      </div>

      {/* KPI Financial Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-slate-500 text-xs mb-1">
            {language === 'hi' ? 'कुल सकल राजस्व' : 'Gross Revenue'}
          </div>
          <div className="text-xl font-bold text-slate-900">
            ₹{summary.totalGrossRevenue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">सब्सक्रिप्शन व विज्ञापन</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-slate-500 text-xs mb-1">
            {language === 'hi' ? 'कुल GST (18%)' : 'GST Collected'}
          </div>
          <div className="text-xl font-bold text-blue-700">
            ₹{summary.totalGstCollected.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">हरियाणा राज्य व केंद्र देय</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-slate-500 text-xs mb-1">
            {language === 'hi' ? 'शुद्ध प्लेटफ़ॉर्म आय' : 'Net Revenue'}
          </div>
          <div className="text-xl font-bold text-indigo-700">
            ₹{summary.totalNetRevenue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">कर कटौती पश्चात</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="text-slate-500 text-xs mb-1">
            {language === 'hi' ? 'प्लेटफ़ॉर्म संचालन खर्च' : 'Platform Expenses'}
          </div>
          <div className="text-xl font-bold text-rose-700">
            ₹{summary.totalExpenses.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">क्लाउड, एसएमएस, प्रचार</div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm col-span-2 lg:col-span-1">
          <div className="text-slate-500 text-xs mb-1">
            {language === 'hi' ? 'शुद्ध लाभ / हानि (P&L)' : 'Net Profit / Loss'}
          </div>
          <div className={`text-xl font-extrabold ${summary.netProfit >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
            ₹{summary.netProfit.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-slate-400 mt-1">मार्च 2026 चालू माह</div>
        </div>
      </div>

      {/* Revenue & Expense Breakdown Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Revenue Breakdown */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              <h3 className="text-sm font-bold text-slate-900">
                {language === 'hi' ? 'राजस्व स्रोत विश्लेषण' : 'Revenue by Stream'}
              </h3>
            </div>
            <button
              onClick={() => setIsRevenueModalOpen(true)}
              className="text-xs font-semibold text-emerald-700 hover:underline flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? '+ आय जोड़ें' : '+ Record Revenue'}</span>
            </button>
          </div>

          <div className="space-y-3">
            {Object.entries(summary.revenueBySource).map(([source, amt]) => {
              const pct = summary.totalGrossRevenue > 0 ? Math.round((amt / summary.totalGrossRevenue) * 100) : 0;
              return (
                <div key={source} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700">{source.replace(/_/g, ' ')}</span>
                    <span className="font-mono font-bold text-slate-900">₹{amt.toLocaleString('en-IN')} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${pct}%` }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Expenses Breakdown */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <TrendingDown className="w-4 h-4 text-rose-600" />
              <h3 className="text-sm font-bold text-slate-900">
                {language === 'hi' ? 'प्लेटफ़ॉर्म परिचालन खर्च' : 'Platform Expenses by Category'}
              </h3>
            </div>
            <button
              onClick={() => setIsExpenseModalOpen(true)}
              className="text-xs font-semibold text-rose-700 hover:underline flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? '+ खर्च जोड़ें' : '+ Record Expense'}</span>
            </button>
          </div>

          <div className="space-y-3">
            {Object.entries(summary.expensesByCategory).map(([cat, amt]) => {
              const pct = summary.totalExpenses > 0 ? Math.round((amt / summary.totalExpenses) * 100) : 0;
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-700">{cat.replace(/_/g, ' ')}</span>
                    <span className="font-mono font-bold text-slate-900">₹{amt.toLocaleString('en-IN')} ({pct}%)</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div className="bg-rose-500 h-2 rounded-full" style={{ width: `${pct}%` }}></div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Financial Records Ledger Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-slate-700" />
            <h3 className="text-sm font-bold text-slate-900">
              {language === 'hi' ? 'मालिक वित्तीय बहीखाता (Transactions Ledger)' : 'Master Financial Transactions Ledger'}
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            {records.length} {language === 'hi' ? 'प्रविष्टियां' : 'Records'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">{language === 'hi' ? 'लेन-देन ID' : 'Txn ID'}</th>
                <th className="py-3 px-3">{language === 'hi' ? 'दिनांक' : 'Date'}</th>
                <th className="py-3 px-3">{language === 'hi' ? 'प्रकार' : 'Type'}</th>
                <th className="py-3 px-3">{language === 'hi' ? 'श्रेणी / स्रोत' : 'Category'}</th>
                <th className="py-3 px-3">{language === 'hi' ? 'विवरण' : 'Description'}</th>
                <th className="py-3 px-3 text-right">{language === 'hi' ? 'सकल (₹)' : 'Gross (₹)'}</th>
                <th className="py-3 px-3 text-right">{language === 'hi' ? 'GST 18%' : 'GST (₹)'}</th>
                <th className="py-3 px-4 text-right">{language === 'hi' ? 'शुद्ध (Net ₹)' : 'Net (₹)'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {records.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/80 transition">
                  <td className="py-3 px-4 font-mono font-bold text-slate-800">{r.id}</td>
                  <td className="py-3 px-3 text-slate-500">{r.date}</td>
                  <td className="py-3 px-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      r.type === 'REVENUE' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {r.type}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-semibold text-slate-700">
                    {r.sourceOrCategory.replace(/_/g, ' ')}
                  </td>
                  <td className="py-3 px-3 max-w-xs truncate text-slate-600">
                    {r.description}
                  </td>
                  <td className="py-3 px-3 text-right font-bold text-slate-900">
                    ₹{r.amount.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 text-right text-blue-700 font-medium">
                    {r.gstAmount > 0 ? `₹${r.gstAmount.toLocaleString('en-IN')}` : '-'}
                  </td>
                  <td className="py-3 px-4 text-right font-extrabold text-slate-900">
                    ₹{r.netAmount.toLocaleString('en-IN')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Record Operational Expense */}
      {isExpenseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {language === 'hi' ? 'प्लेटफ़ॉर्म परिचालन खर्च दर्ज करें' : 'Record Platform Operational Expense'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              सर्वर, एसएमएस गेटवे, मैप्स एपीआई या फरीदाबाद स्थानीय विपणन खर्च दर्ज करें।
            </p>

            <form onSubmit={handleAddExpense} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">श्रेणी</label>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value as ExpenseCategory)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                >
                  <option value="SERVER_INFRA">Server &amp; Firebase Cloud Infra</option>
                  <option value="SMS_OTP">SMS Gateway &amp; OTP Costs</option>
                  <option value="MAPS_API">Google Maps / Geocoding API</option>
                  <option value="MARKETING_FARIDABAD">Local Marketing (Faridabad Chowks &amp; Standees)</option>
                  <option value="STAFF_OPERATIONS">Staff Operations &amp; Support</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">विवरण</label>
                <input
                  type="text"
                  placeholder="e.g. Firebase Blaze plan billing for March"
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">राशि (₹)</label>
                <input
                  type="number"
                  min="1"
                  value={expAmount}
                  onChange={(e) => setExpAmount(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 text-sm font-bold border border-slate-300 rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsExpenseModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs"
                >
                  खर्च सुरक्षित करें
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Record Revenue */}
      {isRevenueModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {language === 'hi' ? 'प्लेटफ़ॉर्म आय दर्ज करें' : 'Record Platform Revenue'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              18% GST (9% CGST + 9% SGST) स्वचालित रूप से काटा और दर्ज किया जाएगा।
            </p>

            <form onSubmit={handleAddRevenue} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">आय स्रोत</label>
                <select
                  value={revSource}
                  onChange={(e) => setRevSource(e.target.value as RevenueSource)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                >
                  <option value="SUBSCRIPTION">Paid Subscription Plan</option>
                  <option value="FEATURED_LISTING">Featured Search Listing</option>
                  <option value="ADVERTISEMENT">Material Dealer Banner Ad</option>
                  <option value="VERIFICATION_BADGE">Physical Site Verification Badge</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">विवरण</label>
                <input
                  type="text"
                  placeholder="e.g. UltraTech Cement Dealer Banner Ad"
                  value={revDesc}
                  onChange={(e) => setRevDesc(e.target.value)}
                  required
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">सकल राशि (Gross ₹)</label>
                <input
                  type="number"
                  min="1"
                  value={revAmount}
                  onChange={(e) => setRevAmount(Number(e.target.value))}
                  required
                  className="w-full px-3 py-2 text-sm font-bold border border-slate-300 rounded-xl"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsRevenueModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600"
                >
                  रद्द करें
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs"
                >
                  आय दर्ज करें
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

