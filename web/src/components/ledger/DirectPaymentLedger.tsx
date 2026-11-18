import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  IndianRupee, 
  Receipt, 
  Plus, 
  Printer, 
  CheckCircle2, 
  ShieldCheck, 
  FileText, 
  AlertCircle,
  Building,
  Calendar,
  Search,
  ExternalLink
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { ledgerService } from '../../services/ledgerService';
import { 
  DirectPaymentReceipt, 
  FinancialExpenseSummary, 
  PaymentMode 
} from '../../../../shared/types/ledger';

interface DirectPaymentLedgerProps {
  agreementId?: string;
  onNavigateToAttendance?: () => void;
}

export const DirectPaymentLedger: React.FC<DirectPaymentLedgerProps> = ({
  agreementId = 'agr_faridabad_01',
  onNavigateToAttendance
}) => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();

  const [receipts, setReceipts] = useState<DirectPaymentReceipt[]>([]);
  const [expenseSummary, setExpenseSummary] = useState<FinancialExpenseSummary>({
    totalLabourPaid: 0,
    totalAdvancePaid: 0,
    totalMaterialPaid: 0,
    totalEquipmentPaid: 0,
    grandTotalSpent: 0
  });

  const [isRecordModalOpen, setIsRecordModalOpen] = useState<boolean>(false);
  const [activeVoucher, setActiveVoucher] = useState<DirectPaymentReceipt | null>(null);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [notification, setNotification] = useState<string | null>(null);

  // New payment form state
  const [payeeName, setPayeeName] = useState<string>('');
  const [payeeRole, setPayeeRole] = useState<string>('Mason / Mistri');
  const [amount, setAmount] = useState<number>(1000);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('DIRECT_UPI');
  const [transactionRef, setTransactionRef] = useState<string>('');
  const [purpose, setPurpose] = useState<string>('');
  const [receiptDate, setReceiptDate] = useState<string>(new Date().toISOString().split('T')[0]);

  const refreshData = () => {
    const list = ledgerService.getPaymentReceipts(agreementId);
    setReceipts(list);
    const summary = ledgerService.getFinancialExpenseSummary(agreementId);
    setExpenseSummary(summary);
  };

  useEffect(() => {
    refreshData();
    const unsub = ledgerService.subscribe(refreshData);
    return () => unsub();
  }, [agreementId]);

  const handleRecordPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payeeName.trim() || amount <= 0) return;

    const newReceipt = ledgerService.recordDirectPayment({
      agreementId,
      customerId: currentUser?.id || 'usr_customer_1',
      customerName: currentUser?.fullName || (language === 'hi' ? 'साइट मालिक' : 'Site Owner'),
      workerId: `wkr_${Date.now()}`,
      workerName: payeeName.trim(),
      workerRole: payeeRole,
      amount,
      paymentMode,
      transactionReference: transactionRef || (paymentMode === 'CASH' ? 'CASH-SETTLE-VOUCHER' : 'UPI/UTR-DIRECT'),
      purpose: purpose.trim() || (language === 'hi' ? 'साइट मजदूरी भुगतान' : 'Site wage settlement'),
      receiptDate
    });

    setIsRecordModalOpen(false);
    setActiveVoucher(newReceipt);
    setPayeeName('');
    setTransactionRef('');
    setPurpose('');
    setNotification(
      language === 'hi' 
        ? `सीधा भुगतान ₹${amount} दर्ज हुआ! रसीद सं: ${newReceipt.receiptNumber}`
        : `Payment of ₹${amount} recorded! Receipt: ${newReceipt.receiptNumber}`
    );
    setTimeout(() => setNotification(null), 4000);
  };

  const filteredReceipts = receipts.filter((r) => 
    r.workerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.receiptNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.purpose.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-6 rounded-2xl text-white shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold mb-2">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>{language === 'hi' ? '100% सीधा भुगतान - शून्य कमीशन (0%)' : 'Direct Non-Escrow Settlements (0% Commission)'}</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-100">
            {language === 'hi' ? 'साइट भुगतान व वित्तीय खाता बही' : 'Site Expenses & Direct Payment Ledger'}
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            {language === 'hi'
              ? 'ग्राहक और कामगार/सप्लायर के बीच सीधा बैंक/UPI या नकद भुगतान। लेबर बाज़ार सत्यापित बहीखाता उपलब्ध कराता है।'
              : 'Direct peer-to-peer UPI/Cash settlements. Labour Bazar acts as a verified digital ledger.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onNavigateToAttendance && (
            <button
              onClick={onNavigateToAttendance}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-amber-400 border border-amber-500/30 rounded-xl text-xs font-semibold transition shadow-md"
            >
              <Calendar className="w-4 h-4" />
              <span>{language === 'hi' ? 'हाजिरी व मजदूरी' : 'Haziri & Wages'}</span>
            </button>
          )}

          <button
            onClick={() => setIsRecordModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition shadow-md"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'hi' ? '+ सीधा भुगतान दर्ज करें' : '+ Record Direct Payment'}</span>
          </button>
        </div>
      </div>

      {notification && (
        <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Expense KPI Breakdown Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>{language === 'hi' ? 'श्रम मजदूरी भुगतान' : 'Total Labour Paid'}</span>
            <IndianRupee className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="text-xl font-bold text-emerald-700">₹{expenseSummary.totalLabourPaid.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {language === 'hi' ? 'हस्ताक्षरित रसीदों सहित' : 'Verified by vouchers'}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>{language === 'hi' ? 'दी गई कुल पेशगी' : 'Advance (Peshgi) Total'}</span>
            <Receipt className="w-4 h-4 text-amber-600" />
          </div>
          <div className="text-xl font-bold text-amber-700">₹{expenseSummary.totalAdvancePaid.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {language === 'hi' ? 'मजदूरी में समायोजित' : 'Adjusted in wages'}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>{language === 'hi' ? 'निर्माण सामग्री खर्च' : 'Material Expenses'}</span>
            <Building className="w-4 h-4 text-blue-600" />
          </div>
          <div className="text-xl font-bold text-blue-700">₹{expenseSummary.totalMaterialPaid.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {language === 'hi' ? 'सीमेंट, रेत, सरिया' : 'Cement, Sand, Steel etc.'}
          </div>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-xs mb-1">
            <span>{language === 'hi' ? 'साइट का कुल खर्च' : 'Grand Total Spent'}</span>
            <CreditCard className="w-4 h-4 text-slate-900" />
          </div>
          <div className="text-xl font-bold text-slate-900">₹{expenseSummary.grandTotalSpent.toLocaleString('en-IN')}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            {language === 'hi' ? 'सेक्टर 15 फरीदाबाद साइट' : 'Faridabad Sector 15 Site'}
          </div>
        </div>
      </div>

      {/* Receipts Search & Feed */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Receipt className="w-4 h-4 text-emerald-600" />
            <h2 className="text-sm font-bold text-slate-900">
              {language === 'hi' ? 'जारी भुगतान रसीदें (Payment Vouchers)' : 'Direct Payment Vouchers & Receipts'}
            </h2>
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder={language === 'hi' ? 'रसीद सं. या नाम खोजें...' : 'Search by receipt # or name...'}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg text-slate-800 focus:outline-none focus:ring-1 focus:ring-emerald-500"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-slate-100 text-slate-600 font-semibold border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">{language === 'hi' ? 'रसीद संख्या' : 'Receipt No.'}</th>
                <th className="py-3 px-3">{language === 'hi' ? 'दिनांक' : 'Date'}</th>
                <th className="py-3 px-3">{language === 'hi' ? 'भुगतान प्राप्तकर्ता' : 'Payee'}</th>
                <th className="py-3 px-3">{language === 'hi' ? 'माध्यम' : 'Mode'}</th>
                <th className="py-3 px-3">{language === 'hi' ? 'संदर्भ / UTR' : 'Ref / UTR'}</th>
                <th className="py-3 px-3 text-right">{language === 'hi' ? 'राशि' : 'Amount'}</th>
                <th className="py-3 px-4 text-center">{language === 'hi' ? 'वाउचर' : 'Voucher'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredReceipts.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    {language === 'hi' ? 'कोई रसीद नहीं मिली।' : 'No payment receipts found.'}
                  </td>
                </tr>
              ) : (
                filteredReceipts.map((receipt) => (
                  <tr key={receipt.id} className="hover:bg-slate-50/80 transition">
                    <td className="py-3 px-4">
                      <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                        {receipt.receiptNumber}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-medium text-slate-600">
                      {receipt.receiptDate}
                    </td>
                    <td className="py-3 px-3">
                      <div className="font-bold text-slate-900">{receipt.workerName}</div>
                      <div className="text-[11px] text-slate-500">{receipt.workerRole}</div>
                    </td>
                    <td className="py-3 px-3">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        receipt.paymentMode === 'DIRECT_UPI'
                          ? 'bg-blue-100 text-blue-800'
                          : receipt.paymentMode === 'CASH'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {receipt.paymentMode === 'DIRECT_UPI' ? 'UPI Direct' : receipt.paymentMode === 'CASH' ? 'Cash' : 'Bank'}
                      </span>
                    </td>
                    <td className="py-3 px-3 font-mono text-[11px] text-slate-600">
                      {receipt.transactionReference}
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className="text-sm font-extrabold text-emerald-700">
                        ₹{receipt.amount.toLocaleString('en-IN')}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center">
                      <button
                        onClick={() => setActiveVoucher(receipt)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-amber-400 rounded-lg text-xs font-semibold transition shadow-sm"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>{language === 'hi' ? 'वाउचर' : 'Print'}</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Record Direct Payment Modal */}
      {isRecordModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <h3 className="text-base font-bold text-slate-900 mb-1">
              {language === 'hi' ? 'सीधा भुगतान दर्ज करें (Record Direct Payment)' : 'Record Direct Peer-to-Peer Payment'}
            </h3>
            <p className="text-xs text-slate-500 mb-4">
              {language === 'hi'
                ? 'कारीगर या सामग्री आपूर्तिकर्ता को दिए गए भुगतान की आधिकारिक डिजिटल रसीद बनाएं।'
                : 'Generate a non-escrow verified digital payment receipt for labour or materials.'}
            </p>

            <form onSubmit={handleRecordPayment} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'hi' ? 'प्राप्तकर्ता का नाम' : 'Payee Name'}
                  </label>
                  <input
                    type="text"
                    value={payeeName}
                    onChange={(e) => setPayeeName(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'hi' ? 'पद / व्यवसाय' : 'Payee Role'}
                  </label>
                  <input
                    type="text"
                    value={payeeRole}
                    onChange={(e) => setPayeeRole(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl text-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'hi' ? 'राशि (₹)' : 'Amount (₹)'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(Number(e.target.value))}
                    required
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl font-bold text-emerald-700"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'hi' ? 'दिनांक' : 'Payment Date'}
                  </label>
                  <input
                    type="date"
                    value={receiptDate}
                    onChange={(e) => setReceiptDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl text-slate-800"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'भुगतान का माध्यम' : 'Payment Mode'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {(['DIRECT_UPI', 'CASH', 'BANK_TRANSFER'] as PaymentMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPaymentMode(mode)}
                      className={`py-2 text-xs font-bold rounded-lg border transition ${
                        paymentMode === mode
                          ? 'bg-slate-900 text-amber-400 border-slate-900'
                          : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {mode === 'DIRECT_UPI' ? 'UPI Direct' : mode === 'CASH' ? 'Cash' : 'Bank Transfer'}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'UPI UTR / रसीद वाउचर नंबर' : 'UPI UTR / Reference Ref'}
                </label>
                <input
                  type="text"
                  placeholder="UPI/606992817263/Paytm"
                  value={transactionRef}
                  onChange={(e) => setTransactionRef(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl text-slate-800"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'भुगतान का उद्देश्य' : 'Payment Purpose'}
                </label>
                <input
                  type="text"
                  placeholder="e.g. नींव की चिनाई व आरसीसी बीम का भुगतान"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-xl text-slate-800"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsRecordModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl text-xs transition shadow-md"
                >
                  {language === 'hi' ? 'रसीद सुरक्षित करें' : 'Save & Issue Receipt'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Printable Digital Payment Voucher Modal */}
      {activeVoucher && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            {/* Voucher Header */}
            <div className="border-b-2 border-slate-900 pb-4 mb-4 flex items-center justify-between">
              <div>
                <div className="text-xl font-black tracking-tight text-slate-900">
                  Labour Bazar <span className="text-amber-600">लेबर बाज़ार</span>
                </div>
                <div className="text-[11px] text-slate-500">
                  National Labour & Employment Marketplace • Faridabad Hub
                </div>
              </div>
              <div className="text-right">
                <span className="text-xs font-mono font-bold text-slate-900 bg-amber-100 text-amber-900 px-2 py-0.5 rounded border border-amber-300">
                  {activeVoucher.receiptNumber}
                </span>
                <div className="text-[11px] text-slate-500 mt-1">{activeVoucher.receiptDate}</div>
              </div>
            </div>

            {/* Voucher Title */}
            <div className="text-center my-3">
              <h4 className="text-sm font-extrabold uppercase tracking-wider text-slate-800">
                {language === 'hi' ? 'सीधा भुगतान रसीद / प्रमाण-पत्र' : 'Direct Payment Voucher'}
              </h4>
              <p className="text-[10px] text-slate-500">
                Non-Escrow Peer-to-Peer Verified Construction Settlement
              </p>
            </div>

            {/* Voucher Body Details */}
            <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">{language === 'hi' ? 'भुगतानकर्ता (ग्राहक):' : 'Paid By (Customer):'}</span>
                <span className="font-bold text-slate-900">{activeVoucher.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{language === 'hi' ? 'प्राप्तकर्ता (कारीगर):' : 'Paid To (Worker):'}</span>
                <span className="font-bold text-slate-900">{activeVoucher.workerName} ({activeVoucher.workerRole})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{language === 'hi' ? 'भुगतान माध्यम:' : 'Payment Mode:'}</span>
                <span className="font-semibold text-slate-800">{activeVoucher.paymentMode}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{language === 'hi' ? 'संदर्भ / UTR No:' : 'UTR / Voucher Ref:'}</span>
                <span className="font-mono font-bold text-slate-800">{activeVoucher.transactionReference}</span>
              </div>
              <div className="flex justify-between pt-1 border-t border-slate-200">
                <span className="text-slate-500">{language === 'hi' ? 'विवरण / उद्देश्य:' : 'Purpose:'}</span>
                <span className="text-slate-800 font-medium text-right max-w-[240px]">{activeVoucher.purpose}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-300 text-sm">
                <span className="font-bold text-slate-900">{language === 'hi' ? 'कुल भुगतान राशि:' : 'Amount Paid:'}</span>
                <span className="font-extrabold text-emerald-700 text-base">₹{activeVoucher.amount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Legal Notice */}
            <div className="mt-4 p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-[10px] text-amber-900">
              {language === 'hi'
                ? 'सूचना: यह रसीद सीधे किए गए भुगतान (नकद/UPI) का डिजिटल अभिलेख है। लेबर बाज़ार सत्यापित डिजिटल खाता बही प्रदान करता है।'
                : 'Note: This voucher is a digital record of direct settlement between customer and worker via Labour Bazar platform.'}
            </div>

            {/* Modal Actions */}
            <div className="flex items-center justify-between mt-5 pt-3 border-t border-slate-200">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-amber-400 font-bold rounded-xl text-xs transition"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'प्रिंट / PDF' : 'Print Voucher'}</span>
              </button>

              <button
                onClick={() => setActiveVoucher(null)}
                className="px-4 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl text-xs transition"
              >
                {language === 'hi' ? 'बंद करें' : 'Close'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

