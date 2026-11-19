import { doc, getDoc, setDoc, onSnapshot } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { db, storage } from './firebase';

export interface SiteSettings {
  // 1. Hero Banner Settings
  heroBgUrl: string;
  heroBgFit?: 'cover' | 'contain' | '100% 100%';
  heroBgPosition?: string;
  heroCardWidthPercent?: number;
  heroBannerHeight?: number;
  heroTitlePrefixHi: string;
  heroTitleHighlightHi: string;
  heroTitlePrefixEn: string;
  heroTitleHighlightEn: string;
  heroSubtitleHi: string;
  heroSubtitleEn: string;
  heroSearchPlaceholderHi: string;
  heroSearchPlaceholderEn: string;
  heroCta1Hi: string;
  heroCta1En: string;
  heroCta2Hi: string;
  heroCta2En: string;

  // 2. Metric Statistics Cards
  metric1Num: string;
  metric1LabelHi: string;
  metric1LabelEn: string;
  metric1SubHi: string;
  metric1SubEn: string;

  metric2Num: string;
  metric2LabelHi: string;
  metric2LabelEn: string;
  metric2SubHi: string;
  metric2SubEn: string;

  metric3Num: string;
  metric3LabelHi: string;
  metric3LabelEn: string;
  metric3SubHi: string;
  metric3SubEn: string;

  metric4Num: string;
  metric4LabelHi: string;
  metric4LabelEn: string;
  metric4SubHi: string;
  metric4SubEn: string;

  metric5Num: string;
  metric5LabelHi: string;
  metric5LabelEn: string;
  metric5SubHi: string;
  metric5SubEn: string;

  // 3. Broad Persona Banners
  groupLeaderTitleHi: string;
  groupLeaderSubHi: string;
  groupLeaderNoteHi: string;
  shopkeeperTitleHi: string;
  shopkeeperSubHi: string;
  shopkeeperNoteHi: string;

  // 4. Hiring Announcement Ribbon
  hiringTitleHi: string;
  hiringSubHi: string;
  hiringJob1TitleHi: string;
  hiringJob1LocHi: string;
  hiringJob2TitleHi: string;
  hiringJob2LocHi: string;

  // 5. Branding & Contacts
  brandName: string;
  taglineHi: string;
  taglineEn: string;
  phone1: string;
  phone2: string;
  email: string;
  serviceAreaHi: string;
  serviceAreaEn: string;

  // 6. Work Category Uniform Rectangular Capsule & Logo Sizing (Image 2)
  categoryCardWidth: number;
  categoryCardHeight: number;
  categoryIconCircleSize: number;
  categoryIconFontSize: number;
  categoryCardRadius: number;

  // 7. Trust Badges & Page Content
  trust1Title: string;
  trust1Sub: string;
  trust2Title: string;
  trust2Sub: string;
  trust3Title: string;
  trust3Sub: string;
  trust4Title: string;
  trust4Sub: string;
  trust5Title: string;
  trust5Sub: string;
  testimonialQuote: string;
  testimonialAuthor: string;
  testimonialRole: string;
  testimonialCity: string;
  appDownloadTitle: string;
  appDownloadSubtitle: string;
  appDownloadVersion: string;
  appQrCodeUrl: string;
  ctaBannerBgUrl?: string;
  ctaBannerTitle?: string;
  ctaBannerSubtitle?: string;
  heroBannerImages?: string[];
  ctaBannerImages?: string[];
  bannerIntervalSeconds?: number;

  // 8. Testimonials & App Download Section Styles (Admin Customization)
  testimonialsBgColor?: string;
  testimonialsBgUrl?: string;
  appDownloadBgColor?: string;
  appDownloadBgUrl?: string;

  // 9. Test & Maintenance Mode (Data Protection & Safe Testing)
  maintenanceMode: boolean; // true = Test Mode / Maintenance ON
  maintenanceTitleHi: string;
  maintenanceTitleEn: string;
  maintenanceMessageHi: string;
  maintenanceMessageEn: string;
  allowAdminBypass: boolean; // true = Super Admin can test while public actions are paused
  blockButtonClicks: boolean; // true = intercept and block all mutating clicks for non-admins
  maintenanceEstimatedEndTime?: string;
  lastMaintenanceToggleTime?: string;
  maintenanceActivatedBy?: string;
}

