import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Briefcase, 
  CheckCircle2, 
  Star, 
  Lock, 
  CreditCard, 
  Headphones, 
  ArrowRight, 
  Sparkles, 
  Store, 
  MapPin, 
  Clock, 
  Check, 
  Download, 
  QrCode, 
  ChevronRight,
  ShieldCheck,
  TrendingUp,
  Truck,
  Building,
  UserPlus,
  Search,
  Handshake
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { categoriesService } from '../../services/categoriesService';
import { siteSettingsService, SiteSettings, DEFAULT_SITE_SETTINGS, DEFAULT_AI_BANNER_IMAGES, resolveStorageUrl } from '../../services/siteSettingsService';
import { DynamicCategory } from '../../../../shared/types/skills';

interface HomeFeatureHighlightsProps {
  onOpenRegister: () => void;
  onNavigate: (view: any) => void;
}

export const HomeFeatureHighlights: React.FC<HomeFeatureHighlightsProps> = ({
  onOpenRegister,
  onNavigate
}) => {
  const { language } = useLanguage();
  const { isAuthenticated } = useAuth();
  const isHi = language === 'hi';

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(siteSettingsService.getSettings());
  const [activeCtaIndex, setActiveCtaIndex] = useState(0);

  const ctaBannerImages = (siteSettings.ctaBannerImages && siteSettings.ctaBannerImages.length > 0)
    ? siteSettings.ctaBannerImages
    : (siteSettings.heroBannerImages && siteSettings.heroBannerImages.length > 0)
      ? siteSettings.heroBannerImages
      : DEFAULT_AI_BANNER_IMAGES;

  useEffect(() => {
    const unsub = siteSettingsService.subscribe((settings) => {
      setSiteSettings(settings);
    });
    return unsub;
  }, []);

  // Smooth gradual 5-second automatic rotation for Bottom CTA Banner
  useEffect(() => {
    if (!ctaBannerImages || ctaBannerImages.length <= 1) return;
    const intervalSec = siteSettings.bannerIntervalSeconds || 5;
    const timer = setInterval(() => {
      setActiveCtaIndex((prev) => (prev + 1) % ctaBannerImages.length);
    }, intervalSec * 1000);
    return () => clearInterval(timer);
  }, [ctaBannerImages, siteSettings.bannerIntervalSeconds]);

  // Live dynamic categories synced from Firestore & Admin controls
  const [liveCategories, setLiveCategories] = useState<DynamicCategory[]>([]);

  useEffect(() => {
    const unsub = categoriesService.subscribe((cats) => {
      if (cats && cats.length > 0) {
        setLiveCategories(cats.filter((c) => c.isActive !== false));
      }
    });
    return () => unsub();
  }, []);

  // 12 Standard Master Category Capsules (Exact match to Image 1 & Image 9)
  const defaultCategoryCapsules = [
    { id: 'agri_labour', nameHi: 'कृषि मजदूर', nameEn: 'Agri Labour', icon: '🌾', colorScheme: '#009b62', imageUrl: '' },
    { id: 'mason', nameHi: 'राजमिस्त्री', nameEn: 'Mason', icon: '🧱', colorScheme: '#f25822', imageUrl: '' },
    { id: 'harvesting', nameHi: 'फसल कटाई', nameEn: 'Harvesting', icon: '🌿', colorScheme: '#78b726', imageUrl: '' },
    { id: 'tractor', nameHi: 'ट्रैक्टर एवं कृषि यंत्र', nameEn: 'Tractor & Machinery', icon: '🚜', colorScheme: '#f6921e', imageUrl: '' },
    { id: 'driver', nameHi: 'ड्राइवर', nameEn: 'Driver', icon: '🚚', colorScheme: '#00a9e0', imageUrl: '' },
    { id: 'electrician', nameHi: 'इलेक्ट्रीशियन', nameEn: 'Electrician', icon: '⚡', colorScheme: '#7e46c7', imageUrl: '' },
    { id: 'plumber', nameHi: 'प्लंबर', nameEn: 'Plumber', icon: '🔧', colorScheme: '#008f8e', imageUrl: '' },
    { id: 'security', nameHi: 'सिक्योरिटी गार्ड', nameEn: 'Security Guard', icon: '🛡️', colorScheme: '#d2232a', imageUrl: '' },
    { id: 'elderly_care', nameHi: 'वृद्ध देखभाल...', nameEn: 'Elderly Care', icon: '🏥', colorScheme: '#394959', imageUrl: '' },
    { id: 'pet_service', nameHi: 'Pet service', nameEn: 'Pet service', icon: '🐾', colorScheme: '#4a5568', imageUrl: '' },
    { id: 'blacksmith', nameHi: 'लोहार', nameEn: 'Blacksmith', icon: '⚒️', colorScheme: '#44403c', imageUrl: '' },
    { id: 'mechanic', nameHi: 'ऑटो मैकेनिक', nameEn: 'Auto Mechanic', icon: '⚙️', colorScheme: '#5b6770', imageUrl: '' }
  ];

  // Merge live categories so that all 12 standard ones are guaranteed visible, plus any newly created ones
  const mergedCategories = [...defaultCategoryCapsules];
  for (const liveCat of liveCategories) {
    const idx = mergedCategories.findIndex(
      (c) => c.id === liveCat.id || c.nameEn?.toLowerCase() === liveCat.nameEn?.toLowerCase()
    );
    if (idx >= 0) {
      mergedCategories[idx] = { ...mergedCategories[idx], ...liveCat };
    } else {
      mergedCategories.push(liveCat as any);
    }
  }
  const displayedCategories = mergedCategories;

  // 2. Trust Badges (Image 2)
  const trustCards = [
    {
      id: 'verified',
      icon: <CheckCircle2 className="w-5 h-5 text-blue-600" />,
      bg: 'bg-blue-50',
      titleEn: 'Verified Profiles',
      titleHi: 'Verified Profiles',
      subHi: 'सत्यापित प्रोफाइल'
    },
    {
      id: 'reviews',
      icon: <Star className="w-5 h-5 text-amber-500 fill-amber-400" />,
      bg: 'bg-amber-50',
      titleEn: 'Ratings & Reviews',
      titleHi: 'Ratings & Reviews',
      subHi: 'रेटिंग और समीक्षा'
    },
    {
      id: 'otp',
      icon: <Lock className="w-5 h-5 text-emerald-600" />,
      bg: 'bg-emerald-50',
      titleEn: 'Work Completion OTP',
      titleHi: 'Work Completion OTP',
      subHi: 'काम पूरा होने की पुष्टि'
    },
    {
      id: 'payments',
      icon: <CreditCard className="w-5 h-5 text-indigo-600" />,
      bg: 'bg-indigo-50',
      titleEn: 'Secure Payments',
      titleHi: 'Secure Payments',
      subHi: 'सुरक्षित भुगतान'
    },
    {
      id: 'support',
      icon: <Headphones className="w-5 h-5 text-orange-600" />,
      bg: 'bg-orange-50',
      titleEn: 'Support & Safety',
      titleHi: 'Support & Safety',
      subHi: 'सहायता और सुरक्षा'
    }
  ];

  // 3. How It Works Steps (Exact match to User Uploaded Image)
  const howItWorksSteps = [
    {
      step: 1,
      circleBg: 'bg-[#1e58c8]',
      haloBg: 'bg-blue-100/70 border border-blue-200/60',
      badgeBorder: 'border-blue-300 text-blue-900',
      cardBg: 'bg-[#f4f7fb] border border-blue-100/80 hover:border-blue-300',
      icon: <UserPlus className="w-6 h-6 sm:w-7 sm:h-7 text-white stroke-[2.2]" />,
      titleHi: 'रजिस्टर करें',
      titleEn: 'Register',
      descHi: 'मुफ्त में रजिस्टर करें और अपना प्रोफाइल बनाएं',
      descEn: 'Register for free and create your verified profile',
      actionLabelHi: 'मुफ्त रजिस्ट्रेशन करें →',
      actionLabelEn: 'Register Now →',
      action: () => onOpenRegister()
    },
    {
      step: 2,
      circleBg: 'bg-[#22a45a]',
      haloBg: 'bg-emerald-100/70 border border-emerald-200/60',
      badgeBorder: 'border-emerald-300 text-emerald-900',
      cardBg: 'bg-[#f0f9f4] border border-emerald-100/80 hover:border-emerald-300',
      icon: <Search className="w-6 h-6 sm:w-7 sm:h-7 text-white stroke-[2.2]" />,
      titleHi: 'काम खोजें / कामगार खोजें',
      titleEn: 'Find Work / Workers',
      descHi: 'अपने पास के काम या कामगार खोजें',
      descEn: 'Find nearby jobs or skilled artisans',
      actionLabelHi: 'कामगार खोजें →',
      actionLabelEn: 'Search Workers →',
      action: () => onNavigate('search')
    },
    {
      step: 3,
      circleBg: 'bg-[#f27420]',
      haloBg: 'bg-orange-100/70 border border-orange-200/60',
      badgeBorder: 'border-orange-300 text-orange-900',
      cardBg: 'bg-[#fdf6ec] border border-orange-100/80 hover:border-orange-300',
      icon: <Handshake className="w-6 h-6 sm:w-7 sm:h-7 text-white stroke-[2.2]" />,
      titleHi: 'जुड़ें और शुरू करें',
      titleEn: 'Connect & Start',
      descHi: 'संपर्क करें और काम शुरू करें',
      descEn: 'Contact directly and begin the assignment',
      actionLabelHi: 'काम शुरू करें →',
      actionLabelEn: 'Connect Now →',
      action: () => onNavigate('jobs')
    },
    {
      step: 4,
      circleBg: 'bg-[#272675]',
      haloBg: 'bg-indigo-100/70 border border-indigo-200/60',
      badgeBorder: 'border-indigo-300 text-indigo-900',
      cardBg: 'bg-[#f3f4fa] border border-indigo-100/80 hover:border-indigo-300',
      icon: <CheckCircle2 className="w-6 h-6 sm:w-7 sm:h-7 text-white stroke-[2.2]" />,
      titleHi: 'काम पूरा करें और पाएं',
      titleEn: 'Complete & Get Paid',
      descHi: 'OTP से पुष्टि करें और भुगतान पाएं',
      descEn: 'Confirm via OTP and receive direct payment',
      actionLabelHi: 'OTP सुरक्षा देखें →',
      actionLabelEn: 'Safe Payment →',
      action: () => onNavigate('search')
    }
  ];

  return (
    <div className="space-y-10 w-full max-w-full overflow-hidden">
      {/* ========================================================================= */}
      {/* SECTION 1: काम की श्रेणियाँ (Work Categories Horizontal Carousel - Image 3) */}
      {/* ========================================================================= */}
      <section className="bg-white rounded-2xl sm:rounded-3xl p-4 sm:p-8 border border-slate-200/90 shadow-xs w-full max-w-full overflow-hidden">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-lg sm:text-2xl font-black text-slate-900 tracking-tight">
              {isHi ? 'काम की श्रेणियाँ' : 'Work Categories'}
            </h2>
            <p className="text-[11px] sm:text-xs text-slate-500 font-semibold mt-0.5">
              {isHi ? 'अपना काम चुनें — Choose Your Work' : 'Choose Your Required Work & Skill'}
            </p>
          </div>

          <button
            onClick={() => onNavigate('categories')}
            className="flex items-center space-x-1.5 px-3 sm:px-3.5 py-1.5 bg-blue-900 hover:bg-blue-950 text-white text-xs font-bold rounded-full shadow-xs transition shrink-0"
          >
            <span>{isHi ? 'सभी देखें →' : 'View All →'}</span>
          </button>
        </div>

        {/* Horizontal Scrollable Capsule Row - Exact Uniform Rectangular Dimensions Matching Image 2 */}
        <div className="flex items-center gap-2.5 sm:gap-3 overflow-x-auto pb-3 pt-1 no-scrollbar scrollbar-none w-full max-w-full">
          {displayedCategories.map((cat: any) => {
            const isHex = cat.colorScheme && cat.colorScheme.startsWith('#');
            const bgClass = isHex ? '' : (cat.colorScheme || 'bg-emerald-600');
            const bgColor = isHex ? cat.colorScheme : undefined;

            const cardWidth = siteSettings.categoryCardWidth || 92;
            const cardHeight = siteSettings.categoryCardHeight || 136;
            const circleSize = siteSettings.categoryIconCircleSize || 52;
            const iconFontSize = siteSettings.categoryIconFontSize || 28;
            const cardRadius = siteSettings.categoryCardRadius || 24;

            const categoryTitle = isHi ? (cat.nameHi || cat.nameEn) : (cat.nameEn || cat.nameHi);

            // 2-Line Text Formatter (Image 9 & Image 10 Exact Layout)
            const renderTwoLineText = (text: string) => {
              if (!text) return null;
              if (text === 'कृषि मजदूर') {
                return (
                  <div className="flex flex-col items-center justify-center leading-[1.12]">
                    <span className="truncate max-w-full">कृषि</span>
                    <span className="truncate max-w-full">मजदूर</span>
                  </div>
                );
              }
              if (text === 'राजमिस्त्री' || text === 'राज मिस्त्री') {
                return (
                  <div className="flex flex-col items-center justify-center leading-[1.12]">
                    <span className="truncate max-w-full">राजमिस्त्री</span>
                  </div>
                );
              }
              if (text === 'फसल कटाई') {
                return (
                  <div className="flex flex-col items-center justify-center leading-[1.12]">
                    <span className="truncate max-w-full">फसल</span>
                    <span className="truncate max-w-full">कटाई</span>
                  </div>
                );
              }
              if (text.includes(' एवं ')) {
                const parts = text.split(' एवं ');
                return (
                  <div className="flex flex-col items-center justify-center leading-[1.12]">
                    <span className="truncate max-w-full">{parts[0]} एवं</span>
                    <span className="truncate max-w-full">{parts[1]}</span>
                  </div>
                );
              }
              if (text === 'सिक्योरिटी गार्ड') {
                return (
                  <div className="flex flex-col items-center justify-center leading-[1.12]">
                    <span className="truncate max-w-full">सिक्योरिटी</span>
                    <span className="truncate max-w-full">गार्ड</span>
                  </div>
                );
              }
              if (text.startsWith('वृद्ध')) {
                return (
                  <div className="flex flex-col items-center justify-center leading-[1.12]">
                    <span className="truncate max-w-full">वृद्ध</span>
                    <span className="truncate max-w-full">देखभाल...</span>
                  </div>
                );
              }
              if (text === 'Pet service') {
                return (
                  <div className="flex flex-col items-center justify-center leading-[1.12]">
                    <span className="truncate max-w-full">Pet</span>
                    <span className="truncate max-w-full">service</span>
                  </div>
                );
              }
              if (text === 'ऑटो मैकेनिक') {
                return (
                  <div className="flex flex-col items-center justify-center leading-[1.12]">
                    <span className="truncate max-w-full">ऑटो</span>
                    <span className="truncate max-w-full">मैकेनिक</span>
                  </div>
                );
              }
              const words = text.trim().split(/\s+/);
              if (words.length === 2) {
                return (
                  <div className="flex flex-col items-center justify-center leading-[1.12]">
                    <span className="truncate max-w-full">{words[0]}</span>
                    <span className="truncate max-w-full">{words[1]}</span>
                  </div>
                );
              }
              if (words.length > 2) {
                const mid = Math.ceil(words.length / 2);
                return (
                  <div className="flex flex-col items-center justify-center leading-[1.12]">
                    <span className="truncate max-w-full">{words.slice(0, mid).join(' ')}</span>
                    <span className="truncate max-w-full">{words.slice(mid).join(' ')}</span>
                  </div>
                );
              }
              return (
                <div className="flex items-center justify-center leading-[1.12]">
                  <span className="truncate max-w-full">{text}</span>
                </div>
              );
            };

            return (
              <button
                key={cat.id}
                onClick={() => onNavigate('search')}
                style={{
                  width: `${cardWidth}px`,
                  minWidth: `${cardWidth}px`,
                  maxWidth: `${cardWidth}px`,
                  height: `${cardHeight}px`,
                  borderRadius: `${cardRadius}px`,
                  backgroundColor: bgColor
                }}
                className={`flex flex-col items-center justify-between p-2 ${bgClass} text-white shadow-xs hover:shadow-md transition transform hover:-translate-y-1 shrink-0 text-center cursor-pointer select-none`}
              >
                {/* Top Icon Circle Badge - Sized via Admin CMS */}
                <div 
                  style={{
                    width: `${circleSize}px`,
                    height: `${circleSize}px`
                  }}
                  className="rounded-full bg-white/25 flex items-center justify-center shadow-inner overflow-hidden shrink-0 mt-1"
                >
                  {cat.imageUrl ? (
                    <img 
                    src={cat.imageUrl} 
                    alt={cat.nameHi || cat.nameEn} 
                    className="w-full h-full object-cover rounded-full"
                  />
                  ) : (
                    <span 
                      style={{ fontSize: `${iconFontSize}px`, lineHeight: 1 }}
                      className="flex items-center justify-center select-none"
                    >
                      {cat.icon || '🌾'}
                    </span>
                  )}
                </div>

                {/* Bottom 2-Line Text Container */}
                <div className="h-[36px] w-full flex items-center justify-center text-center text-[11px] sm:text-xs font-bold px-1 mb-1 text-white">
                  {renderTwoLineText(categoryTitle)}
                </div>
              </button>
            );
          })}

          {/* Plus: और भी काम (More Roles) - Exact Same Rectangular Dimensions */}
          {(() => {
            const cardWidth = siteSettings.categoryCardWidth || 92;
            const cardHeight = siteSettings.categoryCardHeight || 136;
            const circleSize = siteSettings.categoryIconCircleSize || 52;
            const cardRadius = siteSettings.categoryCardRadius || 24;

            return (
              <button
                onClick={() => onNavigate('categories')}
                style={{
                  width: `${cardWidth}px`,
                  minWidth: `${cardWidth}px`,
                  maxWidth: `${cardWidth}px`,
                  height: `${cardHeight}px`,
                  borderRadius: `${cardRadius}px`
                }}
                className="flex flex-col items-center justify-between p-2 bg-white border-2 border-dashed border-slate-300 text-slate-700 shadow-xs hover:shadow-md transition transform hover:-translate-y-1 shrink-0 text-center cursor-pointer select-none"
              >
                <div 
                  style={{
                    width: `${circleSize}px`,
                    height: `${circleSize}px`
                  }}
                  className="rounded-full bg-slate-100 flex items-center justify-center text-xl font-black text-slate-500 shadow-2xs shrink-0 mt-1"
                >
                  ⋯
                </div>
                <div className="h-[36px] w-full flex flex-col items-center justify-center text-center text-[11px] sm:text-xs font-bold px-1 mb-1 text-slate-700 leading-[1.12]">
                  <span>{isHi ? 'और भी' : 'More'}</span>
                  <span>{isHi ? 'काम' : 'Roles'}</span>
                </div>
              </button>
            );
          })()}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 2: TWO BROAD PERSONA BANNERS (Image 3) */}
      {/* ========================================================================= */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full">
        {/* Banner 1: LB Group Leader (नया ✨) */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 rounded-2xl bg-blue-100 text-blue-900 flex items-center justify-center font-bold text-lg">
                👥
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-base font-black text-slate-900">{siteSettings.groupLeaderTitleHi}</h3>
                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-black px-2 py-0.5 rounded-full">
                    नया ✨
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-semibold">
                  {siteSettings.groupLeaderSubHi}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-600 mt-2 font-medium">
              {siteSettings.groupLeaderNoteHi}
            </p>
          </div>

          <button
            onClick={onOpenRegister}
            className="w-full mt-5 py-2.5 bg-blue-900 hover:bg-blue-950 text-white text-xs font-black rounded-xl shadow-xs transition flex items-center justify-center space-x-1.5"
          >
            <span>👥</span>
            <span>LB Group Leader Login &gt;</span>
          </button>
        </div>

        {/* Banner 2: दुकानदार के साथ (नया ✨) */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-2">
              <div className="w-10 h-10 rounded-2xl bg-orange-100 text-orange-700 flex items-center justify-center font-bold text-lg">
                🏪
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <h3 className="text-base font-black text-slate-900">{siteSettings.shopkeeperTitleHi}</h3>
                  <span className="bg-orange-100 text-orange-800 text-[10px] font-black px-2 py-0.5 rounded-full">
                    नया ✨
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-semibold">
                  {siteSettings.shopkeeperSubHi}
                </p>
              </div>
            </div>
            <p className="text-xs text-slate-600 mt-2 font-medium">
              {siteSettings.shopkeeperNoteHi}
            </p>
          </div>

          <button
            onClick={onOpenRegister}
            className="w-full mt-5 py-2.5 bg-orange-600 hover:bg-orange-700 text-white text-xs font-black rounded-xl shadow-xs transition flex items-center justify-center space-x-1.5"
          >
            <span>🏪</span>
            <span>रोज़ कमाओ &gt;</span>
          </button>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 3: HIRING RIBBON & JOBS (Image 1) */}
      {/* ========================================================================= */}
      <section className="bg-sky-50/70 rounded-3xl p-5 sm:p-6 border border-sky-100 w-full">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-lg">📣</span>
              <h3 className="text-base font-black text-slate-900">{siteSettings.hiringTitleHi}</h3>
            </div>
            <p className="text-xs text-slate-600 mt-0.5 font-medium">
              {siteSettings.hiringSubHi}
            </p>
          </div>

          <button
            onClick={() => onNavigate('jobs')}
            className="text-xs font-black text-blue-900 hover:text-blue-700 self-start sm:self-auto flex items-center space-x-1"
          >
            <span>VIEW ALL JOBS</span>
            <span>→</span>
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {/* Hiring Job 1 */}
          <div 
            onClick={() => onNavigate('jobs')}
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:shadow-xs transition cursor-pointer flex items-center justify-between"
          >
            <div>
              <span className="bg-blue-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase">
                WE ARE HIRING
              </span>
              <h4 className="font-bold text-slate-900 text-xs sm:text-sm mt-1.5">
                {siteSettings.hiringJob1TitleHi}
              </h4>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 mt-1">
                <span>📍 {siteSettings.hiringJob1LocHi}</span>
              </div>
            </div>
            <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 shrink-0 ml-2">
              →
            </div>
          </div>

          {/* Hiring Job 2 */}
          <div 
            onClick={() => onNavigate('jobs')}
            className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs hover:shadow-xs transition cursor-pointer flex items-center justify-between"
          >
            <div>
              <span className="bg-red-600 text-white text-[9px] font-black px-2 py-0.5 rounded-full uppercase">
                URGENT HIRING
              </span>
              <h4 className="font-bold text-slate-900 text-xs sm:text-sm mt-1.5">
                {siteSettings.hiringJob2TitleHi}
              </h4>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-slate-500 mt-1">
                <span>📍 {siteSettings.hiringJob2LocHi}</span>
              </div>
            </div>
            <div className="w-7 h-7 rounded-full bg-slate-100 flex items-center justify-center text-slate-700 shrink-0 ml-2">
              →
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 4: 3-COLUMN LIVE MARKETPLACE FEEDS (Image 1) */}
      {/* ========================================================================= */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-5 w-full">
        {/* Column 1: आपके पास उपलब्ध मजदूर */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b pb-2 mb-3">
              <h3 className="font-black text-slate-900 text-sm">
                {isHi ? 'आपके पास उपलब्ध मजदूर' : 'Workers Near You'}
              </h3>
              <button 
                onClick={() => onNavigate('search')}
                className="text-xs font-bold text-blue-900 hover:underline"
              >
                {isHi ? 'सभी >' : 'All >'}
              </button>
            </div>

            {/* Worker Card Jitendra Kumar */}
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 flex flex-col items-center text-center">
              <img
                src="https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=300&q=80"
                alt="Jitendra Kumar"
                className="w-20 h-20 rounded-2xl object-cover border-2 border-emerald-500 shadow-sm mb-2"
              />
              <h4 className="font-bold text-slate-900 text-sm">Jitendra Kumar</h4>
              <p className="text-xs text-emerald-800 font-semibold">कृषि मजदूर (Agri Worker)</p>
              <div className="flex items-center space-x-1 text-[11px] text-slate-500 mt-1">
                <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
                <span className="font-bold text-slate-800">4.9</span>
                <span>• Faridabad Hub</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('search')}
            className="w-full mt-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition"
          >
            {isHi ? 'कारीगर प्रोफाइल देखें' : 'View Worker Profile'}
          </button>
        </div>

        {/* Column 2: आपके पास नए काम */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b pb-2 mb-3">
              <h3 className="font-black text-slate-900 text-sm">
                {isHi ? 'आपके पास नए काम' : 'New Jobs Near You'}
              </h3>
              <button 
                onClick={() => onNavigate('jobs')}
                className="text-xs font-bold text-blue-900 hover:underline"
              >
                {isHi ? 'सभी >' : 'All >'}
              </button>
            </div>

            {/* Driver Job Card */}
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-1.5 text-xs">
              <div className="flex items-center space-x-2">
                <span className="text-xl">🚚</span>
                <div>
                  <h4 className="font-black text-slate-900 text-sm">ड्राइवर चाहिए</h4>
                  <p className="text-[11px] text-slate-500">📍 West Delhi, दिल्ली</p>
                </div>
              </div>

              <div className="pt-1 flex items-center space-x-2 text-[11px] text-slate-600">
                <Clock className="w-3.5 h-3.5 text-blue-600" />
                <span className="font-semibold">स्थायी (Permanent)</span>
              </div>

              <div className="pt-1 text-[11px] font-bold text-slate-800">
                ड्राइवर | Wage: <span className="text-emerald-700 font-extrabold">₹500/day</span> | Office aane
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('jobs')}
            className="w-full mt-3 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition"
          >
            {isHi ? 'काम देखें' : 'View Job'}
          </button>
        </div>

        {/* Column 3: उपकरण किराए पर दें व लें */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200 shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b pb-2 mb-3">
              <h3 className="font-black text-slate-900 text-sm">
                {isHi ? 'उपकरण किराए पर दें व लें' : 'Rent Tools & Machinery'}
              </h3>
              <button 
                onClick={() => onNavigate('materials')}
                className="text-xs font-bold text-blue-900 hover:underline"
              >
                {isHi ? 'सभी >' : 'All >'}
              </button>
            </div>

            {/* Tractor Equipment Card */}
            <div className="bg-slate-50 p-3 rounded-2xl border border-slate-200 space-y-1.5 text-xs">
              <div className="flex items-center space-x-2">
                <span className="text-xl">🚜</span>
                <div>
                  <h4 className="font-black text-slate-900 text-sm">ट्रैक्टर (50 HP)</h4>
                  <p className="text-[11px] text-slate-500">📍 Patna Hub</p>
                </div>
              </div>

              <div className="pt-2 font-mono font-bold text-slate-800">
                ₹1,200/घंटा • <span className="text-amber-800 font-extrabold">₹6,000/दिन</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => onNavigate('materials')}
            className="w-full mt-3 py-2 bg-orange-500 hover:bg-orange-600 text-white font-bold rounded-xl text-xs transition"
          >
            {isHi ? 'किराए पर लें' : 'Rent Now'}
          </button>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 5: भरोसे के साथ काम और HIRING (Image 2) */}
      {/* ========================================================================= */}
      <section className="text-center space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          {isHi ? 'भरोसे के साथ काम और HIRING' : 'Trustworthy Hiring & Work Guarantee'}
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {trustCards.map((t) => (
            <div
              key={t.id}
              className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs flex flex-col items-center text-center"
            >
              <div className={`w-10 h-10 rounded-full ${t.bg} flex items-center justify-center mb-2`}>
                {t.icon}
              </div>
              <h4 className="font-bold text-slate-900 text-xs">{t.titleHi}</h4>
              <p className="text-[10px] text-slate-500 mt-0.5">{t.subHi}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 6: कैसे काम करता है? (4-Step Visual Flow - Exact Match to User Image) */}
      {/* ========================================================================= */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 lg:p-10 border border-slate-200/90 shadow-xs text-center">
        {/* Section Header */}
        <div className="max-w-xl mx-auto mb-8 sm:mb-10">
          <h3 className="text-base sm:text-lg lg:text-xl font-bold text-slate-900 tracking-tight">
            {isHi ? 'कैसे काम करता है?' : 'How It Works'}
          </h3>
          <p className="text-xs text-slate-500 font-medium mt-1">
            {isHi 
              ? 'सरल 4 चरणों में काम पाएं या कामगार खोजें — 100% सुरक्षित और पारदर्शी' 
              : 'Find work or hire verified workforce in 4 simple steps'}
          </p>
        </div>

        {/* 4-Step Process Flow matching user's reference image */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4 relative max-w-6xl mx-auto">
          {howItWorksSteps.map((s, idx) => (
            <div 
              key={s.step} 
              onClick={s.action}
              className="flex flex-col items-center group cursor-pointer relative"
            >
              {/* Top Row: Circular Icon Badge with Halo + Connecting Arrow */}
              <div className="relative w-full flex items-center justify-center">
                {/* Main Circular Badge */}
                <div className="relative inline-flex items-center justify-center">
                  {/* Outer Soft Halo Ring (Matching Image) */}
                  <div className={`w-[74px] h-[74px] sm:w-[80px] sm:h-[80px] rounded-full ${s.haloBg} flex items-center justify-center transition-all duration-300 group-hover:scale-105 shadow-2xs`}>
                    {/* Inner Solid Circle */}
                    <div className={`w-[54px] h-[54px] sm:w-[58px] sm:h-[58px] rounded-full ${s.circleBg} flex items-center justify-center shadow-md text-white transition-transform duration-300 group-hover:scale-105`}>
                      {s.icon}
                    </div>
                  </div>

                  {/* Top-Right Number Tag (White circle with fine border) */}
                  <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-white border border-slate-300 flex items-center justify-center text-[11px] font-black text-slate-700 shadow-2xs">
                    {s.step}
                  </div>
                </div>

                {/* Connecting Horizontal Arrow between steps (for desktop) */}
                {idx < 3 && (
                  <div className="hidden lg:flex absolute -right-3 top-1/2 -translate-y-1/2 text-slate-300 font-normal text-2xl select-none pointer-events-none transition-transform duration-300 group-hover:translate-x-1 group-hover:text-slate-400">
                    →
                  </div>
                )}
              </div>

              {/* Bottom Soft Pastel Card Capsule (Matching Image 2 Exactly) */}
              <div className={`w-full mt-4 sm:mt-5 ${s.cardBg} rounded-2xl p-4 sm:p-5 flex flex-col items-center justify-center text-center shadow-2xs group-hover:shadow-md transition-all duration-300 group-hover:-translate-y-1 min-h-[110px]`}>
                <h4 className="font-bold text-slate-900 text-sm sm:text-base tracking-tight mb-1">
                  {isHi ? s.titleHi : s.titleEn}
                </h4>
                <p className="text-xs text-slate-500 font-medium leading-relaxed max-w-[210px] mx-auto">
                  {isHi ? s.descHi : s.descEn}
                </p>

                {/* Action Indicator Pill */}
                <span className="mt-2.5 text-[10px] font-bold text-blue-800/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center space-x-1">
                  <span>{isHi ? s.actionLabelHi : s.actionLabelEn}</span>
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 7: विभिन्न क्षेत्रों में उपलब्ध कुशल कामगार (Real Site Photo Gallery) */}
      {/* ========================================================================= */}
      <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-xs">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              {isHi ? 'विभिन्न क्षेत्रों में उपलब्ध कुशल कामगार' : 'Skilled Workers Across Key Sectors'}
            </h2>
            <p className="text-xs text-slate-500 font-semibold mt-0.5">
              {isHi ? 'सत्यापित और अनुभवी कामगार सीधे साइट पर काम करने हेतु तैयार' : 'Verified, ready-to-deploy workforce for sites and farms'}
            </p>
          </div>
          <button
            onClick={() => onNavigate('search')}
            className="text-xs font-bold text-blue-700 hover:text-blue-900 hover:underline flex items-center space-x-1"
          >
            <span>{isHi ? 'सभी देखें' : 'View All'}</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* 7-Card Photo Gallery */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
          {[
            {
              id: 'agri',
              title: isHi ? 'कृषि' : 'Agriculture',
              img: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=350&q=80',
              category: 'agriculture'
            },
            {
              id: 'construction',
              title: isHi ? 'निर्माण' : 'Construction',
              img: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=350&q=80',
              category: 'construction'
            },
            {
              id: 'logistics',
              title: isHi ? 'लॉजिस्टिक्स' : 'Logistics',
              img: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=350&q=80',
              category: 'logistics'
            },
            {
              id: 'manufacturing',
              title: isHi ? 'मैन्युफैक्चरिंग' : 'Manufacturing',
              img: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&w=350&q=80',
              category: 'industrial'
            },
            {
              id: 'events',
              title: isHi ? 'इवेंट/कैटरिंग' : 'Events & Decor',
              img: 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=350&q=80',
              category: 'events'
            },
            {
              id: 'painting',
              title: isHi ? 'पेंटिंग व डेकोर' : 'Painting',
              img: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?auto=format&fit=crop&w=350&q=80',
              category: 'painting'
            },
            {
              id: 'driving',
              title: isHi ? 'ड्राइविंग' : 'Driving',
              img: 'https://images.unsplash.com/photo-1449965408869-eaa3f722e40d?auto=format&fit=crop&w=350&q=80',
              category: 'driving'
            },
            {
              id: 'more',
              title: isHi ? 'और भी काम...' : 'More Roles',
              img: '',
              isMore: true
            }
          ].map((item) => (
            <div
              key={item.id}
              onClick={() => onNavigate('search')}
              className="group cursor-pointer flex flex-col items-center"
            >
              <div className="w-full aspect-square rounded-2xl overflow-hidden border border-slate-200 shadow-2xs group-hover:shadow-md transition relative bg-slate-100 flex items-center justify-center">
                {item.isMore ? (
                  <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 border-2 border-dashed border-slate-300 rounded-2xl group-hover:bg-blue-50/50 transition">
                    <span className="text-xl font-bold text-slate-400 group-hover:text-blue-600 transition">⋯</span>
                    <span className="text-[10px] font-bold text-slate-500 mt-1">{isHi ? 'अन्य देखें' : 'See More'}</span>
                  </div>
                ) : (
                  <>
                    <img
                      src={item.img}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition duration-300"
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-60 group-hover:opacity-40 transition"></div>
                  </>
                )}
              </div>
              <span className="mt-2 text-xs font-bold text-slate-800 text-center group-hover:text-blue-700 transition">
                {item.title}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 8: समीक्षाएँ - लोग क्या कहते हैं? (Compact Short-Height Design) */}
      {/* ========================================================================= */}
      <section 
        className="rounded-2xl p-4 sm:p-5 border border-sky-100 text-center relative overflow-hidden transition-all shadow-sm"
        style={{
          backgroundColor: siteSettings.testimonialsBgColor || '#f0f9ff',
          ...(siteSettings.testimonialsBgUrl ? {
            backgroundImage: `url(${resolveStorageUrl(siteSettings.testimonialsBgUrl)})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          } : {})
        }}
      >
        <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-0.5">
          समीक्षाएँ
        </span>
        <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
          लोग क्या कहते हैं?
        </h2>
        <p className="text-[11px] text-slate-600 mt-0.5 font-semibold">
          मजदूरों और employers की असली राय
        </p>

        {/* Priya Sharma Testimonial Card - Sleek & Short */}
        <div className="max-w-lg mx-auto mt-3 bg-white/95 backdrop-blur-sm p-3.5 sm:p-4 rounded-xl border border-slate-200/90 shadow-sm text-left relative">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center space-x-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <Star key={i} className="w-3.5 h-3.5 text-amber-500 fill-amber-400" />
              ))}
            </div>
            <span className="bg-sky-100 text-blue-900 text-[10px] font-bold px-2 py-0.5 rounded-full border border-sky-200">
              🏢 {siteSettings.testimonialRole ? siteSettings.testimonialRole.split('—')[0] || 'Employer' : 'Employer'}
            </span>
          </div>

          <p className="text-xs text-slate-700 leading-relaxed font-medium mb-2.5">
            "{siteSettings.testimonialQuote || 'Wedding decoration के लिए पूरी team मिली। Labour Mate group ने बहुत professional काम किया। अब हर event के लिए यहीं से hire करती हूँ।'}"
          </p>

          <div className="flex items-center justify-between border-t border-slate-100 pt-2">
            <div className="flex items-center space-x-2.5">
              <div className="w-7 h-7 rounded-full bg-blue-900 text-white font-bold flex items-center justify-center text-xs shrink-0">
                {(siteSettings.testimonialAuthor || 'Priya Sharma').charAt(0)}
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-xs">{siteSettings.testimonialAuthor || 'Priya Sharma'}</h4>
                <p className="text-[10px] text-slate-500 leading-tight">
                  {siteSettings.testimonialRole || 'Employer — Event Management'}, {siteSettings.testimonialCity || 'Allahabad, UP'}
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1">
              <button className="w-6 h-6 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-white text-xs font-bold transition">
                ‹
              </button>
              <div className="w-4 h-1 rounded-full bg-blue-600"></div>
              <div className="w-1 h-1 rounded-full bg-slate-300"></div>
              <button className="w-6 h-6 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 hover:bg-white text-xs font-bold transition">
                ›
              </button>
            </div>
          </div>
        </div>

        {/* 3 Review Stats Below Card - Ultra-compact */}
        <div className="max-w-lg mx-auto mt-3 grid grid-cols-3 gap-2 border-t border-sky-200/60 pt-2.5">
          <div className="text-center">
            <div className="text-base sm:text-lg font-black text-slate-900">4.9★</div>
            <div className="text-[10px] font-bold text-slate-500 mt-0.5">{isHi ? 'औसत रेटिंग' : 'Average Rating'}</div>
          </div>
          <div className="text-center border-x border-sky-200/60">
            <div className="text-base sm:text-lg font-black text-slate-900">500+</div>
            <div className="text-[10px] font-bold text-slate-500 mt-0.5">{isHi ? 'सत्यापित समीक्षाएं' : 'Verified Reviews'}</div>
          </div>
          <div className="text-center">
            <div className="text-base sm:text-lg font-black text-slate-900">98%</div>
            <div className="text-[10px] font-bold text-slate-500 mt-0.5">{isHi ? 'संतुष्ट ग्राहक' : 'Satisfied Clients'}</div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 9: LEBAR BAZAR ANDROID APP DOWNLOAD (Compact Short-Height Design) */}
      {/* ========================================================================= */}
      <section 
        id="download-app-section"
        className="rounded-2xl p-4 sm:p-5 border border-sky-200 shadow-sm relative overflow-hidden transition-all"
        style={{
          backgroundColor: siteSettings.appDownloadBgColor || '#f8fafc',
          ...(siteSettings.appDownloadBgUrl ? {
            backgroundImage: `url(${resolveStorageUrl(siteSettings.appDownloadBgUrl)})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundRepeat: 'no-repeat'
          } : {})
        }}
      >
        <div className="max-w-2xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          {/* Left Side: App Badges, Title, CTA */}
          <div className="text-center sm:text-left flex-1">
            <span className="inline-flex items-center text-[10px] font-black uppercase tracking-wider text-blue-900 bg-blue-100/90 px-2.5 py-0.5 rounded-full border border-blue-200">
              📱 {siteSettings.appDownloadVersion || 'Android App • v1.0.3'}
            </span>
            <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight mt-1">
              {siteSettings.appDownloadTitle || 'Lebar Bazar Android App'}
            </h2>
            <p className="text-xs font-bold text-slate-700 mt-0.5">
              {siteSettings.appDownloadSubtitle || 'काम और कामगार — अब आपके मोबाइल पर'}
            </p>
            <p className="text-[11px] text-slate-500 mt-1 leading-snug max-w-sm">
              Lebar Bazar Android App डाउनलोड करें और तुरंत काम अथवा कामगार खोजें।
            </p>

            <div className="mt-2.5 flex items-center justify-center sm:justify-start gap-3">
              <a
                href="https://kamgar-b179a.web.app"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl shadow-sm transition transform hover:-translate-y-0.5 text-xs"
              >
                <Download className="w-4 h-4" />
                <span>Download Android App</span>
              </a>
              <span className="text-[10px] text-slate-500 font-semibold">
                Direct APK • Free
              </span>
            </div>
          </div>

          {/* Right Side: Compact QR Code Card */}
          <div className="bg-white/95 backdrop-blur-sm p-2.5 rounded-xl border border-slate-200 shadow-sm text-center shrink-0 flex items-center gap-2.5">
            <div className="p-1 bg-white rounded-lg border border-slate-200 inline-block shadow-inner">
              <svg className="w-20 h-20" viewBox="0 0 100 100" fill="none">
                <rect width="100" height="100" fill="white" />
                <rect x="10" y="10" width="24" height="24" rx="3" fill="#1e3a8a" />
                <rect x="14" y="14" width="16" height="16" fill="white" />
                <rect x="18" y="18" width="8" height="8" fill="#1e3a8a" />
                <rect x="66" y="10" width="24" height="24" rx="3" fill="#1e3a8a" />
                <rect x="70" y="14" width="16" height="16" fill="white" />
                <rect x="74" y="18" width="8" height="8" fill="#1e3a8a" />
                <rect x="10" y="66" width="24" height="24" rx="3" fill="#1e3a8a" />
                <rect x="14" y="70" width="16" height="16" fill="white" />
                <rect x="18" y="74" width="8" height="8" fill="#1e3a8a" />
                <rect x="38" y="14" width="6" height="6" fill="#0f172a" />
                <rect x="50" y="14" width="6" height="6" fill="#0f172a" />
                <rect x="38" y="24" width="6" height="6" fill="#0f172a" />
                <rect x="52" y="24" width="8" height="8" fill="#0f172a" />
                <rect x="14" y="44" width="6" height="6" fill="#0f172a" />
                <rect x="34" y="40" width="8" height="8" fill="#2563eb" />
                <rect x="46" y="40" width="8" height="8" fill="#0f172a" />
                <rect x="60" y="40" width="6" height="6" fill="#0f172a" />
                <rect x="38" y="52" width="6" height="6" fill="#0f172a" />
                <rect x="50" y="52" width="6" height="6" fill="#2563eb" />
                <rect x="40" y="68" width="6" height="6" fill="#0f172a" />
                <rect x="52" y="68" width="6" height="6" fill="#0f172a" />
                <rect x="66" y="68" width="8" height="8" fill="#0f172a" />
                <rect x="40" y="80" width="8" height="8" fill="#0f172a" />
                <rect x="54" y="80" width="6" height="6" fill="#2563eb" />
              </svg>
            </div>
            <div className="text-left pr-1">
              <span className="text-[11px] font-bold text-slate-800 block">
                📲 Scan to Install
              </span>
              <span className="text-[10px] text-slate-500 block mt-0.5">
                QR से डाउनलोड करें
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* SECTION 10: आज ही शुरू करें (Bottom Call To Action Banner - 100% Crisp Dynamic Carousel) */}
      {/* ========================================================================= */}
      <section className="relative rounded-3xl overflow-hidden border border-slate-200 shadow-md">
        {/* Dynamic AI Background Carousel with 1s Smooth Cross-fade (Gradually changes every 5 seconds) */}
        {ctaBannerImages.map((imgUrl, idx) => {
          const isActive = idx === activeCtaIndex;
          const resolved = resolveStorageUrl(imgUrl) || imgUrl;
          return (
            <div 
              key={idx}
              className={`absolute inset-0 bg-cover bg-center transition-opacity duration-1000 ease-in-out pointer-events-none ${
                isActive ? 'opacity-100 z-0' : 'opacity-0 -z-10'
              }`}
              style={{
                backgroundImage: `url('${resolved}')`
              }}
            />
          );
        })}

        {/* Soft Contrast Backdrop for High Visibility of Text & Buttons */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/50 to-black/40 pointer-events-none z-[5]" />

        {/* Subtle Slide Indicators for 10 Rotating Themes */}
        {ctaBannerImages.length > 1 && (
          <div className="absolute bottom-3 right-4 sm:right-8 z-20 flex items-center space-x-1 sm:space-x-1.5 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20 shadow-md">
            {ctaBannerImages.map((_, dotIdx) => (
              <button
                key={dotIdx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveCtaIndex(dotIdx);
                }}
                className={`transition-all duration-300 rounded-full ${
                  dotIdx === activeCtaIndex 
                    ? 'w-4 sm:w-5 h-1 sm:h-1.5 bg-white shadow-sm' 
                    : 'w-1 sm:w-1.5 h-1 sm:h-1.5 bg-white/50 hover:bg-white/90'
                }`}
                title={`Slide ${dotIdx + 1} of ${ctaBannerImages.length}`}
              />
            ))}
          </div>
        )}

        {/* Content with 100% Transparent Background */}
        <div className="relative z-10 py-10 sm:py-14 px-4 sm:px-8 text-center text-white space-y-4">
          <div className="max-w-2xl mx-auto space-y-3 bg-transparent">
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-white tracking-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
              {isHi ? (siteSettings.ctaBannerTitle || 'आज ही शुरू करें') : 'Get Started Today'}
            </h2>
            <p className="text-xs sm:text-sm text-white font-bold max-w-xl mx-auto leading-relaxed drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
              {isHi 
                ? (siteSettings.ctaBannerSubtitle || 'कामगार खोजें या रोज़ नया काम पाएं — बिना बिचौलियों के सीधा और पारदर्शी संपर्क।')
                : 'Find skilled workers or get daily verified jobs directly without middlemen.'}
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                onClick={() => onNavigate('search')}
                className="bg-blue-600 hover:bg-blue-700 text-white font-black px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-lg transition transform hover:-translate-y-0.5 flex items-center space-x-1.5"
              >
                <span>👥</span>
                <span>{isHi ? 'कामगार खोजें' : 'Find Workers'}</span>
              </button>

              <button
                onClick={() => onNavigate('jobs')}
                className="bg-orange-500 hover:bg-orange-600 text-white font-black px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-lg transition transform hover:-translate-y-0.5 flex items-center space-x-1.5"
              >
                <span>💼</span>
                <span>{isHi ? 'काम खोजें' : 'Find Jobs'}</span>
              </button>

              <button
                onClick={onOpenRegister}
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-5 py-2.5 rounded-xl text-xs sm:text-sm shadow-lg transition transform hover:-translate-y-0.5 flex items-center space-x-1.5"
              >
                <span>📝</span>
                <span>{isHi ? 'रजिस्ट्रेशन करें' : 'Register Free'}</span>
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
