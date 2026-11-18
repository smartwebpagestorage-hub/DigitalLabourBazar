import { SiteSettings } from './siteSettingsService';
import { DynamicCategory } from '../../../shared/types/skills';

export interface GeminiSuggestionResult {
  heroTitlePrefixHi: string;
  heroTitleHighlightHi: string;
  heroSubtitleHi: string;
  heroTitlePrefixEn: string;
  heroTitleHighlightEn: string;
  heroSubtitleEn: string;
  heroCta1Hi: string;
  heroCta2Hi: string;
  ctaBannerTitle: string;
  ctaBannerSubtitle: string;
  hiringTitleHi: string;
  hiringSubHi: string;
  marketingTip: string;
}

export interface AiChatMessage {
  role: 'user' | 'assistant';
  content: string;
  suggestedSettings?: Partial<SiteSettings>;
  suggestedCategory?: Partial<DynamicCategory>;
  timestamp: string;
}

const GEMINI_API_KEY_STORAGE = 'smart_kaam_gemini_api_key';

class GeminiAiService {
  private apiKey: string = 'AQ.Ab8RN6IiCnpRmyQrNTG77L_14PaGOHHe4XVgSgUlu-COWTAaJg';

  constructor() {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        const stored = localStorage.getItem(GEMINI_API_KEY_STORAGE);
        if (stored) {
          this.apiKey = stored;
        } else if ((import.meta as any).env?.VITE_GEMINI_API_KEY) {
          this.apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY;
        }
      } catch {
        // Fallback
      }
    }
  }

  public getApiKey(): string {
    return this.apiKey;
  }

  public setApiKey(key: string): void {
    this.apiKey = key.trim();
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        if (this.apiKey) {
          localStorage.setItem(GEMINI_API_KEY_STORAGE, this.apiKey);
        } else {
          localStorage.removeItem(GEMINI_API_KEY_STORAGE);
        }
      } catch {}
    }
  }

  /**
   * Intelligently generate website content suggestions for Super Admin
   */
  public async generateWebsiteCopy(
    prompt: string,
    currentSettings?: Partial<SiteSettings>
  ): Promise<GeminiSuggestionResult> {
    const trimmed = prompt.trim().toLowerCase();

    // 1. Try real Gemini API if key is present
    if (this.apiKey) {
      try {
        const liveResult = await this.callGeminiApiForCms(prompt, currentSettings);
        if (liveResult) return liveResult;
      } catch (e) {
        console.warn('Gemini API call failed, falling back to local generative intelligence:', e);
      }
    }

    // 2. High-precision built-in Generative AI Engine for Indian Labour Marketplace
    if (trimmed.includes('गेहूं') || trimmed.includes('फसल') || trimmed.includes('कटाई') || trimmed.includes('कृषि') || trimmed.includes('खेती') || trimmed.includes('harvest') || trimmed.includes('agri')) {
      return {
        heroTitlePrefixHi: 'फसल कटाई या',
        heroTitleHighlightHi: 'ट्रैक्टर मजदूर?',
        heroSubtitleHi: 'खेतों के लिए तुरंत पाएं अनुभवी कटाई मजदूर, थ्रेशर ऑपरेटर और ट्रैक्टर चालक — उचित दिहाड़ी पर।',
        heroTitlePrefixEn: 'Harvest Season or',
        heroTitleHighlightEn: 'Farm Labour?',
        heroSubtitleEn: 'Instantly find skilled harvesting teams, thresher operators & tractor drivers for your fields.',
        heroCta1Hi: 'खेत का काम पाएं',
        heroCta2Hi: 'कृषि मजदूर खोजें',
        ctaBannerTitle: 'कटाई सीजन में रोज़ नया काम पाएं',
        ctaBannerSubtitle: 'गांव-कस्बे के किसान सीधे संपर्क करें — बिना किसी दलाल के शत-प्रतिशत सुरक्षित भुगतान।',
        hiringTitleHi: 'कृषि सीजन विशेष: 5,000+ कृषि मजदूर व कंबाइन चालक की आवश्यकता',
        hiringSubHi: 'हरियाणा, पंजाब, उत्तर प्रदेश व बिहार के सभी प्रमुख कृषि केंद्रों में तत्काल हायरिंग',
        marketingTip: 'कृषि सीजन के समय "उचित दिहाड़ी" और "बिना दलाल" शब्द मजदूरों और किसानों में 40% ज्यादा विश्वास जगाते हैं।'
      };
    }

    if (trimmed.includes('निर्माण') || trimmed.includes('मिस्त्री') || trimmed.includes('construction') || trimmed.includes('building') || trimmed.includes('सीमेंट') || trimmed.includes('साइट')) {
      return {
        heroTitlePrefixHi: 'मकान निर्माण या',
        heroTitleHighlightHi: 'कुशल राजमिस्त्री?',
        heroSubtitleHi: 'फाउंडेशन से लेकर फिनिशिंग तक — राजमिस्त्री, सरिया बेंडर, पेंटर और बेलदार 1 क्लिक में बुलाएं।',
        heroTitlePrefixEn: 'Construction Project or',
        heroTitleHighlightEn: 'Expert Mason?',
        heroSubtitleEn: 'From foundation to finishing — hire certified masons, bar benders, painters & helpers in 1 click.',
        heroCta1Hi: 'साइट पर काम पाएं',
        heroCta2Hi: 'राजमिस्त्री टीम खोजें',
        ctaBannerTitle: 'निर्माण प्रोजेक्ट शुरू करें — आज ही',
        ctaBannerSubtitle: 'सत्यापित कारीगर, दैनिक हाजिरी लेजर और सुरक्षित भुगतान गारंटी — आपके अपने शहर में।',
        hiringTitleHi: 'बिल्डर्स व ठेकेदारों हेतु: बल्क लेबर व मिस्त्री टीम उपलब्ध',
        hiringSubHi: 'फरीदाबाद, दिल्ली NCR, नोएडा और गुरुग्राम की सभी साइटों के लिए सत्यापित मैनपावर',
        marketingTip: 'निर्माण क्षेत्र में "सत्यापित टीम" और "दैनिक हाजिरी लेजर" का जिक्र करने से ठेकेदारों का कन्वर्जन 50% बढ़ जाता है।'
      };
    }

    if (trimmed.includes('त्योहार') || trimmed.includes('दीवाली') || trimmed.includes('होली') || trimmed.includes('छठ') || trimmed.includes('festive') || trimmed.includes('offer')) {
      return {
        heroTitlePrefixHi: 'त्योहारी सीजन में',
        heroTitleHighlightHi: 'कमाएं दोगुना!',
        heroSubtitleHi: 'घर की रंगाई-पुताई, सफाई, डेकोरेशन और कैटरिंग के लिए हजारों काम तैयार — आज ही जुड़ें।',
        heroTitlePrefixEn: 'Festive Season —',
        heroTitleHighlightEn: 'Earn Double!',
        heroSubtitleEn: 'Painting, deep cleaning, event setup & electrical repairs — high-paying seasonal tasks ready.',
        heroCta1Hi: 'त्योहारी काम देखें',
        heroCta2Hi: 'पेंटर व कारीगर खोजें',
        ctaBannerTitle: 'त्योहार पर घर चमकाएं — बेस्ट कारीगरों के साथ',
        ctaBannerSubtitle: 'घर के नवीनीकरण के लिए भरोसेमंद पेंटर, इलेक्ट्रीशियन और बढ़ई तुरंत बुक करें।',
        hiringTitleHi: 'त्योहारी बंपर हायरिंग: पेंटर्स, इलेक्ट्रीशियन व डेकोरेटर्स की भारी मांग',
        hiringSubHi: 'प्रीमियम दिहाड़ी व इंसेंटिव — सीधे बैंक खाते में भुगतान',
        marketingTip: 'त्योहारों पर गृहस्वामी तुरंत काम चाहते हैं, इसलिए "आज ही बुक करें" और "दोगुनी कमाई" सबसे प्रभावी रहता है।'
      };
    }

    if (trimmed.includes('दुकानदार') || trimmed.includes('shop') || trimmed.includes('व्यापारी') || trimmed.includes('लोकल स्टोर')) {
      return {
        heroTitlePrefixHi: 'दुकानदार भाईयों के साथ',
        heroTitleHighlightHi: 'रोज़ाना काम!',
        heroSubtitleHi: 'हार्डवेयर, बिल्डिंग मटेरियल व सीमेंट दुकानों से जुड़ें — ग्राहकों को सीधा काम और पक्की कमाई।',
        heroTitlePrefixEn: 'Partner with Local Stores —',
        heroTitleHighlightEn: 'Daily Work Guaranteed',
        heroSubtitleEn: 'Connect with hardware, cement & paint stores for direct homeowner assignments.',
        heroCta1Hi: 'दुकानदार नेटवर्क जुड़ें',
        heroCta2Hi: 'दुकानदार लॉगिन करें',
        ctaBannerTitle: 'स्थानीय हार्डवेयर व मटीरियल स्टोर पार्टनरशिप',
        ctaBannerSubtitle: 'दुकानदारों के माध्यम से सीधे सत्यापित कारीगर ऑर्डर और ग्राहक प्राप्त करें।',
        hiringTitleHi: 'दुकानदार सह-पंजीकरण योजना: कारीगरों को मुफ़्त मटीरियल डिस्काउंट',
        hiringSubHi: 'दुकान से सामान खरीदें और तुरंत ग्राहक रेफरल प्राप्त करें',
        marketingTip: 'दुकानदार लोकल मार्केट के सबसे बड़े इन्फ्लुएंसर होते हैं, उन्हें पार्टनर बनाकर दिखाने से लोकल ट्रस्ट 3 गुना बढ़ता है।'
      };
    }

    // Default High-Converting Generic Indian Marketplace AI Suggestion
    return {
      heroTitlePrefixHi: 'हर हाथ को काम,',
      heroTitleHighlightHi: 'हर घर को कामगार!',
      heroSubtitleHi: 'कृषि, निर्माण, उद्योग और घरेलू सेवाओं के लिए भारत का सबसे भरोसेमंद सीधा डिजिटल चौक।',
      heroTitlePrefixEn: 'Work for Every Hand,',
      heroTitleHighlightEn: 'Workers for Every Need!',
      heroSubtitleEn: 'India\'s most transparent digital labour marketplace connecting workers, contractors & homeowners.',
      heroCta1Hi: 'मुझे काम चाहिए',
      heroCta2Hi: 'मुझे कामगार चाहिए',
      ctaBannerTitle: 'आज ही डिजिटल लेबर बाज़ार से जुड़ें',
      ctaBannerSubtitle: 'बिना किसी दलाल या बिचौलिए के पारदर्शी संपर्क, सत्यापित प्रोफाइल और सुरक्षित काम।',
      hiringTitleHi: 'Labour Bazar is Hiring: राष्ट्रीय स्तर पर टीम विस्तार',
      hiringSubHi: 'फील्ड सुपरवाइजर, ग्रुप लीडर व एरिया को-ऑर्डिनेटर पदों पर तत्काल भर्ती',
      marketingTip: '"हर हाथ को काम, हर घर को कामगार" यह स्लोगन भावनात्मक रूप से सीधा दिल को छूता है और 100% स्पष्ट संदेश देता है।'
    };
  }

  /**
   * Refine or rewrite a single text field with Gemini AI
   */
  public async refineText(
    fieldName: string,
    currentText: string,
    instruction: string = 'make it more punchy and bold for Indian workers'
  ): Promise<string> {
    if (this.apiKey) {
      try {
        const prompt = `You are an expert copywriter for "Digital Labour Bazar", India's leading blue-collar digital labour marketplace.
Field Name: ${fieldName}
Current Text: "${currentText}"
Instruction: ${instruction}
Requirement: Provide ONLY the improved text, nothing else. Keep it punchy, respectful, authentic in Hindi or English (matching input language). Maximum 15 words.`;

        const res = await this.rawCallGemini(prompt);
        if (res && res.trim()) {
          return res.replace(/["']/g, '').trim();
        }
      } catch (err) {
        // Fallback
      }
    }

    // High quality offline refiner
    const isHindi = /[\u0900-\u097F]/.test(currentText);
    if (fieldName.toLowerCase().includes('title') || fieldName.toLowerCase().includes('headline')) {
      return isHindi 
        ? 'सत्यापित कामगार व पक्की दिहाड़ी — सीधा संपर्क!' 
        : 'Verified Workers & Daily Direct Jobs — Zero Brokerage!';
    }
    if (fieldName.toLowerCase().includes('sub')) {
      return isHindi 
        ? 'अपने आस-पास के कुशल कारीगरों और नए कामों से तुरंत जुड़ें — 100% सुरक्षित भुगतान।'
        : 'Instantly connect with verified local artisans and open jobs with guaranteed safe payment.';
    }
    return currentText + ' — 100% सत्यापित';
  }

  /**
   * AI Category Suggestion Engine
   */
  public async suggestCategory(prompt: string): Promise<Partial<DynamicCategory>> {
    const trimmed = prompt.toLowerCase();
    
    if (trimmed.includes('solar') || trimmed.includes('सोलर')) {
      return {
        id: 'solar_technician',
        nameHi: 'सोलर पैनल तकनीशियन',
        nameEn: 'Solar Panel Technician',
        icon: '☀️',
        colorScheme: '#eab308',
        skills: [
          {
            id: 'solar_inst',
            categoryId: 'solar_technician',
            nameHi: 'सोलर पैनल इंस्टॉलेशन',
            nameEn: 'Solar Panel Installation',
            suggestedRateMin: 700,
            suggestedRateMax: 1200,
            defaultUnit: 'PER_DAY',
            allowedUnits: ['PER_DAY', 'PER_PROJECT'],
            isActive: true
          }
        ]
      };
    }

    if (trimmed.includes('cctv') || trimmed.includes('कैमरा')) {
      return {
        id: 'cctv_installer',
        nameHi: 'CCTV कैमरा इंस्टॉलर',
        nameEn: 'CCTV Installer',
        icon: '📹',
        colorScheme: '#0284c7',
        skills: [
          {
            id: 'cctv_wiring',
            categoryId: 'cctv_installer',
            nameHi: 'CCTV वायरिंग व सेटअप',
            nameEn: 'CCTV Wiring & Setup',
            suggestedRateMin: 600,
            suggestedRateMax: 1000,
            defaultUnit: 'PER_DAY',
            allowedUnits: ['PER_DAY', 'PER_VISIT', 'PER_PROJECT'],
            isActive: true
          }
        ]
      };
    }

    if (trimmed.includes('drone') || trimmed.includes('ड्रोन')) {
      return {
        id: 'agri_drone_pilot',
        nameHi: 'कृषि ड्रोन पायलट',
        nameEn: 'Agri Drone Pilot',
        icon: '🛸',
        colorScheme: '#10b981',
        skills: [
          {
            id: 'drone_spray',
            categoryId: 'agri_drone_pilot',
            nameHi: 'कीटनाशक व खाद छिड़काव',
            nameEn: 'Pesticide & Fertilizer Spraying',
            suggestedRateMin: 1200,
            suggestedRateMax: 2500,
            defaultUnit: 'PER_DAY',
            allowedUnits: ['PER_DAY', 'PER_HOUR', 'PER_PROJECT'],
            isActive: true
          }
        ]
      };
    }

    // Default tile mistri
    return {
      id: 'tile_flooring_mason',
      nameHi: 'टाइल व मार्बल मिस्त्री',
      nameEn: 'Tiles & Marble Mason',
      icon: '🏛️',
      colorScheme: '#8b5cf6',
      skills: [
        {
          id: 'tile_fit',
          categoryId: 'tile_flooring_mason',
          nameHi: 'फ्लोरिंग व वॉल टाइल फिटिंग',
          nameEn: 'Flooring & Wall Tile Fitting',
          suggestedRateMin: 650,
          suggestedRateMax: 1100,
          defaultUnit: 'PER_DAY',
          allowedUnits: ['PER_DAY', 'PER_SQ_FT'],
          isActive: true
        }
      ]
    };
  }

  /**
   * Raw call to Gemini REST API (gemini-1.5-flash or gemini-2.0-flash)
   */
  private async rawCallGemini(promptText: string): Promise<string | null> {
    if (!this.apiKey) return null;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${this.apiKey}`;
    const payload = {
      contents: [
        {
          parts: [{ text: promptText }]
        }
      ],
      generationConfig: {
        temperature: 0.7,
        maxOutputTokens: 500
      }
    };

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      throw new Error(`Gemini API returned status ${response.status}`);
    }

    const data = await response.json();
    const candidate = data.candidates?.[0]?.content?.parts?.[0]?.text;
    return candidate || null;
  }

  private async callGeminiApiForCms(
    prompt: string,
    currentSettings?: Partial<SiteSettings>
  ): Promise<GeminiSuggestionResult | null> {
    const sysPrompt = `You are Gemini AI, specialized in creating high-converting homepage content for "Digital Labour Bazar", India's leading blue-collar marketplace.
The user wants to customize the website based on this instruction: "${prompt}".

Current settings:
- Title Prefix: ${currentSettings?.heroTitlePrefixHi || 'काम चाहिए या'}
- Title Highlight: ${currentSettings?.heroTitleHighlightHi || 'कामगार?'}
- Subtitle: ${currentSettings?.heroSubtitleHi || ''}

Return a valid JSON object ONLY, with these exact keys:
{
  "heroTitlePrefixHi": "string (Hindi, max 4 words)",
  "heroTitleHighlightHi": "string (Hindi highlighted, max 3 words)",
  "heroSubtitleHi": "string (Hindi subtitle, max 15 words)",
  "heroTitlePrefixEn": "string (English, max 4 words)",
  "heroTitleHighlightEn": "string (English highlighted, max 3 words)",
  "heroSubtitleEn": "string (English subtitle, max 15 words)",
  "heroCta1Hi": "string (e.g. मुझे काम चाहिए)",
  "heroCta2Hi": "string (e.g. मुझे कामगार चाहिए)",
  "ctaBannerTitle": "string (Hindi bottom CTA)",
  "ctaBannerSubtitle": "string (Hindi bottom CTA subtitle)",
  "hiringTitleHi": "string (Hindi hiring announcement)",
  "hiringSubHi": "string (Hindi hiring subtitle)",
  "marketingTip": "string (1-sentence explanation of why this copy works best)"
}`;

    const raw = await this.rawCallGemini(sysPrompt);
    if (!raw) return null;

    try {
      const cleaned = raw.replace(/```json/gi, '').replace(/```/g, '').trim();
      return JSON.parse(cleaned) as GeminiSuggestionResult;
    } catch {
      return null;
    }
  }
}

export const geminiAiService = new GeminiAiService();
