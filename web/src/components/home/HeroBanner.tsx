import React, { useState, useEffect } from 'react';
import { 
  Search, 
  MapPin, 
  Mic, 
  ArrowRight, 
  Briefcase, 
  Users, 
  Calendar, 
  Wrench, 
  Globe,
  ChevronDown
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { siteSettingsService, SiteSettings, DEFAULT_SITE_SETTINGS, DEFAULT_AI_BANNER_IMAGES, resolveStorageUrl } from '../../services/siteSettingsService';

interface HeroBannerProps {
  onOpenRegister: () => void;
  onExploreTrades: () => void;
  onNavigate?: (view: any) => void;
}

export const HeroBanner: React.FC<HeroBannerProps> = ({ 
  onOpenRegister, 
  onExploreTrades,
  onNavigate 
}) => {
  const { language } = useLanguage();
  const { isAuthenticated, currentUser } = useAuth();
  const isHi = language === 'hi';

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(siteSettingsService.getSettings());
  const [selectedCity, setSelectedCity] = useState('फरीदाबाद');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const bannerImages = (siteSettings.heroBannerImages && siteSettings.heroBannerImages.length > 0)
    ? siteSettings.heroBannerImages
    : DEFAULT_AI_BANNER_IMAGES;

  useEffect(() => {
    const unsub = siteSettingsService.subscribe((settings) => {
      setSiteSettings(settings);
    });
    return unsub;
  }, []);

  // Smooth gradual 5-second automatic rotation
  useEffect(() => {
    if (!bannerImages || bannerImages.length <= 1) return;
    const intervalSec = siteSettings.bannerIntervalSeconds || 5;
    const timer = setInterval(() => {
      setActiveImageIndex((prev) => (prev + 1) % bannerImages.length);
    }, intervalSec * 1000);
    return () => clearInterval(timer);
  }, [bannerImages, siteSettings.bannerIntervalSeconds]);

  const CITIES = [
    'फरीदाबाद (Faridabad Hub)',
    'दिल्ली NCR (West & South Delhi)',
    'पटना (Patna)',
    'रांची (Ranchi)',
    'लखनऊ (Lucknow)',
    'जयपुर (Jaipur)'
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onNavigate) {
      onNavigate('search');
    } else {
      onExploreTrades();
    }
  };

  return (
    <div className="space-y-6 mb-8 w-full">
      {/* ========================================================================= */}
      {/* 1. PHOTOGRAPHIC HERO BANNER (Compact Height + Full Image Fit + Sleek Text) */}
      {/* ========================================================================= */}
      <div 
        style={{
          height: `${siteSettings.heroBannerHeight || 290}px`,
          minHeight: `${siteSettings.heroBannerHeight || 290}px`
        }}
        className="relative overflow-hidden rounded-2xl sm:rounded-3xl shadow-md border border-slate-200 bg-gradient-to-r from-amber-50/40 via-sky-50/30 to-slate-100 flex items-center w-full max-w-full transition-all duration-300"
      >
        {/* Dynamic AI Background Carousel with 1s Smooth Cross-fade (Gradually changes every 5 seconds) */}
        {bannerImages.map((imgUrl, idx) => {
          const isActive = idx === activeImageIndex;
          const resolved = resolveStorageUrl(imgUrl) || imgUrl;
          return (
            <div 
              key={idx}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out pointer-events-none ${
                isActive ? 'opacity-100 z-0' : 'opacity-0 -z-10'
              }`}
              style={{
                backgroundImage: `url('${resolved}')`,
                backgroundSize: siteSettings.heroBgFit || 'contain',
                backgroundPosition: siteSettings.heroBgPosition || 'center right',
                backgroundRepeat: 'no-repeat'
              }}
            />
          );
        })}

        {/* Soft readability backdrop for left text column */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-transparent sm:w-[65%] pointer-events-none z-[5]" />

        {/* Subtle Slide Indicators for 10 Rotating Themes */}
        {bannerImages.length > 1 && (
          <div className="absolute bottom-2 sm:bottom-3 right-3 sm:right-6 z-20 flex items-center space-x-1 sm:space-x-1.5 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/20 shadow-md">
            {bannerImages.map((_, dotIdx) => (
              <button
                key={dotIdx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveImageIndex(dotIdx);
                }}
                className={`transition-all duration-300 rounded-full ${
                  dotIdx === activeImageIndex 
                    ? 'w-4 sm:w-5 h-1 sm:h-1.5 bg-white shadow-sm' 
                    : 'w-1 sm:w-1.5 h-1 sm:h-1.5 bg-white/50 hover:bg-white/90'
                }`}
                title={`Slide ${dotIdx + 1} of ${bannerImages.length}`}
              />
            ))}
          </div>
        )}

        {/* Hero Content - Responsive: Full-width on mobile, dynamic % on tablet/desktop configured by Super Admin */}
        <div 
          className="relative z-10 px-3 sm:px-6 lg:px-8 py-2.5 sm:py-3.5 w-full max-w-full flex items-center transition-all duration-300"
          style={{
            width: typeof window !== 'undefined' && window.innerWidth >= 640 && siteSettings.heroCardWidthPercent 
              ? `${siteSettings.heroCardWidthPercent}%` 
              : undefined
          }}
        >
          {/* Compact Container directly on the banner photo with dynamic width */}
          <div className="w-full space-y-1.5 sm:space-y-2">
            {/* Main Headline - Sleek, Crisp & Compact */}
            <div>
              <h1 className="text-base sm:text-xl lg:text-2xl xl:text-3xl font-black text-slate-950 tracking-tight leading-tight drop-shadow-[0_1px_3px_rgba(255,255,255,0.95)]">
                {isHi ? (
                  <>
                    {siteSettings.heroTitlePrefixHi}{' '}
                    <span className="text-emerald-700">
                      {siteSettings.heroTitleHighlightHi}
                    </span>
                  </>
                ) : (
                  <>
                    {siteSettings.heroTitlePrefixEn}{' '}
                    <span className="text-emerald-700">
                      {siteSettings.heroTitleHighlightEn}
                    </span>
                  </>
                )}
              </h1>

              <p className="text-[11px] sm:text-xs lg:text-sm text-slate-800 font-extrabold leading-snug mt-0.5 sm:mt-1 drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)]">
                {isHi ? siteSettings.heroSubtitleHi : siteSettings.heroSubtitleEn}
              </p>
            </div>

            {/* Standalone White Rounded Pill Search Bar (Sleek & Compact) */}
            <div className="bg-white rounded-full shadow-md border border-slate-200/90 p-0.5 sm:p-1 w-full max-w-full overflow-hidden">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-1 sm:gap-1.5">
                {/* City Selector Dropdown */}
                <div className="relative shrink-0">
                  <button
                    type="button"
                    onClick={() => setIsCityDropdownOpen(!isCityDropdownOpen)}
                    className="flex items-center space-x-1 pl-2 sm:pl-2.5 pr-1 py-1 text-xs font-black text-slate-800 hover:bg-slate-100 rounded-full transition"
                  >
                    <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-blue-600 shrink-0" />
                    <span className="truncate max-w-[65px] sm:max-w-[100px]">{selectedCity.split(' ')[0]}</span>
                    <ChevronDown className="w-2.5 h-2.5 text-slate-500 shrink-0" />
                  </button>

                  {isCityDropdownOpen && (
                    <div className="absolute left-0 mt-2 w-56 bg-white border border-slate-200 rounded-2xl shadow-xl py-1.5 z-50 text-xs font-medium">
                      {CITIES.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => {
                            setSelectedCity(c);
                            setIsCityDropdownOpen(false);
                          }}
                          className="w-full text-left px-3.5 py-1.5 hover:bg-sky-50 text-slate-700 font-bold"
                        >
                          {c}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Vertical Divider */}
                <div className="w-px h-4 bg-slate-200 shrink-0" />

                {/* Search Text Input */}
                <div className="relative flex-1 min-w-0">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={isHi ? siteSettings.heroSearchPlaceholderHi : siteSettings.heroSearchPlaceholderEn}
                    className="w-full pl-1.5 pr-7 py-0.5 sm:py-1 text-xs font-bold text-slate-900 placeholder-slate-400 focus:outline-none bg-transparent"
                  />
                  <button 
                    type="button"
                    onClick={() => {
                      const sampleVoices = ['राजमिस्त्री', 'ट्रैक्टर ड्राइवर', 'प्लंबर', 'इलेक्ट्रीशियन'];
                      const picked = sampleVoices[Math.floor(Math.random() * sampleVoices.length)];
                      setSearchQuery(picked);
                    }}
                    className="absolute right-1 top-1/2 -translate-y-1/2 text-slate-400 hover:text-blue-600 transition"
                    title="बोलकर खोजें (Voice Search)"
                  >
                    <Mic className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Blue Search Action Button */}
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-black px-2.5 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs flex items-center justify-center space-x-1 transition shadow-sm shrink-0"
                >
                  <span>{isHi ? 'खोजें' : 'Search'}</span>
                  <span>→</span>
                </button>
              </form>
            </div>

            {/* Dual Action CTA Buttons - Sleek & Compact Pills */}
            <div className="grid grid-cols-1 xs:grid-cols-2 gap-1.5 sm:gap-2.5 w-full pt-0.5">
              {/* Left Button (Royal Blue): मुझे काम चाहिए / Find Jobs → */}
              <button
                onClick={() => onNavigate ? onNavigate('jobs') : onOpenRegister()}
                className="w-full bg-blue-900 hover:bg-blue-950 text-white font-black px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full shadow-sm transition transform hover:-translate-y-0.5 flex items-center space-x-2 text-left"
              >
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  <Briefcase className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black leading-tight truncate">
                    {isHi ? siteSettings.heroCta1Hi : siteSettings.heroCta1En}
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-blue-200 font-extrabold opacity-95 truncate">
                    {isHi ? 'Find Jobs →' : 'Browse Opportunities →'}
                  </div>
                </div>
              </button>

              {/* Right Button (Vibrant Green): मुझे कामगार चाहिए / Find Workers → */}
              <button
                onClick={() => onNavigate ? onNavigate('search') : onExploreTrades()}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black px-2.5 sm:px-3.5 py-1.5 sm:py-2 rounded-full shadow-sm transition transform hover:-translate-y-0.5 flex items-center space-x-2 text-left"
              >
                <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                  <Users className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-black leading-tight truncate">
                    {isHi ? siteSettings.heroCta2Hi : siteSettings.heroCta2En}
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-emerald-100 font-extrabold opacity-95 truncate">
                    {isHi ? 'Find Workers →' : 'Hire Verified Workers →'}
                  </div>
                </div>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. 5 FULL-WIDTH COLORFUL METRIC CARDS (Exact Match to Image 1) */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-5 w-full">
        {/* Card 1: Blue - 3.5L+ कामगार उपलब्ध */}
        <div className="bg-blue-600 text-white p-4 sm:p-5 lg:p-6 rounded-2xl shadow-md flex flex-col items-center justify-center text-center transition transform hover:-translate-y-1">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mb-2">
            <Users className="w-5 h-5 text-white" />
          </div>
          <div className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight font-mono">
            {siteSettings.metric1Num}
          </div>
          <div className="text-xs sm:text-sm font-bold mt-1">
            {isHi ? siteSettings.metric1LabelHi : siteSettings.metric1LabelEn}
          </div>
          <div className="text-[11px] text-blue-100 font-medium">
            {isHi ? siteSettings.metric1SubHi : siteSettings.metric1SubEn}
          </div>
        </div>

        {/* Card 2: Orange - 45K+ काम खुले हैं */}
        <div className="bg-orange-500 text-white p-4 sm:p-5 lg:p-6 rounded-2xl shadow-md flex flex-col items-center justify-center text-center transition transform hover:-translate-y-1">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mb-2">
            <Briefcase className="w-5 h-5 text-white" />
          </div>
          <div className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight font-mono">
            {siteSettings.metric2Num}
          </div>
          <div className="text-xs sm:text-sm font-bold mt-1">
            {isHi ? siteSettings.metric2LabelHi : siteSettings.metric2LabelEn}
          </div>
          <div className="text-[11px] text-orange-100 font-medium">
            {isHi ? siteSettings.metric2SubHi : siteSettings.metric2SubEn}
          </div>
        </div>

        {/* Card 3: Green - 18K+ नए काम आज Post हुए */}
        <div className="bg-emerald-600 text-white p-4 sm:p-5 lg:p-6 rounded-2xl shadow-md flex flex-col items-center justify-center text-center transition transform hover:-translate-y-1">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mb-2">
            <Calendar className="w-5 h-5 text-white" />
          </div>
          <div className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight font-mono">
            {siteSettings.metric3Num}
          </div>
          <div className="text-xs sm:text-sm font-bold mt-1">
            {isHi ? siteSettings.metric3LabelHi : siteSettings.metric3LabelEn}
          </div>
          <div className="text-[11px] text-emerald-100 font-medium">
            {isHi ? siteSettings.metric3SubHi : siteSettings.metric3SubEn}
          </div>
        </div>

        {/* Card 4: Purple/Violet - 12K+ उपकरण उपलब्ध किराए के लिए */}
        <div className="bg-indigo-600 text-white p-4 sm:p-5 lg:p-6 rounded-2xl shadow-md flex flex-col items-center justify-center text-center transition transform hover:-translate-y-1">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mb-2">
            <Wrench className="w-5 h-5 text-white" />
          </div>
          <div className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight font-mono">
            {siteSettings.metric4Num}
          </div>
          <div className="text-xs sm:text-sm font-bold mt-1">
            {isHi ? siteSettings.metric4LabelHi : siteSettings.metric4LabelEn}
          </div>
          <div className="text-[11px] text-indigo-100 font-medium">
            {isHi ? siteSettings.metric4SubHi : siteSettings.metric4SubEn}
          </div>
        </div>

        {/* Card 5: Teal - 75+ शहरों में सेवा पूरे भारत में */}
        <div className="col-span-2 sm:col-span-1 bg-teal-600 text-white p-4 sm:p-5 lg:p-6 rounded-2xl shadow-md flex flex-col items-center justify-center text-center transition transform hover:-translate-y-1">
          <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center mb-2">
            <Globe className="w-5 h-5 text-white" />
          </div>
          <div className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight font-mono">
            {siteSettings.metric5Num}
          </div>
          <div className="text-xs sm:text-sm font-bold mt-1">
            {isHi ? siteSettings.metric5LabelHi : siteSettings.metric5LabelEn}
          </div>
          <div className="text-[11px] text-teal-100 font-medium">
            {isHi ? siteSettings.metric5SubHi : siteSettings.metric5SubEn}
          </div>
        </div>
      </div>
    </div>
  );
};
