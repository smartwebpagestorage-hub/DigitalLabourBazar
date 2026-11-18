import React, { useState, useEffect } from 'react';
import { 
  Building, 
  MapPin, 
  PlusCircle, 
  Users, 
  DollarSign, 
  FileSpreadsheet, 
  CheckCircle, 
  Clock, 
  Briefcase,
  FileCheck2,
  Calendar,
  Download,
  Layers,
  ShieldCheck,
  UserPlus
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { organisationService } from '../../services/organisationService';
import { systemSettingsService } from '../../services/systemSettingsService';
import { nationalCategoriesService } from '../../services/nationalCategoriesService';
import { OrganisationProfile, OrganisationVacancy, OrganisationRosterEmployee } from '../../../../shared/types/organisation';

export const OrganisationDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [activeTab, setActiveTab] = useState<'overview' | 'vacancies' | 'roster' | 'attendance' | 'invoices'>('overview');
  const [profile, setProfile] = useState<OrganisationProfile | undefined>();
  const [vacancies, setVacancies] = useState<OrganisationVacancy[]>([]);
  const [roster, setRoster] = useState<OrganisationRosterEmployee[]>([]);
  const [pricingSettings, setPricingSettings] = useState(systemSettingsService.getSettings());
  const [categories, setCategories] = useState(nationalCategoriesService.getAllCategories(true));

  // Vacancy Form Modal State
  const [showAddVacancy, setShowAddVacancy] = useState<boolean>(false);
  const [jobTitle, setJobTitle] = useState<string>('');
  const [category, setCategory] = useState<string>('industrial');
  const [workersNeeded, setWorkersNeeded] = useState<number>(5);
  const [rateAmount, setRateAmount] = useState<number>(800);
  const [shiftHours, setShiftHours] = useState<string>('09:00 AM - 06:00 PM');
  const [reportingOfficer, setReportingOfficer] = useState<string>('Rajesh Kumar (HR Manager)');

  // Roster Employee Modal State
  const [showAddEmployee, setShowAddEmployee] = useState<boolean>(false);
  const [empName, setEmpName] = useState<string>('');
  const [empMobile, setEmpMobile] = useState<string>('');
  const [empDesignation, setEmpDesignation] = useState<string>('');
  const [empSalary, setEmpSalary] = useState<number>(22000);

  useEffect(() => {
    const unsubOrg = organisationService.subscribe(() => {
      if (currentUser) {
        const p = organisationService.getProfileByUserId(currentUser.id);
        setProfile(p);
        if (p) {
          setVacancies(organisationService.getVacanciesForOrganisation(p.id));
          setRoster(organisationService.getRosterEmployees(p.id));
        }
      }
    });

    const unsubPrice = systemSettingsService.subscribe((s) => setPricingSettings(s));
    return () => {
      unOrg();
      unsubPrice();
    };
    function unOrg() { unsubOrg(); }
  }, [currentUser]);

  const handlePostVacancy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!jobTitle.trim()) return;

    await organisationService.postVacancy({
      organisationId: profile?.id || 'ORG_DEMO',
      organisationName: profile?.organisationName || 'Prime Infra & Builders',
      jobTitle,
      workCategory: category,
      briefDescription: `${workersNeeded} workers needed for ${jobTitle}`,
      detailedDescription: `Full shift employment at Faridabad plant/site. Timings: ${shiftHours}`,
      workersNeeded,
      requiredSkills: [category],
      requiredExperienceYears: 2,
      rateType: 'DAILY',
      rateAmount,
      shiftHours,
      contractDuration: '6 Months',
      worksiteAddress: 'Faridabad Industrial Area, Sector 24',
      worksiteGpsLocation: { latitude: 28.3800, longitude: 77.3100, address: 'Sector 24, Faridabad' },
      reportingOfficerName: reportingOfficer,
      reportingOfficerContact: '+91-9811122334'
    });

    setShowAddVacancy(false);
    setJobTitle('');
  };

  const handleAddEmployee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!empName.trim() || !empMobile.trim()) return;

    await organisationService.addRosterEmployee({
      organisationId: profile?.id || 'ORG_DEMO',
      employeeName: empName,
      mobileNumber: empMobile,
      designationOrTrade: empDesignation || 'Plant Operator',
      dailyOrMonthlySalary: empSalary,
      salaryType: 'MONTHLY',
      shiftTiming: 'Shift A (8 hrs)',
      workSiteAddress: 'Faridabad Sector 24 Facility',
      status: 'ACTIVE'
    });

    setShowAddEmployee(false);
    setEmpName('');
    setEmpMobile('');
  };

  return (
    <div className="space-y-6">
      {/* Organisation Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/20 border-2 border-indigo-400/30 flex items-center justify-center text-2xl font-black text-indigo-300">
              <Building className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl md:text-2xl font-black">{profile?.organisationName || 'कंपनी / औद्योगिक संस्था पोर्टल'}</h1>
                <span className="bg-indigo-400 text-indigo-950 text-xs font-bold px-2 py-0.5 rounded-full flex items-center space-x-1">
                  <ShieldCheck className="w-3 h-3" />
                  <span>{isHi ? 'पंजीकृत कॉर्पोरेट' : 'Verified Enterprise'}</span>
                </span>
              </div>
              <p className="text-indigo-200 text-xs md:text-sm mt-0.5">
                {profile?.organisationType || 'LLP / Private Ltd'} • GSTIN: 06AAACL1234F1Z5 • PAN: AAACL1234F
              </p>
              <div className="flex items-center space-x-3 mt-2 text-xs text-indigo-200">
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-300" />
                  <span>{profile?.primaryWorksiteAddress || 'फरीदाबाद इंडस्ट्रियल एरिया'}</span>
                </span>
                <span>•</span>
                <span>नोडल अधिकारी: {profile?.registeringOfficialName || 'राजेश कुमार'}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowAddVacancy(true)}
              className="bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-md transition flex items-center space-x-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{isHi ? 'थोक भर्ती पोस्ट करें (₹10/कामगार)' : 'Bulk Vacancy (₹10/worker)'}</span>
            </button>
            <button
              onClick={() => setShowAddEmployee(true)}
              className="bg-indigo-700 hover:bg-indigo-600 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-md transition flex items-center space-x-1.5"
            >
              <UserPlus className="w-4 h-4" />
              <span>{isHi ? 'कर्मचारी जोड़ें' : 'Add Employee'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-2 overflow-x-auto text-xs font-bold">
        {[
          { id: 'overview', labelHi: 'कॉर्पोरेट ओवरव्यू', labelEn: 'Overview', icon: <Layers className="w-4 h-4" /> },
          { id: 'vacancies', labelHi: 'थोक रिक्तियां (Vacancies)', labelEn: 'Bulk Vacancies', icon: <Briefcase className="w-4 h-4" /> },
          { id: 'roster', labelHi: 'कर्मचारी रोस्टर (Roster)', labelEn: 'Employee Roster', icon: <Users className="w-4 h-4" /> },
          { id: 'attendance', labelHi: 'डिजिटल उपस्थिति व शिफ्ट', labelEn: 'Shift Attendance', icon: <Clock className="w-4 h-4" /> },
          { id: 'invoices', labelHi: 'मासिक चालान व GST रिपोर्ट', labelEn: 'Invoices & Reports', icon: <FileSpreadsheet className="w-4 h-4" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-1.5 px-4 py-2.5 border-b-2 transition whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-indigo-600 text-indigo-700 bg-indigo-50/50'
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
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'सक्रिय रिक्तियां' : 'Active Openings'}</p>
              <p className="text-2xl font-black text-indigo-900 mt-1">{vacancies.length || 2}</p>
              <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'कुल मांग: 25 कामगार' : 'Demand: 25 workers'}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'पंजीकृत कर्मचारी' : 'Roster Employees'}</p>
              <p className="text-2xl font-black text-blue-800 mt-1">{roster.length || 18}</p>
              <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'नियंत्रित एक्सेस सक्रिय' : 'Controlled access active'}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'आज की उपस्थिति दर' : "Today's Attendance"}</p>
              <p className="text-2xl font-black text-emerald-700 mt-1">94.4%</p>
              <p className="text-[11px] text-emerald-600 mt-1">17/18 {isHi ? 'उपस्थित (GPS Verified)' : 'Present'}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'मासिक पेरोल कुल' : 'Monthly Payroll'}</p>
              <p className="text-2xl font-black text-slate-900 mt-1">₹3,96,000</p>
              <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'प्लेटफॉर्म कमीशन: 2%' : 'Commission: 2%'}</p>
            </div>
          </div>

          {/* Pricing rules info */}
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl p-4 text-xs text-indigo-950">
            <h3 className="font-bold text-sm mb-1 text-indigo-900">
              {isHi ? 'संस्था / कंपनी शुल्क संरचना (Labour Bazar)' : 'Enterprise Fee Rules (Labour Bazar)'}
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
              <div className="bg-white p-2 rounded border border-indigo-200">
                <span className="text-slate-500 block">{isHi ? 'एकमुश्त पंजीकरण:' : 'One-time Reg Fee:'}</span>
                <strong className="text-indigo-900 font-bold">₹{pricingSettings.employerOrganisation.registrationFee}</strong>
              </div>
              <div className="bg-white p-2 rounded border border-indigo-200">
                <span className="text-slate-500 block">{isHi ? 'रिक्ति आवेदन शुल्क:' : 'Job Post Fee:'}</span>
                <strong>₹{pricingSettings.employerOrganisation.jobApplyOrPostFee} / {isHi ? 'कामगार / 20 दिन' : 'worker / 20 days'}</strong>
              </div>
              <div className="bg-white p-2 rounded border border-indigo-200">
                <span className="text-slate-500 block">{isHi ? 'कमीशन दर:' : 'Commission:'}</span>
                <strong>{pricingSettings.employerOrganisation.commissionPercent}% {isHi ? 'कुल देय दर का' : 'of rate'}</strong>
              </div>
              <div className="bg-white p-2 rounded border border-indigo-200">
                <span className="text-slate-500 block">{isHi ? 'ओटीपी / लॉगिन शुल्क:' : 'OTP / Login Fee:'}</span>
                <strong>₹{pricingSettings.employerOrganisation.otpCharge} / ₹{pricingSettings.employerOrganisation.websiteLoginCharge}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VACANCIES */}
      {activeTab === 'vacancies' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">
              {isHi ? 'सक्रिय कॉर्पोरेट रिक्तियां एवं थोक आवश्यकताएं' : 'Active Corporate Vacancies & Bulk Postings'}
            </h3>
            <button
              onClick={() => setShowAddVacancy(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg flex items-center space-x-1"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{isHi ? 'नई रिक्ति जोड़ें' : 'Add Vacancy'}</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {vacancies.length === 0 ? (
              <p className="text-slate-500 py-4 text-center">{isHi ? 'कोई सक्रिय रिक्ति नहीं है।' : 'No active vacancies posted yet.'}</p>
            ) : (
              vacancies.map((v) => (
                <div key={v.id} className="py-3 flex items-start justify-between">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">{v.jobTitle}</h4>
                    <p className="text-slate-500 mt-0.5">
                      {v.workCategory} • {v.workersNeeded} {isHi ? 'कामगार अपेक्षित' : 'workers required'} • ₹{v.rateAmount}/दिन • शिफ्ट: {v.shiftHours}
                    </p>
                    <p className="text-[11px] text-indigo-700 font-semibold mt-1">
                      {isHi ? 'रिपोर्टिंग अधिकारी:' : 'Reporting Officer:'} {v.reportingOfficerName} ({v.reportingOfficerContact})
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold">
                      {v.status}
                    </span>
                    <p className="text-[10px] text-slate-500 mt-1">शुल्क भुगतान: ₹{v.postingFeePaid}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: ROSTER */}
      {activeTab === 'roster' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">
              {isHi ? 'संस्था के अधीन पंजीकृत कर्मचारी / कामगार रोस्टर' : 'Organization Managed Employee Roster'}
            </h3>
            <button
              onClick={() => setShowAddEmployee(true)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs px-3 py-1.5 rounded-lg flex items-center space-x-1"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{isHi ? 'नया कर्मचारी जोड़ें' : 'Add Employee'}</span>
            </button>
          </div>

          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold">
              <tr>
                <th className="p-2.5">कर्मचारी नाम (Name)</th>
                <th className="p-2.5">मोबाइल (Mobile)</th>
                <th className="p-2.5">पद / ट्रेड (Designation)</th>
                <th className="p-2.5">मासिक वेतन (Salary)</th>
                <th className="p-2.5">स्थिति (Status)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {roster.map((e) => (
                <tr key={e.id}>
                  <td className="p-2.5 font-bold text-slate-900">{e.employeeName}</td>
                  <td className="p-2.5 font-mono">{e.mobileNumber}</td>
                  <td className="p-2.5">{e.designationOrTrade}</td>
                  <td className="p-2.5 font-semibold text-emerald-700">₹{e.dailyOrMonthlySalary.toLocaleString()}</td>
                  <td className="p-2.5">
                    <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded text-[10px] font-bold">
                      {e.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 4: ATTENDANCE */}
      {activeTab === 'attendance' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="font-bold text-sm text-slate-900 mb-3">
            {isHi ? 'प्लांट / वर्कसाइट उपस्थिति रजिस्टर (GPS जियोफेंसिंग)' : 'Plant / Worksite Geofenced Attendance'}
          </h3>
          <p className="text-xs text-slate-500 mb-4">
            {isHi ? 'फरीदाबाद सेक्टर 24 प्लांट में कार्यरत सभी 18 कामगारों की दैनिक हाजिरी रिपोर्ट' : 'Daily biometric/GPS attendance report'}
          </p>
          <div className="border border-slate-200 rounded-lg p-3 bg-slate-50 flex items-center justify-between text-xs font-semibold">
            <span>{isHi ? 'आज का उपस्थित स्टाफ: 17/18 (94.4%)' : 'Today Present: 17/18'}</span>
            <button className="text-blue-700 font-bold hover:underline flex items-center space-x-1">
              <Download className="w-3.5 h-3.5" />
              <span>{isHi ? 'दैनिक हाजिरी एक्सेल शीट' : 'Export Attendance'}</span>
            </button>
          </div>
        </div>
      )}

      {/* TAB 5: INVOICES & REPORTS */}
      {activeTab === 'invoices' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="font-bold text-sm text-slate-900 mb-3">
            {isHi ? 'कॉर्पोरेट टैक्स इनवॉइस व वैधानिक अनुपालन रिपोर्ट (GST 18%)' : 'Corporate Tax Invoices & Statutory Reports'}
          </h3>
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-50 text-slate-600 font-bold">
              <tr>
                <th className="p-2.5">चालान # (Invoice #)</th>
                <th className="p-2.5">अवधि (Period)</th>
                <th className="p-2.5">कुल कर्मचारी (Staff)</th>
                <th className="p-2.5">कुल पेरोल (Payroll)</th>
                <th className="p-2.5">कमीशन (2%)</th>
                <th className="p-2.5">GST (18%)</th>
                <th className="p-2.5">डाउनलोड</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              <tr>
                <td className="p-2.5 font-mono">INV-2026-FBD-101</td>
                <td className="p-2.5">October 2026</td>
                <td className="p-2.5">18 Workers</td>
                <td className="p-2.5 font-bold">₹3,96,000</td>
                <td className="p-2.5 text-blue-700">₹7,920</td>
                <td className="p-2.5 font-mono">₹1,425.60</td>
                <td className="p-2.5">
                  <button className="text-indigo-600 font-bold hover:underline flex items-center space-x-1">
                    <Download className="w-3 h-3" />
                    <span>PDF</span>
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      {/* ADD VACANCY MODAL */}
      {showAddVacancy && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl text-xs space-y-4">
            <h3 className="font-bold text-base text-slate-900">
              {isHi ? 'नई थोक रिक्ति पोस्ट करें' : 'Post New Bulk Vacancy'}
            </h3>
            <form onSubmit={handlePostVacancy} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'पद / काम का शीर्षक:' : 'Job Title:'}</label>
                <input
                  type="text"
                  placeholder={isHi ? 'उदा. सीएनसी मशीन ऑपरेटर एवं हेल्पर' : 'e.g. CNC Machine Operator'}
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'कार्य श्रेणी:' : 'Category:'}</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{isHi ? c.nameHi : c.nameEn}</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'अपेक्षित कामगार संख्या:' : 'Workers Needed:'}</label>
                  <input
                    type="number"
                    min={1}
                    value={workersNeeded}
                    onChange={(e) => setWorkersNeeded(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'दैनिक वेतन दर (₹):' : 'Daily Wage Rate (₹):'}</label>
                  <input
                    type="number"
                    value={rateAmount}
                    onChange={(e) => setRateAmount(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'शिफ्ट का समय:' : 'Shift Timing:'}</label>
                <input
                  type="text"
                  value={shiftHours}
                  onChange={(e) => setShiftHours(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                />
              </div>

              <div className="bg-indigo-50 p-2.5 rounded-lg border border-indigo-200">
                <p className="font-semibold text-indigo-900">
                  {isHi 
                    ? `कुल पोस्टिंग शुल्क: ${workersNeeded} कामगार × ₹${pricingSettings.employerOrganisation.jobApplyOrPostFee} = ₹${workersNeeded * pricingSettings.employerOrganisation.jobApplyOrPostFee} (वैधता 20 दिन)`
                    : `Total Fee: ${workersNeeded} workers × ₹${pricingSettings.employerOrganisation.jobApplyOrPostFee} = ₹${workersNeeded * pricingSettings.employerOrganisation.jobApplyOrPostFee}`}
                </p>
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddVacancy(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg"
                >
                  {isHi ? 'पोस्ट करें व रसीद बनाएं' : 'Post Vacancy'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD EMPLOYEE MODAL */}
      {showAddEmployee && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl text-xs space-y-4">
            <h3 className="font-bold text-base text-slate-900">
              {isHi ? 'संस्था के रोस्टर में कर्मचारी जोड़ें' : 'Add Employee to Roster'}
            </h3>
            <form onSubmit={handleAddEmployee} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'कर्मचारी का पूरा नाम:' : 'Employee Full Name:'}</label>
                <input
                  type="text"
                  value={empName}
                  onChange={(e) => setEmpName(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'मोबाइल नंबर (OTP आईडी):' : 'Mobile Number:'}</label>
                <input
                  type="tel"
                  placeholder="+91-98XXXXXXXX"
                  value={empMobile}
                  onChange={(e) => setEmpMobile(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'पद / ट्रेड:' : 'Designation / Trade:'}</label>
                <input
                  type="text"
                  placeholder={isHi ? 'उदा. वेल्डर / मशीन ऑपरेटर' : 'e.g. Welder'}
                  value={empDesignation}
                  onChange={(e) => setEmpDesignation(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'मासिक वेतन (₹):' : 'Monthly Salary (₹):'}</label>
                <input
                  type="number"
                  value={empSalary}
                  onChange={(e) => setEmpSalary(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddEmployee(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg"
                >
                  {isHi ? 'रोस्टर में जोड़ें' : 'Save Employee'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