export const DEFAULT_AI_BANNER_IMAGES: string[] = [
  'https://firebasestorage.googleapis.com/v0/b/kamgar-b179a.firebasestorage.app/o/banners%2Fbanner1_mason.jpg?alt=media',
  'https://firebasestorage.googleapis.com/v0/b/kamgar-b179a.firebasestorage.app/o/banners%2Fbanner2_agriculture.jpg?alt=media',
  'https://firebasestorage.googleapis.com/v0/b/kamgar-b179a.firebasestorage.app/o/banners%2Fbanner3_carpenter.jpg?alt=media',
  'https://firebasestorage.googleapis.com/v0/b/kamgar-b179a.firebasestorage.app/o/banners%2Fbanner4_painter.jpg?alt=media',
  'https://firebasestorage.googleapis.com/v0/b/kamgar-b179a.firebasestorage.app/o/banners%2Fbanner5_electrician.jpg?alt=media',
  'https://firebasestorage.googleapis.com/v0/b/kamgar-b179a.firebasestorage.app/o/banners%2Fbanner6_plumber.jpg?alt=media',
  'https://firebasestorage.googleapis.com/v0/b/kamgar-b179a.firebasestorage.app/o/banners%2Fbanner7_welder.jpg?alt=media',
  'https://firebasestorage.googleapis.com/v0/b/kamgar-b179a.firebasestorage.app/o/banners%2Fbanner8_labour_chowk.jpg?alt=media',
  'https://firebasestorage.googleapis.com/v0/b/kamgar-b179a.firebasestorage.app/o/banners%2Fbanner9_materials.jpg?alt=media',
  'https://firebasestorage.googleapis.com/v0/b/kamgar-b179a.firebasestorage.app/o/banners%2Fbanner10_partnership.jpg?alt=media'
];

export const BANNER_METADATA = [
  { id: 'banner1_mason', labelHi: 'राजमिस्त्री एवं भवन निर्माण', labelEn: 'Mason & Construction Work', file: 'banner1_mason.jpg' },
  { id: 'banner2_agriculture', labelHi: 'कृषि, फसल कटाई व ट्रैक्टर', labelEn: 'Agriculture, Harvest & Tractor', file: 'banner2_agriculture.jpg' },
  { id: 'banner3_carpenter', labelHi: 'कुशल बढ़ई एवं फर्नीचर कार्य', labelEn: 'Skilled Carpenter & Woodworking', file: 'banner3_carpenter.jpg' },
  { id: 'banner4_painter', labelHi: 'पेंटर व इंटीरियर फिनिशिंग', labelEn: 'Professional Painter & Finishing', file: 'banner4_painter.jpg' },
  { id: 'banner5_electrician', labelHi: 'सत्यापित इलेक्ट्रीशियन', labelEn: 'Certified Electrician Services', file: 'banner5_electrician.jpg' },
  { id: 'banner6_plumber', labelHi: 'प्लंबर व वाटर फिटिंग कारीगर', labelEn: 'Plumber & Pipe Fittings', file: 'banner6_plumber.jpg' },
  { id: 'banner7_welder', labelHi: 'वेल्डर एवं आयरन फेब्रिकेशन', labelEn: 'Welder & Metal Fabrication', file: 'banner7_welder.jpg' },
  { id: 'banner8_labour_chowk', labelHi: 'दैनिक लेबर चौक व कुशल कारीगर', labelEn: 'Labour Chowk & Daily Artisans', file: 'banner8_labour_chowk.jpg' },
  { id: 'banner9_materials', labelHi: 'निर्माण सामग्री व लॉजिस्टिक्स', labelEn: 'Building Materials & Logistics', file: 'banner9_materials.jpg' },
  { id: 'banner10_partnership', labelHi: 'डायरेक्ट पारदर्शी एग्रीमेंट व सुरक्षा', labelEn: 'Direct Transparent Agreement', file: 'banner10_partnership.jpg' }
];

