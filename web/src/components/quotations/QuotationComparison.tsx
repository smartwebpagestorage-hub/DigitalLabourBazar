import React, { useState, useEffect } from 'react';
import { 
  FileCheck2, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Clock, 
  MapPin, 
  Star, 
  ShieldCheck, 
  ArrowRight, 
  Download, 
  Printer, 
  RotateCcw,
  Sparkles,
  Trophy,
  Zap,
  TrendingDown,
  Info
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { quotationService } from '../../services/quotationService';
import { Quotation } from '../../../../shared/types/jobs';
import { ESTIMATE_NON_BINDING_DISCLAIMER, ESTIMATE_NON_BINDING_DISCLAIMER_HI } from '../../../../shared/utils/calculator';

interface QuotationComparisonProps {
  initialJobId?: string;
  onNavigateToJobs?: () => void;
}

export const QuotationComparison: React.FC<QuotationComparisonProps> = ({
  initialJobId = 'job_faridabad_01',
  onNavigateToJobs
}) => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();

  const [allQuotations, setAllQuotations] = useState<Quotation[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>(initialJobId);
  const [awardNotification, setAwardNotification] = useState<{
    show: boolean;
    workerName: string;
    totalAmount: number;
    closedCount: number;
  } | null>(null);

  useEffect(() => {
    const refreshQuotes = () => {
      setAllQuotations(quotationService.getAllQuotations());
    };
    refreshQuotes();
    const unsubscribe = quotationService.subscribe(refreshQuotes);
    return () => unsubscribe();
  }, []);

  // Filter quotations for selected job
  const quotationsForJob = allQuotations.filter((q) => q.jobId === selectedJobId);

  // Compute best price, fastest time, top rating among competing quotes
  const lowestPrice = quotationsForJob.length > 0 
    ? Math.min(...quotationsForJob.map((q) => q.totalAmount)) 
    : 0;

  const shortestDuration = quotationsForJob.length > 0
    ? Math.min(...quotationsForJob.map((q) => q.estimatedDurationDays))
    : 0;

  const highestRating = quotationsForJob.length > 0
    ? Math.max(...quotationsForJob.map((q) => q.workerRating))
    : 0;

  const handleAwardWork = (quoteId: string) => {
    try {
      const result = quotationService.acceptQuotation(quoteId);
      setAwardNotification({
        show: true,
        workerName: result.accepted.workerName,
        totalAmount: result.accepted.totalAmount,
        closedCount: result.closedOthersCount
      });
      setTimeout(() => {
        setAwardNotification(null);
      }, 5000);
    } catch (err: any) {
      alert(err.message);
    }
  };

  const handleReject = (quoteId: string) => {
    quotationService.rejectQuotation(quoteId);
  };

  const handleRequestRevision = (quoteId: string) => {
    quotationService.requestRevision(quoteId, 'Please review labour duration and daily worker deployment.');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-slate-700/80">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <FileCheck2 className="w-4 h-4" />
              <span>{language === 'hi' ? 'स्मार्ट कोटेशन तुलना व आवंटन' : 'Smart Quotation Matrix & Work Award'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {language === 'hi' ? 'कोटेशन की आमने-सामने तुलना' : 'Side-by-Side Quotation Comparison'}
            </h1>
            <p className="mt-1 text-sm text-slate-300 max-w-2xl">
              {language === 'hi'
                ? 'विभिन्न मिस्त्रियों व ठेकेदारों की दरों, अनुभव, समय सीमा और शर्तों की पारदर्शी तुलना करें। काम सौंपने पर 100% सीधा भुगतान होगा।'
                : 'Compare competing proposals from local masons and contractors across rates, timeline, experience, and site terms. Zero platform commission.'}
            </p>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => window.print()}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-600 transition"
              title="Print / Save PDF"
            >
              <Printer className="w-4 h-4" />
              <span>{language === 'hi' ? 'प्रिंट / PDF' : 'Print / Export'}</span>
            </button>
            {onNavigateToJobs && (
              <button
                onClick={onNavigateToJobs}
                className="flex items-center space-x-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow"
              >
                <span>{language === 'hi' ? 'कार्य बोर्ड देखें' : 'View Jobs Board'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Job selector tab */}
        <div className="mt-6 pt-4 border-t border-slate-800 flex flex-wrap items-center gap-3">
          <span className="text-xs text-slate-400 font-semibold">
            {language === 'hi' ? 'कार्य आवश्यकता चुनें:' : 'Select Requirement:'}
          </span>
          <button
            onClick={() => setSelectedJobId('job_faridabad_01')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              selectedJobId === 'job_faridabad_01'
                ? 'bg-amber-500 text-slate-950 font-bold shadow'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            3-BHK Brick Wall & Plaster (Sector 15) • {allQuotations.filter((q) => q.jobId === 'job_faridabad_01').length} Quotes
          </button>
          <button
            onClick={() => setSelectedJobId('job_faridabad_02')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              selectedJobId === 'job_faridabad_02'
                ? 'bg-amber-500 text-slate-950 font-bold shadow'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            Bathroom Tile Laying (Sector 21C)
          </button>
        </div>
      </div>

      {/* Single-Winner Award Success Banner */}
      {awardNotification && (
        <div className="bg-emerald-500/10 border-2 border-emerald-500/40 rounded-2xl p-5 text-emerald-900 bg-emerald-50 flex items-start space-x-4 animate-fade-in shadow-md">
          <CheckCircle className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
          <div className="flex-1 text-xs">
            <h4 className="font-bold text-sm text-emerald-900">
              {language === 'hi'
                ? `काम आधिकारिक तौर पर ${awardNotification.workerName} को सौंप दिया गया!`
                : `Work Awarded to ${awardNotification.workerName}!`}
            </h4>
            <p className="mt-1 text-emerald-800">
              {language === 'hi'
                ? `कुल तय राशि ₹${awardNotification.totalAmount.toLocaleString('en-IN')} है। प्रणाली नियमानुसार अन्य ${awardNotification.closedCount} प्रतिस्पर्धी कोटेशन स्वतः बंद कर दिए गए हैं। ग्राहक अब कारीगर से सीधे संपर्क कर कार्य शुरू करवा सकते हैं।`
                : `Total confirmed value ₹${awardNotification.totalAmount.toLocaleString('en-IN')}. Single-winner constraint enforced: ${awardNotification.closedCount} other quotation(s) closed. Direct settlement between customer and worker.`}
            </p>
          </div>
        </div>
      )}

      {/* Comparison Grid (Side-by-side up to 5 quotes) */}
      {quotationsForJob.length === 0 ? (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
          <FileCheck2 className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-700">
            {language === 'hi' ? 'इस कार्य हेतु कोई कोटेशन उपलब्ध नहीं है' : 'No Quotations Available for this Job'}
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            {language === 'hi'
              ? 'मिस्त्रियों और ठेकेदारों द्वारा कोटेशन जमा करने पर वे यहां आमने-सामने तुलना के लिए दिखाई देंगे।'
              : 'Once local contractors submit formal proposals, they will appear here side-by-side.'}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto pb-4">
          <div className="flex space-x-4 min-w-[760px]">
            {quotationsForJob.map((quote) => {
              const isBestPrice = quote.totalAmount === lowestPrice;
              const isFastest = quote.estimatedDurationDays === shortestDuration;
              const isTopRated = quote.workerRating === highestRating;
              const isAccepted = quote.status === 'ACCEPTED';
              const isRejected = quote.status === 'REJECTED';

              return (
                <div
                  key={quote.id}
                  className={`flex-1 rounded-2xl border transition relative flex flex-col justify-between ${
                    isAccepted
                      ? 'bg-emerald-50/50 border-emerald-500 shadow-lg ring-2 ring-emerald-500/30'
                      : isRejected
                      ? 'bg-slate-50 border-slate-200 opacity-60'
                      : 'bg-white border-slate-200 hover:border-amber-400 shadow-sm'
                  }`}
                >
                  {/* Top Badges */}
                  <div className="p-5 pb-3">
                    <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
                      {isBestPrice && (
                        <span className="inline-flex items-center space-x-1 bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          <TrendingDown className="w-3 h-3 text-emerald-600" />
                          <span>{language === 'hi' ? 'सर्वोत्तम दर' : 'Lowest Rate'}</span>
                        </span>
                      )}
                      {isFastest && (
                        <span className="inline-flex items-center space-x-1 bg-blue-100 text-blue-800 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          <Zap className="w-3 h-3 text-blue-600" />
                          <span>{language === 'hi' ? 'सबसे तेज' : 'Fastest'}</span>
                        </span>
                      )}
                      {isTopRated && (
                        <span className="inline-flex items-center space-x-1 bg-amber-100 text-amber-900 text-[10px] font-bold px-2 py-0.5 rounded-full">
                          <Trophy className="w-3 h-3 text-amber-600" />
                          <span>{language === 'hi' ? 'शीर्ष रेटिंग' : 'Top Rated'}</span>
                        </span>
                      )}
                    </div>

                    {/* Quotation No & Status */}
                    <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono mb-1">
                      <span>{quote.quotationNumber}</span>
                      <span className={`font-bold px-2 py-0.5 rounded-full text-[10px] ${
                        isAccepted 
                          ? 'bg-emerald-600 text-white' 
                          : isRejected 
                          ? 'bg-rose-100 text-rose-700' 
                          : 'bg-slate-100 text-slate-700'
                      }`}>
                        {quote.status}
                      </span>
                    </div>

                    {/* Worker Profile Header */}
                    <h3 className="text-base font-bold text-slate-900 mt-1">
                      {quote.workerName}
                    </h3>
                    <p className="text-xs text-amber-700 font-medium">
                      {quote.workerRole}
                    </p>

                    {/* Rating & Distance */}
                    <div className="mt-2 flex items-center justify-between text-xs text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
                      <div className="flex items-center space-x-1 text-amber-600 font-bold">
                        <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                        <span>{quote.workerRating.toFixed(1)}</span>
                        <span className="text-slate-400 font-normal">({quote.workerExperienceYears} yrs exp)</span>
                      </div>
                      <div className="flex items-center space-x-1 text-slate-500">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>{quote.workerDistanceKm} km away</span>
                      </div>
                    </div>

                    {/* Total Price Hero */}
                    <div className="mt-4 p-4 rounded-xl bg-gradient-to-br from-slate-900 to-slate-800 text-white text-center">
                      <div className="text-[10px] uppercase font-semibold text-slate-400">
                        {language === 'hi' ? 'कुल तय कोटेशन राशि' : 'Total Quoted Amount'}
                      </div>
                      <div className="text-2xl font-black text-amber-400 mt-0.5">
                        ₹{quote.totalAmount.toLocaleString('en-IN')}
                      </div>
                      <div className="text-[10px] text-emerald-400 mt-1 flex items-center justify-center space-x-1">
                        <ShieldCheck className="w-3 h-3" />
                        <span>{language === 'hi' ? '100% सीधा भुगतान (0% कमीशन)' : 'Direct Payment (0% Commission)'}</span>
                      </div>
                    </div>

                    {/* Breakdown Table */}
                    <div className="mt-4 space-y-1.5 text-xs">
                      <div className="flex justify-between py-1 border-b border-slate-100 text-slate-600">
                        <span>{language === 'hi' ? 'मजदूरी शुल्क (Labour):' : 'Labour Charges:'}</span>
                        <span className="font-semibold text-slate-800">₹{quote.labourCharges.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100 text-slate-600">
                        <span>{language === 'hi' ? 'सामग्री शुल्क (Material):' : 'Material Charges:'}</span>
                        <span className="font-semibold text-slate-800">
                          {quote.materialCharges > 0 ? `₹${quote.materialCharges.toLocaleString('en-IN')}` : (language === 'hi' ? 'ग्राहक द्वारा' : 'By Customer')}
                        </span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100 text-slate-600">
                        <span>{language === 'hi' ? 'अन्य / मचान शुल्क:' : 'Additional / Scaffolding:'}</span>
                        <span className="font-semibold text-slate-800">₹{quote.additionalCharges.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-slate-100 text-slate-600">
                        <span className="flex items-center space-x-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          <span>{language === 'hi' ? 'अनुमानित अवधि:' : 'Estimated Duration:'}</span>
                        </span>
                        <span className="font-bold text-slate-800">{quote.estimatedDurationDays} {language === 'hi' ? 'कार्य दिवस' : 'Working Days'}</span>
                      </div>
                    </div>

                    {/* Scope of Work */}
                    <div className="mt-3">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        {language === 'hi' ? 'प्रस्तावित कार्य विवरण' : 'Work Scope'}
                      </span>
                      <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                        {quote.workDescription}
                      </p>
                    </div>

                    {/* Terms & Conditions */}
                    <div className="mt-3">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">
                        {language === 'hi' ? 'साइट शर्तें व भुगतान अनुसूची' : 'Site Terms & Payment'}
                      </span>
                      <ul className="text-[11px] text-slate-600 space-y-1 list-disc list-inside">
                        {quote.termsAndConditions.map((term, tIdx) => (
                          <li key={tIdx} className="leading-tight">{term}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Actions footer */}
                  <div className="p-4 pt-3 border-t border-slate-100 bg-slate-50/50 rounded-b-2xl">
                    {quote.status === 'PENDING' ? (
                      <div className="space-y-2">
                        <button
                          onClick={() => handleAwardWork(quote.id)}
                          className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-emerald-700 hover:from-emerald-700 hover:to-emerald-800 text-white font-bold rounded-xl text-xs shadow-md transition flex items-center justify-center space-x-1.5"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>{language === 'hi' ? 'स्वीकार करें व काम सौंपें' : 'Accept & Award Work'}</span>
                        </button>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            onClick={() => handleRequestRevision(quote.id)}
                            className="py-1.5 bg-white hover:bg-slate-100 text-slate-700 font-semibold rounded-lg text-[11px] border border-slate-200 transition"
                          >
                            {language === 'hi' ? 'संशोधन मांगें' : 'Request Revision'}
                          </button>
                          <button
                            onClick={() => handleReject(quote.id)}
                            className="py-1.5 bg-white hover:bg-rose-50 text-rose-600 font-semibold rounded-lg text-[11px] border border-slate-200 transition"
                          >
                            {language === 'hi' ? 'अस्वीकार करें' : 'Decline'}
                          </button>
                        </div>
                      </div>
                    ) : isAccepted ? (
                      <div className="py-2 text-center text-xs font-bold text-emerald-800 bg-emerald-100 rounded-xl">
                        ✓ {language === 'hi' ? 'अनुमोदित कोटेशन (कार्य आवंटित)' : 'Confirmed & Awarded'}
                      </div>
                    ) : (
                      <div className="py-2 text-center text-xs font-bold text-slate-500 bg-slate-100 rounded-xl">
                        {language === 'hi' ? 'कोटेशन बंद / अस्वीकृत' : 'Quotation Closed'}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Mandatory Non-Binding Disclaimer Bar */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start space-x-3 text-xs text-amber-900">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <div className="font-bold text-slate-900">
            {language === 'hi' ? 'महत्वपूर्ण सूचना (Non-Binding Notice):' : 'Important Notice (Non-Binding Estimate):'}
          </div>
          <p className="mt-0.5 text-amber-800 leading-relaxed">
            {language === 'hi' ? ESTIMATE_NON_BINDING_DISCLAIMER_HI : ESTIMATE_NON_BINDING_DISCLAIMER}
          </p>
        </div>
      </div>
    </div>
  );
};

