import React, { useState, useEffect } from 'react';
import { 
  User, 
  MapPin, 
  Clock, 
  DollarSign, 
  Briefcase, 
  CheckCircle, 
  AlertCircle, 
  Search, 
  FileText, 
  Camera, 
  Award, 
  Calendar,
  Layers,
  ChevronRight,
  TrendingUp,
  Download
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { jobsService } from '../../services/jobsService';
import { agreementService } from '../../services/agreementService';
import { systemSettingsService } from '../../services/systemSettingsService';
import { nationalCategoriesService } from '../../services/nationalCategoriesService';
import { JobPost } from '../../../../shared/types/jobs';
import { WorkAgreement } from '../../../../shared/types/agreement';

export const WorkerDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [activeTab, setActiveTab] = useState<'overview' | 'jobs' | 'applications' | 'attendance' | 'ledger'>('overview');
  const [jobs, setJobs] = useState<JobPost[]>([]);
  const [agreements, setAgreements] = useState<WorkAgreement[]>([]);
  const [pricingSettings, setPricingSettings] = useState(systemSettingsService.getSettings());
  const [radiusFilter, setRadiusFilter] = useState<'ALL' | '5KM' | '10KM' | '25KM'>('ALL');
  const [clockedIn, setClockedIn] = useState<boolean>(false);
  const [todayHaziri, setTodayHaziri] = useState<{ inTime?: string; outTime?: string; site?: string }>({});

  useEffect(() => {
    const unsubPricing = systemSettingsService.subscribe((s) => setPricingSettings(s));
    setJobs(jobsService.getAllJobs().filter((j) => j.status === 'OPEN'));
    if (currentUser) {
      setAgreements(agreementService.getAgreementsForUser(currentUser.id));
    }
    return () => unsubPricing();
  }, [currentUser]);

  const handleClockIn = () => {
    const now = new Date().toLocaleTimeString();
    setTodayHaziri({ inTime: now, site: 'Faridabad Sector 15 Site #4' });
    setClockedIn(true);
  };

  const handleClockOut = () => {
    const now = new Date().toLocaleTimeString();
    setTodayHaziri((prev) => ({ ...prev, outTime: now }));
    setClockedIn(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Profile Summary */}
      <div className="bg-gradient-to-r from-blue-700 via-sky-700 to-indigo-800 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 border-2 border-white/40 flex items-center justify-center text-2xl font-black text-white shadow-inner">
              {currentUser?.fullName?.charAt(0) || 'W'}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl md:text-2xl font-black">{currentUser?.fullName || 'कामगार प्रोफाइल'}</h1>
                <span className="bg-emerald-400 text-emerald-950 text-xs font-bold px-2 py-0.5 rounded-full flex items-center space-x-1">
                  <CheckCircle className="w-3 h-3" />
                  <span>{isHi ? 'सत्यापित कामगार' : 'Verified Worker'}</span>
                </span>
              </div>
              <p className="text-sky-200 text-xs md:text-sm mt-0.5">
                {currentUser?.workCategory || 'निर्माण एवं सिविल कार्य'} • {currentUser?.designation || 'कुशल कामगार'}
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-sky-100">
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-300" />
                  <span>{currentUser?.location?.city || 'फरीदाबाद'}, {currentUser?.location?.sector || 'सेक्टर 15'}</span>
                </span>
                <span>•</span>
                <span className="flex items-center space-x-1">
                  <DollarSign className="w-3.5 h-3.5 text-emerald-300" />
                  <span>₹{currentUser?.dailyRate || 850} / {isHi ? 'दहाड़ी दर' : 'Per Day'}</span>
                </span>
                <span>•</span>
                <span className="bg-blue-900/60 px-2 py-0.5 rounded text-[11px] font-mono">
                  ID: {currentUser?.mobileNumber || '+91-XXXXX'}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Haziri Clock */}
          <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-xl p-3 text-center w-full md:w-auto">
            <p className="text-[11px] text-sky-200 uppercase tracking-wider font-semibold">
              {isHi ? 'आज की डिजिटल हाजिरी' : "Today's GPS Attendance"}
            </p>
            <div className="flex items-center justify-center space-x-2 mt-2">
              {!clockedIn ? (
                <button
                  onClick={handleClockIn}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs px-4 py-2 rounded-lg shadow transition flex items-center space-x-1.5"
                >
                  <Clock className="w-4 h-4" />
                  <span>{isHi ? 'हाजिरी लगाएं (IN)' : 'Clock In (GPS)'}</span>
                </button>
              ) : (
                <button
                  onClick={handleClockOut}
                  className="bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs px-4 py-2 rounded-lg shadow transition flex items-center space-x-1.5"
                >
                  <Clock className="w-4 h-4" />
                  <span>{isHi ? 'काम समाप्त (OUT)' : 'Clock Out'}</span>
                </button>
              )}
            </div>
            {todayHaziri.inTime && (
              <p className="text-[10px] text-emerald-300 mt-1">
                In: {todayHaziri.inTime} {todayHaziri.outTime ? `| Out: ${todayHaziri.outTime}` : ''}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex border-b border-slate-200 space-x-2 overflow-x-auto text-xs font-bold">
        {[
          { id: 'overview', labelHi: 'डैशबोर्ड विवरण', labelEn: 'Overview', icon: <Layers className="w-4 h-4" /> },
          { id: 'jobs', labelHi: 'नए काम खोजें', labelEn: 'Browse Jobs', icon: <Search className="w-4 h-4" /> },
          { id: 'applications', labelHi: 'मेरे आवेदन (20 दिन)', labelEn: 'My Applications', icon: <FileText className="w-4 h-4" /> },
          { id: 'attendance', labelHi: 'हाजिरी व पासबुक', labelEn: 'Attendance Log', icon: <Calendar className="w-4 h-4" /> },
          { id: 'ledger', labelHi: 'भुगतान बहीखाता', labelEn: 'Wage Ledger', icon: <DollarSign className="w-4 h-4" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-1.5 px-4 py-2.5 border-b-2 transition whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-blue-600 text-blue-700 bg-blue-50/50'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.icon}
            <span>{isHi ? tab.labelHi : tab.labelEn}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Key Metrics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'इस महीने काम के दिन' : 'Days Worked this Month'}</p>
              <p className="text-2xl font-black text-blue-900 mt-1">18 {isHi ? 'दिन' : 'Days'}</p>
              <p className="text-[11px] text-emerald-600 mt-1 flex items-center space-x-1">
                <TrendingUp className="w-3 h-3" />
                <span>+3 {isHi ? 'पिछले माह से अधिक' : 'vs last month'}</span>
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'कुल अर्जित आय' : 'Total Earnings'}</p>
              <p className="text-2xl font-black text-emerald-700 mt-1">₹15,300</p>
              <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'कमीशन कटा: ₹153 (1%)' : 'Commission: ₹153 (1%)'}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'सक्रिय जॉब आवेदन' : 'Active Applications'}</p>
              <p className="text-2xl font-black text-amber-600 mt-1">2</p>
              <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'शुल्क: ₹10 (वैधता 20 दिन)' : 'Fee: ₹10 (20d validity)'}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'ग्राहक रेटिंग' : 'Employer Rating'}</p>
              <p className="text-2xl font-black text-indigo-700 mt-1">4.9 ★</p>
              <p className="text-[11px] text-slate-500 mt-1">14 {isHi ? 'समीक्षाएं' : 'reviews'}</p>
            </div>
          </div>

          {/* Pricing Rules Notice for Worker */}
          <div className="bg-sky-50 border border-sky-200 rounded-xl p-4 text-xs text-blue-950">
            <h3 className="font-bold text-sm mb-1 text-blue-900">
              {isHi ? 'पारदर्शी सेवा शुल्क संरचना (Labour Bazar)' : 'Transparent Worker Fee Structure (Labour Bazar)'}
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
              <div className="bg-white p-2 rounded border border-sky-200">
                <span className="text-slate-500 block">{isHi ? 'पंजीकरण शुल्क:' : 'Registration Fee:'}</span>
                <strong className="text-emerald-700 font-bold">{isHi ? 'मुफ्त (FREE)' : 'FREE'}</strong>
              </div>
              <div className="bg-white p-2 rounded border border-sky-200">
                <span className="text-slate-500 block">{isHi ? 'काम आवेदन शुल्क:' : 'Job Application Fee:'}</span>
                <strong>₹{pricingSettings.worker.jobApplyOrPostFee} / {pricingSettings.worker.jobFeeValidityDays} {isHi ? 'दिन' : 'days'}</strong>
              </div>
              <div className="bg-white p-2 rounded border border-sky-200">
                <span className="text-slate-500 block">{isHi ? 'कमीशन दर:' : 'Commission:'}</span>
                <strong>{pricingSettings.worker.commissionPercent}% {isHi ? 'मजदूरी दर का' : 'of rate'}</strong>
              </div>
              <div className="bg-white p-2 rounded border border-sky-200">
                <span className="text-slate-500 block">{isHi ? 'ओटीपी / लॉगिन शुल्क:' : 'OTP / Login Fee:'}</span>
                <strong>₹{pricingSettings.worker.otpCharge} / ₹{pricingSettings.worker.websiteLoginCharge}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BROWSE JOBS */}
      {activeTab === 'jobs' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white p-3 rounded-xl border border-slate-200">
            <div className="flex items-center space-x-2 text-xs font-semibold">
              <span>{isHi ? 'दूरी अनुसार फिल्टर:' : 'Radius Filter:'}</span>
              {(['ALL', '5KM', '10KM', '25KM'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRadiusFilter(r)}
                  className={`px-2.5 py-1 rounded-md text-xs font-bold ${
                    radiusFilter === r
                      ? 'bg-blue-600 text-white'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  {r === 'ALL' ? (isHi ? 'सभी' : 'All') : r}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 font-medium">
              {isHi ? 'उपलब्ध कार्य:' : 'Available Postings:'} {jobs.length}
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {jobs.map((job) => (
              <div key={job.id} className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[10px] font-bold uppercase bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                      {job.categoryId || 'Construction'}
                    </span>
                    <h3 className="font-bold text-slate-900 mt-1">{job.title}</h3>
                    <p className="text-xs text-slate-600 mt-1 line-clamp-2">{job.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-black text-emerald-700">₹{job.budgetAmount || 900}</p>
                    <p className="text-[10px] text-slate-500">{isHi ? 'प्रति दिन' : 'per day'}</p>
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="flex items-center space-x-1 text-slate-500">
                    <MapPin className="w-3.5 h-3.5 text-slate-400" />
                    <span>{job.location?.sector || 'Faridabad Sector 15'}</span>
                  </span>
                  <button className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs shadow-2xs">
                    {isHi ? `आवेदन करें (₹${pricingSettings.worker.jobApplyOrPostFee})` : `Apply (₹${pricingSettings.worker.jobApplyOrPostFee})`}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: APPLICATIONS */}
      {activeTab === 'applications' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="font-bold text-sm text-slate-900 mb-3">
            {isHi ? 'मेरे सक्रिय काम आवेदन (20 दिन वैधता)' : 'My Active Applications (20 Days Validity)'}
          </h3>
          <div className="divide-y divide-slate-100">
            <div className="py-3 flex items-center justify-between">
              <div>
                <p className="font-bold text-xs text-slate-900">राजमिस्त्री व चुनाई कार्य - सेक्टर 16 फरीदाबाद</p>
                <p className="text-[11px] text-slate-500">आवेदन तिथि: 10 Nov 2026 • शुल्क भुगतान: ₹10 (रसीद #SK-2026-901)</p>
              </div>
              <div className="text-right">
                <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded">
                  {isHi ? 'स्वीकृत / आवंटित' : 'Accepted / Allocated'}
                </span>
                <p className="text-[10px] text-slate-500 mt-1">{isHi ? 'वैधता शेष: 18 दिन' : 'Remaining: 18 days'}</p>
              </div>
            </div>
            <div className="py-3 flex items-center justify-between">
              <div>
                <p className="font-bold text-xs text-slate-900">घर का प्लास्टर व पुट्टी कार्य - बल्लभगढ़</p>
                <p className="text-[11px] text-slate-500">आवेदन तिथि: 11 Nov 2026 • शुल्क भुगतान: ₹10 (रसीद #SK-2026-912)</p>
              </div>
              <div className="text-right">
                <span className="bg-amber-100 text-amber-800 text-[11px] font-bold px-2 py-0.5 rounded">
                  {isHi ? 'समीक्षाधीन' : 'In Review'}
                </span>
                <p className="text-[10px] text-slate-500 mt-1">{isHi ? 'वैधता शेष: 19 दिन' : 'Remaining: 19 days'}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: ATTENDANCE & PASSBOOK */}
      {activeTab === 'attendance' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-sm text-slate-900">
              {isHi ? 'डिजिटल हाजिरी रजिस्टर व कामगार पासबुक' : 'Digital Attendance Register & Worker Passbook'}
            </h3>
            <button className="flex items-center space-x-1 text-xs font-bold text-blue-700 hover:text-blue-900">
              <Download className="w-3.5 h-3.5" />
              <span>{isHi ? 'पासबुक डाउनलोड करें (PDF)' : 'Download Passbook'}</span>
            </button>
          </div>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold">
              <tr>
                <th className="p-2.5">दिनांक (Date)</th>
                <th className="p-2.5">कार्यस्थल (Site)</th>
                <th className="p-2.5">हाजिरी समय (Clock IN/OUT)</th>
                <th className="p-2.5">दहाड़ी मजदूरी (Wage)</th>
                <th className="p-2.5">सत्यापन स्थिति (Status)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="p-2.5 font-medium">12 Nov 2026</td>
                <td className="p-2.5">सेक्टर 15 फरीदाबाद साइट #4</td>
                <td className="p-2.5 font-mono">08:45 AM - 05:15 PM</td>
                <td className="p-2.5 font-bold text-emerald-700">₹850</td>
                <td className="p-2.5"><span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold">Verified GPS</span></td>
              </tr>
              <tr>
                <td className="p-2.5 font-medium">11 Nov 2026</td>
                <td className="p-2.5">सेक्टर 15 फरीदाबाद साइट #4</td>
                <td className="p-2.5 font-mono">08:50 AM - 05:20 PM</td>
                <td className="p-2.5 font-bold text-emerald-700">₹850</td>
                <td className="p-2.5"><span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold">Verified GPS</span></td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 5: LEDGER */}
      {activeTab === 'ledger' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="font-bold text-sm text-slate-900 mb-3">
            {isHi ? 'मजदूरी एवं कमीशन बहीखाता (Ledger)' : 'Direct Wage & Commission Ledger'}
          </h3>
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center justify-between mb-4">
            <div>
              <p className="text-xs text-emerald-900 font-bold">{isHi ? 'कुल प्राप्य शुद्ध भुगतान (Net Payable)' : 'Net Payable Balance'}</p>
              <p className="text-2xl font-black text-emerald-800">₹3,400</p>
            </div>
            <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-lg shadow-sm">
              {isHi ? 'बैंक / UPI में ट्रांसफर करें' : 'Transfer to Bank/UPI'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
