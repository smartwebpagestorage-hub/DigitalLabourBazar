import React, { useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Crosshair, 
  SlidersHorizontal, 
  Star, 
  ShieldCheck, 
  MessageSquare, 
  UserCheck, 
  Phone, 
  HardHat, 
  Tag, 
  CheckCircle2, 
  ChevronRight, 
  List, 
  Map as MapIcon, 
  X, 
  Lock, 
  Check, 
  Hammer 
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { WorkerSearchResult, WorkerSearchFilters, WorkerSkillRate } from '../../../../shared/types/skills';
import { LAUNCH_CITY } from '../../../../shared/constants/locations';
import { workerSearchService } from '../../services/workerSearchService';
import { categoriesService } from '../../services/categoriesService';
import { formatDistance } from '../../../../shared/utils/geo';
import { formatSkillRateDisplay } from '../../../../shared/utils/rateCalculator';

interface WorkerSearchProps {
  onOpenRegister?: () => void;
}

export const WorkerSearch: React.FC<WorkerSearchProps> = ({ onOpenRegister }) => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();

  // Trigger re-render on real-time Firestore workers & categories updates
  const [rawWorkersList, setRawWorkersList] = useState<any[]>([]);
  const [categoriesList, setCategoriesList] = useState(categoriesService.getActiveCategories());

  useEffect(() => {
    const unsubWorkers = workerSearchService.subscribe((workers) => {
      setRawWorkersList(workers);
    });
    const unsubCategories = categoriesService.subscribe(() => {
      setCategoriesList(categoriesService.getActiveCategories());
    });
    return () => {
      unsubWorkers();
      unsubCategories();
    };
  }, []);

  // Location & Radius Filter State
  const [selectedRadius, setSelectedRadius] = useState<1 | 5 | 10 | 20 | 50>(10);
  const [selectedSector, setSelectedSector] = useState<string>('Sector 15');
  const [customerLat, setCustomerLat] = useState<number>(LAUNCH_CITY.centerCoordinates.latitude);
  const [customerLng, setCustomerLng] = useState<number>(LAUNCH_CITY.centerCoordinates.longitude);
  const [isGpsActive, setIsGpsActive] = useState<boolean>(false);
  const [gpsFeedback, setGpsFeedback] = useState<string>('');

  // Search Filters (with URL query param auto-initialization for Google SEO deep links)
  const [searchQuery, setSearchQuery] = useState<string>(() => {
    try {
      if (typeof window !== 'undefined') {
        return new URLSearchParams(window.location.search).get('q') || '';
      }
      return '';
    } catch {
      return '';
    }
  });
  const [selectedCategory, setSelectedCategory] = useState<string>(() => {
    try {
      if (typeof window !== 'undefined') {
        const cat = new URLSearchParams(window.location.search).get('category');
        return cat || 'ALL';
      }
      return 'ALL';
    } catch {
      return 'ALL';
    }
  });
  const [selectedSkill, setSelectedSkill] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<'distance' | 'rating' | 'price' | 'experience'>('distance');
  const [minRating, setMinRating] = useState<number>(0);
  const [onlyAvailable, setOnlyAvailable] = useState<boolean>(false);
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');

  // Modal State for viewing individual worker rates
  const [selectedWorkerForRates, setSelectedWorkerForRates] = useState<WorkerSearchResult | null>(null);
  const [hireConfirmationWorker, setHireConfirmationWorker] = useState<WorkerSearchResult | null>(null);

  // Dynamic categories
  const categories = categoriesService.getActiveCategories();
  const allActiveSkills = categoriesService.getAllActiveSkills();

  // Handle Sector Change -> Update coordinates
  const handleSectorChange = (sector: string) => {
    setSelectedSector(sector);
    setIsGpsActive(false);
    // Approximate sector coordinate offsets in Faridabad
    let lat = LAUNCH_CITY.centerCoordinates.latitude;
    let lng = LAUNCH_CITY.centerCoordinates.longitude;
    if (sector.includes('NIT')) {
      lat = 28.3980;
      lng = 77.3080;
    } else if (sector.includes('Ballabgarh')) {
      lat = 28.3410;
      lng = 77.3240;
    } else if (sector.includes('21')) {
      lat = 28.4200;
      lng = 77.3100;
    } else if (sector.includes('Neharpar') || sector.includes('Greater')) {
      lat = 28.4250;
      lng = 77.3450;
    } else if (sector.includes('14')) {
      lat = 28.4110;
      lng = 77.3210;
    }
    setCustomerLat(lat);
    setCustomerLng(lng);
  };

  // Handle GPS detection
  const handleDetectGps = () => {
    if (!navigator.geolocation) {
      setGpsFeedback('GPS not supported');
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCustomerLat(pos.coords.latitude);
        setCustomerLng(pos.coords.longitude);
        setIsGpsActive(true);
        setGpsFeedback(language === 'hi' ? 'जीपीएस स्थान सक्रिय!' : 'GPS active!');
        setTimeout(() => setGpsFeedback(''), 3000);
      },
      () => {
        setGpsFeedback(language === 'hi' ? 'जीपीएस अनुमति नहीं मिली' : 'GPS permission denied');
      }
    );
  };

  // Query Search Service
  const searchFilters: WorkerSearchFilters = {
    latitude: customerLat,
    longitude: customerLng,
    radiusKm: selectedRadius,
    categoryId: selectedCategory !== 'ALL' ? selectedCategory : undefined,
    skillId: selectedSkill !== 'ALL' ? selectedSkill : undefined,
    minRating: minRating > 0 ? minRating : undefined,
    onlyAvailable,
    searchQuery,
    sortBy
  };

  const workers = workerSearchService.searchNearbyWorkers(searchFilters);

  return (
    <div className="py-4 w-full mx-auto px-1 sm:px-3 lg:px-4">
      {/* Search Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 text-white rounded-3xl p-5 sm:p-8 mb-6 shadow-xl border border-slate-800">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center space-x-2 bg-amber-500/20 text-amber-300 border border-amber-500/40 px-3 py-1 rounded-full text-xs font-semibold mb-2">
              <MapPin className="w-3.5 h-3.5 text-amber-400" />
              <span>{LAUNCH_CITY.city}, {LAUNCH_CITY.state} • {LAUNCH_CITY.sectors.length}+ {language === 'hi' ? 'सेक्टर व कॉलोनियां' : 'Sectors'}</span>
            </div>
            <h1 className="text-2xl sm:text-4xl font-black">
              {language === 'hi' ? 'नजदीकी कुशल कारीगर व मिस्त्री खोजें' : 'Find Nearby Skilled Workers & Masons'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              {language === 'hi'
                ? 'अलग-अलग काम का अलग रेट देखें, दूरी मापें और बिना किसी कमीशन के सीधा काम तय करें।'
                : 'Browse individual skill rates, check distance radius, and hire directly with 0% commission.'}
            </p>
          </div>

          {/* View Mode Toggle: List vs Map */}
          <div className="flex items-center bg-slate-800 p-1 rounded-xl border border-slate-700 self-start lg:self-auto">
            <button
              onClick={() => setViewMode('list')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'list'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <List className="w-4 h-4" />
              <span>{language === 'hi' ? 'सूची (List)' : 'List View'}</span>
            </button>
            <button
              onClick={() => setViewMode('map')}
              className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'map'
                  ? 'bg-amber-500 text-slate-950 shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <MapIcon className="w-4 h-4" />
              <span>{language === 'hi' ? 'नक्शा (Map)' : 'Map View'}</span>
            </button>
          </div>
        </div>

        {/* Location & Radius Control Bar */}
        <div className="bg-slate-800/90 rounded-2xl p-4 border border-slate-700/80 grid grid-cols-1 md:grid-cols-3 gap-3">
          {/* Sector Selector */}
          <div>
            <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
              {language === 'hi' ? 'फरीदाबाद सेक्टर / इलाका' : 'Faridabad Sector / Area'}
            </label>
            <select
              value={selectedSector}
              onChange={(e) => handleSectorChange(e.target.value)}
              className="w-full px-3 py-2 bg-slate-900 border border-slate-700 rounded-xl text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              {LAUNCH_CITY.sectors.map((sec) => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
          </div>

          {/* GPS Detector */}
          <div className="flex flex-col justify-end">
            <button
              onClick={handleDetectGps}
              className={`w-full py-2 px-3 rounded-xl text-xs font-semibold border flex items-center justify-center space-x-1.5 transition ${
                isGpsActive
                  ? 'bg-emerald-500/20 border-emerald-500/50 text-emerald-300'
                  : 'bg-slate-900 hover:bg-slate-700 border-slate-700 text-slate-200'
              }`}
            >
              <Crosshair className={`w-3.5 h-3.5 text-amber-400 ${isGpsActive ? 'animate-pulse' : ''}`} />
              <span>
                {isGpsActive
                  ? (language === 'hi' ? 'वर्तमान जीपीएस सक्रिय' : 'Current GPS Active')
                  : (language === 'hi' ? 'मेरा जीपीएस स्थान उपयोग करें' : 'Use My GPS Location')}
              </span>
            </button>
            {gpsFeedback && <p className="text-[10px] text-amber-400 mt-1">{gpsFeedback}</p>}
          </div>

          {/* Radius Selector Pills */}
          <div>
            <label className="text-[11px] font-semibold text-slate-300 mb-1 block">
              {language === 'hi' ? 'दूरी का दायरा (Radius)' : 'Search Radius'}
            </label>
            <div className="grid grid-cols-5 gap-1">
              {([1, 5, 10, 20, 50] as const).map((rad) => (
                <button
                  key={rad}
                  onClick={() => setSelectedRadius(rad)}
                  className={`py-1.5 text-xs font-bold rounded-lg border transition ${
                    selectedRadius === rad
                      ? 'bg-amber-500 text-slate-950 border-amber-400 shadow-sm'
                      : 'bg-slate-900 text-slate-400 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {rad} km
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Trade Category Filter Pills */}
      <div className="flex items-center space-x-2 overflow-x-auto pb-2.5 mb-4 scrollbar-none">
        {[
          { id: 'ALL', nameHi: 'सभी ट्रेड (All)', icon: '👥' },
          { id: 'electrician', nameHi: 'इलेक्ट्रीशियन', icon: '⚡' },
          { id: 'plumbing', nameHi: 'प्लंबर', icon: '🔧' },
          { id: 'construction', nameHi: 'राजमिस्त्री', icon: '🧱' },
          { id: 'painting', nameHi: 'पेंटर / पुट्टी', icon: '🎨' },
          { id: 'tractor', nameHi: 'ट्रैक्टर यंत्र', icon: '🚜' },
          { id: 'agriculture', nameHi: 'कृषि मजदूर', icon: '🌾' },
          { id: 'driving', nameHi: 'ड्राइवर', icon: '🚚' },
          { id: 'security', nameHi: 'सिक्योरिटी गार्ड', icon: '🛡️' },
          { id: 'labour', nameHi: 'मजदूर / हेल्पर', icon: '🔨' }
        ].map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition flex items-center space-x-1.5 border cursor-pointer ${
              selectedCategory === cat.id
                ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.nameHi}</span>
          </button>
        ))}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 mb-6 shadow-sm flex flex-col md:flex-row items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={
              language === 'hi'
                ? 'कारीगर का नाम, काम या सेक्टर खोजें (उदा. राज मिस्त्री, टाइल, 21C)...'
                : 'Search worker name, skill or sector...'
            }
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
          />
        </div>

        {/* Skill Filter Dropdown */}
        <div className="w-full md:w-56">
          <select
            value={selectedSkill}
            onChange={(e) => setSelectedSkill(e.target.value)}
            className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
          >
            <option value="ALL">
              {language === 'hi' ? 'सभी कौशल (All Skills)' : 'All Skills'}
            </option>
            {allActiveSkills.map((sk) => (
              <option key={sk.id} value={sk.id}>
                {language === 'hi' ? sk.nameHi : sk.nameEn}
              </option>
            ))}
          </select>
        </div>

        {/* Sort By Dropdown */}
        <div className="w-full md:w-48">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
          >
            <option value="distance">{language === 'hi' ? 'सबसे नजदीक (Distance)' : 'Closest Distance'}</option>
            <option value="rating">{language === 'hi' ? 'उच्चतम रेटिंग (Rating)' : 'Highest Rating'}</option>
            <option value="price">{language === 'hi' ? 'कम से कम दर (Price)' : 'Lowest Rate'}</option>
            <option value="experience">{language === 'hi' ? 'सर्वाधिक अनुभव (Jobs)' : 'Most Experienced'}</option>
          </select>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="text-xs sm:text-sm text-slate-600">
          <span className="font-bold text-slate-900">{workers.length}</span>{' '}
          {language === 'hi' ? `कारीगर मिले (${selectedRadius} किमी के दायरे में)` : `workers found within ${selectedRadius} km`}
        </div>

        {/* Address Masking Trust Indicator */}
        <div className="hidden sm:flex items-center space-x-1.5 text-xs text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
          <Lock className="w-3 h-3 text-emerald-600" />
          <span>{language === 'hi' ? 'गोपनीयता सुरक्षित: केवल सेक्टर व दूरी प्रदर्शित' : 'Address Protected: Sector & Distance only'}</span>
        </div>
      </div>

      {/* MAP VIEW REPRESENTATION */}
      {viewMode === 'map' && (
        <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 mb-8 text-white relative overflow-hidden shadow-2xl">
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800">
            <div>
              <h3 className="font-bold text-sm flex items-center space-x-2">
                <MapIcon className="w-4 h-4 text-amber-400" />
                <span>{language === 'hi' ? 'फरीदाबाद लाइव कारीगर नक्शा (Interactive Hub)' : 'Faridabad Live Worker Radar'}</span>
              </h3>
              <p className="text-[11px] text-slate-400">
                {language === 'hi' ? `आपका केंद्र: ${selectedSector} • दायरा: ${selectedRadius} किमी` : `Center: ${selectedSector} • Radius: ${selectedRadius} km`}
              </p>
            </div>
            <span className="text-xs bg-amber-500/20 text-amber-300 px-2.5 py-0.5 rounded-full border border-amber-500/30">
              {workers.length} {language === 'hi' ? 'कारीगर पिन' : 'Worker Pins'}
            </span>
          </div>

          {/* Visual Interactive SVG Map Canvas */}
          <div className="relative w-full h-80 bg-slate-950 rounded-xl border border-slate-800 flex items-center justify-center overflow-hidden">
            {/* Concentric Distance Rings */}
            <div className="absolute w-72 h-72 rounded-full border border-dashed border-slate-800 pointer-events-none"></div>
            <div className="absolute w-52 h-52 rounded-full border border-dashed border-amber-500/20 pointer-events-none"></div>
            <div className="absolute w-28 h-28 rounded-full border border-dashed border-amber-500/40 pointer-events-none"></div>

            {/* Customer Center Pin */}
            <div className="absolute z-20 flex flex-col items-center">
              <div className="w-5 h-5 rounded-full bg-blue-500 border-2 border-white shadow-lg shadow-blue-500/50 flex items-center justify-center animate-ping"></div>
              <div className="w-4 h-4 rounded-full bg-blue-600 border-2 border-white shadow absolute top-0.5"></div>
              <span className="text-[10px] font-bold bg-slate-900/90 text-blue-300 px-1.5 py-0.5 rounded mt-5 border border-blue-500/40 whitespace-nowrap">
                {language === 'hi' ? 'आपका स्थान' : 'You'} ({selectedSector})
              </span>
            </div>

            {/* Worker Map Pins */}
            {workers.map((wkr, idx) => {
              // Calculate radar angle & position based on index and distance
              const angle = (idx * (360 / Math.max(workers.length, 1)) * Math.PI) / 180;
              const radiusPixels = Math.min(130, Math.max(30, (wkr.distanceKm / selectedRadius) * 120));
              const x = Math.cos(angle) * radiusPixels;
              const y = Math.sin(angle) * radiusPixels;

              return (
                <div
                  key={wkr.id}
                  style={{ transform: `translate(${x}px, ${y}px)` }}
                  className="absolute z-30 group cursor-pointer"
                  onClick={() => setSelectedWorkerForRates(wkr)}
                >
                  <div className="w-8 h-8 rounded-full bg-amber-500 border-2 border-slate-900 shadow-md flex items-center justify-center text-slate-950 font-black text-xs hover:scale-125 transition transform">
                    <Hammer className="w-4 h-4" />
                  </div>

                  {/* Tooltip Card on Hover */}
                  <div className="absolute bottom-9 left-1/2 -translate-x-1/2 hidden group-hover:flex flex-col bg-slate-900 border border-amber-500 text-white p-2.5 rounded-xl shadow-2xl text-[11px] w-48 z-40 pointer-events-none">
                    <span className="font-bold text-amber-300 truncate">{wkr.fullName}</span>
                    <span className="text-slate-300">{wkr.primaryRole}</span>
                    <span className="text-emerald-400 font-bold mt-1">
                      ₹{wkr.primaryRateDisplay.amount} {wkr.primaryRateDisplay.unitLabel}
                    </span>
                    <span className="text-[10px] text-slate-400">
                      {formatDistance(wkr.distanceKm, language)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <p className="text-[10px] text-slate-500 mt-2 text-center">
            {language === 'hi'
              ? 'किसी भी पिन पर क्लिक करके कारीगर की सभी दरें व कौशल विस्तार से देखें।'
              : 'Click any worker pin on the map to review all configured skill rates.'}
          </p>
        </div>
      )}

      {/* LIST VIEW REPRESENTATION */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {workers.map((worker) => (
          <div
            key={worker.id}
            className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between hover:border-amber-400 group"
          >
            <div>
              {/* Header: Photo, Name, Badge & Distance */}
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex items-center space-x-3">
                  {worker.photoURL ? (
                    <img
                      src={worker.photoURL}
                      alt={worker.fullName}
                      className="w-12 h-12 rounded-xl object-cover border border-amber-400 shadow-sm"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-amber-500 text-slate-950 font-bold flex items-center justify-center text-lg">
                      {worker.fullName.charAt(0)}
                    </div>
                  )}

                  <div>
                    <h3 className="font-bold text-slate-900 text-sm group-hover:text-amber-800 transition line-clamp-1">
                      {worker.fullName}
                    </h3>
                    <p className="text-xs text-amber-700 font-semibold">
                      {language === 'hi' ? worker.roleNameHi : worker.roleNameEn}
                    </p>
                    <div className="flex items-center space-x-1 text-[11px] text-slate-500 mt-0.5">
                      <MapPin className="w-3 h-3 text-slate-400" />
                      <span>{worker.location.sector}</span>
                    </div>
                  </div>
                </div>

                {/* Distance Badge */}
                <span className="text-xs font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-lg border border-slate-200 shrink-0">
                  {formatDistance(worker.distanceKm, language)}
                </span>
              </div>

              {/* Stats Bar */}
              <div className="flex items-center justify-between bg-slate-50 p-2 rounded-xl border border-slate-100 mb-3 text-xs">
                <div className="flex items-center space-x-1 text-slate-800 font-bold">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                  <span>{worker.ratingAverage}</span>
                  <span className="text-[10px] text-slate-400 font-normal">({worker.ratingCount})</span>
                </div>

                <div className="text-slate-600 text-[11px]">
                  <span className="font-semibold text-slate-800">{worker.completedJobsCount}</span>{' '}
                  {language === 'hi' ? 'काम पूरे' : 'jobs done'}
                </div>

                <span className="text-[10px] bg-emerald-100 text-emerald-800 font-semibold px-2 py-0.5 rounded-full flex items-center space-x-0.5">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{worker.verification.badgeType}</span>
                </span>
              </div>

              {/* Individual Multi-Skill Rates Pills */}
              <div className="mb-4">
                <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block mb-1.5">
                  {language === 'hi' ? 'अलग-अलग काम की तय दरें:' : 'Configured Skill Rates:'}
                </span>

                <div className="flex flex-wrap gap-1.5">
                  {worker.skillRates.slice(0, 3).map((rate) => (
                    <span
                      key={rate.id}
                      className="text-[11px] bg-amber-50 text-amber-900 border border-amber-200/80 px-2 py-1 rounded-lg font-medium flex items-center space-x-1"
                    >
                      <span className="font-semibold">{language === 'hi' ? rate.skillNameHi : rate.skillNameEn}:</span>
                      <span className="font-bold text-amber-800">{formatSkillRateDisplay(rate, language)}</span>
                    </span>
                  ))}
                  {worker.skillRates.length > 3 && (
                    <button
                      onClick={() => setSelectedWorkerForRates(worker)}
                      className="text-[10px] text-amber-700 font-bold hover:underline px-1 py-1"
                    >
                      +{worker.skillRates.length - 3} {language === 'hi' ? 'अन्य दरें' : 'more'}
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Actions: Instant Call, WhatsApp & Hire */}
            <div className="pt-3 border-t border-slate-100 flex items-center gap-1.5">
              <a
                href={`tel:${worker.mobileNumber || '9811223344'}`}
                className="p-2 bg-sky-50 hover:bg-sky-100 text-blue-700 border border-sky-300 rounded-xl transition shadow-2xs flex items-center justify-center shrink-0"
                title={language === 'hi' ? 'सीधा फोन कॉल करें' : 'Direct Call'}
              >
                <Phone className="w-4 h-4" />
              </a>

              <a
                href={`https://wa.me/91${(worker.mobileNumber || '9811223344').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`नमस्ते ${worker.fullName}, मुझे लेबर बाज़ार पर आपका प्रोफाइल मिला। क्या आप फरीदाबाद में काम के लिए उपलब्ध हैं?`)}`}
                target="_blank"
                rel="noreferrer"
                className="p-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl transition shadow-2xs flex items-center justify-center shrink-0"
                title={language === 'hi' ? 'व्हाट्सएप पर बात करें' : 'Chat on WhatsApp'}
              >
                <MessageSquare className="w-4 h-4" />
              </a>

              <button
                onClick={() => setSelectedWorkerForRates(worker)}
                className="flex-1 py-2 text-xs font-semibold text-slate-700 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-xl transition text-center truncate"
              >
                {language === 'hi' ? 'दरें देखें' : 'Rates'}
              </button>

              <button
                onClick={() => setHireConfirmationWorker(worker)}
                className="flex-1 py-2 text-xs font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 hover:from-amber-500 hover:to-amber-600 rounded-xl shadow-xs transition flex items-center justify-center space-x-1 truncate"
              >
                <UserCheck className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{language === 'hi' ? 'काम दें' : 'Hire'}</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {workers.length === 0 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center my-6">
          <HardHat className="w-12 h-12 text-blue-500 mx-auto mb-3" />
          <h4 className="font-bold text-slate-800 text-base mb-1">
            {language === 'hi' ? 'इस दायरे या फिल्टर में कोई पंजीकृत कारीगर नहीं मिला' : 'No registered workers found in this radius or filter'}
          </h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto mb-4">
            {language === 'hi'
              ? 'सभी डमी डेटा हटा दिए गए हैं ताकि आप सीधे Firebase से वास्तविक कारीगरों का परीक्षण कर सकें। नया कारीगर पंजीकृत करें या दूरी का दायरा बढ़ाएं।'
              : 'All mock data has been removed. You can register real workers directly into Firebase or expand the search radius.'}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            {onOpenRegister && (
              <button
                onClick={onOpenRegister}
                className="px-5 py-2.5 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 shadow-md transition flex items-center space-x-1.5"
              >
                <UserCheck className="w-4 h-4" />
                <span>{language === 'hi' ? '+ नया कारीगर पंजीकृत करें (Live Firestore)' : '+ Register New Worker (Live Firestore)'}</span>
              </button>
            )}
            <button
              onClick={() => setSelectedRadius(50)}
              className="px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition"
            >
              {language === 'hi' ? '50 किमी तक खोजें' : 'Expand to 50 km'}
            </button>
          </div>
        </div>
      )}

      {/* MODAL: Full Breakdown of Worker Skill Rates */}
      {selectedWorkerForRates && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden border border-slate-200">
            {/* Header */}
            <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                {selectedWorkerForRates.photoURL ? (
                  <img
                    src={selectedWorkerForRates.photoURL}
                    alt={selectedWorkerForRates.fullName}
                    className="w-12 h-12 rounded-xl object-cover border border-amber-400"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-amber-500 text-slate-950 font-bold flex items-center justify-center">
                    {selectedWorkerForRates.fullName.charAt(0)}
                  </div>
                )}
                <div>
                  <h4 className="font-bold text-base">{selectedWorkerForRates.fullName}</h4>
                  <p className="text-xs text-amber-400">
                    {language === 'hi' ? selectedWorkerForRates.roleNameHi : selectedWorkerForRates.roleNameEn} • {selectedWorkerForRates.location.sector}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedWorkerForRates(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content: List of all rates */}
            <div className="p-5 max-h-[60vh] overflow-y-auto space-y-3">
              <div className="flex items-center justify-between text-xs text-slate-500 border-b pb-2">
                <span>{language === 'hi' ? 'कार्य का प्रकार' : 'Skill / Work Description'}</span>
                <span>{language === 'hi' ? 'मानक दर (Standard Rate)' : 'Standard Rate'}</span>
              </div>

              {selectedWorkerForRates.skillRates.map((sr) => (
                <div key={sr.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-900 block text-sm">
                      {language === 'hi' ? sr.skillNameHi : sr.skillNameEn}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {sr.experienceYears} {language === 'hi' ? 'वर्ष का कार्य अनुभव' : 'Years Experience'}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="font-black text-amber-900 bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-200 text-sm block">
                      {formatSkillRateDisplay(sr, language)}
                    </span>
                    <span className="text-[10px] text-slate-500 mt-0.5 block">
                      {sr.isNegotiable 
                        ? (language === 'hi' ? 'परक्राम्य (बातचीत योग्य)' : 'Negotiable') 
                        : (language === 'hi' ? 'फिक्स्ड रेट' : 'Fixed Rate')}
                    </span>
                  </div>
                </div>
              ))}

              <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-start space-x-2 text-xs text-emerald-900">
                <Lock className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>
                  {language === 'hi'
                    ? '100% डायरेक्ट पेमेंट: ग्राहक और कारीगर सीधे एक-दूसरे को भुगतान करते हैं। प्लेटफॉर्म कोई कमीशन नहीं लेता।'
                    : '100% Direct Payment: Customer and worker settle payments directly via Labour Bazar.'}
                </span>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="bg-slate-50 p-4 border-t border-slate-200 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                {formatDistance(selectedWorkerForRates.distanceKm, language)}
              </span>

              <button
                onClick={() => {
                  const target = selectedWorkerForRates;
                  setSelectedWorkerForRates(null);
                  setHireConfirmationWorker(target);
                }}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-xs shadow-md transition"
              >
                {language === 'hi' ? 'काम के लिए संपर्क करें' : 'Contact / Hire Now'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Hire Confirmation */}
      {hireConfirmationWorker && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200 p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto mb-3">
              <CheckCircle2 className="w-6 h-6" />
            </div>

            <h3 className="font-bold text-slate-900 text-lg mb-1">
              {language === 'hi' ? 'काम का अनुरोध भेजा गया!' : 'Work Request Sent!'}
            </h3>
            <p className="text-xs text-slate-600 mb-4 leading-relaxed">
              {language === 'hi'
                ? `आपका अनुरोध ${hireConfirmationWorker.fullName} को भेज दिया गया है। वे जल्द ही आपसे संपर्क करेंगे।`
                : `Your requirement request has been dispatched to ${hireConfirmationWorker.fullName}.`}
            </p>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs text-left mb-4 space-y-1.5">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">{language === 'hi' ? 'कारीगर:' : 'Worker:'}</span>
                <span className="font-bold text-slate-800">{hireConfirmationWorker.fullName}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">{language === 'hi' ? 'मोबाइल नंबर:' : 'Mobile Number:'}</span>
                <span className="font-mono font-bold text-blue-900">{hireConfirmationWorker.mobileNumber || '9811223344'}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">{language === 'hi' ? 'दूरी:' : 'Distance:'}</span>
                <span className="font-semibold text-slate-800">{formatDistance(hireConfirmationWorker.distanceKm, language)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">{language === 'hi' ? 'प्राथमिक दर:' : 'Primary Rate:'}</span>
                <span className="font-bold text-amber-800">₹{hireConfirmationWorker.primaryRateDisplay.amount} {hireConfirmationWorker.primaryRateDisplay.unitLabel}</span>
              </div>
            </div>

            {/* Direct Connect Buttons */}
            <div className="grid grid-cols-2 gap-2 mb-3">
              <a
                href={`tel:${hireConfirmationWorker.mobileNumber || '9811223344'}`}
                className="py-2.5 bg-sky-600 hover:bg-sky-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-sm"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'कॉल करें' : 'Call Now'}</span>
              </a>

              <a
                href={`https://wa.me/91${(hireConfirmationWorker.mobileNumber || '9811223344').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`नमस्ते ${hireConfirmationWorker.fullName}, मुझे लेबर बाज़ार पर आपका प्रोफाइल मिला। क्या आप फरीदाबाद में काम के लिए उपलब्ध हैं?`)}`}
                target="_blank"
                rel="noreferrer"
                className="py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 shadow-sm"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'व्हाट्सएप चैट' : 'WhatsApp'}</span>
              </a>
            </div>

            <button
              onClick={() => setHireConfirmationWorker(null)}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-2 rounded-xl text-xs transition"
            >
              {language === 'hi' ? 'बंद करें' : 'Close'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

