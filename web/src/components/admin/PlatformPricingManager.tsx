import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  Save, 
  RotateCcw, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  Percent, 
  PhoneCall, 
  LogIn,
  Store,
  Users2,
  Building,
  Briefcase
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { systemSettingsService } from '../../services/systemSettingsService';
import { auditService } from '../../services/auditService';
import { PlatformPricingSettings } from '../../../../shared/types/pricingSettings';

export const PlatformPricingManager: React.FC = () => {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [settings, setSettings] = useState<PlatformPricingSettings>(systemSettingsService.getSettings());
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [successMessage, setSuccessMessage] = useState<string>('');

  useEffect(() => {
    const unsub = systemSettingsService.subscribe((s) => {
      setSettings(s);
    });
    return () => unsub();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await systemSettingsService.updateSettings(settings, 'Super Administrator');
      await auditService.logAdminAction(
        'UPDATE_PRICING',
        'SYSTEM',
        'systemSettings/pricing',
        'Platform pricing, OTP charges and commission rates updated by Super Admin',
        'Super Administrator'
      );
      setSuccessMessage(
        isHi 
          ? 'सभी प्लेटफॉर्म शुल्क, कमीशन व दरें Firestore (systemSettings/pricing) में सफलतापूर्वक सुरक्षित कर दी गईं!' 
          : 'All platform fees, commissions and rates successfully updated in Firestore!'
      );
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      alert('Error updating settings: ' + err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = async () => {
    if (confirm(isHi ? 'क्या आप सभी शुल्कों को प्रारंभिक मानक मानों (Defaults) पर रीसेट करना चाहते हैं?' : 'Reset all fee settings to system defaults?')) {
      await systemSettingsService.resetToDefaults('Super Administrator');
      setSuccessMessage(isHi ? 'मानक मान पुनर्स्थापित किए गए!' : 'Settings reset to defaults!');
      setTimeout(() => setSuccessMessage(''), 3000);
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-sky-200 p-6 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
        <div>
          <div className="flex items-center space-x-2">
            <DollarSign className="w-6 h-6 text-emerald-600" />
            <h2 className="text-lg font-black text-slate-900">
              {isHi ? 'प्लेटफॉर्म शुल्क एवं कमीशन मास्टर नियंत्रण' : 'Platform Pricing & Commission Engine'}
            </h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {isHi 
              ? 'कामगार, व्यक्तिगत नियोक्ता, संस्था, ग्रुप लीडर व दुकानदार हेतु सभी शुल्क, OTP व कमीशन दरें (Firestore systemSettings/pricing)'
              : 'Configure job posting fees, commissions, OTP charges and login charges for all user tiers in Firestore.'}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center space-x-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs transition"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isHi ? 'डिफ़ॉल्ट पर रीसेट करें' : 'Reset to Defaults'}</span>
          </button>
          <button
            type="button"
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md transition disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{isSaving ? (isHi ? 'सहेज रहे हैं...' : 'Saving...') : (isHi ? 'दरें सुरक्षित करें' : 'Save Changes')}</span>
          </button>
        </div>
      </div>

      {successMessage && (
        <div className="bg-emerald-50 border border-emerald-300 text-emerald-800 p-3 rounded-xl text-xs font-semibold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* SECTION 1: INDIVIDUAL WORKER */}
        <div className="border border-sky-100 bg-sky-50/50 rounded-xl p-4">
          <h3 className="font-bold text-sm text-blue-950 flex items-center space-x-2 mb-3">
            <span>👷 1. {isHi ? 'व्यक्तिगत कामगार (Individual Worker)' : 'Individual Worker'}</span>
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'पंजीकरण शुल्क (₹):' : 'Reg Fee (₹):'}</label>
              <input
                type="number"
                min={0}
                value={settings.worker.registrationFee}
                onChange={(e) => setSettings({ ...settings, worker: { ...settings.worker, registrationFee: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'काम आवेदन शुल्क (₹):' : 'Job Apply Fee (₹):'}</label>
              <input
                type="number"
                min={0}
                value={settings.worker.jobApplyOrPostFee}
                onChange={(e) => setSettings({ ...settings, worker: { ...settings.worker, jobApplyOrPostFee: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'आवेदन वैधता (दिन):' : 'Validity (Days):'}</label>
              <input
                type="number"
                min={1}
                value={settings.worker.jobFeeValidityDays}
                onChange={(e) => setSettings({ ...settings, worker: { ...settings.worker, jobFeeValidityDays: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'कमीशन दर (%):' : 'Commission (%):'}</label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={settings.worker.commissionPercent}
                onChange={(e) => setSettings({ ...settings, worker: { ...settings.worker, commissionPercent: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'OTP / लॉगिन शुल्क (₹):' : 'OTP / Login (₹):'}</label>
              <div className="flex space-x-1">
                <input
                  type="number"
                  min={0}
                  value={settings.worker.otpCharge}
                  onChange={(e) => setSettings({ ...settings, worker: { ...settings.worker, otpCharge: Number(e.target.value) } })}
                  className="w-1/2 border border-slate-300 rounded-lg p-2 font-bold bg-white text-center"
                  title="OTP Charge"
                />
                <input
                  type="number"
                  min={0}
                  value={settings.worker.websiteLoginCharge}
                  onChange={(e) => setSettings({ ...settings, worker: { ...settings.worker, websiteLoginCharge: Number(e.target.value) } })}
                  className="w-1/2 border border-slate-300 rounded-lg p-2 font-bold bg-white text-center"
                  title="Login Charge"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 2: INDIVIDUAL EMPLOYER */}
        <div className="border border-blue-100 bg-blue-50/50 rounded-xl p-4">
          <h3 className="font-bold text-sm text-blue-950 flex items-center space-x-2 mb-3">
            <span>🏠 2. {isHi ? 'व्यक्तिगत नियोक्ता / गृहस्थ (Individual Employer)' : 'Individual Employer'}</span>
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'पंजीकरण शुल्क (₹):' : 'Reg Fee (₹):'}</label>
              <input
                type="number"
                min={0}
                value={settings.employerIndividual.registrationFee}
                onChange={(e) => setSettings({ ...settings, employerIndividual: { ...settings.employerIndividual, registrationFee: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'कार्य पोस्ट शुल्क (₹):' : 'Job Post Fee (₹):'}</label>
              <input
                type="number"
                min={0}
                value={settings.employerIndividual.jobApplyOrPostFee}
                onChange={(e) => setSettings({ ...settings, employerIndividual: { ...settings.employerIndividual, jobApplyOrPostFee: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'पोस्टिंग वैधता (दिन):' : 'Validity (Days):'}</label>
              <input
                type="number"
                min={1}
                value={settings.employerIndividual.jobFeeValidityDays}
                onChange={(e) => setSettings({ ...settings, employerIndividual: { ...settings.employerIndividual, jobFeeValidityDays: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'कमीशन दर (%):' : 'Commission (%):'}</label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={settings.employerIndividual.commissionPercent}
                onChange={(e) => setSettings({ ...settings, employerIndividual: { ...settings.employerIndividual, commissionPercent: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'OTP / लॉगिन शुल्क (₹):' : 'OTP / Login (₹):'}</label>
              <div className="flex space-x-1">
                <input
                  type="number"
                  min={0}
                  value={settings.employerIndividual.otpCharge}
                  onChange={(e) => setSettings({ ...settings, employerIndividual: { ...settings.employerIndividual, otpCharge: Number(e.target.value) } })}
                  className="w-1/2 border border-slate-300 rounded-lg p-2 font-bold bg-white text-center"
                />
                <input
                  type="number"
                  min={0}
                  value={settings.employerIndividual.websiteLoginCharge}
                  onChange={(e) => setSettings({ ...settings, employerIndividual: { ...settings.employerIndividual, websiteLoginCharge: Number(e.target.value) } })}
                  className="w-1/2 border border-slate-300 rounded-lg p-2 font-bold bg-white text-center"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 3: EMPLOYER ORGANISATION */}
        <div className="border border-indigo-100 bg-indigo-50/50 rounded-xl p-4">
          <h3 className="font-bold text-sm text-indigo-950 flex items-center space-x-2 mb-3">
            <span>🏢 3. {isHi ? 'संस्था / कंपनी नियोक्ता (Company / Organisation)' : 'Enterprise / Organisation'}</span>
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'एकमुश्त पंजीकरण शुल्क (₹):' : 'One-time Reg Fee (₹):'}</label>
              <input
                type="number"
                min={0}
                value={settings.employerOrganisation.registrationFee}
                onChange={(e) => setSettings({ ...settings, employerOrganisation: { ...settings.employerOrganisation, registrationFee: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'प्रति कामगार पोस्ट शुल्क (₹):' : 'Fee / Worker (₹):'}</label>
              <input
                type="number"
                min={0}
                value={settings.employerOrganisation.jobApplyOrPostFee}
                onChange={(e) => setSettings({ ...settings, employerOrganisation: { ...settings.employerOrganisation, jobApplyOrPostFee: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'वैधता अवधि (दिन):' : 'Validity (Days):'}</label>
              <input
                type="number"
                min={1}
                value={settings.employerOrganisation.jobFeeValidityDays}
                onChange={(e) => setSettings({ ...settings, employerOrganisation: { ...settings.employerOrganisation, jobFeeValidityDays: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'कमीशन दर (%):' : 'Commission (%):'}</label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={settings.employerOrganisation.commissionPercent}
                onChange={(e) => setSettings({ ...settings, employerOrganisation: { ...settings.employerOrganisation, commissionPercent: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'OTP / लॉगिन शुल्क (₹):' : 'OTP / Login (₹):'}</label>
              <div className="flex space-x-1">
                <input
                  type="number"
                  min={0}
                  value={settings.employerOrganisation.otpCharge}
                  onChange={(e) => setSettings({ ...settings, employerOrganisation: { ...settings.employerOrganisation, otpCharge: Number(e.target.value) } })}
                  className="w-1/2 border border-slate-300 rounded-lg p-2 font-bold bg-white text-center"
                />
                <input
                  type="number"
                  min={0}
                  value={settings.employerOrganisation.websiteLoginCharge}
                  onChange={(e) => setSettings({ ...settings, employerOrganisation: { ...settings.employerOrganisation, websiteLoginCharge: Number(e.target.value) } })}
                  className="w-1/2 border border-slate-300 rounded-lg p-2 font-bold bg-white text-center"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 4: LB GROUP LEADER */}
        <div className="border border-amber-100 bg-amber-50/50 rounded-xl p-4">
          <h3 className="font-bold text-sm text-amber-950 flex items-center space-x-2 mb-3">
            <span>👥 4. {isHi ? 'लेबर बाजार ग्रुप लीडर (2 से 20 कामगार)' : 'LB Group Leader (2 to 20 Workers)'}</span>
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'पंजीकरण शुल्क (₹):' : 'Reg Fee (₹):'}</label>
              <input
                type="number"
                min={0}
                value={settings.groupLeader.registrationFee}
                onChange={(e) => setSettings({ ...settings, groupLeader: { ...settings.groupLeader, registrationFee: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'आवेदन शुल्क प्रति कामगार (₹):' : 'Fee / Worker (₹):'}</label>
              <input
                type="number"
                min={0}
                value={settings.groupLeader.jobApplyOrPostFee}
                onChange={(e) => setSettings({ ...settings, groupLeader: { ...settings.groupLeader, jobApplyOrPostFee: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'आवेदन वैधता (दिन):' : 'Validity (Days):'}</label>
              <input
                type="number"
                min={1}
                value={settings.groupLeader.jobFeeValidityDays}
                onChange={(e) => setSettings({ ...settings, groupLeader: { ...settings.groupLeader, jobFeeValidityDays: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'कमीशन दर (%):' : 'Commission (%):'}</label>
              <input
                type="number"
                step="0.1"
                min={0}
                value={settings.groupLeader.commissionPercent}
                onChange={(e) => setSettings({ ...settings, groupLeader: { ...settings.groupLeader, commissionPercent: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'OTP / लॉगिन शुल्क (₹):' : 'OTP / Login (₹):'}</label>
              <div className="flex space-x-1">
                <input
                  type="number"
                  min={0}
                  value={settings.groupLeader.otpCharge}
                  onChange={(e) => setSettings({ ...settings, groupLeader: { ...settings.groupLeader, otpCharge: Number(e.target.value) } })}
                  className="w-1/2 border border-slate-300 rounded-lg p-2 font-bold bg-white text-center"
                />
                <input
                  type="number"
                  min={0}
                  value={settings.groupLeader.websiteLoginCharge}
                  onChange={(e) => setSettings({ ...settings, groupLeader: { ...settings.groupLeader, websiteLoginCharge: Number(e.target.value) } })}
                  className="w-1/2 border border-slate-300 rounded-lg p-2 font-bold bg-white text-center"
                />
              </div>
            </div>
          </div>
        </div>

        {/* SECTION 5: LB SHOPKEEPER */}
        <div className="border border-emerald-100 bg-emerald-50/50 rounded-xl p-4">
          <h3 className="font-bold text-sm text-emerald-950 flex items-center space-x-2 mb-3">
            <span>🏪 5. {isHi ? 'लेबर बाजार शॉपकीपर (दुकानदार / मर्चेंट)' : 'LB Shopkeeper / Merchant'}</span>
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'वार्षिक पंजीकरण शुल्क (₹/वर्ष):' : 'Annual Reg Fee (₹):'}</label>
              <input
                type="number"
                min={0}
                value={settings.shopkeeper.registrationFee}
                onChange={(e) => setSettings({ ...settings, shopkeeper: { ...settings.shopkeeper, registrationFee: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'कामगार लॉगिन कमीशन देय (₹):' : 'Login Comm. Payable (₹):'}</label>
              <input
                type="number"
                step="0.5"
                min={0}
                value={settings.shopkeeper.loginCommissionPayable || 2}
                onChange={(e) => setSettings({ ...settings, shopkeeper: { ...settings.shopkeeper, loginCommissionPayable: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-black text-emerald-800 bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'OTP शुल्क (₹):' : 'OTP Charge (₹):'}</label>
              <input
                type="number"
                min={0}
                value={settings.shopkeeper.otpCharge}
                onChange={(e) => setSettings({ ...settings, shopkeeper: { ...settings.shopkeeper, otpCharge: Number(e.target.value) } })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">{isHi ? 'वैधानिक GST (%):' : 'Statutory GST (%):'}</label>
              <input
                type="number"
                min={0}
                value={settings.taxGstPercent}
                onChange={(e) => setSettings({ ...settings, taxGstPercent: Number(e.target.value) })}
                className="w-full border border-slate-300 rounded-lg p-2 font-bold bg-white"
              />
            </div>
          </div>
        </div>

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center space-x-2 px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-black rounded-xl text-xs shadow-md transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? (isHi ? 'सहेज रहे हैं...' : 'Saving...') : (isHi ? 'सभी दरें सुरक्षित करें (Firestore)' : 'Save All Settings (Firestore)')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

