import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  MapPin, 
  PlusCircle, 
  Users, 
  DollarSign, 
  CheckCircle, 
  Clock, 
  AlertCircle,
  FileCheck2,
  Camera,
  Layers,
  Calendar,
  Download
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { systemSettingsService } from '../../services/systemSettingsService';
import { nationalCategoriesService } from '../../services/nationalCategoriesService';
import { jobsService } from '../../services/jobsService';
import { JobPost } from '../../../../shared/types/jobs';

export const EmployerDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [activeTab, setActiveTab] = useState<'overview' | 'post_job' | 'my_postings' | 'attendance_approvals' | 'payments'>('overview');
  const [pricingSettings, setPricingSettings] = useState(systemSettingsService.getSettings());
  const [categories, setCategories] = useState(nationalCategoriesService.getAllCategories(true));
  
  // Job Post Form State
  const [selectedCategory, setSelectedCategory] = useState<string>('construction');
  const [workTitle, setWorkTitle] = useState<string>('');
  const [briefDescription, setBriefDescription] = useState<string>('');
  const [workersCount, setWorkersCount] = useState<number>(1);
  const [dailyBudget, setDailyBudget] = useState<number>(850);
  const [workSiteAddress, setWorkSiteAddress] = useState<string>('Faridabad Sector 15');
  const [gpsConsent, setGpsConsent] = useState<boolean>(true);
  const [postSuccessMsg, setPostSuccessMsg] = useState<string>('');

  useEffect(() => {
    const unsub = systemSettingsService.subscribe((s) => setPricingSettings(s));
    const unsubCats = nationalCategoriesService.subscribe((c) => setCategories(c));
    return () => {
      unsub();
      unsubCats();
    };
  }, []);

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!workTitle.trim() || !briefDescription.trim()) return;

    try {
      const created = await jobsService.createJob({
        customerId: currentUser?.id || 'demo_employer',
        customerName: currentUser?.fullName || 'Employer',
        title: workTitle,
        description: briefDescription,
        primaryRole: 'LABOUR',
        categoryId: selectedCategory,
        skillsRequired: [selectedCategory],
        location: {
          sector: workSiteAddress,
          locality: workSiteAddress,
          city: 'Faridabad',
          district: 'Faridabad',
          state: 'Haryana',
          pinCode: '121007',
          geohash: 'ttnfg7',
          coordinates: { latitude: 28.4089, longitude: 77.3178 },
          addressConfidential: false
        },
        budgetType: 'DAILY',
        budgetAmount: dailyBudget,
        durationDays: 3,
        workersNeeded: workersCount,
        expectedStartDate: new Date().toISOString().split('T')[0]
      });

      setPostSuccessMsg(
        isHi 
          ? `कार्य सफलता से पोस्ट किया गया! (जॉब आईडी: ${created.id}) - शुल्क ₹${pricingSettings.employerIndividual.jobApplyOrPostFee} (वैधता 20 दिन)`
          : `Job posted successfully! (ID: ${created.id}) - Fee ₹${pricingSettings.employerIndividual.jobApplyOrPostFee} (20 days validity)`
      );
      setWorkTitle('');
      setBriefDescription('');
      setTimeout(() => setPostSuccessMsg(''), 5000);
    } catch (err: any) {
      console.error('Job post error:', err);
    }
  };

  return (
    <div className="space-y-6">
      {/* Employer Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-blue-900 to-indigo-950 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 border-2 border-white/30 flex items-center justify-center text-2xl font-black text-white">
              {currentUser?.fullName?.charAt(0) || 'E'}
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl md:text-2xl font-black">{currentUser?.fullName || 'व्यक्तिगत नियोक्ता'}</h1>
                <span className="bg-sky-400 text-sky-950 text-xs font-bold px-2 py-0.5 rounded-full">
                  {isHi ? 'गृहस्थ / नियोक्ता' : 'Individual Employer'}
                </span>
              </div>
              <p className="text-sky-200 text-xs md:text-sm mt-0.5">
                {isHi ? 'फरीदाबाद एवं राष्ट्रीय श्रम बाजार पोर्टल' : 'Faridabad & National Labour Portal'}
              </p>
              <div className="flex items-center space-x-3 mt-2 text-xs text-sky-100">
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-300" />
                  <span>{currentUser?.location?.sector || 'फरीदाबाद सेक्टर 15'}</span>
                </span>
                <span>•</span>
                <span>{currentUser?.mobileNumber || '+91-9811122334'}</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setActiveTab('post_job')}
            className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-md transition flex items-center space-x-1.5"
          >
            <PlusCircle className="w-4 h-4" />
            <span>{isHi ? 'नया काम पोस्ट करें (₹20)' : 'Post New Job (₹20)'}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-2 overflow-x-auto text-xs font-bold">
        {[
          { id: 'overview', labelHi: 'डैशबोर्ड विवरण', labelEn: 'Overview', icon: <Layers className="w-4 h-4" /> },
          { id: 'post_job', labelHi: 'काम पोस्ट करें (20 दिन)', labelEn: 'Post Work', icon: <PlusCircle className="w-4 h-4" /> },
          { id: 'my_postings', labelHi: 'मेरी कार्य पोस्टिंग', labelEn: 'My Postings', icon: <FileCheck2 className="w-4 h-4" /> },
          { id: 'attendance_approvals', labelHi: 'हाजिरी स्वीकृति (GPS)', labelEn: 'Attendance Approvals', icon: <Clock className="w-4 h-4" /> },
          { id: 'payments', labelHi: 'भुगतान व रसीदें', labelEn: 'Payments & Receipts', icon: <DollarSign className="w-4 h-4" /> }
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
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'सक्रिय कार्य पोस्टिंग' : 'Active Job Postings'}</p>
              <p className="text-2xl font-black text-blue-900 mt-1">3</p>
              <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'वैधता: 20 दिन प्रति पोस्ट' : '20 days validity each'}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'कार्यरत कामगार' : 'Active Workers On Site'}</p>
              <p className="text-2xl font-black text-emerald-700 mt-1">4</p>
              <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'GPS द्वारा सत्यापित' : 'GPS verified attendance'}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'कुल किया गया भुगतान' : 'Total Wages Paid'}</p>
              <p className="text-2xl font-black text-slate-900 mt-1">₹34,000</p>
              <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'प्लेटफॉर्म कमीशन: 2%' : 'Platform fee: 2%'}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'लंबित हाजिरी स्वीकृति' : 'Pending Attendance'}</p>
              <p className="text-2xl font-black text-amber-600 mt-1">2</p>
              <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'तत्काल स्वीकृति अपेक्षित' : 'Action required'}</p>
            </div>
          </div>

          {/* Pricing rules info */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-xs text-blue-950">
            <h3 className="font-bold text-sm mb-1 text-blue-900">
              {isHi ? 'पारदर्शी नियोक्ता शुल्क नियम (Labour Bazar)' : 'Transparent Employer Fee Rules (Labour Bazar)'}
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
              <div className="bg-white p-2 rounded border border-blue-200">
                <span className="text-slate-500 block">{isHi ? 'पंजीकरण:' : 'Registration:'}</span>
                <strong className="text-emerald-700 font-bold">{isHi ? 'मुफ्त (FREE)' : 'FREE'}</strong>
              </div>
              <div className="bg-white p-2 rounded border border-blue-200">
                <span className="text-slate-500 block">{isHi ? 'काम पोस्ट शुल्क:' : 'Job Post Fee:'}</span>
                <strong>₹{pricingSettings.employerIndividual.jobApplyOrPostFee} / {pricingSettings.employerIndividual.jobFeeValidityDays} {isHi ? 'दिन' : 'days'}</strong>
              </div>
              <div className="bg-white p-2 rounded border border-blue-200">
                <span className="text-slate-500 block">{isHi ? 'कमीशन दर:' : 'Commission:'}</span>
                <strong>{pricingSettings.employerIndividual.commissionPercent}% {isHi ? 'मजदूरी दर का' : 'of rate'}</strong>
              </div>
              <div className="bg-white p-2 rounded border border-blue-200">
                <span className="text-slate-500 block">{isHi ? 'ओटीपी / लॉगिन शुल्क:' : 'OTP / Login Fee:'}</span>
                <strong>₹{pricingSettings.employerIndividual.otpCharge} / ₹{pricingSettings.employerIndividual.websiteLoginCharge}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: POST JOB */}
      {activeTab === 'post_job' && (
        <div className="bg-white rounded-xl border border-slate-200 p-6 max-w-2xl mx-auto shadow-sm">
          <h2 className="text-base font-bold text-slate-900 mb-1">
            {isHi ? 'नया कार्य पोस्ट करें (स्मार्ट काम आवश्यकता)' : 'Post New Work Requirement'}
          </h2>
          <p className="text-xs text-slate-500 mb-4">
            {isHi 
              ? `पोस्टिंग शुल्क: ₹${pricingSettings.employerIndividual.jobApplyOrPostFee} (20 दिन तक पोर्टल पर सक्रिय रहेगा)`
              : `Posting Fee: ₹${pricingSettings.employerIndividual.jobApplyOrPostFee} (Active for 20 days)`}
          </p>

          {postSuccessMsg && (
            <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-3 rounded-lg text-xs font-semibold mb-4 flex items-center space-x-2">
              <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{postSuccessMsg}</span>
            </div>
          )}

          <form onSubmit={handleCreateJob} className="space-y-4 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isHi ? 'कार्य श्रेणी चुनें (16 राष्ट्रीय श्रेणियों में से):' : 'Select Work Category (16 National Categories):'}
              </label>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 font-medium"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.orderIndex}. {isHi ? c.nameHi : c.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isHi ? 'कार्य का शीर्षक:' : 'Job Title:'}
              </label>
              <input
                type="text"
                placeholder={isHi ? 'उदा. घर के लिए कुशल राजमिस्त्री व सहायक की आवश्यकता' : 'e.g. Mason & Helper needed for residential floor'}
                value={workTitle}
                onChange={(e) => setWorkTitle(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 font-medium"
                required
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isHi ? 'संक्षिप्त कार्य विवरण (अधिकतम 100 अक्षर):' : 'Brief Work Description (Max 100 chars):'}
              </label>
              <input
                type="text"
                maxLength={100}
                placeholder={isHi ? 'उदा. फरीदाबाद सेक्टर 15 में 2 दिन के लिए ईंट चुनाई कार्य' : 'e.g. Brick wall masonry work for 2 days in Sector 15'}
                value={briefDescription}
                onChange={(e) => setBriefDescription(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 font-medium"
                required
              />
              <span className="text-[10px] text-slate-400 block text-right">{briefDescription.length}/100</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'आवश्यक कामगार संख्या:' : 'Workers Needed:'}
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={workersCount}
                  onChange={(e) => setWorkersCount(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2.5 font-medium"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  {isHi ? 'प्रस्तावित दैनिक बजट (₹/दिन):' : 'Proposed Daily Budget (₹/day):'}
                </label>
                <input
                  type="number"
                  step={50}
                  min={300}
                  value={dailyBudget}
                  onChange={(e) => setDailyBudget(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2.5 font-medium"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                {isHi ? 'कार्यस्थल का पता (सर्विस लोकेशन):' : 'Worksite Address (Service Location):'}
              </label>
              <input
                type="text"
                value={workSiteAddress}
                onChange={(e) => setWorkSiteAddress(e.target.value)}
                className="w-full border border-slate-300 rounded-lg p-2.5 font-medium"
                required
              />
            </div>

            <div className="bg-sky-50 p-3 rounded-lg border border-sky-200">
              <label className="flex items-center space-x-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={gpsConsent}
                  onChange={(e) => setGpsConsent(e.target.checked)}
                  className="rounded text-blue-600"
                />
                <span className="font-semibold text-blue-950">
                  {isHi 
                    ? 'कार्यस्थल की GPS लोकेशन और फोटो साझा करने की स्पष्ट सहमति प्रदान करता हूँ।' 
                    : 'I grant consent to capture and verify GPS coordinates of the workplace.'}
                </span>
              </label>
            </div>

            <button
              type="submit"
              disabled={!gpsConsent}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-bold p-3 rounded-xl shadow-md text-xs transition"
            >
              {isHi 
                ? `कार्य पोस्ट करें एवं ₹${pricingSettings.employerIndividual.jobApplyOrPostFee} शुल्क रसीद जनरेट करें`
                : `Post Job & Generate ₹${pricingSettings.employerIndividual.jobApplyOrPostFee} Receipt`}
            </button>
          </form>
        </div>
      )}

      {/* TAB 3: ATTENDANCE APPROVALS */}
      {activeTab === 'attendance_approvals' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="font-bold text-sm text-slate-900 mb-3">
            {isHi ? 'कार्यस्थल दैनिक हाजिरी सत्यापन (GPS आधारित)' : 'Worksite GPS Attendance Approvals'}
          </h3>
          <div className="space-y-3">
            <div className="p-3 border border-slate-200 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-bold text-slate-900">राम सेवक (राजमिस्त्री)</p>
                <p className="text-slate-500 text-[11px]">
                  दिनांक: 12 Nov 2026 • इन समय: 08:45 AM (GPS दूरी: 12 मीटर भीतर) • देय: ₹850
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg">
                  {isHi ? 'स्वीकृत करें (Approve)' : 'Approve'}
                </button>
                <button className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold px-3 py-1.5 rounded-lg">
                  {isHi ? 'अस्वीकृत' : 'Reject'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: PAYMENTS & RECEIPTS */}
      {activeTab === 'payments' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="font-bold text-sm text-slate-900 mb-3">
            {isHi ? 'भुगतान एवं प्लेटफॉर्म कमीशन रसीदें (2%)' : 'Payments & Platform Commission Receipts (2%)'}
          </h3>
          <div className="border border-slate-200 rounded-lg overflow-hidden text-xs">
            <table className="w-full text-left">
              <thead className="bg-slate-50 text-slate-600 font-bold">
                <tr>
                  <th className="p-2.5">रसीद संख्या (Receipt #)</th>
                  <th className="p-2.5">विवरण (Description)</th>
                  <th className="p-2.5">कामगार भुगतान (Wage)</th>
                  <th className="p-2.5">कमीशन (2%)</th>
                  <th className="p-2.5">कुल देय (Total)</th>
                  <th className="p-2.5">डाउनलोड</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                <tr>
                  <td className="p-2.5 font-mono">RCP-2026-881</td>
                  <td className="p-2.5">राजमिस्त्री हाजिरी भुगतान</td>
                  <td className="p-2.5 font-bold">₹850</td>
                  <td className="p-2.5 text-blue-700">₹17</td>
                  <td className="p-2.5 font-black text-emerald-800">₹867</td>
                  <td className="p-2.5">
                    <button className="text-blue-600 font-bold hover:underline flex items-center space-x-1">
                      <Download className="w-3 h-3" />
                      <span>PDF</span>
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
