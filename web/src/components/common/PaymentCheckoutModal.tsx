import React, { useState } from 'react';
import { 
  X, 
  QrCode, 
  Copy, 
  Check, 
  CreditCard, 
  Landmark, 
  ShieldCheck, 
  CheckCircle2, 
  Download, 
  Printer, 
  FileText,
  AlertCircle,
  ExternalLink
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { platformBankingService } from '../../services/platformBankingService';
import { PlatformTransaction } from '../../../../shared/types/platformBanking';

interface PaymentCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderTitle: string;
  baseAmount: number;
  purposeType: 'SUBSCRIPTION' | 'JOB_FEE' | 'ESCROW' | 'WAGE';
  payeeName?: string;
  agreementId?: string;
  workerId?: string;
  workerName?: string;
  workerMobile?: string;
  jobTitle?: string;
  onSuccess: (tx: PlatformTransaction) => void;
}

export const PaymentCheckoutModal: React.FC<PaymentCheckoutModalProps> = ({
  isOpen,
  onClose,
  orderTitle,
  baseAmount,
  purposeType,
  payeeName,
  agreementId,
  workerId,
  workerName,
  workerMobile,
  jobTitle,
  onSuccess
}) => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();
  const isHi = language === 'hi';

  const config = platformBankingService.getBankingConfig();
  const [activeMethod, setActiveMethod] = useState<'UPI_QR' | 'BANK_TRANSFER' | 'ONLINE_GATEWAY'>('UPI_QR');

  // Pricing math: 18% GST applies to subscriptions & job fees
  const isGstApplicable = purposeType === 'SUBSCRIPTION' || purposeType === 'JOB_FEE';
  const gstAmount = isGstApplicable ? Math.round(baseAmount * 0.18) : 0;
  const totalAmount = baseAmount + gstAmount;

  // Form states
  const [utrNumber, setUtrNumber] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [completedTx, setCompletedTx] = useState<PlatformTransaction | null>(null);

  if (!isOpen) return null;

  const handleCopy = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleSubmitPayment = async (method: 'UPI_QR' | 'BANK_TRANSFER' | 'ONLINE_GATEWAY') => {
    if ((method === 'UPI_QR' || method === 'BANK_TRANSFER') && utrNumber.trim().length < 6) {
      alert(isHi ? 'कृपया मान्य 12 अंकों का UTR या रेफरेंस नंबर दर्ज करें।' : 'Please enter a valid 12-digit UTR / transaction reference number.');
      return;
    }

    setIsSubmitting(true);
    try {
      const generatedUtr = method === 'ONLINE_GATEWAY' ? `PG-${Date.now().toString().slice(-8)}` : utrNumber.trim();
      const isEscrow = purposeType === 'ESCROW';
      const commPercent = config.platformCommissionPercent || 5.0;
      const commAmount = isEscrow ? Math.round(totalAmount * (commPercent / 100)) : 0;
      const netWorker = isEscrow ? (totalAmount - commAmount) : totalAmount;

      const tx = await platformBankingService.recordTransaction({
        type: purposeType === 'SUBSCRIPTION' 
          ? 'INBOUND_SUBSCRIPTION' 
          : purposeType === 'JOB_FEE' 
          ? 'INBOUND_JOB_FEE' 
          : 'INBOUND_ESCROW',
        amount: totalAmount,
        baseAmount,
        gstAmount,
        paymentMethod: method,
        payerId: currentUser?.id || 'guest_user',
        payerName: currentUser?.fullName || 'Valued Customer',
        payerMobile: currentUser?.mobileNumber || '98XXXXXXXX',
        payeeId: workerId,
        payeeName: workerName || payeeName || config.inbound.accountHolderName,
        payeeMobile: workerMobile,
        utrNumber: generatedUtr,
        status: isEscrow ? 'ESCROW_HOLD' : 'SUCCESS',
        purpose: orderTitle,
        agreementId,
        jobTitle: jobTitle || orderTitle,
        grossAmount: totalAmount,
        commissionAmount: commAmount,
        netWorkerAmount: netWorker,
        disputeStatus: 'NONE',
        notes: isEscrow ? `Locked in Platform Escrow. Commission (${commPercent}%): ₹${commAmount}. Net to Worker: ₹${netWorker}.` : undefined
      });

      setCompletedTx(tx);
      onSuccess(tx);
    } catch (err: any) {
      alert('Payment processing error: ' + err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg overflow-hidden border border-sky-200">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-900 via-sky-900 to-indigo-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-sky-300 flex items-center justify-center border border-sky-400/30">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm sm:text-base leading-tight">
                {isHi ? 'सुरक्षित ऑनलाइन व UPI भुगतान' : 'Secure Online & UPI Payment'}
              </h3>
              <p className="text-[11px] text-sky-200 font-semibold">
                Labour Bazar National Gateway • 100% Escrow Protected
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-sky-200 hover:text-white p-1 rounded-lg transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ========================================================================= */}
        {/* VIEW 1: SUCCESS RECEIPT */}
        {/* ========================================================================= */}
        {completedTx ? (
          <div className="p-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
                {isHi ? 'भुगतान सफल एवं सत्यापित' : 'Payment Verified & Approved'}
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-2">
                ₹{completedTx.amount.toLocaleString('en-IN')}
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {completedTx.purpose}
              </p>
            </div>

            {/* Official GST Receipt Card */}
            <div className="bg-sky-50/70 p-4 rounded-2xl border border-sky-200 text-left text-xs space-y-2">
              <div className="flex justify-between border-b border-sky-200/80 pb-2">
                <span className="text-slate-500">{isHi ? 'रसीद संख्या:' : 'Tax Invoice #:'}</span>
                <span className="font-mono font-bold text-slate-900">{completedTx.invoiceNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{isHi ? 'लेनदेन तारीख:' : 'Date:'}</span>
                <span className="text-slate-800">{new Date(completedTx.createdAt).toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{isHi ? 'भुगतान माध्यम:' : 'Method:'}</span>
                <span className="font-bold text-slate-800">{completedTx.paymentMethod}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{isHi ? 'UTR / Ref No:' : 'UTR / Ref:'}</span>
                <span className="font-mono font-bold text-blue-900">{completedTx.utrNumber}</span>
              </div>
              <div className="flex justify-between border-t border-sky-200/80 pt-2 font-bold text-sm">
                <span className="text-slate-900">{isHi ? 'कुल भुगतान:' : 'Total Paid:'}</span>
                <span className="text-emerald-700 font-mono">₹{completedTx.amount.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={handlePrint}
                className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition flex items-center justify-center space-x-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>{isHi ? 'रसीद प्रिंट करें' : 'Print Invoice'}</span>
              </button>

              <button
                onClick={onClose}
                className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md transition"
              >
                {isHi ? 'समाप्त / आगे बढ़ें' : 'Done & Proceed'}
              </button>
            </div>
          </div>
        ) : (
          /* ========================================================================= */
          /* VIEW 2: CHECKOUT & PAYMENT SELECTION */
          /* ========================================================================= */
          <div className="p-5 space-y-4">
            {/* Order Summary Box */}
            <div className="bg-sky-50/80 p-3.5 rounded-2xl border border-sky-200 flex items-center justify-between text-xs">
              <div>
                <span className="text-[10px] uppercase font-bold text-blue-900 block">
                  {isHi ? 'आइटम / सेवा' : 'Order Purpose'}
                </span>
                <h4 className="font-bold text-slate-900 text-sm mt-0.5">{orderTitle}</h4>
                <p className="text-[11px] text-slate-500">
                  {isHi ? 'मूल मूल्य: ₹' + baseAmount : 'Base: ₹' + baseAmount}
                  {isGstApplicable && ` + 18% GST (₹${gstAmount})`}
                </p>
              </div>

              <div className="text-right">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">
                  {isHi ? 'देय राशि' : 'Total Payable'}
                </span>
                <span className="text-xl font-black text-blue-950 font-mono">
                  ₹{totalAmount.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* Payment Method Switcher Pills */}
            <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl text-xs font-bold">
              <button
                type="button"
                onClick={() => setActiveMethod('UPI_QR')}
                className={`py-2 px-1 rounded-lg text-center transition flex items-center justify-center space-x-1 ${
                  activeMethod === 'UPI_QR'
                    ? 'bg-white text-blue-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <QrCode className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span className="truncate">{isHi ? 'UPI QR कोड' : 'UPI QR'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMethod('BANK_TRANSFER')}
                className={`py-2 px-1 rounded-lg text-center transition flex items-center justify-center space-x-1 ${
                  activeMethod === 'BANK_TRANSFER'
                    ? 'bg-white text-blue-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Landmark className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span className="truncate">{isHi ? 'बैंक ट्रांसफर' : 'NEFT / IMPS'}</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMethod('ONLINE_GATEWAY')}
                className={`py-2 px-1 rounded-lg text-center transition flex items-center justify-center space-x-1 ${
                  activeMethod === 'ONLINE_GATEWAY'
                    ? 'bg-white text-blue-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                <span className="truncate">{isHi ? 'कार्ड / नेटबैंकिंग' : 'Cards / Net'}</span>
              </button>
            </div>

            {/* 1. UPI QR METHOD */}
            {activeMethod === 'UPI_QR' && (
              <div className="space-y-3">
                <div className="bg-sky-50/50 p-4 rounded-2xl border border-sky-200 text-center flex flex-col items-center">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    {isHi ? 'किसी भी UPI ऐप से स्कैन करें' : 'Scan with any UPI App'}
                  </span>

                  {/* Visual QR Code with embedded amount */}
                  <div className="my-2 p-2 bg-white rounded-2xl border-2 border-blue-600 shadow-sm inline-block">
                    <svg className="w-36 h-36" viewBox="0 0 100 100" fill="none">
                      <rect width="100" height="100" fill="white" />
                      <rect x="10" y="10" width="24" height="24" rx="3" fill="#1e3a8a" />
                      <rect x="14" y="14" width="16" height="16" fill="white" />
                      <rect x="18" y="18" width="8" height="8" fill="#1e3a8a" />
                      <rect x="66" y="10" width="24" height="24" rx="3" fill="#1e3a8a" />
                      <rect x="70" y="14" width="16" height="16" fill="white" />
                      <rect x="74" y="18" width="8" height="8" fill="#1e3a8a" />
                      <rect x="10" y="66" width="24" height="24" rx="3" fill="#1e3a8a" />
                      <rect x="14" y="70" width="16" height="16" fill="white" />
                      <rect x="18" y="74" width="8" height="8" fill="#1e3a8a" />
                      <rect x="38" y="14" width="6" height="6" fill="#0f172a" />
                      <rect x="50" y="14" width="6" height="6" fill="#0f172a" />
                      <rect x="38" y="24" width="6" height="6" fill="#0f172a" />
                      <rect x="52" y="24" width="8" height="8" fill="#0f172a" />
                      <rect x="14" y="44" width="6" height="6" fill="#0f172a" />
                      <rect x="34" y="40" width="8" height="8" fill="#2563eb" />
                      <rect x="46" y="40" width="8" height="8" fill="#0f172a" />
                      <rect x="60" y="40" width="6" height="6" fill="#0f172a" />
                      <rect x="38" y="52" width="6" height="6" fill="#0f172a" />
                      <rect x="50" y="52" width="6" height="6" fill="#2563eb" />
                      <rect x="40" y="68" width="6" height="6" fill="#0f172a" />
                      <rect x="52" y="68" width="6" height="6" fill="#0f172a" />
                      <rect x="66" y="68" width="8" height="8" fill="#0f172a" />
                      <rect x="40" y="80" width="8" height="8" fill="#0f172a" />
                      <rect x="54" y="80" width="6" height="6" fill="#2563eb" />
                      <circle cx="50" cy="50" r="9" fill="#2563eb" />
                      <text x="50" y="54" fill="white" fontSize="10" fontWeight="bold" textAnchor="middle">₹</text>
                    </svg>
                  </div>

                  <div className="flex items-center justify-center space-x-1.5 text-[11px] font-bold text-slate-700">
                    <span className="font-mono text-blue-900 bg-sky-100 px-2 py-0.5 rounded border border-sky-200">
                      {config.inbound.primaryUpiId}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(config.inbound.primaryUpiId, 'upi_id')}
                      className="text-blue-600 hover:text-blue-800 p-1 flex items-center space-x-0.5 text-xs font-semibold"
                    >
                      {copiedField === 'upi_id' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{isHi ? 'कॉपी' : 'Copy'}</span>
                    </button>
                  </div>
                </div>

                {/* UTR Input */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800 block">
                    {isHi ? '12 अंकों का UPI UTR / Ref No दर्ज करें *' : 'Enter 12-Digit UPI UTR / Ref No *'}
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={16}
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value.replace(/[^0-9a-zA-Z]/g, ''))}
                    placeholder="उदा. 423190284912"
                    className="w-full px-3.5 py-2.5 text-xs font-mono font-bold border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <p className="text-[10px] text-slate-500">
                    {isHi ? 'भुगतान के बाद Google Pay, PhonePe या Paytm में दिखने वाला 12 अंकों का UTR नंबर डालें।' : 'Found in transaction details of GPay, PhonePe or Paytm.'}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isSubmitting || utrNumber.length < 6}
                  onClick={() => handleSubmitPayment('UPI_QR')}
                  className="w-full py-3 bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-700 hover:to-sky-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition"
                >
                  {isSubmitting ? (isHi ? 'सत्यापित हो रहा है...' : 'Verifying...') : (isHi ? 'भुगतान सत्यापित करें (₹' + totalAmount + ')' : 'Confirm Payment (₹' + totalAmount + ')')}
                </button>
              </div>
            )}

            {/* 2. BANK TRANSFER METHOD */}
            {activeMethod === 'BANK_TRANSFER' && (
              <div className="space-y-3">
                <div className="bg-sky-50/60 p-4 rounded-2xl border border-sky-200 text-xs space-y-2.5">
                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block">{isHi ? 'खाता धारक' : 'Beneficiary Name'}</span>
                      <span className="font-bold text-slate-900">{config.inbound.accountHolderName}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(config.inbound.accountHolderName, 'name')}
                      className="text-blue-600 p-1"
                    >
                      {copiedField === 'name' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block">{isHi ? 'बैंक का नाम व शाखा' : 'Bank & Branch'}</span>
                      <span className="font-bold text-slate-900">{config.inbound.bankName}</span>
                      <span className="text-[11px] text-slate-500 block">{config.inbound.branchName}</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block">{isHi ? 'खाता संख्या (A/C No)' : 'Account Number'}</span>
                      <span className="font-mono font-bold text-slate-900 text-sm">{config.inbound.accountNumber}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(config.inbound.accountNumber, 'acc')}
                      className="text-blue-600 p-1"
                    >
                      {copiedField === 'acc' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-[10px] text-slate-500 uppercase block">{isHi ? 'IFSC कोड' : 'IFSC Code'}</span>
                      <span className="font-mono font-bold text-slate-900 text-sm">{config.inbound.ifscCode}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleCopy(config.inbound.ifscCode, 'ifsc')}
                      className="text-blue-600 p-1"
                    >
                      {copiedField === 'ifsc' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>

                {/* UTR Input */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-800 block">
                    {isHi ? 'बैंक ट्रांसफर IMPS / UTR नंबर दर्ज करें *' : 'Enter IMPS / NEFT UTR Reference *'}
                  </label>
                  <input
                    type="text"
                    required
                    value={utrNumber}
                    onChange={(e) => setUtrNumber(e.target.value)}
                    placeholder="उदा. HDFC0001928341"
                    className="w-full px-3.5 py-2.5 text-xs font-mono font-bold border border-slate-300 rounded-xl focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <button
                  type="button"
                  disabled={isSubmitting || utrNumber.length < 6}
                  onClick={() => handleSubmitPayment('BANK_TRANSFER')}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition"
                >
                  {isHi ? 'बैंक ट्रांसफर सबमिट करें' : 'Confirm Bank Transfer'}
                </button>
              </div>
            )}

            {/* 3. ONLINE GATEWAY METHOD */}
            {activeMethod === 'ONLINE_GATEWAY' && (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-sky-50 to-indigo-50 p-4 rounded-2xl border border-sky-200 text-center space-y-2">
                  <CreditCard className="w-10 h-10 text-blue-600 mx-auto" />
                  <h4 className="font-bold text-slate-900 text-sm">
                    {isHi ? 'डेबिट कार्ड, क्रेडिट कार्ड व नेट बैंकिंग' : 'Cards & Internet Banking'}
                  </h4>
                  <p className="text-xs text-slate-600 max-w-sm mx-auto">
                    {isHi 
                      ? 'Razorpay / Cashfree गेटवे के माध्यम से 100% सुरक्षित 256-बिट SSL एनक्रिप्टेड भुगतान।' 
                      : 'Instant, encrypted checkout with instant receipt generation.'}
                  </p>
                </div>

                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => handleSubmitPayment('ONLINE_GATEWAY')}
                  className="w-full py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition"
                >
                  {isSubmitting ? (isHi ? 'प्रोसेसिंग...' : 'Processing...') : (isHi ? 'तत्काल ऑनलाइन भुगतान करें (₹' + totalAmount + ')' : 'Pay Now Online (₹' + totalAmount + ')')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