export function resolveStorageUrl(url: string | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();

  // Direct short name mappings
  if (trimmed === 'image2' || trimmed === 'image2.png') {
    return 'https://firebasestorage.googleapis.com/v0/b/kamgar-b179a.firebasestorage.app/o/image2.png?alt=media';
  }
  if (trimmed === 'image3' || trimmed === 'image3.png') {
    return 'https://firebasestorage.googleapis.com/v0/b/kamgar-b179a.firebasestorage.app/o/image3.png?alt=media';
  }

  if (trimmed.startsWith('gs://')) {
    // e.g. gs://kamgar-b179a.firebasestorage.app/image2.png or gs://kamgar-b179a.firebasestorage.app/image2
    const withoutGs = trimmed.replace('gs://', '');
    const firstSlash = withoutGs.indexOf('/');
    if (firstSlash !== -1) {
      const bucket = withoutGs.substring(0, firstSlash);
      let filePath = withoutGs.substring(firstSlash + 1);
      // Auto-append .png if missing for image2 or image3
      if (filePath === 'image2') filePath = 'image2.png';
      if (filePath === 'image3') filePath = 'image3.png';
      return `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(filePath)}?alt=media`;
    }
  }
  return trimmed;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  // Rich agricultural landscape with Indian farmer, field and tractor from Firebase Storage
  heroBgUrl: 'https://firebasestorage.googleapis.com/v0/b/kamgar-b179a.firebasestorage.app/o/banners%2Fbanner1_mason.jpg?alt=media',
  heroBgFit: 'contain',
  heroBgPosition: 'center right',
  heroCardWidthPercent: 54,
  heroBannerHeight: 290,
  heroBannerImages: DEFAULT_AI_BANNER_IMAGES,
  ctaBannerImages: DEFAULT_AI_BANNER_IMAGES,
  bannerIntervalSeconds: 5,
  ctaBannerBgUrl: 'https://firebasestorage.googleapis.com/v0/b/kamgar-b179a.firebasestorage.app/o/banners%2Fbanner10_partnership.jpg?alt=media',
  ctaBannerTitle: 'आज ही शुरू करें',
  ctaBannerSubtitle: 'कामगार खोजें या रोज़ नया काम पाएं — बिना बिचौलियों के सीधा और पारदर्शी संपर्क।',
  heroTitlePrefixHi: 'काम चाहिए या',
  heroTitleHighlightHi: 'कामगार?',
  heroTitlePrefixEn: 'Need Work or',
  heroTitleHighlightEn: 'Workers?',
  heroSubtitleHi: 'अपने आस-पास तुरंत खोजें — कृषि, निर्माण, उद्योग और सेवाओं के लिए',
  heroSubtitleEn: 'Find instantly around you — for agriculture, construction, industry & local services',
  heroSearchPlaceholderHi: 'कामगार, ड्राइवर, ट्रैक्टर...',
  heroSearchPlaceholderEn: 'Workers, Drivers, Tractors...',
  heroCta1Hi: 'मुझे काम चाहिए',
  heroCta1En: 'I Need Work',
  heroCta2Hi: 'मुझे कामगार चाहिए',
  heroCta2En: 'I Need Workers',

  metric1Num: '3.5L+',
  metric1LabelHi: 'कामगार उपलब्ध',
  metric1LabelEn: 'Workers Available',
  metric1SubHi: 'आपके शहर में',
  metric1SubEn: 'In Your City',

  metric2Num: '45K+',
  metric2LabelHi: 'काम खुले हैं',
  metric2LabelEn: 'Open Jobs',
  metric2SubHi: 'आज',
  metric2SubEn: 'Today',

  metric3Num: '18K+',
  metric3LabelHi: 'नए काम आज',
  metric3LabelEn: 'New Jobs Today',
  metric3SubHi: 'Post हुए',
  metric3SubEn: 'Posted',

  metric4Num: '12K+',
  metric4LabelHi: 'उपकरण उपलब्ध',
  metric4LabelEn: 'Tools & Equipment',
  metric4SubHi: 'किराए के लिए',
  metric4SubEn: 'For Rent',

  metric5Num: '75+',
  metric5LabelHi: 'शहरों में सेवा',
  metric5LabelEn: 'Cities Served',
  metric5SubHi: 'पूरे भारत में',
  metric5SubEn: 'Across India',

  groupLeaderTitleHi: 'LB Group Leader',
  groupLeaderSubHi: 'Group में काम करें — ज्यादा कमाएं',
  groupLeaderNoteHi: 'सिर्फ ₹10/member • 2-20 कामगारों का group • Member replace करें बिना extra charge',

  shopkeeperTitleHi: 'दुकानदार के साथ',
  shopkeeperSubHi: 'रोज़ कमाओ',
  shopkeeperNoteHi: 'दुकानदार के साथ रजिस्ट्रेशन करें • रोज़ाना भुगतान पाएं',

  hiringTitleHi: 'Labour Bazar is Hiring',
  hiringSubHi: "Join our growing team and build India's digital labour marketplace.",
  hiringJob1TitleHi: 'Sales Executive – Sales & Business Development',
  hiringJob1LocHi: 'Delhi | Patna | Ranchi • Full-Time | Field Sales',
  hiringJob2TitleHi: 'QA / Software Test Engineer – End-to-End Portal Testing',
  hiringJob2LocHi: 'Remote | On-site | Hybrid • Full-Time',

  brandName: 'Digital Labour Bazar',
  taglineHi: 'बाधाएं तोड़ो, लोगों को जोड़ो',
  taglineEn: "Break barriers, connect people",
  phone1: '+91 97112 05119',
  phone2: '+91 99686 33088',
  email: 'info@lebarbazar.com',
  serviceAreaHi: 'भारत — सभी राज्यों में सेवा',
  serviceAreaEn: 'India — Services in all states',

  // Work Category Capsule & Logo Dimensions (Image 2 Match)
  categoryCardWidth: 92,
  categoryCardHeight: 136,
  categoryIconCircleSize: 52,
  categoryIconFontSize: 28,
  categoryCardRadius: 24,

  // Trust Badges & Page Content Defaults
  trust1Title: 'Verified Profiles',
  trust1Sub: 'सत्यापित प्रोफाइल',
  trust2Title: 'Ratings & Reviews',
  trust2Sub: 'रेटिंग और समीक्षा',
  trust3Title: 'Work Completion OTP',
  trust3Sub: 'काम पूरा होने की पुष्टि',
  trust4Title: 'Secure Payments',
  trust4Sub: 'सुरक्षित भुगतान',
  trust5Title: 'Support & Safety',
  trust5Sub: 'सहायता और सुरक्षा',
  testimonialQuote: 'Wedding decoration के लिए पूरी team मिली। Labour Mate group ने बहुत professional काम किया। अब हर event के लिए यहीं से hire करती हूँ।',
  testimonialAuthor: 'Priya Sharma',
  testimonialRole: 'Employer — Event Management',
  testimonialCity: 'Allahabad, UP',
  appDownloadTitle: 'Lebar Bazar Android App',
  appDownloadSubtitle: 'काम और कामगार — अब आपके मोबाइल पर',
  appDownloadVersion: 'Android App • v1.0.3',
  appQrCodeUrl: '',
  testimonialsBgColor: '#f0f9ff',
  testimonialsBgUrl: '',
  appDownloadBgColor: '#f8fafc',
  appDownloadBgUrl: '',

  // Test & Maintenance Mode Defaults
  maintenanceMode: false,
  maintenanceTitleHi: '🛠️ साइट तकनीकी रखरखाव एवं डेटा सुरक्षा मोड में है',
  maintenanceTitleEn: '🛠️ Site Under Maintenance & Data Protection Mode',
  maintenanceMessageHi: 'साइट वर्तमान में रखरखाव एवं तकनीकी परीक्षण (Maintenance & Testing) के अंतर्गत है। आपके डेटा की पूर्ण सुरक्षा के लिए सभी संपादन, नए पंजीकरण और लेनदेन अस्थायी रूप से रोके गए हैं। कृपया कुछ समय बाद पुनः प्रयास करें।',
  maintenanceMessageEn: 'The site is currently undergoing scheduled maintenance and technical testing. To protect data integrity, all registrations, edits, and transactions are temporarily paused. Please try again shortly.',
  allowAdminBypass: true,
  blockButtonClicks: true,
  maintenanceEstimatedEndTime: 'शीघ्र ही पुनः सक्रिय होगी',
  lastMaintenanceToggleTime: '',
  maintenanceActivatedBy: ''
};

