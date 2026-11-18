import React, { useState, useEffect } from 'react';
import { 
  Wrench, 
  ShieldAlert, 
  Clock, 
  X, 
  AlertTriangle, 
  Phone, 
  Mail, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { siteSettingsService, SiteSettings } from '../../services/siteSettingsService';
import { SUPER_ADMIN_EMAIL } from '../../../../shared/types/user';

interface MaintenanceGuardProps {
  onNavigateToAdmin?: () => void;
}

export const MaintenanceGuard: React.FC<MaintenanceGuardProps> = ({ onNavigateToAdmin }) => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();
  const isHi = language === 'hi';

  const [settings, setSettings] = useState<SiteSettings>(siteSettingsService.getSettings());
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    const unsub = siteSettingsService.subscribe((newSettings) => {
      setSettings(newSettings);
    });
    return unsub;
  }, []);

  const isSuperAdmin = Boolean(
    currentUser &&
    ((currentUser.email || '').trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() ||
     currentUser.userType === 'SUPER_ADMIN')
  );
  const isDelegatedAdmin = Boolean(
    currentUser &&
    currentUser.userType === 'ADMIN' &&
    currentUser.adminStatus === 'APPROVED'
  );
  const isUserAdmin = Boolean(currentUser && (currentUser.isAdmin || isSuperAdmin || isDelegatedAdmin));

  const shouldBlockClicks = Boolean(
    settings.maintenanceMode && 
    settings.blockButtonClicks && 
    (!isUserAdmin || !settings.allowAdminBypass)
  );

  // Global Click Capture Interceptor to block non-admin actions during Test/Maintenance Mode
  useEffect(() => {
    if (!shouldBlockClicks) return;

    const handleClickCapture = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target) return;

      // Allow clicks inside the maintenance modal or its close button
      if (target.closest('[data-maintenance-allowed="true"]')) {
        return;
      }

      // Check if clicked element is an interactive button, link, or input
      const interactiveEl = target.closest('button, a, input[type="submit"], input[type="button"], [role="button"]');
      if (interactiveEl) {
        e.preventDefault();
        e.stopPropagation();
        e.stopImmediatePropagation();
        setShowModal(true);
      }
    };

    // Use capture phase to intercept before React or DOM event listeners trigger
    window.addEventListener('click', handleClickCapture, true);
    return () => {
      window.removeEventListener('click', handleClickCapture, true);
    };
  }, [shouldBlockClicks]);

  if (!settings.maintenanceMode) {
    return null;
  }

  return (
    <>
      {/* 1. Admin Bypass Floating Bar (Shown to Super Admin when Mode is Active) */}
      {isUserAdmin && settings.allowAdminBypass && (
        <aside 
          aria-label="Super Admin Test Mode Banner"
          data-maintenance-allowed="true"
          className="bg-amber-600 text-white px-3 sm:px-4 py-2 text-xs font-bold shadow-md sticky top-0 z-50 flex items-center justify-between gap-2 border-b border-amber-700"
        >
          <div className="flex items-center space-x-2 truncate">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-white"></span>
            </span>
            <ShieldAlert className="w-4 h-4 shrink-0 text-amber-200" />
            <span className="truncate">
              {isHi
                ? '🧪 टेस्ट व मेंटेनेंस मोड सक्रिय है! (Admin Bypass चालू: आप टेस्ट कर सकते हैं, आम यूज़र्स के क्लिक्स रोके गए हैं)'
                : '🧪 Test & Maintenance Mode Active! (Admin Bypass ON: your actions are enabled, visitor actions paused)'}
            </span>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {onNavigateToAdmin && (
              <button
                type="button"
                onClick={onNavigateToAdmin}
                className="px-2.5 py-1 bg-white text-amber-900 rounded-lg text-[11px] font-black hover:bg-amber-100 transition shadow-2xs flex items-center space-x-1"
              >
                <span>{isHi ? 'मोड बदलें' : 'Manage'}</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </aside>
      )}

      {/* 2. Public Visitor Warning Ribbon (Shown to Regular Users) */}
      {!isUserAdmin && (
        <aside 
          aria-label="Maintenance Mode Notice Ribbon"
          data-maintenance-allowed="true"
          onClick={() => setShowModal(true)}
          className="bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-white px-3 sm:px-4 py-2 text-xs font-semibold shadow-md sticky top-0 z-50 flex items-center justify-center gap-2 cursor-pointer hover:opacity-95 transition"
        >
          <Wrench className="w-4 h-4 animate-bounce shrink-0" />
          <span className="truncate">
            {isHi
              ? '🛠️ साइट तकनीकी रखरखाव एवं परीक्षण मोड में है। नए आवेदन व डेटा परिवर्तन अस्थायी रूप से रोके गए हैं। विवरण देखें →'
              : '🛠️ Site is under scheduled maintenance & testing. Data modifications are temporarily paused. Click for details →'}
          </span>
        </aside>
      )}

      {/* 3. Attractive Interactive Maintenance Modal (Appears upon Button Click) */}
      {showModal && (
        <div 
          data-maintenance-allowed="true"
          className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200"
          role="dialog"
          aria-modal="true"
          aria-labelledby="maintenance-modal-title"
        >
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-amber-200 relative overflow-hidden text-center">
            {/* Top decorative gradient bar */}
            <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600" />

            {/* Close Button */}
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Badge & Icon */}
            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-amber-50 rounded-3xl border-2 border-amber-200 flex items-center justify-center mx-auto mb-4 shadow-inner">
              <Wrench className="w-8 h-8 sm:w-10 sm:h-10 text-amber-600" />
            </div>

            <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold mb-3">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>{isHi ? 'डेटा सुरक्षा एवं मेंटेनेंस शील्ड' : 'Data Protection & Maintenance Shield'}</span>
            </div>

            {/* Title */}
            <h3 id="maintenance-modal-title" className="text-lg sm:text-2xl font-black text-slate-900 mb-2 leading-tight">
              {isHi
                ? (settings.maintenanceTitleHi || '🛠️ साइट तकनीकी रखरखाव में है')
                : (settings.maintenanceTitleEn || '🛠️ Site is Under Maintenance')}
            </h3>

            {/* Message */}
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-6">
              {isHi
                ? (settings.maintenanceMessageHi || 'साइट वर्तमान में रखरखाव एवं तकनीकी परीक्षण के अंतर्गत है। डेटा सुरक्षित रखने के लिए सभी बटन क्लिक्स और संपादन रोके गए हैं। कृपया कुछ समय बाद पुनः प्रयास करें।')
                : (settings.maintenanceMessageEn || 'Site is currently undergoing maintenance and technical testing. Actions are temporarily locked to protect your data. Please try again later.')}
            </p>

            {/* Estimated Completion if provided */}
            {settings.maintenanceEstimatedEndTime && (
              <div className="mb-6 p-3 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-center space-x-2 text-xs font-semibold text-slate-700">
                <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  {isHi ? 'अनुमानित समापन समय:' : 'Estimated Completion:'}{' '}
                  <strong className="text-slate-900">{settings.maintenanceEstimatedEndTime}</strong>
                </span>
              </div>
            )}

            {/* Support Contact Cards */}
            <div className="grid grid-cols-2 gap-2.5 mb-6 text-left">
              <a
                href={`tel:${settings.phone1 || '+919711205119'}`}
                className="p-3 rounded-2xl border border-slate-200 hover:border-blue-400 hover:bg-blue-50/50 transition flex items-center space-x-2 text-xs group"
              >
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-700 flex items-center justify-center shrink-0">
                  <Phone className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <div className="text-[10px] text-slate-400 font-bold">{isHi ? 'हेल्पलाइन' : 'Helpline'}</div>
                  <div className="font-extrabold text-slate-800 truncate">{settings.phone1 || '+91 97112 05119'}</div>
                </div>
              </a>

              <a
                href={`mailto:${settings.email || 'info@lebarbazar.com'}`}
                className="p-3 rounded-2xl border border-slate-200 hover:border-emerald-400 hover:bg-emerald-50/50 transition flex items-center space-x-2 text-xs group"
              >
                <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Mail className="w-4 h-4" />
                </div>
                <div className="truncate">
                  <div className="text-[10px] text-slate-400 font-bold">{isHi ? 'ईमेल सपोर्ट' : 'Email'}</div>
                  <div className="font-extrabold text-slate-800 truncate">{settings.email || 'info@lebarbazar.com'}</div>
                </div>
              </a>
            </div>

            {/* Understood / Close button */}
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="w-full py-3 bg-gradient-to-r from-slate-900 to-indigo-950 hover:from-slate-800 hover:to-indigo-900 text-white font-bold rounded-2xl text-xs sm:text-sm transition shadow-lg"
            >
              {isHi ? 'समझ गया, धन्यवाद (OK)' : 'I Understand, Thank You'}
            </button>
          </div>
        </div>
      )}
    </>
  );
};
