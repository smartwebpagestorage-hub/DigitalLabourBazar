import React from 'react';
import { 
  Phone, 
  Mail, 
  MapPin, 
  Globe, 
  UserCheck, 
  Zap, 
  ShieldCheck, 
  Headphones,
  ExternalLink
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';

export const Footer: React.FC = () => {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  return (
    <footer className="mt-12 w-full max-w-full overflow-hidden">
      {/* ========================================================================= */}
      {/* 1. PRE-FOOTER TRUST STRIP (Exact Match to Image 5) */}
      {/* ========================================================================= */}
      <div className="bg-slate-950 text-white py-3.5 px-3 sm:px-6 text-xs font-semibold border-b border-slate-800 w-full max-w-full overflow-hidden">
        <div className="w-full max-w-full flex flex-wrap items-center justify-around gap-3 sm:gap-4 text-center">
          <div className="flex items-center space-x-2">
            <Globe className="w-4 h-4 text-sky-400" />
            <span>पूरे भारत में सेवा</span>
          </div>

          <div className="flex items-center space-x-2">
            <UserCheck className="w-4 h-4 text-emerald-400" />
            <span>सुपर रजिस्ट्रेशन</span>
          </div>

          <div className="flex items-center space-x-2">
            <Zap className="w-4 h-4 text-amber-400" />
            <span>तेज Matching</span>
          </div>

          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-4 h-4 text-blue-400" />
            <span>सुरक्षित लेन-देन</span>
          </div>

          <div className="flex items-center space-x-2">
            <Headphones className="w-4 h-4 text-orange-400" />
            <span>24x7 सहायता</span>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. ROYAL BLUE MASTER FOOTER (Exact Match to Image 5) */}
      {/* ========================================================================= */}
      <div className="bg-blue-600 text-white py-10 sm:py-12 px-3 sm:px-6 lg:px-8 w-full max-w-full overflow-hidden">
        <div className="w-full max-w-full grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-12">
          {/* Column 1: Logo & Mission Statement */}
          <div className="space-y-4">
            {/* White Logo Card */}
            <div className="bg-white px-3.5 py-2.5 rounded-2xl inline-flex items-center space-x-3 shadow-md">
              <img 
                src="/logo.png" 
                alt="Digital Labour Bazar Emblem" 
                className="h-10 sm:h-11 w-auto object-contain"
              />
              <div className="flex flex-col leading-none">
                <span className="text-[10px] font-black text-blue-800 uppercase tracking-widest">DIGITAL</span>
                <span className="text-base font-black text-slate-950">LABOUR BAZAR</span>
              </div>
            </div>

            <p className="text-xs text-blue-50 leading-relaxed font-medium">
              भारत का डिजिटल कामगार चौक — कामगारों, ठेकेदारों और नियोक्ताओं को जोड़ता है।
            </p>
            <p className="text-xs text-blue-100/90 leading-relaxed">
              India's digital labour chowk — connecting workers and employers.
            </p>

            <div className="text-sm font-black text-emerald-300 pt-1">
              बाधाएं तोड़ो, लोगों को जोड़ो
            </div>
          </div>

          {/* Column 2: Contact Information */}
          <div className="space-y-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-white border-b border-blue-500 pb-2">
              संपर्क / CONTACT
            </h3>

            <div className="space-y-2 text-xs text-blue-50">
              <div className="flex items-center space-x-2.5">
                <Phone className="w-4 h-4 text-emerald-300 shrink-0" />
                <a href="tel:+919711205119" className="hover:text-white font-mono font-bold">
                  +91 97112 05119
                </a>
              </div>

              <div className="flex items-center space-x-2.5">
                <Phone className="w-4 h-4 text-emerald-300 shrink-0" />
                <a href="tel:+919968633088" className="hover:text-white font-mono font-bold">
                  +91 99686 33088
                </a>
              </div>

              <div className="flex items-center space-x-2.5">
                <Mail className="w-4 h-4 text-sky-200 shrink-0" />
                <a href="mailto:info@lebarbazar.com" className="hover:text-white font-medium">
                  info@lebarbazar.com
                </a>
              </div>

              <div className="flex items-center space-x-2.5">
                <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
                <span>भारत — सभी राज्यों में सेवा</span>
              </div>
            </div>
          </div>

          {/* Column 3: Quick Links & Socials */}
          <div className="space-y-3">
            <h3 className="text-sm font-black uppercase tracking-wider text-white border-b border-blue-500 pb-2">
              त्वरित लिंक / QUICK LINKS
            </h3>

            <ul className="space-y-1.5 text-xs text-blue-50">
              <li>
                <span className="hover:text-white cursor-pointer">कामगार श्रेणियाँ</span>
              </li>
              <li>
                <span className="hover:text-white cursor-pointer">कामगार पंजीकरण</span>
              </li>
              <li>
                <span className="hover:text-white cursor-pointer">नियोक्ता पंजीकरण</span>
              </li>
              <li>
                <span className="hover:text-white cursor-pointer">हमारे बारे में</span>
              </li>
              <li>
                <span className="hover:text-white cursor-pointer">संपर्क करें</span>
              </li>
            </ul>

            {/* Social Icons */}
            <div className="flex items-center space-x-2.5 pt-3">
              <a href="#" className="w-8 h-8 rounded-full bg-blue-700/80 hover:bg-blue-800 flex items-center justify-center text-xs transition">
                f
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-blue-700/80 hover:bg-blue-800 flex items-center justify-center text-xs transition">
                𝕏
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-blue-700/80 hover:bg-blue-800 flex items-center justify-center text-xs transition">
                📷
              </a>
              <a href="https://wa.me/919711205119" className="w-8 h-8 rounded-full bg-blue-700/80 hover:bg-blue-800 flex items-center justify-center text-xs transition">
                💬
              </a>
              <a href="#" className="w-8 h-8 rounded-full bg-blue-700/80 hover:bg-blue-800 flex items-center justify-center text-xs transition">
                ▶
              </a>
            </div>
          </div>
        </div>

        {/* Bottom copyright line */}
        <div className="w-full px-2 sm:px-6 lg:px-8 xl:px-12 2xl:px-16 mt-10 pt-4 border-t border-blue-500/60 text-center text-xs text-blue-200">
          © 2026 Digital Labour Bazar. All rights reserved.
        </div>
      </div>
    </footer>
  );
};
