import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  Image as ImageIcon, 
  Upload, 
  Save, 
  RotateCcw, 
  CheckCircle2, 
  Layers, 
  Briefcase, 
  Users, 
  DollarSign, 
  Phone, 
  Mail, 
  MapPin, 
  Check, 
  ExternalLink,
  ChevronRight,
  Eye,
  Sliders,
  Type,
  Maximize2,
  Minimize2,
  ShieldCheck,
  Star,
  Download,
  Smartphone,
  Bot,
  Wand2,
  Lightbulb,
  Key,
  Navigation,
  Trash2,
  Plus,
  X,
  Loader2
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { 
  siteSettingsService, 
  SiteSettings, 
  DEFAULT_SITE_SETTINGS, 
  DEFAULT_AI_BANNER_IMAGES,
  BANNER_METADATA,
  resolveStorageUrl 
} from '../../services/siteSettingsService';
import { categoriesService } from '../../services/categoriesService';
import { geminiAiService, GeminiSuggestionResult } from '../../services/geminiAiService';
import { PlatformTabManager } from './PlatformTabManager';
import { DynamicCategory } from '../../../../shared/types/skills';

interface SiteCmsCustomizerProps {
  onNavigateToCategories?: () => void;
}

export const SiteCmsCustomizer: React.FC<SiteCmsCustomizerProps> = ({ onNavigateToCategories }) => {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [form, setForm] = useState<SiteSettings>(siteSettingsService.getSettings());
  const [categories, setCategories] = useState<DynamicCategory[]>([]);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [activeSection, setActiveSection] = useState<'ai' | 'hero' | 'categories' | 'roles_tabs' | 'metrics' | 'banners' | 'hiring' | 'content' | 'branding'>('categories');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);

  // Gemini AI Assistant State
  const [aiPrompt, setAiPrompt] = useState<string>('');
  const [aiIsGenerating, setAiIsGenerating] = useState<boolean>(false);
  const [aiSuggestion, setAiSuggestion] = useState<GeminiSuggestionResult | null>(null);
  const [aiApiKey, setAiApiKey] = useState<string>(geminiAiService.getApiKey());
  const [showAiKeyInput, setShowAiKeyInput] = useState<boolean>(false);
  const [aiToast, setAiToast] = useState<string>('');

  // Super Admin Banner Management State (Upload, Storage, Delete)
  const [isUploadingBanner, setIsUploadingBanner] = useState<boolean>(false);
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [newBannerFile, setNewBannerFile] = useState<File | null>(null);
  const [newBannerPreview, setNewBannerPreview] = useState<string>('');
  const [newBannerUrlInput, setNewBannerUrlInput] = useState<string>('');
  const [bannerTarget, setBannerTarget] = useState<'both' | 'hero' | 'cta'>('both');
  const [bannerToast, setBannerToast] = useState<string>('');

  const handleBannerFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewBannerFile(file);
      const reader = new FileReader();
      reader.onload = () => {
        setNewBannerPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUploadNewBanner = async () => {
    if (!newBannerFile && !newBannerUrlInput.trim()) {
      alert(isHi ? 'कृपया एक फोटो चुनें या URL दर्ज करें।' : 'Please select an image or enter a URL.');
      return;
    }

    setIsUploadingBanner(true);
    setBannerToast(isHi ? 'Firebase Storage में अपलोड हो रहा है...' : 'Uploading to Firebase Storage...');

    try {
      let finalUrl = newBannerUrlInput.trim();

      if (newBannerFile) {
        finalUrl = await siteSettingsService.uploadBannerImageToStorage(newBannerFile);
      }

      if (!finalUrl) {
        throw new Error('No URL generated');
      }

      const updated = await siteSettingsService.addBannerImage(finalUrl, bannerTarget);
      setForm(updated);

      setBannerToast(isHi ? '✅ नई फोटो सफलतापूर्वक Firebase Storage में सहेजी गई और बैनर में जुड़ गई!' : '✅ Banner uploaded to Firebase Storage and added successfully!');
      setShowUploadModal(false);
      setNewBannerFile(null);
      setNewBannerPreview('');
      setNewBannerUrlInput('');
    } catch (err) {
      console.error(err);
      setBannerToast(isHi ? 'अपलोड करने में त्रुटि।' : 'Upload failed.');
    } finally {
      setIsUploadingBanner(false);
      setTimeout(() => setBannerToast(''), 4000);
    }
  };

  const handleDeleteBanner = async (imgUrl: string, index: number) => {
    const confirmMsg = isHi 
      ? `क्या आप बैनर #${index + 1} को हटाना चाहते हैं?`
      : `Are you sure you want to delete banner #${index + 1}?`;
    if (!window.confirm(confirmMsg)) return;

    setBannerToast(isHi ? 'बैनर हटाया जा रहा है...' : 'Deleting banner...');
    try {
      const updated = await siteSettingsService.deleteBannerImage(imgUrl, 'both');
      setForm(updated);
      setBannerToast(isHi ? '🗑️ बैनर सफलतापूर्वक हटा दिया गया!' : '🗑️ Banner deleted successfully!');
    } catch (err) {
      console.error(err);
      setBannerToast(isHi ? 'हटाने में त्रुटि।' : 'Failed to delete banner.');
    } finally {
      setTimeout(() => setBannerToast(''), 3000);
    }
  };

  const handleResetBanners = async () => {
    if (!window.confirm(isHi ? 'क्या आप सभी बैनर को मूल 10 AI छवियों पर रीसेट करना चाहते हैं?' : 'Reset to default 10 AI banners?')) return;
    setBannerToast(isHi ? 'रीसेट हो रहा है...' : 'Resetting...');
    try {
      const updated = await siteSettingsService.resetBannerImagesToDefault();
      setForm(updated);
      setBannerToast(isHi ? '✅ मूल 10 AI बैनर रीसेट हो गए!' : '✅ Reset to default 10 AI banners!');
    } catch {
      setBannerToast(isHi ? 'त्रुटि।' : 'Error.');
    } finally {
      setTimeout(() => setBannerToast(''), 3000);
    }
  };

  const handleAiGenerate = async (customPrompt?: string) => {
    const query = customPrompt || aiPrompt;
    if (!query.trim()) return;
    setAiIsGenerating(true);
    setAiToast(isHi ? 'Gemini AI सुझाव तैयार कर रहा है...' : 'Gemini AI generating suggestions...');
    try {
      const result = await geminiAiService.generateWebsiteCopy(query, form);
      setAiSuggestion(result);
      setAiToast(isHi ? '✨ AI सुझाव तैयार हैं! आप 1-क्लिक में लागू कर सकते हैं।' : '✨ AI suggestions ready! You can apply them in 1 click.');
    } catch {
      setAiToast(isHi ? 'सुझाव प्राप्त करने में त्रुटि।' : 'Error generating suggestion.');
    } finally {
      setAiIsGenerating(false);
      setTimeout(() => setAiToast(''), 4000);
    }
  };

  const handleAiApply = async () => {
    if (!aiSuggestion) return;
    const updated: SiteSettings = {
      ...form,
      heroTitlePrefixHi: aiSuggestion.heroTitlePrefixHi,
      heroTitleHighlightHi: aiSuggestion.heroTitleHighlightHi,
      heroSubtitleHi: aiSuggestion.heroSubtitleHi,
      heroTitlePrefixEn: aiSuggestion.heroTitlePrefixEn,
      heroTitleHighlightEn: aiSuggestion.heroTitleHighlightEn,
      heroSubtitleEn: aiSuggestion.heroSubtitleEn,
      heroCta1Hi: aiSuggestion.heroCta1Hi,
      heroCta2Hi: aiSuggestion.heroCta2Hi,
      ctaBannerTitle: aiSuggestion.ctaBannerTitle,
      ctaBannerSubtitle: aiSuggestion.ctaBannerSubtitle,
      hiringTitleHi: aiSuggestion.hiringTitleHi,
      hiringSubHi: aiSuggestion.hiringSubHi
    };
    setForm(updated);
    setIsSaving(true);
    try {
      await siteSettingsService.updateSettings(updated);
      setSuccessMsg(isHi ? '🎉 Gemini AI सुझाव वेबसाइट पर सफलतापूर्वक लागू हो गए!' : '🎉 Gemini AI suggestions successfully applied to website!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch {
      setSuccessMsg(isHi ? 'सेव करने में त्रुटि।' : 'Failed to save.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAiRefineField = async (fieldName: string, currentValue: string) => {
    setAiToast(isHi ? '✨ AI टेक्स्ट सुधार रहा है...' : '✨ AI refining text...');
    try {
      const refined = await geminiAiService.refineText(fieldName, currentValue);
      setForm((prev) => ({ ...prev, [fieldName]: refined }));
      setAiToast(isHi ? 'सुधार लागू हुआ!' : 'Refined text applied!');
    } catch {
      setAiToast(isHi ? 'त्रुटि।' : 'Error.');
    } finally {
      setTimeout(() => setAiToast(''), 3000);
    }
  };

  useEffect(() => {
    const unsub = siteSettingsService.subscribe((settings) => {
      setForm(settings);
    });
    return unsub;
  }, []);

  useEffect(() => {
    const unsubCat = categoriesService.subscribe((cats) => {
      if (cats && cats.length > 0) {
        setCategories(cats);
      }
    });
    return unsubCat;
  }, []);

  const PRESET_BACKGROUNDS = [
    {
      id: 'firebase_storage_image2',
      nameHi: '🌾 स्टोरेज Image 2 (किसान व खेत)',
      nameEn: 'Storage Image 2 (Farmland)',
      url: 'https://firebasestorage.googleapis.com/v0/b/kamgar-b179a.firebasestorage.app/o/image2.png?alt=media'
    },
    {
      id: 'firebase_storage_image3',
      nameHi: '🚜 स्टोरेज Image 3 (ट्रैक्टर व कामगार)',
      nameEn: 'Storage Image 3 (Tractor & Workers)',
      url: 'https://firebasestorage.googleapis.com/v0/b/kamgar-b179a.firebasestorage.app/o/image3.png?alt=media'
    },
    {
      id: 'construction',
      nameHi: '🏗️ निर्माण व कंस्ट्रक्शन साइट',
      nameEn: 'Construction & Infrastructure',
      url: 'https://images.unsplash.com/photo-1541888946425-d0fbb1861564?auto=format&fit=crop&w=2400&q=85'
    },
    {
      id: 'workshop',
      nameHi: '⚡ कुशल कारीगर व वर्कशॉप',
      nameEn: 'Artisans & Technical Workshop',
      url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=2400&q=85'
    }
  ];

  const handleHeroFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setForm((prev) => ({ ...prev, heroBgUrl: base64 }));
    };
    reader.readAsDataURL(file);
  };

  const handleTestimonialsBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setForm((prev) => ({ ...prev, testimonialsBgUrl: base64 }));
    };
    reader.readAsDataURL(file);
  };

  const handleAppDownloadBgUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setForm((prev) => ({ ...prev, appDownloadBgUrl: base64 }));
    };
    reader.readAsDataURL(file);
  };

  const handleCategoryImgUpload = (catId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      await categoriesService.updateCategory(catId, { imageUrl: base64 });
      setSuccessMsg(isHi ? 'श्रेणी का लोगो चित्र सफलतापूर्वक अपडेट किया गया!' : 'Category logo image updated!');
      setTimeout(() => setSuccessMsg(''), 3000);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await siteSettingsService.updateSettings(form);
    setIsSaving(false);
    setSuccessMsg(
      isHi 
        ? 'वेबसाइट की सेटिंग्स, लोगो साइज व सामग्री Cloud Firestore में सफलतापूर्वक सहेज ली गई!' 
        : 'All website settings, logo sizes & content saved to Cloud Firestore!'
    );
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const handleReset = async () => {
    const confirmed = window.confirm(
      isHi
        ? 'क्या आप सचमुच सभी सामग्री और सेटिंग्स को मूल डिफ़ॉल्ट पर रीसेट करना चाहते हैं?'
        : 'Reset all site content and settings to factory defaults?'
    );
    if (!confirmed) return;

    setIsSaving(true);
    const defaults = await siteSettingsService.resetToDefaults();
    setForm(defaults);
    setIsSaving(false);
    setSuccessMsg(isHi ? 'सेटिंग्स मूल डिफ़ॉल्ट पर रीसेट कर दी गईं।' : 'Settings reset to factory defaults.');
    setTimeout(() => setSuccessMsg(''), 3000);
  };

  return (
    <div className="bg-white rounded-3xl border border-sky-200 shadow-sm p-4 sm:p-6 lg:p-8 w-full space-y-6">
      {/* Top Banner Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-blue-600 uppercase tracking-wider">
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>{isHi ? 'सुपर एडमिन CMS व विज़ुअल कस्टमाइज़र' : 'Super Admin Visual CMS Engine'}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
            {isHi ? '🎨 बिना कोड बदले वेबसाइट कस्टमाइज़ करें' : '🎨 Zero-Code Website Appearance Manager'}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {isHi 
              ? 'काम की श्रेणियों के लोगो का साइज बढ़ाएं/घटाएं, बैकग्राउंड फोटो बदलें, 2-लाइन शीर्षक और पूरी वेबसाइट का टेक्स्ट एक क्लिक में संपादित करें।'
              : 'Adjust category logo size, change background images, edit 2-line text, and customize website content without code.'}
          </p>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          <button
            type="button"
            onClick={handleSave as any}
            disabled={isSaving}
            className="flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-xs shadow-md transition transform hover:-translate-y-0.5 disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? (isHi ? 'सहेज रहे हैं...' : 'Saving...') : (isHi ? '💾 सभी बदलाव सेव करें' : '💾 Save Changes')}</span>
          </button>

          {onNavigateToCategories && (
            <button
              type="button"
              onClick={onNavigateToCategories}
              className="flex items-center space-x-1.5 px-3.5 py-2 bg-sky-100 hover:bg-sky-200 text-sky-900 font-bold rounded-xl text-xs transition"
            >
              <Layers className="w-4 h-4 text-sky-700" />
              <span>{isHi ? '🏷️ ट्रेड व पेशा मैनेजर' : 'Full Trade Manager'}</span>
            </button>
          )}

          <button
            type="button"
            onClick={handleReset}
            disabled={isSaving}
            className="flex items-center space-x-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isHi ? 'रीसेट' : 'Reset'}</span>
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-2xl text-xs sm:text-sm font-bold flex items-center space-x-2 shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Section Switcher Tabs - Fully Justified */}
      <div className="flex flex-wrap items-stretch justify-between gap-2 border-b border-slate-200 pb-3 w-full">
        <button
          type="button"
          onClick={() => setActiveSection('ai')}
          className={`flex-1 min-w-[130px] sm:min-w-[160px] px-3 py-2 rounded-xl text-xs font-black transition flex items-center justify-center space-x-1.5 ${
            activeSection === 'ai'
              ? 'bg-gradient-to-r from-purple-600 via-indigo-600 to-blue-600 text-white shadow-md ring-2 ring-purple-500/30'
              : 'bg-purple-50 text-purple-900 hover:bg-purple-100 border border-purple-200'
          }`}
        >
          <Sparkles className="w-4 h-4 text-amber-400 animate-pulse shrink-0" />
          <span className="truncate">{isHi ? '✨ Gemini AI स्टूडियो' : '✨ Gemini AI Studio'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('categories')}
          className={`flex-1 min-w-[130px] sm:min-w-[160px] px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
            activeSection === 'categories'
              ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/20'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{isHi ? '🏷️ श्रेणियां व लोगो' : 'Categories & Logos'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('hero')}
          className={`flex-1 min-w-[130px] sm:min-w-[160px] px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
            activeSection === 'hero'
              ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/20'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <ImageIcon className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{isHi ? '🖼️ हीरो व 10 AI बैनर' : 'Hero & 10 AI Banners'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('roles_tabs')}
          className={`flex-1 min-w-[130px] sm:min-w-[160px] px-3 py-2 rounded-xl text-xs font-black transition flex items-center justify-center space-x-1.5 ${
            activeSection === 'roles_tabs'
              ? 'bg-amber-600 text-white shadow-sm ring-2 ring-amber-500/20'
              : 'bg-amber-50 text-amber-900 hover:bg-amber-100 border border-amber-200'
          }`}
        >
          <Navigation className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{isHi ? '🧭 सभी रोल व पेज' : 'Role & Page Tabs'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('metrics')}
          className={`flex-1 min-w-[130px] sm:min-w-[160px] px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
            activeSection === 'metrics'
              ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/20'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <DollarSign className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{isHi ? '📊 5 आँकड़े' : '5 Metric Cards'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('banners')}
          className={`flex-1 min-w-[130px] sm:min-w-[160px] px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
            activeSection === 'banners'
              ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/20'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Users className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{isHi ? '👥 लीडर व दुकानदार' : 'Persona Banners'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('hiring')}
          className={`flex-1 min-w-[130px] sm:min-w-[160px] px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
            activeSection === 'hiring'
              ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/20'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Briefcase className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{isHi ? '📣 हायरिंग टिकर' : 'Hiring Ribbon'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('content')}
          className={`flex-1 min-w-[130px] sm:min-w-[160px] px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
            activeSection === 'content'
              ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/20'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Star className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{isHi ? '⭐ समीक्षाएं व ऐप' : 'Reviews & App'}</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSection('branding')}
          className={`flex-1 min-w-[130px] sm:min-w-[160px] px-3 py-2 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5 ${
            activeSection === 'branding'
              ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/20'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Phone className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{isHi ? '📞 ब्रांडिंग व संपर्क' : 'Branding & Contact'}</span>
        </button>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* ========================================================= */}
        {/* SECTION AI: GOOGLE GEMINI AI COPILOT & CONTENT STUDIO */}
        {/* ========================================================= */}
        {activeSection === 'ai' && (
          <div className="space-y-6">
            {/* Top Gemini AI Header Card */}
            <div className="bg-gradient-to-r from-purple-900 via-indigo-900 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-purple-500/30 relative overflow-hidden">
              <div className="absolute right-0 top-0 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <div className="inline-flex items-center space-x-2 px-3 py-1 bg-purple-500/20 border border-purple-400/40 rounded-full text-xs font-black text-purple-200 mb-3">
                    <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" />
                    <span>GOOGLE GEMINI AI POWERED</span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                    {isHi ? '✨ सुपर एडमिन AI राइटर व सलाहकार' : '✨ Super Admin Gemini AI Copilot'}
                  </h3>
                  <p className="text-xs sm:text-sm text-purple-200/90 font-medium max-w-xl mt-1 leading-relaxed">
                    {isHi
                      ? 'वेबसाइट के लिए आकर्षक हेडलाइन, स्लोगन, हायरिंग सूचनाएं और श्रेणियां खुद-ब-खुद AI से तैयार करवाएं और 1-क्लिक में लाइव करें।'
                      : 'Generate high-converting headlines, seasonal slogans, hiring text and custom skills automatically with Gemini AI.'}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowAiKeyInput(!showAiKeyInput)}
                  className="self-start md:self-auto px-3.5 py-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white text-xs font-bold rounded-xl transition flex items-center space-x-1.5"
                >
                  <Key className="w-3.5 h-3.5 text-amber-300" />
                  <span>{showAiKeyInput ? (isHi ? 'API Key छुपाएं' : 'Hide API Key') : (isHi ? '🔑 Gemini API Key' : '🔑 Gemini API Key')}</span>
                </button>
              </div>

              {/* Collapsible Gemini API Key Input */}
              {showAiKeyInput && (
                <div className="mt-5 pt-4 border-t border-purple-400/30 flex flex-col sm:flex-row items-center gap-2">
                  <input
                    type="password"
                    value={aiApiKey}
                    onChange={(e) => setAiApiKey(e.target.value)}
                    placeholder="Enter Google Gemini API Key (Optional — default AI works without key)"
                    className="flex-1 bg-slate-900/80 border border-purple-400/50 rounded-xl px-3 py-2 text-xs text-white placeholder-purple-300/50 focus:outline-none focus:ring-2 focus:ring-purple-400 w-full"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      geminiAiService.setApiKey(aiApiKey);
                      setAiToast(isHi ? '✅ API Key सहेजी गई!' : '✅ API Key saved!');
                      setTimeout(() => setAiToast(''), 3000);
                    }}
                    className="w-full sm:w-auto px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white text-xs font-black rounded-xl transition"
                  >
                    {isHi ? 'सेव करें' : 'Save Key'}
                  </button>
                </div>
              )}
            </div>

            {/* Quick 1-Click Prompt Chips */}
            <div className="bg-white rounded-3xl p-5 border border-slate-200/90 shadow-xs space-y-3">
              <label className="text-xs font-black text-slate-800 uppercase tracking-wider flex items-center space-x-1.5">
                <Lightbulb className="w-4 h-4 text-amber-500" />
                <span>{isHi ? '⚡ रेडीमेड 1-क्लिक AI थीम्स (क्लिक करते ही सुझाव देखें):' : '⚡ 1-Click Instant AI Themes:'}</span>
              </label>

              <div className="flex flex-wrap gap-2">
                {[
                  { label: isHi ? '🌾 गेहूं व फसल कटाई सीजन' : '🌾 Harvest & Agriculture Season', query: 'गेहूं कटाई और कृषि सीजन के लिए बैनर और टेक्स्ट' },
                  { label: isHi ? '🏗️ मकान निर्माण व राजमिस्त्री' : '🏗️ Construction & Masons', query: 'मकान निर्माण, राजमिस्त्री और बिल्डिंग साइट लेबर' },
                  { label: isHi ? '🪔 दीवाली व त्योहारी सीजन कमाई' : '🪔 Festive & Diwali Specials', query: 'दीवाली और त्योहारी सीजन में पेंटर व कारीगरों की बंपर कमाई' },
                  { label: isHi ? '🏪 दुकानदार पार्टनरशिप व दैनिक काम' : '🏪 Shopkeeper Partner Network', query: 'दुकानदार और हार्डवेयर स्टोर पार्टनरशिप से रोज काम' },
                  { label: isHi ? '⚡ कुशल कारीगर (इलेक्ट्रीशियन, प्लंबर)' : '⚡ Skilled Technicians', query: 'कुशल इलेक्ट्रीशियन, प्लंबर व होम सर्विस कारीगर' },
                  { label: isHi ? '🚀 राष्ट्रीय स्तर पर तत्काल हायरिंग' : '🚀 Urgent National Hiring', query: 'डिजिटल लेबर बाज़ार में पूरे भारत के लिए तत्काल हायरिंग' }
                ].map((chip) => (
                  <button
                    key={chip.query}
                    type="button"
                    onClick={() => {
                      setAiPrompt(chip.query);
                      handleAiGenerate(chip.query);
                    }}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-purple-50 hover:border-purple-300 hover:text-purple-900 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 transition"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom AI Prompt Box */}
            <div className="bg-white rounded-3xl p-6 border border-slate-200/90 shadow-xs space-y-4">
              <div>
                <label className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center space-x-1.5 mb-1.5">
                  <Wand2 className="w-4 h-4 text-purple-600" />
                  <span>{isHi ? '💬 Gemini AI को निर्देश दें (हिंदी, इंग्लिश या हिंग्लिश में कुछ भी लिखें):' : '💬 Ask Gemini AI (Type any custom request):'}</span>
                </label>
                <div className="relative">
                  <textarea
                    rows={3}
                    value={aiPrompt}
                    onChange={(e) => setAiPrompt(e.target.value)}
                    placeholder={isHi 
                      ? 'उदाहरण: "हमारे होम पेज का स्लोगन ऐसा बनाओ जिससे नए मजदूर और ठेकेदार तुरंत रजिस्टर करें..."'
                      : 'e.g. "Create punchy slogans for rural tractor drivers and farm labour in Haryana..."'}
                    className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-3 text-xs sm:text-sm text-slate-900 font-medium focus:outline-none focus:ring-2 focus:ring-purple-500 focus:bg-white transition"
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-[11px] text-slate-500 font-semibold">
                  {isHi ? '💡 टिप: AI आपकी वेबसाइट की भाषा, हेडलाइन और बटन स्वतः तैयार करेगा।' : '💡 Tip: AI auto-tunes tone, clarity & Hindi phrasing.'}
                </span>

                <button
                  type="button"
                  disabled={aiIsGenerating}
                  onClick={() => handleAiGenerate()}
                  className="px-5 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-black rounded-xl text-xs shadow-md transition transform hover:-translate-y-0.5 flex items-center space-x-2 disabled:opacity-50"
                >
                  <Sparkles className="w-4 h-4 text-amber-300" />
                  <span>{aiIsGenerating ? (isHi ? 'AI लिख रहा है...' : 'Generating...') : (isHi ? '✨ AI से सुझाव जनरेट करें' : 'Generate with AI')}</span>
                </button>
              </div>
            </div>

            {/* AI Generated Result Preview Card */}
            {aiSuggestion && (
              <div className="bg-gradient-to-br from-purple-50/80 via-white to-blue-50/80 border-2 border-purple-300 rounded-3xl p-6 sm:p-8 shadow-md space-y-6 animate-fadeIn">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-purple-200/80 pb-4">
                  <div className="flex items-center space-x-2">
                    <span className="w-8 h-8 rounded-xl bg-purple-600 text-white flex items-center justify-center font-bold">
                      ✨
                    </span>
                    <div>
                      <h4 className="text-base font-black text-slate-900">
                        {isHi ? 'Gemini AI द्वारा तैयार किया गया सुझाव' : 'Gemini AI Generated Proposal'}
                      </h4>
                      <p className="text-xs text-purple-900 font-semibold">
                        {isHi ? 'समीक्षा करें और 1-क्लिक में लाइव साइट पर लागू करें' : 'Review and apply to live site in 1-click'}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleAiApply}
                    className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-xs sm:text-sm shadow-md transition transform hover:scale-105 flex items-center justify-center space-x-2"
                  >
                    <span>🚀</span>
                    <span>{isHi ? 'सीधे वेबसाइट पर लागू करें' : 'Apply to Live Site'}</span>
                  </button>
                </div>

                {/* Strategy Note */}
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-2xl flex items-start space-x-2.5 text-xs text-amber-950 font-medium">
                  <span className="text-base">💡</span>
                  <div>
                    <strong className="font-bold">{isHi ? 'AI रणनीति व कन्वर्जन टिप: ' : 'AI Strategy Tip: '}</strong>
                    {aiSuggestion.marketingTip}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Hero Headline Hindi Preview */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
                    <span className="text-[10px] font-black uppercase text-purple-700 tracking-wider">
                      {isHi ? 'मुख्य हेडलाइन (हिंदी)' : 'Main Headline (Hindi)'}
                    </span>
                    <div className="text-lg font-black text-slate-900">
                      {aiSuggestion.heroTitlePrefixHi}{' '}
                      <span className="text-emerald-700">{aiSuggestion.heroTitleHighlightHi}</span>
                    </div>
                    <p className="text-xs text-slate-600 font-semibold">{aiSuggestion.heroSubtitleHi}</p>
                  </div>

                  {/* Hero Headline English Preview */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
                    <span className="text-[10px] font-black uppercase text-blue-700 tracking-wider">
                      {isHi ? 'मुख्य हेडलाइन (English)' : 'Main Headline (English)'}
                    </span>
                    <div className="text-lg font-black text-slate-900">
                      {aiSuggestion.heroTitlePrefixEn}{' '}
                      <span className="text-emerald-700">{aiSuggestion.heroTitleHighlightEn}</span>
                    </div>
                    <p className="text-xs text-slate-600 font-semibold">{aiSuggestion.heroSubtitleEn}</p>
                  </div>

                  {/* CTA Buttons */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-2">
                    <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                      {isHi ? 'एक्शन बटन्स' : 'Action CTA Buttons'}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="px-3 py-1.5 bg-blue-900 text-white rounded-lg text-xs font-bold">
                        {aiSuggestion.heroCta1Hi}
                      </span>
                      <span className="px-3 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold">
                        {aiSuggestion.heroCta2Hi}
                      </span>
                    </div>
                  </div>

                  {/* Hiring Ribbon */}
                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
                    <span className="text-[10px] font-black uppercase text-red-600 tracking-wider">
                      {isHi ? 'हायरिंग रिबन टेक्स्ट' : 'Hiring Ribbon Announcement'}
                    </span>
                    <div className="text-xs font-black text-slate-900">{aiSuggestion.hiringTitleHi}</div>
                    <p className="text-[11px] text-slate-500 font-medium">{aiSuggestion.hiringSubHi}</p>
                  </div>
                </div>

                {/* Bottom CTA Banner */}
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs space-y-1">
                  <span className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                    {isHi ? 'निचला CTA बैनर' : 'Bottom CTA Banner Copy'}
                  </span>
                  <div className="text-base font-black text-slate-900">{aiSuggestion.ctaBannerTitle}</div>
                  <p className="text-xs text-slate-600 font-medium">{aiSuggestion.ctaBannerSubtitle}</p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION 0: CATEGORY CAPSULE RECTANGULAR SIZING & LOGO SIZING */}
        {/* ========================================================= */}
        {activeSection === 'categories' && (
          <div className="space-y-6">
            {/* Live Visual Interactive Preview of Category Capsules */}
            <div className="p-5 bg-slate-50 border border-slate-200 rounded-3xl space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-wider flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-blue-600" />
                    <span>{isHi ? 'लाइव विज़ुअल प्रिव्यू (Live Capsule Preview)' : 'Live Interactive Capsule Preview'}</span>
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {isHi 
                      ? 'नीचे दिए गए स्लाइजर्स को खिसकाकर आप लोगो का साइज, सर्कल का आकार और कार्ड का आकार तुरंत देख सकते हैं:'
                      : 'Adjust sliders below to live-preview icon size, circle container, and card dimensions:'}
                  </p>
                </div>
                <span className="text-[10px] font-black uppercase px-2.5 py-1 bg-emerald-100 text-emerald-800 rounded-full border border-emerald-300">
                  Image 2 Exact Uniform Dimensions
                </span>
              </div>

              {/* Sample Capsule Preview Row */}
              <div className="flex items-center justify-center gap-4 py-4 bg-white rounded-2xl border border-slate-200 shadow-inner overflow-x-auto">
                {/* Sample 1: कृषि मजदूर (Emerald) */}
                <div
                  style={{
                    width: `${form.categoryCardWidth || 92}px`,
                    height: `${form.categoryCardHeight || 136}px`,
                    borderRadius: `${form.categoryCardRadius || 24}px`
                  }}
                  className="flex flex-col items-center justify-between p-2 bg-emerald-600 text-white shadow-md shrink-0 text-center select-none"
                >
                  <div
                    style={{
                      width: `${form.categoryIconCircleSize || 52}px`,
                      height: `${form.categoryIconCircleSize || 52}px`
                    }}
                    className="rounded-full bg-white/20 flex items-center justify-center shadow-xs overflow-hidden shrink-0 mt-1"
                  >
                    <span 
                      style={{ fontSize: `${form.categoryIconFontSize || 28}px`, lineHeight: 1 }}
                      className="flex items-center justify-center"
                    >
                      🌾
                    </span>
                  </div>
                  <div className="h-[36px] w-full flex flex-col items-center justify-center text-center text-xs font-bold leading-[1.12] px-1 mb-1 text-white">
                    <span>कृषि</span>
                    <span>मजदूर</span>
                  </div>
                </div>

                {/* Sample 2: ट्रैक्टर एवं कृषि यंत्र (Amber) */}
                <div
                  style={{
                    width: `${form.categoryCardWidth || 92}px`,
                    height: `${form.categoryCardHeight || 136}px`,
                    borderRadius: `${form.categoryCardRadius || 24}px`
                  }}
                  className="flex flex-col items-center justify-between p-2 bg-amber-500 text-white shadow-md shrink-0 text-center select-none"
                >
                  <div
                    style={{
                      width: `${form.categoryIconCircleSize || 52}px`,
                      height: `${form.categoryIconCircleSize || 52}px`
                    }}
                    className="rounded-full bg-white/20 flex items-center justify-center shadow-xs overflow-hidden shrink-0 mt-1"
                  >
                    <span 
                      style={{ fontSize: `${form.categoryIconFontSize || 28}px`, lineHeight: 1 }}
                      className="flex items-center justify-center"
                    >
                      🚜
                    </span>
                  </div>
                  <div className="h-[36px] w-full flex flex-col items-center justify-center text-center text-xs font-bold leading-[1.12] px-1 mb-1 text-white">
                    <span>ट्रैक्टर एवं</span>
                    <span>कृषि यंत्र</span>
                  </div>
                </div>

                {/* Sample 3: इलेक्ट्रीशियन (Purple) */}
                <div
                  style={{
                    width: `${form.categoryCardWidth || 92}px`,
                    height: `${form.categoryCardHeight || 136}px`,
                    borderRadius: `${form.categoryCardRadius || 24}px`
                  }}
                  className="flex flex-col items-center justify-between p-2 bg-purple-600 text-white shadow-md shrink-0 text-center select-none"
                >
                  <div
                    style={{
                      width: `${form.categoryIconCircleSize || 52}px`,
                      height: `${form.categoryIconCircleSize || 52}px`
                    }}
                    className="rounded-full bg-white/20 flex items-center justify-center shadow-xs overflow-hidden shrink-0 mt-1"
                  >
                    <span 
                      style={{ fontSize: `${form.categoryIconFontSize || 28}px`, lineHeight: 1 }}
                      className="flex items-center justify-center"
                    >
                      ⚡
                    </span>
                  </div>
                  <div className="h-[36px] w-full flex items-center justify-center text-center text-xs font-bold leading-[1.12] px-1 mb-1 text-white">
                    <span>इलेक्ट्रीशियन</span>
                  </div>
                </div>

                {/* Sample 4: और भी काम (Dashed Card) */}
                <div
                  style={{
                    width: `${form.categoryCardWidth || 92}px`,
                    height: `${form.categoryCardHeight || 136}px`,
                    borderRadius: `${form.categoryCardRadius || 24}px`
                  }}
                  className="flex flex-col items-center justify-between p-2 bg-white border-2 border-dashed border-slate-300 text-slate-700 shadow-xs shrink-0 text-center select-none"
                >
                  <div
                    style={{
                      width: `${form.categoryIconCircleSize || 52}px`,
                      height: `${form.categoryIconCircleSize || 52}px`
                    }}
                    className="rounded-full bg-slate-100 flex items-center justify-center text-xl font-black text-slate-500 shadow-2xs shrink-0 mt-1"
                  >
                    ⋯
                  </div>
                  <div className="h-[36px] w-full flex flex-col items-center justify-center text-center text-xs font-bold leading-[1.12] px-1 mb-1 text-slate-700">
                    <span>और भी</span>
                    <span>काम</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Sizing Controls Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 p-5 bg-white border border-sky-200 rounded-3xl">
              {/* Control 1: Logo & Icon Font Size */}
              <div className="space-y-1.5 p-3.5 bg-sky-50/50 rounded-2xl border border-sky-100">
                <div className="flex items-center justify-between text-xs font-black text-slate-900">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-500" />
                    <span>{isHi ? 'लोगो / आइकन साइज (Logo Icon Size)' : 'Logo Icon Size'}</span>
                  </span>
                  <span className="font-mono text-blue-700 bg-white px-2 py-0.5 rounded-lg border border-sky-200">
                    {form.categoryIconFontSize || 28}px
                  </span>
                </div>
                <input
                  type="range"
                  min="18"
                  max="44"
                  step="1"
                  value={form.categoryIconFontSize || 28}
                  onChange={(e) => setForm({ ...form, categoryIconFontSize: Number(e.target.value) })}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <p className="text-[10px] text-slate-500">
                  {isHi ? 'आइकन या इमोजी का आकार छोटा या बड़ा करें (18px – 44px)' : 'Increase or decrease emoji/icon size'}
                </p>
              </div>

              {/* Control 2: Icon Circle Size */}
              <div className="space-y-1.5 p-3.5 bg-sky-50/50 rounded-2xl border border-sky-100">
                <div className="flex items-center justify-between text-xs font-black text-slate-900">
                  <span className="flex items-center gap-1.5">
                    <Maximize2 className="w-4 h-4 text-blue-600" />
                    <span>{isHi ? 'आइकन सर्कल साइज (Circle Container)' : 'Circle Container Size'}</span>
                  </span>
                  <span className="font-mono text-blue-700 bg-white px-2 py-0.5 rounded-lg border border-sky-200">
                    {form.categoryIconCircleSize || 52}px
                  </span>
                </div>
                <input
                  type="range"
                  min="36"
                  max="68"
                  step="2"
                  value={form.categoryIconCircleSize || 52}
                  onChange={(e) => setForm({ ...form, categoryIconCircleSize: Number(e.target.value) })}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <p className="text-[10px] text-slate-500">
                  {isHi ? 'सर्कल कंटेनर का व्यास (36px – 68px)' : 'Diameter of the top circle container'}
                </p>
              </div>

              {/* Control 3: Card Width */}
              <div className="space-y-1.5 p-3.5 bg-sky-50/50 rounded-2xl border border-sky-100">
                <div className="flex items-center justify-between text-xs font-black text-slate-900">
                  <span className="flex items-center gap-1.5">
                    <Sliders className="w-4 h-4 text-emerald-600" />
                    <span>{isHi ? 'कार्ड चौड़ाई (Card Width - Uniform)' : 'Uniform Card Width'}</span>
                  </span>
                  <span className="font-mono text-blue-700 bg-white px-2 py-0.5 rounded-lg border border-sky-200">
                    {form.categoryCardWidth || 92}px
                  </span>
                </div>
                <input
                  type="range"
                  min="80"
                  max="112"
                  step="2"
                  value={form.categoryCardWidth || 92}
                  onChange={(e) => setForm({ ...form, categoryCardWidth: Number(e.target.value) })}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <p className="text-[10px] text-slate-500">
                  {isHi ? 'सभी कार्ड्स की चौड़ाई एक समान निश्चित रहेगी (80px – 112px)' : 'Fixed width for all category cards'}
                </p>
              </div>

              {/* Control 4: Card Height */}
              <div className="space-y-1.5 p-3.5 bg-sky-50/50 rounded-2xl border border-sky-100">
                <div className="flex items-center justify-between text-xs font-black text-slate-900">
                  <span className="flex items-center gap-1.5">
                    <Minimize2 className="w-4 h-4 text-purple-600" />
                    <span>{isHi ? 'कार्ड ऊंचाई (Card Height - Uniform)' : 'Uniform Card Height'}</span>
                  </span>
                  <span className="font-mono text-blue-700 bg-white px-2 py-0.5 rounded-lg border border-sky-200">
                    {form.categoryCardHeight || 136}px
                  </span>
                </div>
                <input
                  type="range"
                  min="115"
                  max="160"
                  step="2"
                  value={form.categoryCardHeight || 136}
                  onChange={(e) => setForm({ ...form, categoryCardHeight: Number(e.target.value) })}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <p className="text-[10px] text-slate-500">
                  {isHi ? 'ऊंचाई निश्चित रहेगी, 2-लाइन टेक्स्ट के साथ (115px – 160px)' : 'Fixed height for all category cards'}
                </p>
              </div>

              {/* Control 5: Corner Radius */}
              <div className="space-y-1.5 p-3.5 bg-sky-50/50 rounded-2xl border border-sky-100">
                <div className="flex items-center justify-between text-xs font-black text-slate-900">
                  <span className="flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-orange-600" />
                    <span>{isHi ? 'कोनों की गोलाई (Corner Radius)' : 'Corner Border Radius'}</span>
                  </span>
                  <span className="font-mono text-blue-700 bg-white px-2 py-0.5 rounded-lg border border-sky-200">
                    {form.categoryCardRadius || 24}px
                  </span>
                </div>
                <input
                  type="range"
                  min="16"
                  max="36"
                  step="2"
                  value={form.categoryCardRadius || 24}
                  onChange={(e) => setForm({ ...form, categoryCardRadius: Number(e.target.value) })}
                  className="w-full accent-blue-600 cursor-pointer"
                />
                <p className="text-[10px] text-slate-500">
                  {isHi ? 'कैप्सूल के कोनों की गोलाई (16px – 36px)' : 'Pill rounded curve level'}
                </p>
              </div>

              {/* 1-Click Reset to Image 2 Reference Dimensions */}
              <div className="p-3.5 bg-slate-100 rounded-2xl flex flex-col justify-between">
                <div>
                  <span className="text-xs font-bold text-slate-800">⚡ डिफ़ॉल्ट आकार सेट करें</span>
                  <p className="text-[10px] text-slate-500 mt-0.5">Image 2 के सटीक अनुपात पर रीसेट करें</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setForm({
                      ...form,
                      categoryCardWidth: 92,
                      categoryCardHeight: 136,
                      categoryIconCircleSize: 52,
                      categoryIconFontSize: 28,
                      categoryCardRadius: 24
                    });
                  }}
                  className="mt-2 w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition"
                >
                  Image 2 डिफ़ॉल्ट लागू करें
                </button>
              </div>
            </div>

            {/* Per-Category Quick Logo & Picture Editor */}
            <div className="border border-slate-200 rounded-3xl p-5 bg-slate-50/70 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-wider">
                    {isHi ? '12 मुख्य पेशा श्रेणियां: लोगो व फोटो त्वरित बदलाव' : 'Master Trade Categories: Photo & Logo Quick Editor'}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    {isHi 
                      ? 'किसी भी काम का फोटो लोगो सीधे डिवाइस से अपलोड करें या इमोजी आइकन बदलें:'
                      : 'Upload custom logo photo or change icon directly for any trade:'}
                  </p>
                </div>
                {onNavigateToCategories && (
                  <button
                    type="button"
                    onClick={onNavigateToCategories}
                    className="text-xs font-bold text-blue-700 hover:underline"
                  >
                    + नई श्रेणी जोड़ें →
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {categories.map((cat) => (
                  <div 
                    key={cat.id}
                    className="p-3 bg-white border border-slate-200 rounded-2xl shadow-2xs flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center space-x-2.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center shrink-0 overflow-hidden border border-slate-200">
                        {cat.imageUrl ? (
                          <img src={cat.imageUrl} alt={cat.nameHi} className="w-full h-full object-cover rounded-xl" />
                        ) : (
                          <span className="text-lg">{cat.icon || '🌾'}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-bold text-slate-900 text-xs truncate">
                          {isHi ? cat.nameHi : cat.nameEn}
                        </div>
                        <div className="text-[10px] text-slate-500 truncate">
                          ₹{cat.dailyBaseRate || 850}/दिन • ₹{cat.hourlyRate || 120}/घं
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1.5 shrink-0">
                      <label className="cursor-pointer p-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg text-xs font-bold transition flex items-center gap-1 border border-blue-200">
                        <Upload className="w-3 h-3" />
                        <span className="text-[10px]">फोटो</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleCategoryImgUpload(cat.id, e)}
                          className="hidden"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION 1: HERO & BACKGROUND IMAGE */}
        {/* ========================================================= */}
        {activeSection === 'hero' && (
          <div className="space-y-6">
            {/* Live Background Image Preview */}
            <div className="border border-slate-200 rounded-3xl p-4 bg-slate-50 space-y-4">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">
                  {isHi ? 'लाइव बैकग्राउंड प्रिव्यू (Live Hero Banner Preview - 100% वास्तविक)' : 'Hero Background Preview (100% Real)'}
                </label>
                <span className="text-xs font-bold text-slate-500">
                  {form.heroBannerHeight || 290}px Height • {form.heroCardWidthPercent || 54}% Width
                </span>
              </div>

              <div 
                className="relative rounded-2xl overflow-hidden border border-slate-300 shadow-inner flex items-center px-4 sm:px-6 transition-all duration-300 bg-gradient-to-r from-amber-50/40 via-sky-50/30 to-slate-100"
                style={{ 
                  backgroundImage: `url('${resolveStorageUrl(form.heroBgUrl)}')`,
                  height: `${form.heroBannerHeight || 290}px`,
                  minHeight: `${form.heroBannerHeight || 290}px`,
                  backgroundSize: form.heroBgFit || 'contain',
                  backgroundPosition: form.heroBgPosition || 'center right',
                  backgroundRepeat: 'no-repeat'
                }}
              >
                <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/80 to-transparent sm:w-[65%] pointer-events-none" />
                <div 
                  className="relative z-10 transition-all duration-300 space-y-1.5"
                  style={{
                    width: form.heroCardWidthPercent ? `${form.heroCardWidthPercent}%` : '54%',
                    maxWidth: '100%'
                  }}
                >
                  <h3 className="text-base sm:text-xl lg:text-2xl font-black text-slate-950 tracking-tight leading-tight">
                    {form.heroTitlePrefixHi} <span className="text-emerald-700">{form.heroTitleHighlightHi}</span>
                  </h3>
                  <p className="text-[11px] sm:text-xs text-slate-800 font-bold leading-snug">
                    {form.heroSubtitleHi}
                  </p>

                  {/* Preview Search Bar */}
                  <div className="bg-white rounded-full shadow-md border border-slate-200 p-0.5 sm:p-1 max-w-sm flex items-center gap-1">
                    <span className="pl-2 text-[10px] font-bold text-slate-700 flex items-center gap-1">
                      <MapPin className="w-3 h-3 text-blue-600" />
                      <span>फरीदाबाद</span>
                    </span>
                    <span className="text-slate-300">|</span>
                    <span className="text-[10px] text-slate-400 font-medium flex-1 truncate">
                      {form.heroSearchPlaceholderHi}
                    </span>
                    <span className="bg-blue-600 text-white font-bold text-[10px] px-2.5 py-1 rounded-full">
                      खोजें →
                    </span>
                  </div>

                  {/* Preview CTA Buttons */}
                  <div className="grid grid-cols-2 gap-1.5 max-w-sm pt-0.5">
                    <div className="bg-blue-900 text-white font-bold px-2.5 py-1.5 rounded-full text-[10px] flex items-center space-x-1.5 shadow-xs">
                      <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                        <Briefcase className="w-2.5 h-2.5 text-white" />
                      </div>
                      <div className="truncate">
                        <div className="leading-tight truncate">{form.heroCta1Hi}</div>
                      </div>
                    </div>
                    <div className="bg-emerald-600 text-white font-bold px-2.5 py-1.5 rounded-full text-[10px] flex items-center space-x-1.5 shadow-xs">
                      <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
                        <Users className="w-2.5 h-2.5 text-white" />
                      </div>
                      <div className="truncate">
                        <div className="leading-tight truncate">{form.heroCta2Hi}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Upload or Enter URL Controls */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isHi ? '🖼️ अपने डिवाइस से फोटो अपलोड करें (Upload Image File)' : 'Upload Image from Computer'}
                  </label>
                  <div className="flex items-center space-x-2">
                    <label className="cursor-pointer bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-300 font-bold px-4 py-2 rounded-xl text-xs flex items-center space-x-1.5 transition">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{isHi ? 'फाइल चुनें (JPG / PNG)' : 'Select File'}</span>
                      <input 
                        type="file" 
                        accept="image/*" 
                        onChange={handleHeroFileUpload} 
                        className="hidden" 
                      />
                    </label>
                    <span className="text-[11px] text-slate-500 font-medium">
                      {form.heroBgUrl.startsWith('data:image') ? '✓ Custom uploaded' : 'Online URL active'}
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isHi ? '🔗 या इमेज URL दर्ज करें (Image URL)' : 'Or Enter Image URL'}
                  </label>
                  <input
                    type="url"
                    value={form.heroBgUrl}
                    onChange={(e) => setForm({ ...form, heroBgUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Background Display Mode & Alignment Controls (Pura Image Dikhe) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 bg-white p-3 rounded-2xl border border-slate-200">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isHi ? '📐 इमेज डिस्प्ले मोड (Fit Mode)' : 'Image Fit Mode'}
                  </label>
                  <select
                    value={form.heroBgFit || 'contain'}
                    onChange={(e) => setForm({ ...form, heroBgFit: e.target.value as any })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-xl text-xs font-bold bg-slate-50 text-slate-800"
                  >
                    <option value="contain">{isHi ? 'Contain (पूरा इमेज दिखे - बिना कटे)' : 'Contain (Full Image - No Crop)'}</option>
                    <option value="cover">{isHi ? 'Cover (पूरे बॉक्स में फैलाएं)' : 'Cover (Fill)'}</option>
                    <option value="100% 100%">{isHi ? 'Fit 100% (फ्रेम में पूरा फिट)' : 'Exact 100% Fit'}</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isHi ? '🎯 इमेज पोजीशन (Alignment)' : 'Image Alignment'}
                  </label>
                  <select
                    value={form.heroBgPosition || 'center right'}
                    onChange={(e) => setForm({ ...form, heroBgPosition: e.target.value })}
                    className="w-full px-2.5 py-1.5 border border-slate-300 rounded-xl text-xs font-bold bg-slate-50 text-slate-800"
                  >
                    <option value="center right">{isHi ? 'Right (किसान/ट्रैक्टर फोकस)' : 'Right Focus'}</option>
                    <option value="center">{isHi ? 'Center (बीच में)' : 'Center'}</option>
                    <option value="center left">{isHi ? 'Left (बाईं ओर)' : 'Left'}</option>
                  </select>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700">
                      {isHi ? '↕️ बैनर ऊंचाई (Height)' : 'Banner Height'}
                    </label>
                    <span className="text-xs font-black text-blue-700">{form.heroBannerHeight || 290}px</span>
                  </div>
                  <input
                    type="range"
                    min={200}
                    max={480}
                    step={5}
                    value={form.heroBannerHeight || 290}
                    onChange={(e) => setForm({ ...form, heroBannerHeight: parseInt(e.target.value) || 290 })}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex items-center gap-1.5 mt-1">
                    {[240, 270, 290, 320, 360].map((h) => (
                      <button
                        key={h}
                        type="button"
                        onClick={() => setForm({ ...form, heroBannerHeight: h })}
                        className={`text-[10px] px-2 py-0.5 rounded-lg border font-bold transition ${
                          form.heroBannerHeight === h 
                            ? 'bg-blue-600 text-white border-blue-600' 
                            : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        {h}px
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-slate-700">
                      {isHi ? '↔️ टेक्स्ट बॉक्स चौड़ाई' : 'Text Box Width Ratio'}
                    </label>
                    <span className="text-xs font-black text-blue-700">{form.heroCardWidthPercent || 54}%</span>
                  </div>
                  <input
                    type="range"
                    min={25}
                    max={95}
                    step={1}
                    value={form.heroCardWidthPercent || 54}
                    onChange={(e) => setForm({ ...form, heroCardWidthPercent: parseInt(e.target.value) || 54 })}
                    className="w-full accent-blue-600 cursor-pointer"
                  />
                  <div className="flex items-center gap-1.5 mt-1">
                    {[38, 48, 54, 65, 80].map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => setForm({ ...form, heroCardWidthPercent: w })}
                        className={`text-[10px] px-2 py-0.5 rounded-lg border font-bold transition ${
                          form.heroCardWidthPercent === w 
                            ? 'bg-blue-600 text-white border-blue-600' 
                            : 'bg-slate-100 text-slate-600 border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        {w}%
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* One-click Presets */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">
                  {isHi ? '⚡ एक-क्लिक प्रीसेट थीम्स (One-Click Presets):' : 'One-Click Preset Themes:'}
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {PRESET_BACKGROUNDS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setForm({ ...form, heroBgUrl: preset.url })}
                      className={`p-2 rounded-xl border text-left text-xs transition flex flex-col justify-between ${
                        form.heroBgUrl === preset.url
                          ? 'border-blue-600 bg-blue-50/80 font-bold text-blue-900 ring-2 ring-blue-500/20'
                          : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <span>{isHi ? preset.nameHi : preset.nameEn}</span>
                      <span className="text-[10px] text-slate-400 mt-1">Apply →</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Dynamic Banner Image Manager (Upload to Firebase Storage & Delete Images without code) */}
              <div className="border-2 border-indigo-200 bg-indigo-50/40 rounded-3xl p-4 sm:p-5 space-y-4 shadow-xs">
                {/* Header with Title and Action Buttons */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-indigo-200/80 pb-3">
                  <div>
                    <h5 className="text-sm font-black text-indigo-950 flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-indigo-600" />
                      <span>{isHi ? '✨ लाइव रोटेटिंग बैनर प्रबंधक (Dynamic Banner Manager)' : 'Dynamic Rotating Banner Manager'}</span>
                    </h5>
                    <p className="text-xs text-indigo-800 font-medium mt-0.5">
                      {isHi 
                        ? 'बिना कोडिंग के सीधे नए फोटो अपलोड कर Firebase Storage में सेव करें या किसी भी फोटो को हटाएं।' 
                        : 'Upload new photos to Firebase Storage and add to rotating banners, or delete any image without writing code.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {/* Speed Selector */}
                    <div className="flex items-center space-x-1.5 bg-white px-2.5 py-1 rounded-xl border border-indigo-200 shadow-2xs">
                      <span className="text-[11px] font-bold text-indigo-900">{isHi ? 'गति:' : 'Speed:'}</span>
                      <select
                        value={form.bannerIntervalSeconds || 5}
                        onChange={async (e) => {
                          const val = parseInt(e.target.value) || 5;
                          setForm({ ...form, bannerIntervalSeconds: val });
                          await siteSettingsService.updateSettings({ bannerIntervalSeconds: val });
                        }}
                        className="bg-transparent text-xs font-black text-indigo-950 focus:outline-none cursor-pointer"
                      >
                        <option value={3}>3 सेकंड</option>
                        <option value={5}>5 सेकंड (डिफ़ॉल्ट)</option>
                        <option value={7}>7 सेकंड</option>
                        <option value={10}>10 सेकंड</option>
                      </select>
                    </div>

                    {/* Upload New Image Button */}
                    <button
                      type="button"
                      onClick={() => setShowUploadModal(true)}
                      className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black flex items-center space-x-1.5 shadow-sm transition transform hover:-translate-y-0.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{isHi ? '+ नया बैनर अपलोड करें' : '+ Upload New Banner'}</span>
                    </button>

                    {/* Reset Button */}
                    <button
                      type="button"
                      onClick={handleResetBanners}
                      className="px-2.5 py-1.5 bg-white hover:bg-indigo-100 border border-indigo-200 text-indigo-900 rounded-xl text-xs font-bold transition shadow-2xs cursor-pointer"
                    >
                      {isHi ? '🔄 डिफ़ॉल्ट 10 AI रीसेट' : '🔄 Reset 10 AI'}
                    </button>
                  </div>
                </div>

                {/* Banner Status Toast */}
                {bannerToast && (
                  <div className="bg-indigo-600 text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-md flex items-center justify-between animate-fadeIn">
                    <span className="flex items-center space-x-2">
                      <Sparkles className="w-3.5 h-3.5 text-amber-300 animate-spin" />
                      <span>{bannerToast}</span>
                    </span>
                    <button type="button" onClick={() => setBannerToast('')} className="text-white/80 hover:text-white">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Upload Modal / Form */}
                {showUploadModal && (
                  <div className="bg-white border-2 border-indigo-400 rounded-2xl p-4 sm:p-5 shadow-lg space-y-4 animate-fadeIn">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                      <h6 className="text-xs sm:text-sm font-black text-slate-900 flex items-center space-x-2">
                        <Upload className="w-4 h-4 text-indigo-600" />
                        <span>{isHi ? 'नया बैनर फोटो अपलोड करें (Firebase Storage में सेव होगा)' : 'Upload New Banner (Saved to Firebase Storage)'}</span>
                      </h6>
                      <button
                        type="button"
                        onClick={() => {
                          setShowUploadModal(false);
                          setNewBannerFile(null);
                          setNewBannerPreview('');
                          setNewBannerUrlInput('');
                        }}
                        className="text-slate-400 hover:text-slate-700 p-1 rounded-lg"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* File Upload Option */}
                      <div className="space-y-2">
                        <label className="block text-xs font-black text-slate-800">
                          {isHi ? '1. अपने कंप्यूटर या मोबाइल से फोटो चुनें:' : '1. Select Photo from Device:'}
                        </label>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleBannerFileSelect}
                          className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-black file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 cursor-pointer"
                        />
                        <p className="text-[10px] text-slate-500 font-medium">
                          {isHi ? 'PNG, JPG, WEBP (16:9 वाइड बैनर फॉर्मेट अनुशंसित)' : 'PNG, JPG, WEBP (16:9 wide banner format recommended)'}
                        </p>
                      </div>

                      {/* URL Input Option */}
                      <div className="space-y-2">
                        <label className="block text-xs font-black text-slate-800">
                          {isHi ? '2. अथवा ऑनलाइन / Firebase इमेज URL दर्ज करें:' : '2. Or Enter Online Image URL:'}
                        </label>
                        <input
                          type="url"
                          value={newBannerUrlInput}
                          onChange={(e) => {
                            setNewBannerUrlInput(e.target.value);
                            if (e.target.value.startsWith('http')) {
                              setNewBannerPreview(e.target.value);
                            }
                          }}
                          placeholder="https://firebasestorage.googleapis.com/... या https://..."
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
                        />
                      </div>
                    </div>

                    {/* Target Selector */}
                    <div>
                      <label className="block text-xs font-black text-slate-800 mb-1.5">
                        {isHi ? 'यह फोटो कहाँ दिखाना चाहते हैं?' : 'Where should this banner appear?'}
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {[
                          { id: 'both', labelHi: '🌟 दोनों में (टॉप हीरो + बॉटम CTA)', labelEn: 'Both Banners' },
                          { id: 'hero', labelHi: '🖼️ केवल टॉप हीरो बैनर', labelEn: 'Hero Banner Only' },
                          { id: 'cta', labelHi: '🌾 केवल निचला CTA बैनर', labelEn: 'Bottom CTA Only' }
                        ].map((target) => (
                          <button
                            key={target.id}
                            type="button"
                            onClick={() => setBannerTarget(target.id as any)}
                            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                              bannerTarget === target.id
                                ? 'bg-indigo-600 text-white shadow-xs'
                                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                            }`}
                          >
                            {isHi ? target.labelHi : target.labelEn}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Image Preview Box */}
                    {newBannerPreview && (
                      <div className="border border-slate-200 rounded-2xl p-2 bg-slate-50 flex items-center space-x-3">
                        <div className="w-28 h-16 rounded-xl overflow-hidden bg-slate-200 shrink-0 border border-slate-300">
                          <img src={newBannerPreview} alt="Preview" className="w-full h-full object-cover" />
                        </div>
                        <div className="text-xs text-slate-700">
                          <div className="font-bold">{isHi ? 'फोटो प्रीव्यू तैयार है' : 'Image Preview Ready'}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5 font-mono">
                            {newBannerFile ? `${newBannerFile.name} (${Math.round(newBannerFile.size / 1024)} KB)` : 'External URL Image'}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Submit Button */}
                    <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                      <button
                        type="button"
                        onClick={() => {
                          setShowUploadModal(false);
                          setNewBannerFile(null);
                          setNewBannerPreview('');
                          setNewBannerUrlInput('');
                        }}
                        className="px-4 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-50"
                      >
                        {isHi ? 'रद्द करें' : 'Cancel'}
                      </button>

                      <button
                        type="button"
                        disabled={isUploadingBanner || (!newBannerFile && !newBannerUrlInput.trim())}
                        onClick={handleUploadNewBanner}
                        className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black shadow-md flex items-center space-x-2 transition disabled:opacity-50 cursor-pointer"
                      >
                        {isUploadingBanner ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>{isHi ? 'Storage में अपलोड हो रहा है...' : 'Uploading...'}</span>
                          </>
                        ) : (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            <span>{isHi ? '🚀 Storage में सेव करें और बैनर में जोड़ें' : 'Save to Storage & Add'}</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* All Active Banner Images Grid */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-indigo-950 uppercase tracking-wider">
                      {isHi ? `कुल सक्रिय बैनर छवियां (${(form.heroBannerImages || DEFAULT_AI_BANNER_IMAGES).length})` : `Active Banners (${(form.heroBannerImages || DEFAULT_AI_BANNER_IMAGES).length})`}
                    </span>
                    <span className="text-[11px] text-slate-500 font-semibold">
                      {isHi ? 'हर 5 सेकंड में स्वतः बदलती हैं' : 'Cycles every 5 seconds'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
                    {(form.heroBannerImages && form.heroBannerImages.length > 0 ? form.heroBannerImages : DEFAULT_AI_BANNER_IMAGES).map((imgUrl, i) => {
                      const meta = BANNER_METADATA.find(m => imgUrl.includes(m.file) || imgUrl.includes(m.id));
                      const label = meta ? (isHi ? meta.labelHi : meta.labelEn) : `${isHi ? 'कस्टम बैनर' : 'Custom Banner'} #${i + 1}`;
                      const isStorage = imgUrl.includes('firebasestorage.googleapis.com');

                      return (
                        <div 
                          key={`${imgUrl}-${i}`}
                          className="bg-white border-2 border-indigo-100 rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition flex flex-col group relative"
                        >
                          {/* Image Thumbnail */}
                          <div className="relative h-24 bg-slate-100 overflow-hidden">
                            <img 
                              src={imgUrl} 
                              alt={label} 
                              className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                              loading="lazy"
                            />
                            {/* Slide Number Badge */}
                            <span className="absolute top-1.5 left-1.5 bg-black/70 text-white font-mono text-[9px] px-2 py-0.5 rounded-full font-black">
                              #{i + 1}
                            </span>

                            {/* Storage Badge */}
                            <span className="absolute top-1.5 right-1.5 bg-emerald-600/90 text-white text-[9px] px-1.5 py-0.5 rounded-md font-bold">
                              {isStorage ? 'Storage' : 'Local'}
                            </span>
                          </div>

                          {/* Details & Delete Action */}
                          <div className="p-2.5 flex-1 flex flex-col justify-between space-y-2">
                            <span className="text-[11px] font-black text-slate-900 line-clamp-1 leading-tight" title={label}>
                              {label}
                            </span>

                            <div className="flex items-center justify-between pt-1 border-t border-slate-100">
                              <a
                                href={imgUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[10px] text-blue-600 hover:text-blue-800 font-bold flex items-center space-x-1"
                              >
                                <span>{isHi ? 'देखें' : 'View'}</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>

                              {/* Delete Button */}
                              <button
                                type="button"
                                onClick={() => handleDeleteBanner(imgUrl, i)}
                                className="px-2 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 hover:text-rose-900 border border-rose-200 rounded-lg text-[10px] font-black flex items-center space-x-1 transition cursor-pointer"
                                title={isHi ? 'इस छवि को बैनर से हटाएं' : 'Delete this banner image'}
                              >
                                <Trash2 className="w-3 h-3 text-rose-600" />
                                <span>{isHi ? 'हटाएं' : 'Delete'}</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Headline & Subtitle Text Edits + Inline Gemini AI Refiner */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-800">
                {isHi ? 'हेडलाइन व सबटाइटल विवरण' : 'Headline & Subtitle Copy'}
              </h4>
              <button
                type="button"
                onClick={() => handleAiRefineField('heroTitlePrefixHi', form.heroTitlePrefixHi)}
                className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-800 rounded-lg text-[11px] font-black flex items-center space-x-1 transition"
              >
                <Sparkles className="w-3 h-3 text-purple-600" />
                <span>{isHi ? '✨ Gemini AI से शीर्षक सुधारें' : '✨ Refine with AI'}</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isHi ? 'मुख्य शीर्षक (Prefix)' : 'Main Heading Prefix'}
                </label>
                <input
                  type="text"
                  value={form.heroTitlePrefixHi}
                  onChange={(e) => setForm({ ...form, heroTitlePrefixHi: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isHi ? 'हाइलाइट शब्द (Highlighted Text)' : 'Highlighted Word'}
                </label>
                <input
                  type="text"
                  value={form.heroTitleHighlightHi}
                  onChange={(e) => setForm({ ...form, heroTitleHighlightHi: e.target.value })}
                  className="w-full px-3 py-2 border border-emerald-300 bg-emerald-50/30 rounded-xl text-xs font-bold text-emerald-800"
                />
              </div>

              <div className="md:col-span-2">
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-slate-700">
                    {isHi ? 'उपशीर्षक विवरण (Subtitle Description)' : 'Hero Subtitle'}
                  </label>
                  <button
                    type="button"
                    onClick={() => handleAiRefineField('heroSubtitleHi', form.heroSubtitleHi)}
                    className="text-[10px] text-purple-700 hover:text-purple-900 font-bold flex items-center space-x-0.5"
                  >
                    <Sparkles className="w-2.5 h-2.5" />
                    <span>{isHi ? 'AI सुधारें' : 'AI Refine'}</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={form.heroSubtitleHi}
                  onChange={(e) => setForm({ ...form, heroSubtitleHi: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isHi ? '🔍 सर्च बार प्लेसहोल्डर (Search Bar Placeholder)' : 'Search Placeholder'}
                </label>
                <input
                  type="text"
                  value={form.heroSearchPlaceholderHi}
                  onChange={(e) => setForm({ ...form, heroSearchPlaceholderHi: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isHi ? 'बटन 1 (CTA 1 Text)' : 'Button 1 Text'}
                </label>
                <input
                  type="text"
                  value={form.heroCta1Hi}
                  onChange={(e) => setForm({ ...form, heroCta1Hi: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  {isHi ? 'बटन 2 (CTA 2 Text)' : 'Button 2 Text'}
                </label>
                <input
                  type="text"
                  value={form.heroCta2Hi}
                  onChange={(e) => setForm({ ...form, heroCta2Hi: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold"
                />
              </div>
            </div>

            {/* Bottom CTA Banner: "आज ही शुरू करें" (100% Crisp / No Fading) */}
            <div className="border border-slate-200 rounded-3xl p-4 bg-slate-50 space-y-3 mt-4">
              <label className="block text-xs font-black text-slate-700 uppercase tracking-wider">
                {isHi ? '🌾 "आज ही शुरू करें" बॉटम बैनर (100% Crisp Background - No Fading)' : 'Bottom CTA Banner Settings'}
              </label>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isHi ? '🖼️ बैकग्राउंड इमेज URL (100% नेचुरल - नो फेडिंग)' : 'Background Image URL'}
                  </label>
                  <input
                    type="url"
                    value={form.ctaBannerBgUrl || ''}
                    onChange={(e) => setForm({ ...form, ctaBannerBgUrl: e.target.value })}
                    placeholder="https://..."
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isHi ? 'शीर्षक (Heading)' : 'Heading'}
                  </label>
                  <input
                    type="text"
                    value={form.ctaBannerTitle || 'आज ही शुरू करें'}
                    onChange={(e) => setForm({ ...form, ctaBannerTitle: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold"
                  />
                </div>

                <div className="md:col-span-2">
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {isHi ? 'विवरण (Subtitle)' : 'Subtitle'}
                  </label>
                  <input
                    type="text"
                    value={form.ctaBannerSubtitle || 'कामगार खोजें या रोज़ नया काम पाएं — बिना बिचौलियों के सीधा और पारदर्शी संपर्क।'}
                    onChange={(e) => setForm({ ...form, ctaBannerSubtitle: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-medium"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION: ROLES & PAGE NAVIGATION TABS (ZERO-CODE CMS) */}
        {/* ========================================================= */}
        {activeSection === 'roles_tabs' && (
          <div className="space-y-4">
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-black text-amber-900 flex items-center gap-1.5">
                  <Navigation className="w-4 h-4 text-amber-700" />
                  {isHi ? '🧭 संपूर्ण रोल व पेज नेविगेशन कस्टमाइज़र (Zero-Code UI Engine)' : 'Full Role & Page Navigation Customizer'}
                </h3>
                <p className="text-xs text-amber-800 font-medium mt-1">
                  {isHi 
                    ? 'कारीगर (Worker), ग्राहक (Customer), दुकानदार (Shopkeeper), ग्रुप लीडर और संस्था (Org) - किसी भी रोल के पेज/टैब को बिना कोडिंग के जोड़ें, बदलें, छिपाएं या डिलीट करें।'
                    : 'Add, edit, hide, re-order, or delete UI navigation tabs and views for Workers, Customers, Shopkeepers, Groups & Orgs without touching any code.'}
                </p>
              </div>
            </div>

            <PlatformTabManager />
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION 2: 5 LIVE STATISTICS CARDS */}
        {/* ========================================================= */}
        {activeSection === 'metrics' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-600 font-medium">
              {isHi 
                ? 'होमपेज पर दिखने वाले 5 रंगीन कार्ड्स के आंकड़े और टेक्स्ट बदलें:' 
                : 'Configure numbers and labels for the 5 colorful metric cards:'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {/* Card 1: Blue */}
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-2xl space-y-2">
                <span className="text-[10px] font-black uppercase text-blue-700">Card 1 (Blue)</span>
                <div>
                  <label className="text-[10px] font-bold text-slate-600">संख्या (Number)</label>
                  <input
                    type="text"
                    value={form.metric1Num}
                    onChange={(e) => setForm({ ...form, metric1Num: e.target.value })}
                    className="w-full px-2 py-1 text-xs font-black border border-blue-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600">शीर्षक (Label)</label>
                  <input
                    type="text"
                    value={form.metric1LabelHi}
                    onChange={(e) => setForm({ ...form, metric1LabelHi: e.target.value })}
                    className="w-full px-2 py-1 text-xs font-bold border border-blue-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600">उप-शीर्षक (Sub)</label>
                  <input
                    type="text"
                    value={form.metric1SubHi}
                    onChange={(e) => setForm({ ...form, metric1SubHi: e.target.value })}
                    className="w-full px-2 py-1 text-[11px] border border-blue-300 rounded-lg bg-white"
                  />
                </div>
              </div>

              {/* Card 2: Orange */}
              <div className="p-3 bg-orange-50 border border-orange-200 rounded-2xl space-y-2">
                <span className="text-[10px] font-black uppercase text-orange-700">Card 2 (Orange)</span>
                <div>
                  <label className="text-[10px] font-bold text-slate-600">संख्या (Number)</label>
                  <input
                    type="text"
                    value={form.metric2Num}
                    onChange={(e) => setForm({ ...form, metric2Num: e.target.value })}
                    className="w-full px-2 py-1 text-xs font-black border border-orange-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600">शीर्षक (Label)</label>
                  <input
                    type="text"
                    value={form.metric2LabelHi}
                    onChange={(e) => setForm({ ...form, metric2LabelHi: e.target.value })}
                    className="w-full px-2 py-1 text-xs font-bold border border-orange-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600">उप-शीर्षक (Sub)</label>
                  <input
                    type="text"
                    value={form.metric2SubHi}
                    onChange={(e) => setForm({ ...form, metric2SubHi: e.target.value })}
                    className="w-full px-2 py-1 text-[11px] border border-orange-300 rounded-lg bg-white"
                  />
                </div>
              </div>

              {/* Card 3: Green */}
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-2">
                <span className="text-[10px] font-black uppercase text-emerald-700">Card 3 (Emerald)</span>
                <div>
                  <label className="text-[10px] font-bold text-slate-600">संख्या (Number)</label>
                  <input
                    type="text"
                    value={form.metric3Num}
                    onChange={(e) => setForm({ ...form, metric3Num: e.target.value })}
                    className="w-full px-2 py-1 text-xs font-black border border-emerald-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600">शीर्षक (Label)</label>
                  <input
                    type="text"
                    value={form.metric3LabelHi}
                    onChange={(e) => setForm({ ...form, metric3LabelHi: e.target.value })}
                    className="w-full px-2 py-1 text-xs font-bold border border-emerald-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600">उप-शीर्षक (Sub)</label>
                  <input
                    type="text"
                    value={form.metric3SubHi}
                    onChange={(e) => setForm({ ...form, metric3SubHi: e.target.value })}
                    className="w-full px-2 py-1 text-[11px] border border-emerald-300 rounded-lg bg-white"
                  />
                </div>
              </div>

              {/* Card 4: Purple/Indigo */}
              <div className="p-3 bg-indigo-50 border border-indigo-200 rounded-2xl space-y-2">
                <span className="text-[10px] font-black uppercase text-indigo-700">Card 4 (Purple)</span>
                <div>
                  <label className="text-[10px] font-bold text-slate-600">संख्या (Number)</label>
                  <input
                    type="text"
                    value={form.metric4Num}
                    onChange={(e) => setForm({ ...form, metric4Num: e.target.value })}
                    className="w-full px-2 py-1 text-xs font-black border border-indigo-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600">शीर्षक (Label)</label>
                  <input
                    type="text"
                    value={form.metric4LabelHi}
                    onChange={(e) => setForm({ ...form, metric4LabelHi: e.target.value })}
                    className="w-full px-2 py-1 text-xs font-bold border border-indigo-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600">उप-शीर्षक (Sub)</label>
                  <input
                    type="text"
                    value={form.metric4SubHi}
                    onChange={(e) => setForm({ ...form, metric4SubHi: e.target.value })}
                    className="w-full px-2 py-1 text-[11px] border border-indigo-300 rounded-lg bg-white"
                  />
                </div>
              </div>

              {/* Card 5: Teal */}
              <div className="p-3 bg-teal-50 border border-teal-200 rounded-2xl space-y-2">
                <span className="text-[10px] font-black uppercase text-teal-700">Card 5 (Teal)</span>
                <div>
                  <label className="text-[10px] font-bold text-slate-600">संख्या (Number)</label>
                  <input
                    type="text"
                    value={form.metric5Num}
                    onChange={(e) => setForm({ ...form, metric5Num: e.target.value })}
                    className="w-full px-2 py-1 text-xs font-black border border-teal-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600">शीर्षक (Label)</label>
                  <input
                    type="text"
                    value={form.metric5LabelHi}
                    onChange={(e) => setForm({ ...form, metric5LabelHi: e.target.value })}
                    className="w-full px-2 py-1 text-xs font-bold border border-teal-300 rounded-lg bg-white"
                  />
                </div>
                <div>
                  <label className="text-[10px] font-bold text-slate-600">उप-शीर्षक (Sub)</label>
                  <input
                    type="text"
                    value={form.metric5SubHi}
                    onChange={(e) => setForm({ ...form, metric5SubHi: e.target.value })}
                    className="w-full px-2 py-1 text-[11px] border border-teal-300 rounded-lg bg-white"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION 3: GROUP LEADER & SHOPKEEPER BANNERS */}
        {/* ========================================================= */}
        {activeSection === 'banners' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Group Leader Box */}
            <div className="p-4 border border-blue-200 bg-blue-50/50 rounded-2xl space-y-3">
              <h4 className="text-xs font-black text-blue-900 uppercase">👥 LB Group Leader Banner</h4>
              <div>
                <label className="block text-[10px] font-bold text-slate-700 mb-1">शीर्षक (Title)</label>
                <input
                  type="text"
                  value={form.groupLeaderTitleHi}
                  onChange={(e) => setForm({ ...form, groupLeaderTitleHi: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-700 mb-1">उपशीर्षक (Subtitle)</label>
                <input
                  type="text"
                  value={form.groupLeaderSubHi}
                  onChange={(e) => setForm({ ...form, groupLeaderSubHi: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-700 mb-1">शुल्क / ऑफर नोट (Offer Note)</label>
                <input
                  type="text"
                  value={form.groupLeaderNoteHi}
                  onChange={(e) => setForm({ ...form, groupLeaderNoteHi: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs"
                />
              </div>
            </div>

            {/* Shopkeeper Box */}
            <div className="p-4 border border-orange-200 bg-orange-50/50 rounded-2xl space-y-3">
              <h4 className="text-xs font-black text-orange-900 uppercase">🏪 दुकानदार बैनर (Shopkeeper Banner)</h4>
              <div>
                <label className="block text-[10px] font-bold text-slate-700 mb-1">शीर्षक (Title)</label>
                <input
                  type="text"
                  value={form.shopkeeperTitleHi}
                  onChange={(e) => setForm({ ...form, shopkeeperTitleHi: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-700 mb-1">उपशीर्षक (Subtitle)</label>
                <input
                  type="text"
                  value={form.shopkeeperSubHi}
                  onChange={(e) => setForm({ ...form, shopkeeperSubHi: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-700 mb-1">ऑफर नोट (Offer Note)</label>
                <input
                  type="text"
                  value={form.shopkeeperNoteHi}
                  onChange={(e) => setForm({ ...form, shopkeeperNoteHi: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-300 rounded-xl text-xs"
                />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION 4: HIRING ANNOUNCEMENT RIBBON */}
        {/* ========================================================= */}
        {activeSection === 'hiring' && (
          <div className="p-4 border border-sky-200 bg-sky-50/40 rounded-2xl space-y-4">
            <h4 className="text-xs font-black text-slate-900 uppercase">📣 हायरिंग टिकर (Labour Bazar is Hiring)</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-700 mb-1">हेडिंग (Heading)</label>
                <input
                  type="text"
                  value={form.hiringTitleHi}
                  onChange={(e) => setForm({ ...form, hiringTitleHi: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold"
                />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-700 mb-1">उपशीर्षक (Subtitle)</label>
                <input
                  type="text"
                  value={form.hiringSubHi}
                  onChange={(e) => setForm({ ...form, hiringSubHi: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-2">
                <span className="text-[10px] font-bold text-blue-700">नौकरी 1 (Job 1)</span>
                <input
                  type="text"
                  value={form.hiringJob1TitleHi}
                  onChange={(e) => setForm({ ...form, hiringJob1TitleHi: e.target.value })}
                  placeholder="Job Title"
                  className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-xs font-bold"
                />
                <input
                  type="text"
                  value={form.hiringJob1LocHi}
                  onChange={(e) => setForm({ ...form, hiringJob1LocHi: e.target.value })}
                  placeholder="Location & Details"
                  className="w-full px-2 py-1 border border-slate-300 rounded-lg text-[11px] text-slate-600"
                />
              </div>

              <div className="p-3 bg-white border border-slate-200 rounded-xl space-y-2">
                <span className="text-[10px] font-bold text-rose-700">नौकरी 2 (Job 2 - Urgent)</span>
                <input
                  type="text"
                  value={form.hiringJob2TitleHi}
                  onChange={(e) => setForm({ ...form, hiringJob2TitleHi: e.target.value })}
                  placeholder="Job Title"
                  className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-xs font-bold"
                />
                <input
                  type="text"
                  value={form.hiringJob2LocHi}
                  onChange={(e) => setForm({ ...form, hiringJob2LocHi: e.target.value })}
                  placeholder="Location & Details"
                  className="w-full px-2 py-1 border border-slate-300 rounded-lg text-[11px] text-slate-600"
                />
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION 5: REVIEWS, TRUST BADGES & APP DOWNLOAD */}
        {/* ========================================================= */}
        {activeSection === 'content' && (
          <div className="space-y-6">
            {/* Testimonials Editor */}
            <div className="p-4 sm:p-5 border border-amber-200 bg-amber-50/40 rounded-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-amber-200/70 pb-2">
                <h4 className="text-xs font-black text-amber-900 uppercase flex items-center gap-1.5">
                  <Star className="w-4 h-4 text-amber-600 fill-amber-500" />
                  <span>⭐ समीक्षाएँ (Featured Testimonial Section)</span>
                </h4>
                <span className="text-[10px] font-bold text-amber-700 bg-amber-100/80 px-2 py-0.5 rounded-full">
                  Compact Height & Custom Background
                </span>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-700 mb-1">समीक्षा कोट (Quote Text)</label>
                <textarea
                  rows={2}
                  value={form.testimonialQuote}
                  onChange={(e) => setForm({ ...form, testimonialQuote: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-700 mb-1">लेखक नाम (Author)</label>
                  <input
                    type="text"
                    value={form.testimonialAuthor}
                    onChange={(e) => setForm({ ...form, testimonialAuthor: e.target.value })}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-700 mb-1">पद / भूमिका (Role)</label>
                  <input
                    type="text"
                    value={form.testimonialRole}
                    onChange={(e) => setForm({ ...form, testimonialRole: e.target.value })}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-700 mb-1">शहर / राज्य (City)</label>
                  <input
                    type="text"
                    value={form.testimonialCity}
                    onChange={(e) => setForm({ ...form, testimonialCity: e.target.value })}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              {/* Background Customizer for Testimonials */}
              <div className="mt-3 pt-3 border-t border-amber-200/60 space-y-3 bg-white/70 p-3 rounded-xl">
                <h5 className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                  <span>समीक्षाएँ सेक्शन का बैकग्राउंड रंग या चित्र (Background Color & Image)</span>
                </h5>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Background Color */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">
                      बैकग्राउंड रंग (Hex / RGB / Name)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={form.testimonialsBgColor?.startsWith('#') ? form.testimonialsBgColor : '#f0f9ff'}
                        onChange={(e) => setForm({ ...form, testimonialsBgColor: e.target.value })}
                        className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 p-0.5"
                      />
                      <input
                        type="text"
                        value={form.testimonialsBgColor || '#f0f9ff'}
                        onChange={(e) => setForm({ ...form, testimonialsBgColor: e.target.value })}
                        placeholder="#f0f9ff"
                        className="flex-1 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-mono font-bold"
                      />
                    </div>
                    {/* Quick Swatches */}
                    <div className="flex items-center gap-1.5 mt-2">
                      {[
                        { name: 'Sky', hex: '#f0f9ff' },
                        { name: 'Slate', hex: '#f8fafc' },
                        { name: 'Amber', hex: '#fefce8' },
                        { name: 'Mint', hex: '#ecfdf5' },
                        { name: 'White', hex: '#ffffff' }
                      ].map((swatch) => (
                        <button
                          key={swatch.hex}
                          type="button"
                          onClick={() => setForm({ ...form, testimonialsBgColor: swatch.hex })}
                          className="px-2 py-0.5 rounded text-[10px] font-bold border border-slate-200 shadow-xs"
                          style={{ backgroundColor: swatch.hex }}
                        >
                          {swatch.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Background Image URL & File Upload */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">
                      बैकग्राउंड इमेज URL या कंप्यूटर से फ़ोटो अपलोड करें
                    </label>
                    <div className="space-y-1.5">
                      <input
                        type="text"
                        value={form.testimonialsBgUrl || ''}
                        onChange={(e) => setForm({ ...form, testimonialsBgUrl: e.target.value })}
                        placeholder="https://... या इमेज URL"
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-mono"
                      />
                      <div className="flex items-center gap-2">
                        <label className="cursor-pointer inline-flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-bold px-3 py-1.5 rounded-lg border border-slate-300 transition">
                          <Upload className="w-3.5 h-3.5 text-blue-600" />
                          <span>कंप्यूटर से इमेज चुनें</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleTestimonialsBgUpload}
                          />
                        </label>
                        {form.testimonialsBgUrl && (
                          <button
                            type="button"
                            onClick={() => setForm({ ...form, testimonialsBgUrl: '' })}
                            className="text-[10px] font-bold text-red-600 hover:text-red-700 px-2 py-1"
                          >
                            चित्र हटाएं
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Testimonials Live Mini Preview */}
                <div className="mt-2 p-3 rounded-xl border border-slate-200 overflow-hidden text-center relative"
                  style={{
                    backgroundColor: form.testimonialsBgColor || '#f0f9ff',
                    ...(form.testimonialsBgUrl ? {
                      backgroundImage: `url(${resolveStorageUrl(form.testimonialsBgUrl)})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center'
                    } : {})
                  }}
                >
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 block">Live Preview • समीक्षाएँ</span>
                  <p className="text-xs font-black text-slate-900 mt-0.5">लोग क्या कहते हैं?</p>
                  <div className="max-w-sm mx-auto mt-2 bg-white/95 p-2 rounded-lg border border-slate-200 text-left text-[11px] text-slate-700 shadow-xs">
                    "{form.testimonialQuote?.substring(0, 70)}..."
                    <div className="mt-1 font-bold text-[10px] text-blue-900">— {form.testimonialAuthor} ({form.testimonialRole})</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Android App Section */}
            <div className="p-4 sm:p-5 border border-blue-200 bg-blue-50/40 rounded-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-blue-200/70 pb-2">
                <h4 className="text-xs font-black text-blue-900 uppercase flex items-center gap-1.5">
                  <Smartphone className="w-4 h-4 text-blue-600" />
                  <span>📱 मोबाइल ऐप डाउनलोड (Android App Section)</span>
                </h4>
                <span className="text-[10px] font-bold text-blue-700 bg-blue-100/80 px-2 py-0.5 rounded-full">
                  Compact Height & Custom Background
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-[10px] font-bold text-slate-700 mb-1">ऐप नाम (Title)</label>
                  <input
                    type="text"
                    value={form.appDownloadTitle}
                    onChange={(e) => setForm({ ...form, appDownloadTitle: e.target.value })}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-700 mb-1">उपशीर्षक (Subtitle)</label>
                  <input
                    type="text"
                    value={form.appDownloadSubtitle}
                    onChange={(e) => setForm({ ...form, appDownloadSubtitle: e.target.value })}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-700 mb-1">वर्जन (Version Badge)</label>
                  <input
                    type="text"
                    value={form.appDownloadVersion}
                    onChange={(e) => setForm({ ...form, appDownloadVersion: e.target.value })}
                    className="w-full px-2 py-1.5 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              {/* Background Customizer for Android App */}
              <div className="mt-3 pt-3 border-t border-blue-200/60 space-y-3 bg-white/70 p-3 rounded-xl">
                <h5 className="text-[11px] font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-blue-600" />
                  <span>ऐप डाउनलोड सेक्शन का बैकग्राउंड रंग या चित्र (Background Color & Image)</span>
                </h5>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {/* Background Color */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">
                      बैकग्राउंड रंग (Hex / RGB / Name)
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={form.appDownloadBgColor?.startsWith('#') ? form.appDownloadBgColor : '#f8fafc'}
                        onChange={(e) => setForm({ ...form, appDownloadBgColor: e.target.value })}
                        className="w-8 h-8 rounded-lg cursor-pointer border border-slate-300 p-0.5"
                      />
                      <input
                        type="text"
                        value={form.appDownloadBgColor || '#f8fafc'}
                        onChange={(e) => setForm({ ...form, appDownloadBgColor: e.target.value })}
                        placeholder="#f8fafc"
                        className="flex-1 px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-mono font-bold"
                      />
                    </div>
                    {/* Quick Swatches */}
                    <div className="flex items-center gap-1.5 mt-2">
                      {[
                        { name: 'Slate', hex: '#f8fafc' },
                        { name: 'Ice Blue', hex: '#eff6ff' },
                        { name: 'Emerald', hex: '#f0fdf4' },
                        { name: 'Purple', hex: '#faf5ff' },
                        { name: 'White', hex: '#ffffff' }
                      ].map((swatch) => (
                        <button
                          key={swatch.hex}
                          type="button"
                          onClick={() => setForm({ ...form, appDownloadBgColor: swatch.hex })}
                          className="px-2 py-0.5 rounded text-[10px] font-bold border border-slate-200 shadow-xs"
                          style={{ backgroundColor: swatch.hex }}
                        >
                          {swatch.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Background Image URL & File Upload */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-700 mb-1">
                      बैकग्राउंड इमेज URL या कंप्यूटर से फ़ोटो अपलोड करें
                    </label>
                    <div className="space-y-1.5">
                      <input
                        type="text"
                        value={form.appDownloadBgUrl || ''}
                        onChange={(e) => setForm({ ...form, appDownloadBgUrl: e.target.value })}
                        placeholder="https://... या इमेज URL"
                        className="w-full px-2.5 py-1.5 border border-slate-300 rounded-lg text-xs font-mono"
                      />
                      <div className="flex items-center gap-2">
                        <label className="cursor-pointer inline-flex items-center space-x-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10px] font-bold px-3 py-1.5 rounded-lg border border-slate-300 transition">
                          <Upload className="w-3.5 h-3.5 text-blue-600" />
                          <span>कंप्यूटर से इमेज चुनें</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleAppDownloadBgUpload}
                          />
                        </label>
                        {form.appDownloadBgUrl && (
                          <button
                            type="button"
                            onClick={() => setForm({ ...form, appDownloadBgUrl: '' })}
                            className="text-[10px] font-bold text-red-600 hover:text-red-700 px-2 py-1"
                          >
                            चित्र हटाएं
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* App Download Live Mini Preview */}
                <div className="mt-2 p-3 rounded-xl border border-slate-200 overflow-hidden text-center relative"
                  style={{
                    backgroundColor: form.appDownloadBgColor || '#f8fafc',
                    ...(form.appDownloadBgUrl ? {
                      backgroundImage: `url(${resolveStorageUrl(form.appDownloadBgUrl)})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center'
                    } : {})
                  }}
                >
                  <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 block">Live Preview • ऐप डाउनलोड</span>
                  <div className="flex items-center justify-between max-w-sm mx-auto mt-1.5 bg-white/95 p-2 rounded-lg border border-slate-200 text-left shadow-xs">
                    <div>
                      <p className="text-xs font-black text-slate-900">{form.appDownloadTitle}</p>
                      <p className="text-[10px] text-slate-600">{form.appDownloadSubtitle}</p>
                    </div>
                    <span className="text-[10px] font-bold bg-blue-600 text-white px-2 py-1 rounded-md">
                      Get APK
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* SECTION 6: BRANDING & CONTACT INFORMATION */}
        {/* ========================================================= */}
        {activeSection === 'branding' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isHi ? 'प्लेटफॉर्म नाम (Brand Name)' : 'Brand Name'}
              </label>
              <input
                type="text"
                value={form.brandName}
                onChange={(e) => setForm({ ...form, brandName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isHi ? 'टैगलाइन (Tagline)' : 'Tagline'}
              </label>
              <input
                type="text"
                value={form.taglineHi}
                onChange={(e) => setForm({ ...form, taglineHi: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-emerald-800"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isHi ? 'हेल्पलाइन फोन 1 (Primary Phone)' : 'Primary Phone'}
              </label>
              <input
                type="text"
                value={form.phone1}
                onChange={(e) => setForm({ ...form, phone1: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isHi ? 'हेल्पलाइन फोन 2 (Secondary Phone)' : 'Secondary Phone'}
              </label>
              <input
                type="text"
                value={form.phone2}
                onChange={(e) => setForm({ ...form, phone2: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono font-bold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isHi ? 'सपोर्ट ईमेल (Support Email)' : 'Support Email'}
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                {isHi ? 'सेवा क्षेत्र (Coverage Area)' : 'Coverage Area'}
              </label>
              <input
                type="text"
                value={form.serviceAreaHi}
                onChange={(e) => setForm({ ...form, serviceAreaHi: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs"
              />
            </div>
          </div>
        )}

        {/* Master Save Button Bar */}
        <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-200">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center space-x-2 px-6 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-2xl shadow-lg transition transform hover:-translate-y-0.5"
          >
            <Save className="w-4 h-4" />
            <span>
              {isSaving 
                ? (isHi ? 'सहेज रहे हैं...' : 'Saving to Firestore...') 
                : (isHi ? '💾 सभी बदलाव Cloud Firestore में सहेजें' : 'Save Changes to Cloud Firestore')}
            </span>
          </button>
        </div>
      </form>
    </div>
  );
};
