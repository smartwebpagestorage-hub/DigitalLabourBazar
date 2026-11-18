import React, { useState } from 'react';
import { 
  X, 
  Briefcase, 
  MapPin, 
  Calendar, 
  Users, 
  Send, 
  AlertCircle, 
  CheckCircle2, 
  ShieldCheck 
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { jobsService } from '../../services/jobsService';
import { categoriesService } from '../../services/categoriesService';
import { LAUNCH_CITY } from '../../../../shared/constants/locations';
import { encodeGeohash } from '../../../../shared/utils/geo';
import { BudgetType } from '../../../../shared/types/jobs';

interface JobPostingModalProps {
  isOpen: boolean;
  onClose: () => void;
  onJobPosted?: (jobId: string) => void;
}

export const JobPostingModal: React.FC<JobPostingModalProps> = ({
  isOpen,
  onClose,
  onJobPosted
}) => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();

  const activeCategories = categoriesService.getActiveCategories();
  const [title, setTitle] = useState<string>('');
  const [description, setDescription] = useState<string>('');
  const [categoryId, setCategoryId] = useState<string>(activeCategories[0]?.id || 'masonry');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [sector, setSector] = useState<string>(LAUNCH_CITY.sectors[10] || 'Sector 15');
  const [locality, setLocality] = useState<string>('');
  const [budgetType, setBudgetType] = useState<BudgetType>('DAILY');
  const [budgetAmount, setBudgetAmount] = useState<number>(900);
  const [durationDays, setDurationDays] = useState<number>(5);
  const [workersNeeded, setWorkersNeeded] = useState<number>(2);
  const [expectedStartDate, setExpectedStartDate] = useState<string>(
    new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0]
  );
  const [error, setError] = useState<string>('');

  if (!isOpen) return null;

  const currentCategory = activeCategories.find((c) => c.id === categoryId) || activeCategories[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) {
      setError(language === 'hi' ? 'कृपया काम पोस्ट करने के लिए लॉग इन करें।' : 'Please log in to post work.');
      return;
    }

    if (!title.trim() || !description.trim()) {
      setError(language === 'hi' ? 'कृपया शीर्षक व कार्य का विवरण भरें।' : 'Please enter title and description.');
      return;
    }

    const lat = LAUNCH_CITY.centerCoordinates.latitude;
    const lng = LAUNCH_CITY.centerCoordinates.longitude;
    const geohash = encodeGeohash(lat, lng);

    const created = jobsService.createJob({
      customerId: currentUser.id,
      customerName: currentUser.fullName,
      title: title.trim(),
      description: description.trim(),
      primaryRole: 'MASON',
      categoryId,
      skillsRequired: selectedSkills.length > 0 ? selectedSkills : [currentCategory.skills[0]?.nameEn || 'General'],
      location: {
        state: LAUNCH_CITY.state,
        district: LAUNCH_CITY.district,
        city: LAUNCH_CITY.city,
        sector,
        locality: locality || sector,
        pinCode: '121007',
        geohash,
        coordinates: { latitude: lat, longitude: lng },
        addressConfidential: true
      },
      budgetType,
      budgetAmount,
      durationDays,
      workersNeeded,
      expectedStartDate
    });

    onClose();
    if (onJobPosted) onJobPosted(created.id);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200 my-auto">
        {/* Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Briefcase className="w-5 h-5 text-amber-500" />
            <h3 className="font-bold text-base">
              {language === 'hi' ? 'नया काम पोस्ट करें (Post Work Requirement)' : 'Post Work Requirement'}
            </h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white p-1 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4 text-xs sm:text-sm max-h-[75vh] overflow-y-auto">
          {error && (
            <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs flex items-center space-x-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Job Title */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {language === 'hi' ? 'काम का शीर्षक (Job Title)' : 'Requirement Title'} *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="उदा. 3-BHK बाउंड्री वॉल व चुनाई कार्य"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {language === 'hi' ? 'कार्य का विस्तृत विवरण' : 'Work Description'} *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="काम की जगह, क्या काम कराना है और क्या सामग्री उपलब्ध है..."
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
            />
          </div>

          {/* Category & Skills */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'hi' ? 'श्रेणी (Category)' : 'Trade Category'}
              </label>
              <select
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  setSelectedSkills([]);
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs"
              >
                {activeCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {language === 'hi' ? c.nameHi : c.nameEn}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'hi' ? 'सेक्टर (फरीदाबाद)' : 'Faridabad Sector'}
              </label>
              <select
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs"
              >
                {LAUNCH_CITY.sectors.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Budget Type & Amount */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'hi' ? 'बजट का प्रकार' : 'Budget Type'}
              </label>
              <select
                value={budgetType}
                onChange={(e) => setBudgetType(e.target.value as BudgetType)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs"
              >
                <option value="DAILY">{language === 'hi' ? 'दहाड़ी (₹/दिन)' : 'Daily Wage (₹/day)'}</option>
                <option value="SQFT">{language === 'hi' ? 'वर्ग फुट (₹/sq ft)' : 'Per Sq Ft (₹/sq ft)'}</option>
                <option value="FIXED">{language === 'hi' ? 'एकमुश्त तय (Fixed)' : 'Fixed Project Amount'}</option>
                <option value="HOURLY">{language === 'hi' ? 'प्रति घंटा (₹/hr)' : 'Hourly (₹/hr)'}</option>
              </select>
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'hi' ? 'अनुमानित बजट (₹)' : 'Budget Amount (₹)'}
              </label>
              <input
                type="number"
                min={1}
                value={budgetAmount}
                onChange={(e) => setBudgetAmount(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs font-bold text-slate-900"
              />
            </div>
          </div>

          {/* Workers Needed & Duration */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'hi' ? 'मजदूरों की संख्या' : 'Workers Needed'}
              </label>
              <input
                type="number"
                min={1}
                value={workersNeeded}
                onChange={(e) => setWorkersNeeded(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs"
              />
            </div>

            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'hi' ? 'अनुमानित दिन' : 'Estimated Days'}
              </label>
              <input
                type="number"
                min={1}
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs"
              />
            </div>
          </div>

          {/* Expected Start Date */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {language === 'hi' ? 'काम शुरू करने की संभावित तारीख' : 'Expected Start Date'}
            </label>
            <input
              type="date"
              value={expectedStartDate}
              onChange={(e) => setExpectedStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs bg-white"
            />
          </div>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-[11px] text-slate-600">
            {language === 'hi'
              ? 'काम पोस्ट करने के बाद फरीदाबाद के आसपास के सभी पंजीकृत कारीगरों को नोटिफिकेशन मिलेगा और वे अपनी बोली व कोटेशन भेज सकेंगे।'
              : 'Nearby verified workers in Faridabad will receive this requirement alert and submit proposals.'}
          </div>

          {/* Submit Action */}
          <div className="pt-2 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
            >
              {language === 'hi' ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold rounded-xl text-xs shadow-md transition flex items-center space-x-1"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'काम पोस्ट करें' : 'Post Requirement'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