const SITE_SETTINGS_STORAGE_KEY = 'lb_site_settings_cache_v2';
const FIRESTORE_DOC_PATH = ['site_settings', 'homepage_config'] as const;

class SiteSettingsService {
  private settings: SiteSettings = { ...DEFAULT_SITE_SETTINGS };
  private listeners: ((settings: SiteSettings) => void)[] = [];
  private unsubscribeFirestore: (() => void) | null = null;

  constructor() {
    this.initSettings();
  }

  private initSettings() {
    // 1. Initial quick load from local cache
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const stored = localStorage.getItem(SITE_SETTINGS_STORAGE_KEY);
        if (stored) {
          const parsed = JSON.parse(stored);
          if (parsed.heroBgUrl && (parsed.heroBgUrl.includes('unsplash.com') || parsed.heroBgUrl.startsWith('gs://'))) {
            parsed.heroBgUrl = resolveStorageUrl(parsed.heroBgUrl.startsWith('gs://') ? parsed.heroBgUrl : DEFAULT_SITE_SETTINGS.heroBgUrl);
          }
          if (parsed.ctaBannerBgUrl && (parsed.ctaBannerBgUrl.includes('unsplash.com') || parsed.ctaBannerBgUrl.startsWith('gs://'))) {
            parsed.ctaBannerBgUrl = resolveStorageUrl(parsed.ctaBannerBgUrl.startsWith('gs://') ? parsed.ctaBannerBgUrl : DEFAULT_SITE_SETTINGS.ctaBannerBgUrl);
          }
          if (typeof parsed.heroBannerHeight === 'number' && !isNaN(parsed.heroBannerHeight) && parsed.heroBannerHeight > 100 && parsed.heroBannerHeight !== 375) {
            // Respect the exact user-configured banner height
            parsed.heroBannerHeight = parsed.heroBannerHeight;
          } else if (parsed.heroBannerHeight === 375) {
            parsed.heroBannerHeight = 290;
          } else {
            parsed.heroBannerHeight = DEFAULT_SITE_SETTINGS.heroBannerHeight || 290;
          }
          if (typeof parsed.heroCardWidthPercent === 'number' && !isNaN(parsed.heroCardWidthPercent) && parsed.heroCardWidthPercent > 10) {
            // Respect user-configured width percentage
            parsed.heroCardWidthPercent = parsed.heroCardWidthPercent;
          } else {
            parsed.heroCardWidthPercent = DEFAULT_SITE_SETTINGS.heroCardWidthPercent || 54;
          }
          this.settings = { 
            ...DEFAULT_SITE_SETTINGS, 
            ...parsed,
            heroBannerImages: (parsed.heroBannerImages && parsed.heroBannerImages.length > 0) ? parsed.heroBannerImages : DEFAULT_AI_BANNER_IMAGES,
            ctaBannerImages: (parsed.ctaBannerImages && parsed.ctaBannerImages.length > 0) ? parsed.ctaBannerImages : DEFAULT_AI_BANNER_IMAGES,
            bannerIntervalSeconds: parsed.bannerIntervalSeconds || 5
          };
        }
      } catch {
        this.settings = { ...DEFAULT_SITE_SETTINGS };
      }
    }
    this.notifyListeners();

    // 2. Real-time Firebase Firestore Sync
    if (typeof window !== 'undefined') {
      try {
        const docRef = doc(db, FIRESTORE_DOC_PATH[0], FIRESTORE_DOC_PATH[1]);
        this.unsubscribeFirestore = onSnapshot(docRef, (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data() as Partial<SiteSettings>;
            this.settings = { 
              ...DEFAULT_SITE_SETTINGS, 
              ...data,
              heroBannerImages: (data.heroBannerImages && data.heroBannerImages.length > 0) ? data.heroBannerImages : DEFAULT_AI_BANNER_IMAGES,
              ctaBannerImages: (data.ctaBannerImages && data.ctaBannerImages.length > 0) ? data.ctaBannerImages : DEFAULT_AI_BANNER_IMAGES,
              bannerIntervalSeconds: data.bannerIntervalSeconds || 5
            };
            this.saveToLocalCache();
            this.notifyListeners();
          }
        }, () => {
          // Graceful handling of network / rules hiccups
        });
      } catch {
        // Fallback gracefully
      }
    }
  }

  private saveToLocalCache() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem(SITE_SETTINGS_STORAGE_KEY, JSON.stringify(this.settings));
      } catch {}
    }
  }

  private notifyListeners() {
    for (const listener of this.listeners) {
      listener(this.getSettings());
    }
  }

  public getSettings(): SiteSettings {
    return { ...this.settings };
  }

  public async updateSettings(updates: Partial<SiteSettings>): Promise<SiteSettings> {
    this.settings = { ...this.settings, ...updates };
    this.saveToLocalCache();
    this.notifyListeners();

    try {
      const docRef = doc(db, FIRESTORE_DOC_PATH[0], FIRESTORE_DOC_PATH[1]);
      await setDoc(docRef, this.settings, { merge: true });
    } catch {
      // Offline fallback: saved to local cache
    }

    return this.getSettings();
  }

  /**
   * Fast 1-click toggle for Test & Maintenance Mode
   */
  public async toggleMaintenanceMode(enable?: boolean, activatedBy: string = 'Super Admin'): Promise<SiteSettings> {
    const newStatus = typeof enable === 'boolean' ? enable : !this.settings.maintenanceMode;
    return await this.updateSettings({
      maintenanceMode: newStatus,
      lastMaintenanceToggleTime: new Date().toISOString(),
      maintenanceActivatedBy: activatedBy
    });
  }

  /**
   * Upload an image file directly to Firebase Storage under /banners/
   * Falls back to Base64 data URL for offline / guest mode without network.
   */
  public async uploadBannerImageToStorage(file: File): Promise<string> {
    try {
      const cleanName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_');
      const storageRef = ref(storage, `banners/${Date.now()}_${cleanName}`);
      await uploadBytes(storageRef, file);
      const downloadUrl = await getDownloadURL(storageRef);
      return downloadUrl;
    } catch (err) {
      console.warn('[SiteSettings] Firebase Storage upload fallback to Base64:', err);
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }
  }

  /**
   * Add a new banner image to rotating banners (Top Hero, Bottom CTA, or Both)
   */
  public async addBannerImage(imageUrl: string, target: 'both' | 'hero' | 'cta' = 'both'): Promise<SiteSettings> {
    const heroList = [...(this.settings.heroBannerImages || DEFAULT_AI_BANNER_IMAGES)];
    const ctaList = [...(this.settings.ctaBannerImages || DEFAULT_AI_BANNER_IMAGES)];

    if (target === 'both' || target === 'hero') {
      if (!heroList.includes(imageUrl)) {
        heroList.push(imageUrl);
      }
    }
    if (target === 'both' || target === 'cta') {
      if (!ctaList.includes(imageUrl)) {
        ctaList.push(imageUrl);
      }
    }

    return await this.updateSettings({
      heroBannerImages: heroList,
      ctaBannerImages: ctaList
    });
  }

  /**
   * Delete an existing banner image from rotating banners
   */
  public async deleteBannerImage(imageUrl: string, target: 'both' | 'hero' | 'cta' = 'both'): Promise<SiteSettings> {
    let heroList = [...(this.settings.heroBannerImages || DEFAULT_AI_BANNER_IMAGES)];
    let ctaList = [...(this.settings.ctaBannerImages || DEFAULT_AI_BANNER_IMAGES)];

    if (target === 'both' || target === 'hero') {
      heroList = heroList.filter((url) => url !== imageUrl);
    }
    if (target === 'both' || target === 'cta') {
      ctaList = ctaList.filter((url) => url !== imageUrl);
    }

    // Try deleting from Firebase Storage if it's stored in Firebase Storage
    if (imageUrl.includes('firebasestorage.googleapis.com')) {
      try {
        const storageRef = ref(storage, imageUrl);
        await deleteObject(storageRef).catch(() => {});
      } catch {}
    }

    return await this.updateSettings({
      heroBannerImages: heroList,
      ctaBannerImages: ctaList
    });
  }

  /**
   * Reset rotating banners to the original 10 high-fidelity AI generated images
   */
  public async resetBannerImagesToDefault(): Promise<SiteSettings> {
    return await this.updateSettings({
      heroBannerImages: [...DEFAULT_AI_BANNER_IMAGES],
      ctaBannerImages: [...DEFAULT_AI_BANNER_IMAGES],
      bannerIntervalSeconds: 5
    });
  }

  public async resetToDefaults(): Promise<SiteSettings> {
    this.settings = { ...DEFAULT_SITE_SETTINGS };
    this.saveToLocalCache();
    this.notifyListeners();

    try {
      const docRef = doc(db, FIRESTORE_DOC_PATH[0], FIRESTORE_DOC_PATH[1]);
      await setDoc(docRef, DEFAULT_SITE_SETTINGS, { merge: true });
    } catch {}

    return this.getSettings();
  }

  public subscribe(listener: (settings: SiteSettings) => void): () => void {
    this.listeners.push(listener);
    listener(this.getSettings());
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }
}

export const siteSettingsService = new SiteSettingsService();

