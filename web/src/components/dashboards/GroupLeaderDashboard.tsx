import React, { useState, useEffect } from 'react';
import { 
  Users2, 
  MapPin, 
  UserPlus, 
  DollarSign, 
  CheckCircle, 
  Clock, 
  Briefcase, 
  FileCheck2, 
  AlertCircle,
  Share2,
  Trash2,
  Layers,
  Award
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { groupLeaderService } from '../../services/groupLeaderService';
import { systemSettingsService } from '../../services/systemSettingsService';
import { jobsService } from '../../services/jobsService';
import { LBGroup, GroupMemberWorker } from '../../../../shared/types/group';
import { JobPost } from '../../../../shared/types/jobs';

export const GroupLeaderDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [activeTab, setActiveTab] = useState<'overview' | 'roster' | 'apply_jobs' | 'applications' | 'earnings'>('overview');
  const [group, setGroup] = useState<LBGroup | undefined>();
  const [pricingSettings, setPricingSettings] = useState(systemSettingsService.getSettings());
  const [openJobs, setOpenJobs] = useState<JobPost[]>([]);

  // Add Worker Modal State
  const [showAddWorker, setShowAddWorker] = useState<boolean>(false);
  const [workerName, setWorkerName] = useState<string>('');
  const [workerMobile, setWorkerMobile] = useState<string>('');
  const [workerSpeciality, setWorkerSpeciality] = useState<string>('Mason / राजमिस्त्री');
  const [workerRate, setWorkerRate] = useState<number>(850);
  const [addError, setAddError] = useState<string>('');

  useEffect(() => {
    const unsubGroup = groupLeaderService.subscribe(() => {
      if (currentUser) {
        let g = groupLeaderService.getGroupByLeaderId(currentUser.id);
        if (!g) {
          // Initialize mock group if first time
          g = {
            id: 'LBG_' + currentUser.id,
            leaderId: currentUser.id,
            groupName: currentUser.fullName ? `${currentUser.fullName} दल` : 'फरीदाबाद कुशल कामगार दल',
            uniqueGroupId: 'LBG-FBD-' + (currentUser.mobileNumber?.slice(-4) || '1024'),
            referralCode: 'GRP-' + (currentUser.mobileNumber?.slice(-4) || '7788'),
            serviceArea: 'Faridabad (Sectors 1-89, Ballabgarh, Neharpar)',
            workSpeciality: 'Civil Construction & Masonry',
            experienceYears: 8,
            ratePerDay: 850,
            preferredRadius: '25KM',
            members: [
              {
                id: 'MEM_1',
                workerId: 'W_1',
                fullName: 'राम कुमार',
                mobileNumber: '+919811100001',
                skillSpeciality: 'Mason / राजमिस्त्री',
                experienceYears: 6,
                ratePerDay: 850,
                isAvailable: true,
                joinedAt: new Date().toISOString()
              },
              {
                id: 'MEM_2',
                workerId: 'W_2',
                fullName: 'श्याम लाल',
                mobileNumber: '+919811100002',
                skillSpeciality: 'Plaster & Putty / प्लास्टर',
                experienceYears: 5,
                ratePerDay: 800,
                isAvailable: true,
                joinedAt: new Date().toISOString()
              },
              {
                id: 'MEM_3',
                workerId: 'W_3',
                fullName: 'सुरेश दास',
                mobileNumber: '+919811100003',
                skillSpeciality: 'Shuttering / शटरिंग',
                experienceYears: 4,
                ratePerDay: 800,
                isAvailable: true,
                joinedAt: new Date().toISOString()
              }
            ],
            maxMembers: 20,
            minMembers: 2,
            isAvailable: true,
            totalCompletedJobs: 14,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };
          groupLeaderService.createOrUpdateGroup(g);
        }
        setGroup(g);
      }
    });

    const unsubPrice = systemSettingsService.subscribe((s) => setPricingSettings(s));
    setOpenJobs(jobsService.getAllJobs().filter((j) => (j.workersNeeded || 1) >= 2));

    return () => {
      unGroup();
      unsubPrice();
    };
    function unGroup() { unsubGroup(); }
  }, [currentUser]);

  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setAddError('');
    if (!group) return;

    try {
      await groupLeaderService.addWorkerToGroup(group.id, {
        workerId: 'W_' + Date.now(),
        fullName: workerName,
        mobileNumber: workerMobile,
        skillSpeciality: workerSpeciality,
        experienceYears: 3,
        ratePerDay: workerRate,
        isAvailable: true
      });
      setShowAddWorker(false);
      setWorkerName('');
      setWorkerMobile('');
    } catch (err: any) {
      setAddError(err.message || 'Error adding worker');
    }
  };

  const handleRemoveMember = async (memberId: string) => {
    if (!group) return;
    if (group.members.length <= 2) {
      alert(isHi ? 'ग्रुप में कम से कम 2 कामगार होना अनिवार्य है।' : 'Minimum 2 workers required in group.');
      return;
    }
    await groupLeaderService.removeWorkerFromGroup(group.id, memberId);
  };

  return (
    <div className="space-y-6">
      {/* Group Leader Banner */}
      <div className="bg-gradient-to-r from-amber-700 via-amber-800 to-amber-950 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 border-2 border-white/30 flex items-center justify-center text-2xl font-black text-amber-200">
              <Users2 className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl md:text-2xl font-black">{group?.groupName || 'लेबर बाजार ग्रुप लीडर'}</h1>
                <span className="bg-amber-300 text-amber-950 text-xs font-bold px-2 py-0.5 rounded-full">
                  ID: {group?.uniqueGroupId || 'LBG-FBD-1002'}
                </span>
              </div>
              <p className="text-amber-200 text-xs md:text-sm mt-0.5">
                {group?.workSpeciality || 'निर्माण कार्य'} • {isHi ? 'ग्रुप सदस्य:' : 'Members:'} {group?.members.length || 0}/20 {isHi ? 'कामगार' : 'workers'}
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-amber-100">
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-300" />
                  <span>{group?.serviceArea || 'फरीदाबाद व आसपास'}</span>
                </span>
                <span>•</span>
                <span className="bg-amber-950/60 px-2 py-0.5 rounded text-[11px] font-mono flex items-center space-x-1">
                  <Share2 className="w-3 h-3 text-amber-300" />
                  <span>रेफरल कोड: {group?.referralCode || 'GRP-7788'}</span>
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setShowAddWorker(true)}
            className="bg-amber-500 hover:bg-amber-400 text-amber-950 font-black text-xs px-4 py-2.5 rounded-xl shadow-md transition flex items-center space-x-1.5"
          >
            <UserPlus className="w-4 h-4" />
            <span>{isHi ? 'नया कामगार जोड़ें' : 'Add Worker'}</span>
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-2 overflow-x-auto text-xs font-bold">
        {[
          { id: 'overview', labelHi: 'दल ओवरव्यू', labelEn: 'Overview', icon: <Layers className="w-4 h-4" /> },
          { id: 'roster', labelHi: `कामगार रोस्टर (${group?.members.length || 0}/20)`, labelEn: `Roster (${group?.members.length || 0}/20)`, icon: <Users2 className="w-4 h-4" /> },
          { id: 'apply_jobs', labelHi: 'सामूहिक कार्य अनुबंध', labelEn: 'Collective Jobs', icon: <Briefcase className="w-4 h-4" /> },
          { id: 'earnings', labelHi: 'कमाई व कमीशन (1%)', labelEn: 'Earnings & Commission', icon: <DollarSign className="w-4 h-4" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-1.5 px-4 py-2.5 border-b-2 transition whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-amber-600 text-amber-800 bg-amber-50/50'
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
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'सक्रिय दल सदस्य' : 'Active Members'}</p>
              <p className="text-2xl font-black text-amber-900 mt-1">{group?.members.length || 0} / 20</p>
              <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'न्यूनतम 2, अधिकतम 20' : 'Limit 2-20 workers'}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'उपलब्ध कामगार' : 'Available Today'}</p>
              <p className="text-2xl font-black text-emerald-700 mt-1">
                {group?.members.filter((m) => m.isAvailable).length || 0}
              </p>
              <p className="text-[11px] text-emerald-600 mt-1">{isHi ? 'काम हेतु तैयार' : 'Ready for dispatch'}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'पूर्ण सामूहिक कार्य' : 'Completed Group Jobs'}</p>
              <p className="text-2xl font-black text-blue-900 mt-1">{group?.totalCompletedJobs || 14}</p>
              <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'रेटिंग: 4.8 ★' : 'Rating 4.8'}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'मासिक दल टर्नओवर' : 'Monthly Turnover'}</p>
              <p className="text-2xl font-black text-slate-900 mt-1">₹68,000</p>
              <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'कमीशन: 1%' : 'Commission 1%'}</p>
            </div>
          </div>

          {/* Pricing Rules for Group Leader */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 text-xs text-amber-950">
            <h3 className="font-bold text-sm mb-1 text-amber-900">
              {isHi ? 'ग्रुप लीडर शुल्क एवं कमीशन नियम (Labour Bazar)' : 'Group Leader Fee & Commission Rules (Labour Bazar)'}
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
              <div className="bg-white p-2 rounded border border-amber-200">
                <span className="text-slate-500 block">{isHi ? 'पंजीकरण शुल्क:' : 'Registration:'}</span>
                <strong className="text-emerald-700 font-bold">{isHi ? 'मुफ्त (FREE)' : 'FREE'}</strong>
              </div>
              <div className="bg-white p-2 rounded border border-amber-200">
                <span className="text-slate-500 block">{isHi ? 'काम आवेदन शुल्क:' : 'Job Apply Fee:'}</span>
                <strong>₹{pricingSettings.groupLeader.jobApplyOrPostFee} / {isHi ? 'कामगार / 20 दिन' : 'worker / 20 days'}</strong>
              </div>
              <div className="bg-white p-2 rounded border border-amber-200">
                <span className="text-slate-500 block">{isHi ? 'कमीशन दर:' : 'Commission:'}</span>
                <strong>{pricingSettings.groupLeader.commissionPercent}% {isHi ? 'मजदूरी दर का' : 'of rate'}</strong>
              </div>
              <div className="bg-white p-2 rounded border border-amber-200">
                <span className="text-slate-500 block">{isHi ? 'ओटीपी / लॉगिन शुल्क:' : 'OTP / Login:'}</span>
                <strong>₹{pricingSettings.groupLeader.otpCharge} / ₹{pricingSettings.groupLeader.websiteLoginCharge}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: ROSTER */}
      {activeTab === 'roster' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-sm text-slate-900">
                {isHi ? 'ग्रुप कामगार रोस्टर (न्यूनतम 2 - अधिकतम 20)' : 'Group Workers Roster (2 to 20)'}
              </h3>
              <p className="text-xs text-slate-500">
                {isHi ? 'प्रत्येक कामगार का कौशल, दैनिक दर एवं उपलब्धता स्थिति' : 'Individual worker skills, rates & availability'}
              </p>
            </div>
            <button
              onClick={() => setShowAddWorker(true)}
              disabled={(group?.members.length || 0) >= 20}
              className="bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white font-bold text-xs px-3 py-1.5 rounded-lg flex items-center space-x-1"
            >
              <UserPlus className="w-3.5 h-3.5" />
              <span>{isHi ? 'कामगार जोड़ें' : 'Add Worker'}</span>
            </button>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {group?.members.map((m, idx) => (
              <div key={m.id} className="py-3 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-7 h-7 rounded-full bg-amber-100 text-amber-900 font-bold flex items-center justify-center">
                    {idx + 1}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">{m.fullName}</h4>
                    <p className="text-slate-500 text-[11px] font-mono">
                      {m.mobileNumber} • {m.skillSpeciality} ({m.experienceYears} {isHi ? 'वर्ष अनुभव' : 'yrs exp'})
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="font-black text-emerald-700">₹{m.ratePerDay}/दिन</p>
                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                      m.isAvailable ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {m.isAvailable ? (isHi ? 'उपलब्ध' : 'Available') : (isHi ? 'व्यस्त' : 'Busy')}
                    </span>
                  </div>
                  <button
                    onClick={() => handleRemoveMember(m.id)}
                    className="text-red-500 hover:text-red-700 p-1"
                    title="Remove worker"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: COLLECTIVE JOBS */}
      {activeTab === 'apply_jobs' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <h3 className="font-bold text-sm text-slate-900">
            {isHi ? 'सामूहिक कामगार आवश्यकताएं (2 या अधिक कामगार)' : 'Bulk / Collective Job Opportunities'}
          </h3>
          <div className="space-y-3">
            {openJobs.length === 0 ? (
              <p className="text-xs text-slate-500">{isHi ? 'वर्तमान में कोई थोक कार्य उपलब्ध नहीं है।' : 'No collective jobs available.'}</p>
            ) : (
              openJobs.map((j) => (
                <div key={j.id} className="p-3 border border-slate-200 rounded-lg flex items-center justify-between text-xs">
                  <div>
                    <h4 className="font-bold text-slate-900">{j.title}</h4>
                    <p className="text-slate-500 text-[11px]">
                      {j.categoryId} • {j.workersNeeded} {isHi ? 'कामगार अपेक्षित' : 'workers required'} • बजट ₹{j.budgetAmount}/दिन
                    </p>
                  </div>
                  <button className="bg-amber-600 hover:bg-amber-700 text-white font-bold px-3 py-1.5 rounded-lg text-xs">
                    {isHi 
                      ? `पूरे दल से आवेदन (₹${(j.workersNeeded || 2) * pricingSettings.groupLeader.jobApplyOrPostFee})`
                      : `Apply as Group (₹${(j.workersNeeded || 2) * pricingSettings.groupLeader.jobApplyOrPostFee})`}
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: EARNINGS & COMMISSION */}
      {activeTab === 'earnings' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5">
          <h3 className="font-bold text-sm text-slate-900 mb-3">
            {isHi ? 'सामूहिक कमाई एवं 1% प्लेटफॉर्म कमीशन विवरण' : 'Collective Earnings & 1% Commission Log'}
          </h3>
          <div className="p-4 bg-amber-50 border border-amber-200 rounded-xl mb-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-amber-900 font-bold">{isHi ? 'दल की कुल शुद्ध देय राशि:' : 'Group Net Payable:'}</p>
              <p className="text-2xl font-black text-amber-950">₹27,200</p>
            </div>
            <button className="bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-4 py-2 rounded-lg">
              {isHi ? 'बैंक में निकासी करें' : 'Payout to Bank'}
            </button>
          </div>
        </div>
      )}

      {/* ADD WORKER MODAL */}
      {showAddWorker && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl text-xs space-y-4">
            <h3 className="font-bold text-base text-slate-900">
              {isHi ? 'दल में नया कामगार जोड़ें (अधिकतम 20)' : 'Add Worker to Group (Max 20)'}
            </h3>
            {addError && (
              <p className="text-red-600 font-bold bg-red-50 p-2 rounded">{addError}</p>
            )}
            <form onSubmit={handleAddMember} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'कामगार का नाम:' : 'Worker Name:'}</label>
                <input
                  type="text"
                  value={workerName}
                  onChange={(e) => setWorkerName(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'मोबाइल नंबर:' : 'Mobile Number:'}</label>
                <input
                  type="tel"
                  placeholder="+91-98XXXXXXXX"
                  value={workerMobile}
                  onChange={(e) => setWorkerMobile(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'हुनर / विशेषता (Speciality):' : 'Speciality:'}</label>
                <input
                  type="text"
                  value={workerSpeciality}
                  onChange={(e) => setWorkerSpeciality(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'दैनिक मजदूरी दर (₹):' : 'Daily Wage Rate (₹):'}</label>
                <input
                  type="number"
                  value={workerRate}
                  onChange={(e) => setWorkerRate(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  required
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddWorker(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-lg"
                >
                  {isHi ? 'जोड़ें' : 'Add to Group'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
