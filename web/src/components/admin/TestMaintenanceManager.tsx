import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, 
  CheckCircle2, 
  AlertTriangle, 
  Wrench, 
  Power, 
  Save, 
  Eye, 
  Lock, 
  Unlock, 
  Sparkles, 
  HelpCircle,
  Clock,
  UserCheck
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { siteSettingsService, SiteSettings, DEFAULT_SITE_SETTINGS } from '../../services/siteSettingsService';

export const TestMaintenanceManager: React.FC = () => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();
  const isHi = language === 'hi';

  const [settings, setSettings] = useState<SiteSettings>(siteSettingsService.getSettings());
  const [isSaving, setIsSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [showPreviewModal, setShowPreviewModal] = useState(false);

  useEffect(() => {
    const unsub = siteSettingsService.subscribe((newSettings) => {
      setSettings(newSettings);
    });
    return unsub;
  }, []);

  const handleToggle = async () => {
    setIsSaving(true);
    try {
      const nextMode = !settings.maintenanceMode;
      const updated = await siteSettingsService.toggleMaintenanceMode(
        nextMode,
        currentUser?.fullName || currentUser?.email || 'Super Admin'
      );
      setSettings(updated);
      setSuccessMsg(
        nextMode
          ? (isHi ? '⚠️ टेस्ट व मेंटेनेंस मोड चालू हो गया है! अब आम यूज़र्स का डेटा सुरक्षित रहेगा।' : '⚠️ Test / Maintenance Mode Activated! Public actions are now paused.')
          : (isHi ? '✅ वेबसाइट सामान्य लाइव मोड पर वापस आ गई है। सभी यूज़र्स सामान्य उपयोग कर सकते हैं।' : '✅ Live Mode Restored! Site is fully operational for everyone.')
      );
      setTimeout(() => setSuccessMsg(''), 4500);
    } catch {
      alert(isHi ? 'मोड बदलने में त्रुटि हुई।' : 'Failed to toggle mode.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const updated = await siteSettingsService.updateSettings(settings);
      setSettings(updated);
      setSuccessMsg(isHi ? '💾 मेंटेनेंस मोड सेटिंग्स Cloud Firestore में सुरक्षित हो गईं!' : '💾 Maintenance settings saved to Cloud Firestore!');
      setTimeout(() => setSuccessMsg(''), 4000);
    } catch {
      alert(isHi ? 'सेव करने में त्रुटि हुई।' : 'Failed to save settings.');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white p-6 sm:p-8 rounded-3xl shadow-lg border border-indigo-900/40 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-80 h-80 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-xs font-black uppercase tracking-wider text-amber-400">
              <ShieldAlert className="w-4 h-4" />
              <span>{isHi ? 'सुपर एडमिन डेटा सुरक्षा व सिस्टम शील्ड' : 'Super Admin Data Protection & System Shield'}</span>
            </div>
            <h2 className="text-xl sm:text-3xl font-black mt-1 text-white tracking-tight">
              {isHi ? '🧪 टेस्ट व मेंटेनेंस मोड कंट्रोलर' : '🧪 Test & Maintenance Mode Controller'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1.5 max-w-2xl leading-relaxed">
              {isHi
                ? 'जब आप साइट पर नया फीचर टेस्ट कर रहे हों, तो इसे चालू करें। आम यूज़र्स के लिए सभी बटन क्लिक रुक जाएंगे और उन्हें मेंटेनेंस का संदेश दिखेगा ताकि डेटा क्रैश या करप्ट न हो। आप (सुपर एडमिन) सामान्य रूप से टेस्ट करते रहेंगे।'
                : 'Pause regular user interactions during administrative testing to prevent data corruption. Admins can bypass and test freely while users see a polite maintenance notice.'}
            </p>
          </div>

          <div className="shrink-0 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreviewModal(true)}
              className="flex items-center space-x-1.5 px-3.5 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl text-xs font-bold transition border border-white/20"
            >
              <Eye className="w-4 h-4 text-sky-400" />
              <span>{isHi ? 'यूज़र अनुभव देखें (Preview)' : 'Preview Popup'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Success Notification Alert */}
      {successMsg && (
        <div className="bg-emerald-50 border-2 border-emerald-300 text-emerald-900 px-4 py-3 rounded-2xl text-xs sm:text-sm font-bold flex items-center space-x-2 shadow-sm animate-in fade-in duration-200">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* 2. Master Toggle Switch Card */}
      <div className={`p-6 sm:p-8 rounded-3xl border-2 transition-all duration-300 shadow-md ${
        settings.maintenanceMode
          ? 'bg-amber-50/70 border-amber-400 shadow-amber-100'
          : 'bg-white border-slate-200 shadow-slate-100'
      }`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-start sm:items-center space-x-4">
            <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${
              settings.maintenanceMode ? 'bg-amber-500 text-white animate-pulse' : 'bg-emerald-500 text-white'
            }`}>
              <Power className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black uppercase tracking-wider ${
                  settings.maintenanceMode ? 'bg-amber-200 text-amber-900' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {settings.maintenanceMode 
                    ? (isHi ? '⚠️ टेस्ट / मेंटेनेंस मोड सक्रिय (ON)' : '⚠️ Maintenance Mode ACTIVE')
                    : (isHi ? '✅ वेबसाइट लाइव व सामान्य (OFF)' : '✅ Site LIVE & Operational')
                  }
                </span>
                {settings.lastMaintenanceToggleTime && (
                  <span className="text-[11px] text-slate-500 flex items-center gap-1 font-medium">
                    <Clock className="w-3 h-3" />
                    {new Date(settings.lastMaintenanceToggleTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
              </div>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 mt-1">
                {settings.maintenanceMode
                  ? (isHi ? 'डेटा सुरक्षा शील्ड चालू है — आम यूज़र्स के एक्शन ब्लॉक हैं' : 'Data Protection Shield ON — Public actions paused')
                  : (isHi ? 'वेबसाइट सामान्य मोड में है — सभी यूज़र्स उपयोग कर सकते हैं' : 'Live Mode — All public features & actions active')}
              </h3>
              <p className="text-xs text-slate-600 mt-0.5">
                {settings.maintenanceMode
                  ? (isHi ? 'सुपर एडमिन वेबसाइट को टेस्ट कर सकते हैं, पर किसी सामान्य विज़िटर द्वारा डेटा बदलाव नहीं होगा।' : 'Super Admins can test freely. Visitors cannot modify data or crash workflows.')
                  : (isHi ? 'कामगार व ग्राहक बिना किसी रुकावट के पंजीकरण, लॉगिन व जॉब पोस्ट कर सकते हैं।' : 'Workers and customers can sign up, log in, post jobs, and execute transactions.')}
              </p>
            </div>
          </div>

          <div className="shrink-0 flex items-center">
            <button
              type="button"
              onClick={handleToggle}
              disabled={isSaving}
              className={`w-full sm:w-auto flex items-center justify-center space-x-2 px-6 py-3.5 rounded-2xl font-black text-sm transition transform hover:-translate-y-0.5 shadow-md disabled:opacity-50 cursor-pointer ${
                settings.maintenanceMode
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-amber-600 hover:bg-amber-700 text-white'
              }`}
            >
              <Power className="w-4 h-4" />
              <span>
                {settings.maintenanceMode
                  ? (isHi ? '🟢 टेस्ट मोड बंद करें (वेबसाइट लाइव करें)' : '🟢 Turn OFF Test Mode (Make Live)')
                  : (isHi ? '🔴 टेस्ट / मेंटेनेंस मोड चालू करें' : '🔴 Turn ON Test Mode')}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Configuration & Custom Message Form */}
      <form onSubmit={handleSaveConfig} className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <h3 className="text-base sm:text-lg font-black text-slate-900 flex items-center space-x-2">
            <Wrench className="w-5 h-5 text-blue-600" />
            <span>{isHi ? '⚙️ मेंटेनेंस संदेश व सुरक्षा नियम (Configuration & Rules)' : 'Configuration & Rules'}</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {isHi 
              ? 'जब कोई यूज़र टेस्ट मोड के दौरान किसी बटन पर क्लिक करेगा, तो उसे प्रदर्शित होने वाला संदेश नीचे तय करें।'
              : 'Customize the message that will be shown to users if they click any button during maintenance mode.'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Hindi Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isHi ? 'हिंदी शीर्षक (Hindi Title)' : 'Hindi Title'}
            </label>
            <input
              type="text"
              value={settings.maintenanceTitleHi || ''}
              onChange={(e) => setSettings({ ...settings, maintenanceTitleHi: e.target.value })}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="🛠️ साइट तकनीकी रखरखाव एवं डेटा सुरक्षा मोड में है"
            />
          </div>

          {/* English Title */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isHi ? 'अंग्रेज़ी शीर्षक (English Title)' : 'English Title'}
            </label>
            <input
              type="text"
              value={settings.maintenanceTitleEn || ''}
              onChange={(e) => setSettings({ ...settings, maintenanceTitleEn: e.target.value })}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="🛠️ Site Under Maintenance & Data Protection Mode"
            />
          </div>

          {/* Hindi Message */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isHi ? 'हिंदी विस्तृत संदेश (Hindi Detailed Message)' : 'Hindi Detailed Message'}
            </label>
            <textarea
              rows={3}
              value={settings.maintenanceMessageHi || ''}
              onChange={(e) => setSettings({ ...settings, maintenanceMessageHi: e.target.value })}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
              placeholder="साइट वर्तमान में रखरखाव एवं तकनीकी परीक्षण के अंतर्गत है। डेटा सुरक्षा के लिए सभी क्रियाएं अस्थायी रूप से रोकी गई हैं..."
            />
          </div>

          {/* English Message */}
          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              {isHi ? 'अंग्रेज़ी विस्तृत संदेश (English Detailed Message)' : 'English Detailed Message'}
            </label>
            <textarea
              rows={3}
              value={settings.maintenanceMessageEn || ''}
              onChange={(e) => setSettings({ ...settings, maintenanceMessageEn: e.target.value })}
              className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3.5 py-2 text-xs text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 leading-relaxed"
              placeholder="The site is currently undergoing scheduled maintenance and testing..."
            />
          </div>
        </div>

        {/* Protection Checkboxes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <label className="flex items-start space-x-3 p-3.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition cursor-pointer select-none">
            <input
              type="checkbox"
              checked={settings.allowAdminBypass !== false}
              onChange={(e) => setSettings({ ...settings, allowAdminBypass: e.target.checked })}
              className="w-4 h-4 rounded text-blue-600 accent-blue-600 mt-0.5 cursor-pointer"
            />
            <div>
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <UserCheck className="w-3.5 h-3.5 text-blue-600" />
                <span>{isHi ? '👑 सुपर एडमिन बाईपास (Super Admin Bypass)' : 'Super Admin Bypass'}</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {isHi ? 'सुपर एडमिन टेस्ट मोड में भी सभी बटन दबाकर असली टेस्टिंग कर सकेंगे।' : 'Super admins can test and execute actions normally even during test mode.'}
              </p>
            </div>
          </label>

          <label className="flex items-start space-x-3 p-3.5 rounded-2xl border border-slate-200 bg-slate-50 hover:bg-slate-100 transition cursor-pointer select-none">
            <input
              type="checkbox"
              checked={settings.blockButtonClicks !== false}
              onChange={(e) => setSettings({ ...settings, blockButtonClicks: e.target.checked })}
              className="w-4 h-4 rounded text-blue-600 accent-blue-600 mt-0.5 cursor-pointer"
            />
            <div>
              <div className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-amber-600" />
                <span>{isHi ? '🛑 सभी बटन क्लिक इंटरसेप्ट करें (Block Button Clicks)' : 'Block Button Clicks'}</span>
              </div>
              <p className="text-[11px] text-slate-500 mt-0.5">
                {isHi ? 'आम यूज़र द्वारा किसी भी बटन पर क्लिक करने पर डेटा क्रैश होने से रोकें और पॉपअप दिखाएं।' : 'Intercept all clicks on buttons, forms, and actions to show maintenance popup.'}
              </p>
            </div>
          </label>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-200">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-black px-6 py-2.5 rounded-xl text-xs shadow-md transition transform hover:-translate-y-0.5 disabled:opacity-50 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? (isHi ? 'सहेज रहे हैं...' : 'Saving...') : (isHi ? '💾 सेटिंग्स सेव करें' : '💾 Save Settings')}</span>
          </button>
        </div>
      </form>

      {/* 4. Interactive Simulation Modal Preview */}
      {showPreviewModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto text-2xl shadow-inner">
              🛠️
            </div>

            <div className="text-center">
              <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 bg-amber-100 px-3 py-1 rounded-full border border-amber-300">
                {isHi ? 'रखरखाव एवं तकनीकी परीक्षण' : 'Under Maintenance'}
              </span>
              <h3 className="text-lg sm:text-xl font-black text-slate-900 mt-2">
                {isHi ? (settings.maintenanceTitleHi || 'साइट मेंटेनेंस मोड में है') : (settings.maintenanceTitleEn || 'Site Under Maintenance')}
              </h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                {isHi
                  ? (settings.maintenanceMessageHi || 'साइट वर्तमान में रखरखाव के अंतर्गत है। आपके डेटा की सुरक्षा के लिए सभी गतिविधियां रोकी गई हैं। कृपया कुछ समय बाद प्रयास करें।')
                  : (settings.maintenanceMessageEn || 'Site is under maintenance to protect your data. Please try again after some time.')}
              </p>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowPreviewModal(false)}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl text-xs transition shadow-md cursor-pointer"
              >
                {isHi ? 'ठीक है, समझ गया (OK, Understood)' : 'OK, Understood'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
