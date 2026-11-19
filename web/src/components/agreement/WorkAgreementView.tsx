import React, { useState, useEffect } from 'react';
import { 
  FileCheck, 
  Printer, 
  CheckCircle2, 
  Clock, 
  ShieldCheck, 
  Calendar, 
  User, 
  MapPin, 
  DollarSign, 
  AlertCircle,
  PenTool,
  ArrowRight,
  CreditCard,
  Wallet
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { agreementService } from '../../services/agreementService';
import { platformBankingService } from '../../services/platformBankingService';
import { PaymentCheckoutModal } from '../common/PaymentCheckoutModal';
import { WorkAgreement, MilestoneStage } from '../../../../shared/types/agreement';

interface WorkAgreementViewProps {
  initialAgreementId?: string;
  onNavigateToProject?: (agreementId: string) => void;
}

export const WorkAgreementView: React.FC<WorkAgreementViewProps> = ({
  initialAgreementId = 'agr_faridabad_01',
  onNavigateToProject
}) => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();

  const [agreement, setAgreement] = useState<WorkAgreement | undefined>(undefined);
  const [signSuccessMessage, setSignSuccessMessage] = useState<string>('');
  const [payingMilestone, setPayingMilestone] = useState<MilestoneStage | null>(null);
  const [settlementMode, setSettlementMode] = useState(platformBankingService.getSettlementMode());

  useEffect(() => {
    const refreshData = () => {
      const agr = agreementService.getAgreementById(initialAgreementId) || agreementService.getAllAgreements()[0];
      setAgreement(agr);
    };

    refreshData();
    const unsub = agreementService.subscribe(refreshData);
    const unsubBank = platformBankingService.subscribe(() => {
      setSettlementMode(platformBankingService.getSettlementMode());
    });
    return () => {
      unsub();
      unsubBank();
    };
  }, [initialAgreementId]);

  if (!agreement) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-sky-200 shadow-sm max-w-lg mx-auto my-8">
        <FileCheck className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <h3 className="font-bold text-slate-800 text-sm">
          {language === 'hi' ? 'कोई सक्रिय कार्य अनुबंध नहीं मिला' : 'No Active Work Agreement Found'}
        </h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          {language === 'hi' 
            ? 'जब आप किसी नौकरी पर कारीगर का कोटेशन स्वीकार करेंगे, तो यहां डिजिटल कानूनी अनुबंध तैयार होगा।'
            : 'Digital contracts with milestone stages will appear here once a quotation is accepted.'}
        </p>
      </div>
    );
  }

  const handleSignCustomer = () => {
    const updated = agreementService.signByCustomer(agreement.id);
    setAgreement({ ...updated });
    setSignSuccessMessage(language === 'hi' ? 'ग्राहक द्वारा डिजिटल हस्ताक्षर सफलतापूर्वक दर्ज किए गए!' : 'Customer digital signature recorded successfully!');
    setTimeout(() => setSignSuccessMessage(''), 4000);
  };

  const handleSignWorker = () => {
    const updated = agreementService.signByWorker(agreement.id);
    setAgreement({ ...updated });
    setSignSuccessMessage(language === 'hi' ? 'कारीगर द्वारा डिजिटल हस्ताक्षर सफलतापूर्वक दर्ज किए गए!' : 'Worker digital signature recorded successfully!');
    setTimeout(() => setSignSuccessMessage(''), 4000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Top Banner & Print Controls */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white rounded-2xl p-6 shadow-xl border border-slate-700/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <FileCheck className="w-4 h-4" />
            <span>{language === 'hi' ? 'डिजिटल कार्य अनुबंध (Work Agreement)' : 'Digital Work Agreement & Contract'}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            {agreement.agreementNumber}
          </h1>
          <p className="text-xs text-slate-300 mt-0.5">
            {language === 'hi' ? 'फरीदाबाद निर्माण व श्रम समझौता' : 'Faridabad Legal Construction & Service Agreement'}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => window.print()}
            className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-600 transition"
          >
            <Printer className="w-4 h-4" />
            <span>{language === 'hi' ? 'प्रिंट / PDF' : 'Print Agreement'}</span>
          </button>

          {onNavigateToProject && (
            <button
              onClick={() => onNavigateToProject(agreement.id)}
              className="flex items-center space-x-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow"
            >
              <span>{language === 'hi' ? 'माइलस्टोन ट्रैकर' : 'Project Tracker'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {signSuccessMessage && (
        <div className="p-3 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs flex items-center space-x-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{signSuccessMessage}</span>
        </div>
      )}

      {/* Official Agreement Document Sheet */}
      <div className="bg-white rounded-2xl p-6 sm:p-10 shadow-sm border border-slate-200 text-xs text-slate-800 space-y-6">
        {/* Document Header */}
        <div className="text-center border-b pb-6 border-slate-200">
          <div className="inline-block px-3 py-1 rounded bg-slate-100 text-[10px] font-bold uppercase tracking-widest text-slate-600 mb-2">
            GOVERNMENT OF HARYANA JURISDICTION • FARIDABAD
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            AGREEMENT FOR LABOUR &amp; CONSTRUCTION SERVICES
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            (Executed under Indian Contract Act, 1872 via Labour Bazar Platform)
          </p>
          <div className="mt-2 text-xs font-mono font-bold text-amber-700">
            Agreement ID: {agreement.agreementNumber} • Dated: {new Date(agreement.createdAt).toLocaleDateString()}
          </div>
        </div>

        {/* Parties Box */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200">
          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
              FIRST PARTY (EMPLOYER / CUSTOMER)
            </span>
            <div className="font-bold text-sm text-slate-900">{agreement.customerName}</div>
            <div className="text-slate-600 mt-0.5">{agreement.customerAddress}</div>
            <div className="text-slate-600 font-medium mt-0.5">Contact: {agreement.customerPhone}</div>
          </div>

          <div>
            <span className="text-[10px] uppercase font-bold text-slate-400 block mb-1">
              SECOND PARTY (CONTRACTOR / SERVICE PROVIDER)
            </span>
            <div className="font-bold text-sm text-slate-900">{agreement.workerName}</div>
            <div className="text-amber-700 font-semibold">{agreement.workerRole}</div>
            <div className="text-slate-600 mt-0.5">Faridabad Verified Trade Partner</div>
            <div className="text-slate-600 font-medium mt-0.5">Contact: {agreement.workerPhone}</div>
          </div>
        </div>

        {/* Site & Scope Section */}
        <div className="space-y-3">
          <h3 className="font-bold text-slate-900 uppercase text-xs tracking-wider border-b pb-1">
            1. Site Location &amp; Scope of Work
          </h3>
          <p className="leading-relaxed text-slate-700">
            <strong className="text-slate-900">Project Site:</strong> {agreement.siteAddress.locality}, {agreement.siteAddress.sector}, {agreement.siteAddress.city}, Haryana - {agreement.siteAddress.pinCode}.
          </p>
          <p className="leading-relaxed text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-100">
            <strong className="text-slate-900">Work Scope:</strong> {agreement.workDescription}
          </p>
        </div>

        {/* Operational Working Shifts */}
        <div className="space-y-3">
          <h3 className="font-bold text-slate-900 uppercase text-xs tracking-wider border-b pb-1">
            2. Working Hours &amp; Completion Timeline
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Daily Shift</span>
              <span className="font-bold text-slate-800">{agreement.workingHours}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Commencement Date</span>
              <span className="font-bold text-slate-800">{agreement.startDate}</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-100">
              <span className="text-[10px] text-slate-400 uppercase font-semibold block">Target Handover</span>
              <span className="font-bold text-slate-800">{agreement.estimatedCompletionDate}</span>
            </div>
          </div>
        </div>

        {/* Financials & Milestones */}
        <div className="space-y-3">
          <div className="flex items-center justify-between border-b pb-1">
            <h3 className="font-bold text-slate-900 uppercase text-xs tracking-wider">
              {settlementMode === 'ESCROW_COMMISSION' 
                ? (language === 'hi' ? '3. अनुबंध राशि व एस्क्रो माइलस्टोन भुगतान' : '3. Contract Consideration & Escrow Milestones')
                : (language === 'hi' ? '3. अनुबंध राशि व सीधा माइलस्टोन भुगतान' : '3. Contract Consideration & Direct Milestone Payments')}
            </h3>
            <span className="text-sm font-extrabold text-amber-700">
              Total Agreed: ₹{agreement.totalAgreedAmount.toLocaleString('en-IN')}
            </span>
          </div>

          {/* Active Settlement Mode Notice */}
          <div className={`p-3 rounded-xl border flex items-start space-x-2.5 text-xs ${
            settlementMode === 'ESCROW_COMMISSION' 
              ? 'bg-amber-50/80 border-amber-200 text-amber-900' 
              : 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
          }`}>
            {settlementMode === 'ESCROW_COMMISSION' ? (
              <ShieldCheck className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
            ) : (
              <Wallet className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
            )}
            <div className="space-y-0.5">
              <p className="font-bold">
                {settlementMode === 'ESCROW_COMMISSION' 
                  ? (language === 'hi' ? '🛡️ प्लेटफ़ॉर्म एस्क्रो सुरक्षा सक्रिय (Platform Escrow Active)' : '🛡️ Platform Escrow Protection Active')
                  : (language === 'hi' ? '🤝 सीधा कारीगर भुगतान सक्रिय (Direct Worker Settlement Active)' : '🤝 Direct Worker Settlement Active')}
              </p>
              <p className="text-[11px] text-slate-600 leading-relaxed">
                {settlementMode === 'ESCROW_COMMISSION'
                  ? (language === 'hi' 
                      ? 'ग्राहक का अग्रिम भुगतान प्लेटफ़ॉर्म (एडमिन) खाते में सुरक्षित रहता है। कार्य सत्यापन के बाद 5% प्लेटफ़ॉर्म कमीशन काटकर शेष राशि कारीगर के बैंक खाते में भेजी जाती है।'
                      : 'Payment is held securely in platform escrow. Upon customer milestone verification, 5% platform commission is deducted and net payout is released to the worker.')
                  : (language === 'hi'
                      ? 'ग्राहक और कारीगर आपस में सीधा नकद या UPI द्वारा भुगतान तय करते हैं। सभी लेन-देन का विवरण लेजर वाउचर में सुरक्षित दर्ज होता है।'
                      : 'Customer and worker settle directly via cash or UPI. All records are logged in the platform ledger vouchers.')}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border border-slate-200 rounded-lg">
              <thead className="bg-slate-100 text-slate-700 font-semibold text-[11px]">
                <tr>
                  <th className="p-2.5 w-12 text-center">Stage</th>
                  <th className="p-2.5">Milestone Description</th>
                  <th className="p-2.5 text-center">Target Days</th>
                  <th className="p-2.5 text-right">Agreed Payment</th>
                  <th className="p-2.5 text-center">Status</th>
                  <th className="p-2.5 text-center">Action / Payment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {agreement.milestones.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="p-2.5 text-center font-bold text-slate-500">{m.stageNumber}</td>
                    <td className="p-2.5 font-medium text-slate-800">{m.title}</td>
                    <td className="p-2.5 text-center text-slate-500">{m.targetDays} Days</td>
                    <td className="p-2.5 text-right font-bold text-slate-900">₹{m.amount.toLocaleString('en-IN')}</td>
                    <td className="p-2.5 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        m.status === 'VERIFIED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : m.status === 'IN_PROGRESS'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}>
                        {m.status}
                      </span>
                    </td>
                    <td className="p-2.5 text-center">
                      {m.status === 'VERIFIED' ? (
                        <span className="text-[10px] text-emerald-700 font-bold bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {language === 'hi' ? '✓ भुगतान संपन्न' : '✓ Settled'}
                        </span>
                      ) : settlementMode === 'ESCROW_COMMISSION' ? (
                        <button
                          onClick={() => setPayingMilestone(m)}
                          className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-[11px] rounded-lg transition shadow-sm inline-flex items-center space-x-1"
                        >
                          <CreditCard className="w-3 h-3" />
                          <span>{language === 'hi' ? 'एस्क्रो में जमा करें' : 'Pay to Escrow'}</span>
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-500 font-medium">
                          {language === 'hi' ? 'सीधा भुगतान' : 'Direct Pay on Site'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Terms & Conditions */}
        <div className="space-y-2">
          <h3 className="font-bold text-slate-900 uppercase text-xs tracking-wider border-b pb-1">
            4. Mutual Terms &amp; Conditions
          </h3>
          <ul className="space-y-1 list-disc list-inside text-slate-600 leading-relaxed text-[11px]">
            {agreement.termsAndConditions.map((term, tIdx) => (
              <li key={tIdx}>{term}</li>
            ))}
          </ul>
        </div>

        {/* Dual Digital Signature Section */}
        <div className="pt-4 border-t border-slate-200">
          <h3 className="font-bold text-slate-900 uppercase text-xs tracking-wider mb-3">
            5. Digital Acceptance &amp; Signatures
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Customer Signature Box */}
            <div className="p-4 rounded-xl border border-slate-300 bg-slate-50 text-center flex flex-col justify-between min-h-[140px]">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Employer / Customer Signature</span>
                <p className="font-bold text-slate-800 mt-1">{agreement.customerName}</p>
              </div>

              {agreement.customerSignedAt ? (
                <div className="text-emerald-700 bg-emerald-100/80 p-2 rounded-lg text-[11px] font-bold">
                  ✓ Digitally Signed on {new Date(agreement.customerSignedAt).toLocaleString()}
                </div>
              ) : (
                <button
                  onClick={handleSignCustomer}
                  className="mt-2 py-2 px-4 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-xs transition flex items-center justify-center space-x-1.5"
                >
                  <PenTool className="w-3.5 h-3.5 text-amber-400" />
                  <span>{language === 'hi' ? 'ग्राहक के रूप में डिजिटल साइन करें' : 'Sign as Customer'}</span>
                </button>
              )}
            </div>

            {/* Worker Signature Box */}
            <div className="p-4 rounded-xl border border-slate-300 bg-slate-50 text-center flex flex-col justify-between min-h-[140px]">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-400">Contractor / Workman Signature</span>
                <p className="font-bold text-slate-800 mt-1">{agreement.workerName}</p>
              </div>

              {agreement.workerSignedAt ? (
                <div className="text-emerald-700 bg-emerald-100/80 p-2 rounded-lg text-[11px] font-bold">
                  ✓ Digitally Signed on {new Date(agreement.workerSignedAt).toLocaleString()}
                </div>
              ) : (
                <button
                  onClick={handleSignWorker}
                  className="mt-2 py-2 px-4 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg text-xs transition flex items-center justify-center space-x-1.5"
                >
                  <PenTool className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'कारीगर के रूप में डिजिटल साइन करें' : 'Sign as Worker'}</span>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Legal Seal Bar */}
        <div className="pt-4 border-t border-slate-200 flex flex-wrap items-center justify-between text-[11px] text-slate-500 gap-2">
          <div className="flex items-center space-x-1 text-emerald-700 font-semibold">
            <ShieldCheck className="w-4 h-4" />
            <span>Labour Bazar Certified Digital Legal Framework</span>
          </div>
          <span className="font-mono">Status: {agreement.status}</span>
        </div>
      </div>

      {/* Escrow Payment Modal */}
      {payingMilestone && (
        <PaymentCheckoutModal
          isOpen={!!payingMilestone}
          onClose={() => setPayingMilestone(null)}
          orderTitle={`${language === 'hi' ? 'चरण' : 'Stage'} ${payingMilestone.stageNumber}: ${payingMilestone.title}`}
          baseAmount={payingMilestone.amount}
          purposeType="ESCROW"
          payeeName={agreement.workerName}
          agreementId={agreement.id}
          workerId={agreement.workerId}
          workerName={agreement.workerName}
          workerMobile={agreement.workerPhone}
          jobTitle={agreement.workDescription}
          onSuccess={(tx) => {
            setPayingMilestone(null);
            const displayAmt = (tx.grossAmount || tx.amount || 0).toLocaleString('en-IN');
            setSignSuccessMessage(
              language === 'hi'
                ? `₹${displayAmt} का एस्क्रो अग्रिम भुगतान सफलता से जमा हुआ! UTR: ${tx.utrNumber}`
                : `Escrow payment of ₹${displayAmt} deposited successfully! UTR: ${tx.utrNumber}`
            );
            setTimeout(() => setSignSuccessMessage(''), 5000);
          }}
        />
      )}
    </div>
  );
};

