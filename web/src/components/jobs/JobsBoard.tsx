import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  MapPin, 
  Calendar, 
  Users, 
  Plus, 
  Filter, 
  Search, 
  CheckCircle2, 
  Clock, 
  FileText, 
  Send, 
  AlertCircle, 
  ChevronRight,
  ShieldCheck,
  Building,
  DollarSign
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { jobsService } from '../../services/jobsService';
import { categoriesService } from '../../services/categoriesService';
import { JobPost, JobApplication, BudgetType } from '../../../../shared/types/jobs';
import { RateUnitCode } from '../../../../shared/types/skills';
import { JobPostingModal } from './JobPostingModal';
import { LAUNCH_CITY } from '../../../../shared/constants/locations';

interface JobsBoardProps {
  onOpenCalculator?: () => void;
  onViewQuotes?: (jobId: string) => void;
}

export const JobsBoard: React.FC<JobsBoardProps> = ({ onOpenCalculator, onViewQuotes }) => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();

  const [jobs, setJobs] = useState<JobPost[]>([]);
  const [selectedSector, setSelectedSector] = useState<string>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedBudgetType, setSelectedBudgetType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isPostingModalOpen, setIsPostingModalOpen] = useState<boolean>(false);
  const [selectedJobForBid, setSelectedJobForBid] = useState<JobPost | null>(null);

  // Bid form state
  const [bidProposedRate, setBidProposedRate] = useState<number>(900);
  const [bidEstimatedDays, setBidEstimatedDays] = useState<number>(5);
  const [bidMessage, setBidMessage] = useState<string>('');
  const [bidSuccess, setBidSuccess] = useState<boolean>(false);

  // Active applications viewer modal
  const [viewingApplicationsJob, setViewingApplicationsJob] = useState<JobPost | null>(null);

  const categories = categoriesService.getActiveCategories();

  useEffect(() => {
    const refreshJobs = () => {
      setJobs(jobsService.getAllJobs());
    };
    refreshJobs();
    const unsubscribe = jobsService.subscribe(refreshJobs);
    return () => unsubscribe();
  }, []);

  // Filtered jobs
  const filteredJobs = jobs.filter((job) => {
    if (selectedSector !== 'ALL' && job.location.sector !== selectedSector) return false;
    if (selectedCategory !== 'ALL' && job.categoryId !== selectedCategory) return false;
    if (selectedBudgetType !== 'ALL' && job.budgetType !== selectedBudgetType) return false;
    if (searchQuery.trim() !== '') {
      const q = searchQuery.toLowerCase();
      const matchTitle = job.title.toLowerCase().includes(q);
      const matchDesc = job.description.toLowerCase().includes(q);
      const matchSkills = job.skillsRequired.some((s) => s.toLowerCase().includes(q));
      if (!matchTitle && !matchDesc && !matchSkills) return false;
    }
    return true;
  });

  const handleOpenBidModal = (job: JobPost) => {
    setSelectedJobForBid(job);
    setBidProposedRate(job.budgetAmount);
    setBidEstimatedDays(job.durationDays);
    setBidMessage(
      language === 'hi' 
        ? `नमस्ते, मैं ${job.title} कार्य के लिए उपलब्ध हूँ। मेरा कार्य अनुभव और टीम पूरी तरह तैयार है।`
        : `Hello, I am readily available for ${job.title}. My skilled team and tools are ready for site deployment.`
    );
    setBidSuccess(false);
  };

  const mapBudgetTypeToRateUnit = (bt: BudgetType): RateUnitCode => {
    switch (bt) {
      case 'DAILY': return 'PER_DAY';
      case 'HOURLY': return 'PER_HOUR';
      case 'SQFT': return 'PER_SQ_FT';
      case 'PIECE': return 'PER_PIECE';
      case 'FIXED': return 'PER_PROJECT';
      default: return 'PER_DAY';
    }
  };

  const handleSubmitBid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !selectedJobForBid) return;

    jobsService.submitApplication({
      jobId: selectedJobForBid.id,
      workerId: currentUser.id,
      workerName: currentUser.fullName,
      workerRole: currentUser.primaryRole,
      workerRating: 4.8,
      workerExperienceYears: 8,
      proposedRate: bidProposedRate,
      rateUnit: mapBudgetTypeToRateUnit(selectedJobForBid.budgetType),
      estimatedDays: bidEstimatedDays,
      coverNote: bidMessage
    });

    setBidSuccess(true);
    setTimeout(() => {
      setSelectedJobForBid(null);
      setBidSuccess(false);
    }, 1800);
  };

  const formatBudgetType = (type: BudgetType) => {
    switch (type) {
      case 'DAILY':
        return language === 'hi' ? 'प्रति दिन (Per Day)' : 'Per Day';
      case 'HOURLY':
        return language === 'hi' ? 'प्रति घंटा (Per Hour)' : 'Per Hour';
      case 'SQFT':
        return language === 'hi' ? 'प्रति वर्ग फुट (Per Sq Ft)' : 'Per Sq Ft';
      case 'PIECE':
        return language === 'hi' ? 'प्रति पीस (Per Piece)' : 'Per Piece';
      case 'FIXED':
        return language === 'hi' ? 'एकमुश्त ठेका (Fixed Project)' : 'Fixed Lump-sum';
      default:
        return type;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-amber-950 text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-slate-700/80">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <Briefcase className="w-4 h-4" />
              <span>{language === 'hi' ? 'फरीदाबाद कार्य व आवश्यकताएं' : 'Faridabad Construction Jobs & Bids'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {language === 'hi' ? 'काम की आवश्यकताएं एवं निविदाएं' : 'Active Requirements & Labour Bids'}
            </h1>
            <p className="mt-1 text-sm text-slate-300 max-w-2xl">
              {language === 'hi'
                ? 'ग्राहक अपनी आवश्यकताएं पोस्ट करें और मिस्त्री/श्रमिक अपनी दर पर सीधा आवेदन (Bid) लगाएं। 100% डायरेक्ट पेमेंट व 0% कमीशन।'
                : 'Customers post requirements while masons, helpers & contractors place direct bids. Direct customer-to-worker payment with 0% platform commission.'}
            </p>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={() => setIsPostingModalOpen(true)}
              className="flex items-center space-x-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold px-4 py-2.5 rounded-xl shadow-lg transition"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'hi' ? '+ नया काम पोस्ट करें' : '+ Post New Requirement'}</span>
            </button>
            {onOpenCalculator && (
              <button
                onClick={onOpenCalculator}
                className="flex items-center space-x-2 bg-slate-800/90 hover:bg-slate-700 text-amber-300 font-semibold px-4 py-2.5 rounded-xl border border-slate-600 transition"
              >
                <FileText className="w-4 h-4" />
                <span>{language === 'hi' ? 'लागत कैलकुलेटर' : 'Smart Calculator'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Faridabad Launch Trust Tag */}
        <div className="mt-5 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-3">
          <div className="flex items-center space-x-2">
            <MapPin className="w-4 h-4 text-amber-500" />
            <span>{language === 'hi' ? 'सक्रिय क्षेत्र: फरीदाबाद (NIT 1-5, बल्लभगढ़, सेक्टर 1-89, नहरपार)' : 'Active City: Faridabad (NIT 1-5, Ballabgarh, Sectors 1-89, Neharpar)'}</span>
          </div>
          <div className="flex items-center space-x-2 text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>{language === 'hi' ? 'सीधा भुगतान: नकद या यूपीआई (कोई मध्यस्थ नहीं)' : 'Direct Payment: Cash or UPI (No Escrow Gate)'}</span>
          </div>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-sm">
        {/* Search */}
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'hi' ? 'काम, कौशल या विवरण खोजें...' : 'Search jobs, skills, keywords...'}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-xs"
          />
        </div>

        {/* Sector Filter */}
        <div>
          <select
            value={selectedSector}
            onChange={(e) => setSelectedSector(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-xs text-slate-700"
          >
            <option value="ALL">
              {language === 'hi' ? 'सभी सेक्टर (All Sectors)' : 'All Faridabad Sectors'}
            </option>
            {LAUNCH_CITY.sectors.map((sec) => (
              <option key={sec} value={sec}>{sec}</option>
            ))}
          </select>
        </div>

        {/* Category Filter */}
        <div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-xs text-slate-700"
          >
            <option value="ALL">
              {language === 'hi' ? 'सभी श्रेणियां (All Categories)' : 'All Work Categories'}
            </option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {language === 'hi' ? c.nameHi : c.nameEn}
              </option>
            ))}
          </select>
        </div>

        {/* Budget Type Filter */}
        <div>
          <select
            value={selectedBudgetType}
            onChange={(e) => setSelectedBudgetType(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-xs text-slate-700"
          >
            <option value="ALL">{language === 'hi' ? 'सभी दर प्रकार (All Budget Types)' : 'All Budget Types'}</option>
            <option value="DAILY">{language === 'hi' ? 'दैनिक मजदूरी (Daily Wage)' : 'Daily Wage'}</option>
            <option value="SQFT">{language === 'hi' ? 'प्रति वर्ग फुट (Sq Ft)' : 'Per Sq Ft'}</option>
            <option value="FIXED">{language === 'hi' ? 'एकमुश्त ठेका (Fixed Project)' : 'Fixed Lump-sum'}</option>
            <option value="HOURLY">{language === 'hi' ? 'प्रति घंटा (Hourly)' : 'Hourly'}</option>
          </select>
        </div>
      </div>

      {/* Jobs Listing */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-600 px-1">
          <span>
            {language === 'hi' 
              ? `कुल उपलब्ध कार्य: ${filteredJobs.length}` 
              : `Total Available Postings: ${filteredJobs.length}`}
          </span>
          <span className="text-slate-400">
            {language === 'hi' ? 'फिल्टर के अनुसार परिणाम' : 'Filtered Results'}
          </span>
        </div>

        {filteredJobs.length === 0 ? (
          <div className="bg-white rounded-xl p-12 text-center border border-slate-200">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-700">
              {language === 'hi' ? 'कोई कार्य पोस्टिंग नहीं मिली' : 'No Job Postings Found'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {language === 'hi'
                ? 'वर्तमान फिल्टर से मेल खाने वाले कोई काम उपलब्ध नहीं हैं। कृपया फिल्टर बदलें या नया काम पोस्ट करें।'
                : 'No postings match your selected criteria. Try adjusting the filters or create a new requirement.'}
            </p>
            <button
              onClick={() => {
                setSelectedSector('ALL');
                setSelectedCategory('ALL');
                setSelectedBudgetType('ALL');
                setSearchQuery('');
              }}
              className="mt-4 px-4 py-2 bg-amber-50 text-amber-800 rounded-lg font-semibold text-xs border border-amber-300 hover:bg-amber-100 transition"
            >
              {language === 'hi' ? 'फिल्टर हटाएं' : 'Reset Filters'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredJobs.map((job) => {
              const isOwner = currentUser?.id === job.customerId;
              const hasBids = job.applicationsCount > 0;

              return (
                <div
                  key={job.id}
                  className="bg-white rounded-xl p-5 shadow-sm border border-slate-200 hover:border-amber-400 transition flex flex-col justify-between"
                >
                  <div>
                    {/* Top Job Header */}
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider bg-amber-100 text-amber-900 px-2 py-0.5 rounded">
                          {job.categoryId.toUpperCase()}
                        </span>
                        <h3 className="text-base font-bold text-slate-900 mt-1 hover:text-amber-700 transition">
                          {job.title}
                        </h3>
                      </div>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                        job.status === 'OPEN'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : job.status === 'AWARDED'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : 'bg-slate-100 text-slate-600 border-slate-300'
                      }`}>
                        {job.status === 'OPEN' 
                          ? (language === 'hi' ? 'सक्रिय (Open)' : 'Open') 
                          : (language === 'hi' ? 'आवंटित (Awarded)' : 'Awarded')}
                      </span>
                    </div>

                    {/* Customer & Location */}
                    <div className="flex flex-wrap items-center text-xs text-slate-500 gap-x-3 gap-y-1 mb-3">
                      <span className="font-medium text-slate-700">{job.customerName}</span>
                      <span>•</span>
                      <span className="flex items-center space-x-1">
                        <MapPin className="w-3.5 h-3.5 text-amber-600" />
                        <span>{job.location.sector}, {job.location.city}</span>
                      </span>
                      <span>•</span>
                      <span className="flex items-center space-x-1">
                        <Calendar className="w-3.5 h-3.5 text-slate-400" />
                        <span>{job.expectedStartDate}</span>
                      </span>
                    </div>

                    {/* Description */}
                    <p className="text-xs text-slate-600 line-clamp-2 mb-3">
                      {job.description}
                    </p>

                    {/* Skills pills */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {job.skillsRequired.map((skill, idx) => (
                        <span 
                          key={idx} 
                          className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[11px] border border-slate-200 font-medium"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>

                    {/* Key Specs Row */}
                    <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 grid grid-cols-3 gap-2 text-center text-xs mb-4">
                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">
                          {language === 'hi' ? 'बजट / दर' : 'Budget / Rate'}
                        </div>
                        <div className="font-bold text-amber-700 text-sm">
                          ₹{job.budgetAmount.toLocaleString('en-IN')}
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {formatBudgetType(job.budgetType)}
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">
                          {language === 'hi' ? 'श्रमिक संख्या' : 'Workers'}
                        </div>
                        <div className="font-bold text-slate-800 text-sm flex items-center justify-center space-x-1">
                          <Users className="w-3.5 h-3.5 text-slate-500" />
                          <span>{job.workersNeeded}</span>
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {language === 'hi' ? 'आवश्यक' : 'Required'}
                        </div>
                      </div>

                      <div>
                        <div className="text-[10px] text-slate-400 uppercase font-semibold">
                          {language === 'hi' ? 'अवधि' : 'Duration'}
                        </div>
                        <div className="font-bold text-slate-800 text-sm flex items-center justify-center space-x-1">
                          <Clock className="w-3.5 h-3.5 text-slate-500" />
                          <span>{job.durationDays}</span>
                        </div>
                        <div className="text-[10px] text-slate-500">
                          {language === 'hi' ? 'दिन' : 'Days'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Card Actions */}
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                    <div className="text-xs text-slate-500 flex items-center space-x-1">
                      <span className="font-bold text-slate-700">{job.applicationsCount}</span>
                      <span>{language === 'hi' ? 'आवेदन प्राप्त' : 'bids submitted'}</span>
                    </div>

                    <div className="flex items-center space-x-2">
                      {isOwner || job.customerId === 'usr_customer_amit' ? (
                        <>
                          <button
                            onClick={() => setViewingApplicationsJob(job)}
                            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition"
                          >
                            {language === 'hi' ? 'आवेदन देखें' : 'View Bids'}
                          </button>
                          {onViewQuotes && (
                            <button
                              onClick={() => onViewQuotes(job.id)}
                              className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg text-xs font-bold transition flex items-center space-x-1"
                            >
                              <span>{language === 'hi' ? 'कोटेशन तुलना' : 'Compare Quotes'}</span>
                              <ChevronRight className="w-3 h-3" />
                            </button>
                          )}
                        </>
                      ) : (
                        <button
                          onClick={() => handleOpenBidModal(job)}
                          disabled={job.status !== 'OPEN'}
                          className={`px-4 py-1.5 rounded-lg text-xs font-bold transition flex items-center space-x-1.5 ${
                            job.status === 'OPEN'
                              ? 'bg-amber-500 hover:bg-amber-600 text-slate-950 shadow-sm'
                              : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>{language === 'hi' ? 'बोली लगाएं / Bid' : 'Place Bid'}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Worker Submit Bid Modal */}
      {selectedJobForBid && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <div>
                <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">
                  {language === 'hi' ? 'कार्य निविदा / Bid Submission' : 'Direct Labour Bid'}
                </span>
                <h3 className="text-lg font-bold text-slate-900 mt-0.5">
                  {selectedJobForBid.title}
                </h3>
              </div>
              <button
                onClick={() => setSelectedJobForBid(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {bidSuccess ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3 animate-bounce" />
                <h4 className="text-base font-bold text-slate-800">
                  {language === 'hi' ? 'आपकी बोली सफलतापूर्वक दर्ज कर दी गई है!' : 'Bid Submitted Successfully!'}
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  {language === 'hi'
                    ? 'ग्राहक द्वारा समीक्षा के पश्चात आपको सूचित किया जाएगा। सीधा भुगतान व कोई मध्यस्थ शुल्क नहीं।'
                    : 'Customer will review your bid. Direct payment settlement upon engagement.'}
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmitBid} className="space-y-4 text-xs">
                {/* Client target info */}
                <div className="bg-amber-50/60 p-3 rounded-lg border border-amber-200 text-slate-700">
                  <div className="flex justify-between font-semibold">
                    <span>{language === 'hi' ? 'ग्राहक का बजट:' : "Customer's Target Budget:"}</span>
                    <span className="text-amber-800 font-bold">
                      ₹{selectedJobForBid.budgetAmount} ({formatBudgetType(selectedJobForBid.budgetType)})
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    {selectedJobForBid.location.sector}, {selectedJobForBid.location.city} • {selectedJobForBid.workersNeeded} Workers Needed
                  </div>
                </div>

                {/* Proposed Rate */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'hi' 
                      ? `आपकी प्रस्तावित दर (₹ ${formatBudgetType(selectedJobForBid.budgetType)})` 
                      : `Your Proposed Rate (₹ ${formatBudgetType(selectedJobForBid.budgetType)})`}
                  </label>
                  <input
                    type="number"
                    min="10"
                    value={bidProposedRate}
                    onChange={(e) => setBidProposedRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none font-bold text-slate-900"
                    required
                  />
                </div>

                {/* Estimated duration */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'hi' ? 'अनुमानित कार्य दिवस (Days)' : 'Estimated Duration (Days)'}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={bidEstimatedDays}
                    onChange={(e) => setBidEstimatedDays(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    required
                  />
                </div>

                {/* Proposal Pitch / Cover note */}
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'hi' ? 'कार्य अनुभव व संदेश (Cover Note)' : 'Work Experience & Message'}
                  </label>
                  <textarea
                    rows={3}
                    value={bidMessage}
                    onChange={(e) => setBidMessage(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
                    placeholder={language === 'hi' ? 'अपने काम का अनुभव, उपकरण या टीम का विवरण लिखें...' : 'Mention your tools, team size or recent similar work...'}
                    required
                  />
                </div>

                {/* Non-Escrow notice */}
                <div className="p-2.5 bg-emerald-50 rounded-lg border border-emerald-200 text-emerald-800 text-[11px] flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-600" />
                  <span>
                    {language === 'hi'
                      ? 'सीधा भुगतान: काम फाइनल होने पर ग्राहक से सीधे नकद या यूपीआई द्वारा भुगतान लें।'
                      : 'Direct Payment: Collect fees directly from customer via Cash or UPI.'}
                  </span>
                </div>

                <div className="flex justify-end space-x-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedJobForBid(null)}
                    className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-100"
                  >
                    {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg shadow"
                  >
                    {language === 'hi' ? 'बोली जमा करें' : 'Submit Bid'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Customer Viewing Bids Modal */}
      {viewingApplicationsJob && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <div>
                <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">
                  {language === 'hi' ? 'प्राप्त आवेदन व बोलियां' : 'Received Worker Applications'}
                </span>
                <h3 className="text-base font-bold text-slate-900 mt-0.5">
                  {viewingApplicationsJob.title}
                </h3>
              </div>
              <button
                onClick={() => setViewingApplicationsJob(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            {(() => {
              const applications = jobsService.getApplicationsForJob(viewingApplicationsJob.id);
              if (applications.length === 0) {
                return (
                  <div className="text-center py-10 text-slate-500 text-xs">
                    <Users className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p>{language === 'hi' ? 'इस काम के लिए अभी तक कोई आवेदन प्राप्त नहीं हुआ है।' : 'No applications received yet for this requirement.'}</p>
                  </div>
                );
              }

              return (
                <div className="space-y-3">
                  {applications.map((app) => (
                    <div 
                      key={app.id}
                      className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-sm text-slate-900">{app.workerName}</span>
                          <span className="text-[10px] bg-amber-100 text-amber-800 px-1.5 py-0.2 rounded font-semibold">
                            ★ {app.workerRating} ({app.workerExperienceYears} yrs exp)
                          </span>
                        </div>
                        <div className="text-xs font-semibold text-amber-700 mt-1">
                          {language === 'hi' ? 'प्रस्तावित दर:' : 'Proposed Rate:'} ₹{app.proposedRate} ({app.rateUnit}) • {app.estimatedDays} {language === 'hi' ? 'दिन' : 'Days'}
                        </div>
                        <p className="text-xs text-slate-600 mt-1 italic">
                          "{app.coverNote}"
                        </p>
                      </div>

                      <div className="flex sm:flex-col justify-end items-end gap-2 shrink-0">
                        {app.status === 'PENDING' ? (
                          <>
                            <button
                              onClick={() => {
                                jobsService.updateApplicationStatus(viewingApplicationsJob.id, app.id, 'ACCEPTED');
                                setViewingApplicationsJob({ ...viewingApplicationsJob, status: 'AWARDED' });
                              }}
                              className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs"
                            >
                              {language === 'hi' ? 'स्वीकार करें' : 'Accept Bid'}
                            </button>
                            <button
                              onClick={() => {
                                jobsService.updateApplicationStatus(viewingApplicationsJob.id, app.id, 'REJECTED');
                                setViewingApplicationsJob({ ...viewingApplicationsJob });
                              }}
                              className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-semibold rounded-lg text-xs"
                            >
                              {language === 'hi' ? 'अस्वीकार' : 'Reject'}
                            </button>
                          </>
                        ) : (
                          <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                            app.status === 'ACCEPTED' 
                              ? 'bg-emerald-100 text-emerald-800' 
                              : 'bg-rose-100 text-rose-800'
                          }`}>
                            {app.status}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              );
            })()}
          </div>
        </div>
      )}

      {/* Job Posting Modal */}
      <JobPostingModal
        isOpen={isPostingModalOpen}
        onClose={() => setIsPostingModalOpen(false)}
        onJobPosted={(_newId) => {
          setIsPostingModalOpen(false);
        }}
      />
    </div>
  );
};
