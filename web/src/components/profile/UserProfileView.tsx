import React, { useState } from 'react';
import { 
  User, 
  MapPin, 
  Phone, 
  Mail, 
  ShieldCheck, 
  ArrowLeftRight, 
  Edit3, 
  Save, 
  Trash2, 
  Star, 
  Briefcase, 
  Award, 
  HardHat, 
  Plus, 
  X,
  Lock,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { MASTER_ROLES } from '../../../../shared/constants/roles';
import { WorkerSkillRateManager } from '../worker/WorkerSkillRateManager';

export const UserProfileView: React.FC = () => {
  const { language, t } = useLanguage();
  const { currentUser, updateUserProfile, toggleActiveMode, deleteAccount, logout } = useAuth();

  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [fullName, setFullName] = useState<string>(currentUser?.fullName || '');
  const [bio, setBio] = useState<string>(currentUser?.bio || '');
  const [experienceYears, setExperienceYears] = useState<number>(currentUser?.experienceYears || 5);
  const [serviceRadiusKm, setServiceRadiusKm] = useState<number>(currentUser?.serviceRadiusKm || 15);
  const [newSkillInput, setNewSkillInput] = useState<string>('');
  const [skillsList, setSkillsList] = useState<string[]>(currentUser?.skillsList || []);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<boolean>(false);
  const [saveSuccess, setSaveSuccess] = useState<boolean>(false);

  if (!currentUser) {
    return (
      <div className="p-8 text-center text-slate-500">
        Please sign in to view your profile.
      </div>
    );
  }

  const roleDef = MASTER_ROLES[currentUser.primaryRole];

  const handleSave = async () => {
    await updateUserProfile({
      fullName,
      bio,
      experienceYears,
      serviceRadiusKm,
      skillsList
    });
    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleAddSkill = () => {
    if (newSkillInput.trim() && !skillsList.includes(newSkillInput.trim())) {
      setSkillsList([...skillsList, newSkillInput.trim()]);
      setNewSkillInput('');
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setSkillsList(skillsList.filter(s => s !== skillToRemove));
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      {/* Top Notification / Success Alert */}
      {saveSuccess && (
        <div className="mb-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{language === 'hi' ? 'प्रोफाइल सफलतापूर्वक अपडेट हो गई!' : 'Profile updated successfully!'}</span>
        </div>
      )}

      {/* Main Profile Card */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden mb-6">
        {/* Banner with Mode Switcher */}
        <div className="bg-gradient-to-r from-slate-900 to-slate-850 p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            {currentUser.photoURL ? (
              <img 
                src={currentUser.photoURL} 
                alt={currentUser.fullName} 
                className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400 shadow-md"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-amber-500 to-amber-400 text-slate-950 font-black text-2xl flex items-center justify-center shadow-md">
                {currentUser.fullName.charAt(0)}
              </div>
            )}
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl sm:text-2xl font-bold">{currentUser.fullName}</h1>
                <span className="bg-amber-500/20 text-amber-300 text-xs px-2 py-0.5 rounded-full border border-amber-500/30 font-semibold">
                  {currentUser.verification.badgeType} BADGE
                </span>
              </div>
              <p className="text-amber-400 text-xs sm:text-sm font-medium">
                {language === 'hi' ? roleDef?.nameHi : roleDef?.nameEn} • {currentUser.location.sector}, {currentUser.location.city}
              </p>
            </div>
          </div>

          {/* Dual-Mode Toggle Pill */}
          <div className="flex items-center space-x-2">
            <button
              onClick={toggleActiveMode}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition shadow-sm border ${
                currentUser.activeMode === 'WORKER'
                  ? 'bg-amber-500 text-slate-950 border-amber-400 hover:bg-amber-400'
                  : 'bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-500'
              }`}
            >
              <ArrowLeftRight className="w-4 h-4" />
              <span>
                {currentUser.activeMode === 'WORKER'
                  ? (language === 'hi' ? 'कारीगर मोड (सक्रिय)' : 'Worker Mode (Active)')
                  : (language === 'hi' ? 'ग्राहक मोड (सक्रिय)' : 'Customer Mode (Active)')}
              </span>
            </button>
          </div>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-3 divide-x divide-slate-100 border-b border-slate-100 bg-slate-50/50 text-center py-3">
          <div>
            <div className="text-sm sm:text-base font-bold text-slate-800 flex items-center justify-center space-x-1">
              <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
              <span>{currentUser.ratingAverage || 4.8}</span>
            </div>
            <div className="text-[11px] text-slate-500">
              {currentUser.ratingCount || 45} {language === 'hi' ? 'समीक्षाएं' : 'Reviews'}
            </div>
          </div>
          <div>
            <div className="text-sm sm:text-base font-bold text-slate-800">
              {currentUser.completedJobsCount || 120}+
            </div>
            <div className="text-[11px] text-slate-500">
              {language === 'hi' ? 'पूर्ण कार्य' : 'Completed Jobs'}
            </div>
          </div>
          <div>
            <div className="text-sm sm:text-base font-bold text-slate-800">
              {currentUser.experienceYears || 5} {language === 'hi' ? 'वर्ष' : 'Yrs'}
            </div>
            <div className="text-[11px] text-slate-500">
              {language === 'hi' ? 'कार्य अनुभव' : 'Trade Experience'}
            </div>
          </div>
        </div>

        {/* Profile Details & Edit Mode */}
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">
              {language === 'hi' ? 'व्यक्तिगत व कार्य विवरण' : 'Personal & Work Profile'}
            </h3>
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="flex items-center space-x-1 text-xs font-semibold text-amber-700 hover:text-amber-900 bg-amber-50 px-3 py-1.5 rounded-lg border border-amber-200 transition"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'विवरण बदलें' : 'Edit Profile'}</span>
              </button>
            ) : (
              <button
                onClick={handleSave}
                className="flex items-center space-x-1 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 rounded-lg transition shadow-sm"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'सुरक्षित करें' : 'Save Changes'}</span>
              </button>
            )}
          </div>

          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('fullName')}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('bio')}
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder={t('bioPlaceholder')}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {t('experienceYears')}
                  </label>
                  <input
                    type="number"
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'hi' ? 'सेवा दायरा (किमी)' : 'Service Radius (Km)'}
                  </label>
                  <input
                    type="number"
                    value={serviceRadiusKm}
                    onChange={(e) => setServiceRadiusKm(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-xs sm:text-sm">
              <div>
                <span className="text-slate-500 font-medium block text-xs mb-1">
                  {language === 'hi' ? 'कार्य अनुभव व बायो' : 'About / Bio'}
                </span>
                <p className="text-slate-700 leading-relaxed bg-slate-50 p-3 rounded-xl border border-slate-200/80">
                  {currentUser.bio || (language === 'hi' ? 'कोई बायो उपलब्ध नहीं है।' : 'No bio provided.')}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex items-center space-x-2 text-slate-700">
                  <Phone className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{currentUser.mobileNumber}</span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded font-semibold">
                    Verified OTP
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-slate-700">
                  <Mail className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{currentUser.email || (language === 'hi' ? 'ईमेल दर्ज नहीं है' : 'No email attached')}</span>
                </div>

                <div className="flex items-center space-x-2 text-slate-700">
                  <MapPin className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>{currentUser.location.sector}, {currentUser.location.city} ({currentUser.location.pinCode})</span>
                </div>

                <div className="flex items-center space-x-2 text-slate-700">
                  <Award className="w-4 h-4 text-amber-600 shrink-0" />
                  <span>
                    {language === 'hi' ? 'सेवा दायरा:' : 'Service Radius:'} {currentUser.serviceRadiusKm || 15} km
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Skills Management Section */}
          <div className="mt-6 pt-5 border-t border-slate-200">
            <h4 className="font-bold text-slate-900 text-xs sm:text-sm mb-3">
              {language === 'hi' ? 'कौशल व विशेषज्ञता सूची' : 'Specialized Skills & Capabilities'}
            </h4>

            {isEditing && (
              <div className="flex items-center space-x-2 mb-3">
                <input
                  type="text"
                  value={newSkillInput}
                  onChange={(e) => setNewSkillInput(e.target.value)}
                  placeholder={language === 'hi' ? 'नया कौशल लिखें (उदा. टाइल फिटिंग)' : 'Add new skill...'}
                  className="flex-1 px-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <button
                  type="button"
                  onClick={handleAddSkill}
                  className="px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition flex items-center space-x-1"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'जोड़ें' : 'Add'}</span>
                </button>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              {skillsList.map((skill, index) => (
                <span
                  key={index}
                  className="inline-flex items-center space-x-1.5 bg-amber-50 text-amber-900 border border-amber-200 px-2.5 py-1 rounded-lg text-xs font-medium"
                >
                  <HardHat className="w-3 h-3 text-amber-700" />
                  <span>{skill}</span>
                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => handleRemoveSkill(skill)}
                      className="text-amber-800 hover:text-rose-600 ml-1"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  )}
                </span>
              ))}
            </div>
          </div>

          {/* Individual Multi-Skill Rates Manager */}
          {(currentUser.isWorker || currentUser.activeMode === 'WORKER') && (
            <div className="mt-6 pt-5 border-t border-slate-200">
              <WorkerSkillRateManager />
            </div>
          )}

          {/* Privacy & Address Protection */}
          <div className="mt-6 p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-start space-x-3 text-xs text-slate-600">
            <Lock className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-slate-800 block mb-0.5">
                {language === 'hi' ? 'सटीक पता गोपनीयता सुरक्षा' : 'Confidential Address Protection Active'}
              </span>
              <span>
                {language === 'hi'
                  ? 'आपका घर का नंबर या निजी पता सार्वजनिक रूप से कभी नहीं दिखाया जाता। केवल आपका सेक्टर और अनुमानित दूरी ही प्रदर्शित होती है।'
                  : 'Your exact street or house address is kept strictly private. Public profiles display only your sector and approximate radius.'}
              </span>
            </div>
          </div>

          {/* Danger Zone: Delete Account */}
          <div className="mt-8 pt-5 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h5 className="font-bold text-xs text-rose-700">
                {language === 'hi' ? 'खाता प्रबंधन व निजता नियंत्रण' : 'Account Management & Privacy'}
              </h5>
              <p className="text-[11px] text-slate-500">
                {language === 'hi' ? 'अपने सभी रिकॉर्ड व खाते को स्थायी रूप से हटाएं।' : 'Permanently remove your account and active listings.'}
              </p>
            </div>

            {!showDeleteConfirm ? (
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="px-3 py-1.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs font-semibold hover:bg-rose-100 transition self-start"
              >
                {t('btnDeleteAccount')}
              </button>
            ) : (
              <div className="flex items-center space-x-2">
                <button
                  onClick={deleteAccount}
                  className="px-3 py-1.5 bg-rose-600 text-white rounded-lg text-xs font-bold hover:bg-rose-700 transition"
                >
                  {language === 'hi' ? 'हाँ, स्थायी रूप से हटाएं' : 'Confirm Delete'}
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-3 py-1.5 bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-300 transition"
                >
                  {t('btnCancel')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

