import React, { useState } from 'react';
import { 
  X, 
  Phone, 
  Mail, 
  Lock, 
  ArrowRight, 
  UserPlus,
  ShieldCheck,
  CheckCircle2,
  KeyRound,
  ArrowLeft,
  Send,
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { isValidIndianMobile, isValidPassword } from '../../../../shared/utils/validators';
import { phoneAuthService } from '../../services/phoneAuthService';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRegister: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose, onOpenRegister }) => {
  const { language, t } = useLanguage();
  const { 
    loginWithEmailPassword, 
    loginWithPhoneOtp, 
    sendPasswordResetLink, 
    checkMobileExists,
    resetPasswordWithMobileOtp,
    sendEmailOtp, 
    loginWithEmailOtp 
  } = useAuth();

  const [activeTab, setActiveTab] = useState<'phone' | 'email' | 'email_otp' | 'forgot_password'>('email');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [otp, setOtp] = useState<string>('');
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');

  // Email OTP State (Especially for Super Admin & Admin)
  const [emailForOtp, setEmailForOtp] = useState<string>('');
  const [emailOtpVal, setEmailOtpVal] = useState<string>('');
  const [emailOtpSent, setEmailOtpSent] = useState<boolean>(false);
  const [generatedOtp, setGeneratedOtp] = useState<string>('');
  
  // Forgot Password State (Supports both Mobile SMS OTP and Email Link)
  const [forgotMode, setForgotMode] = useState<'mobile' | 'email'>('mobile');
  const [forgotMobile, setForgotMobile] = useState<string>('');
  const [forgotOtp, setForgotOtp] = useState<string>('');
  const [forgotOtpSent, setForgotOtpSent] = useState<boolean>(false);
  const [forgotNewPass, setForgotNewPass] = useState<string>('');
  const [forgotConfirmPass, setForgotConfirmPass] = useState<string>('');
  const [forgotEmail, setForgotEmail] = useState<string>('');
  const [resetSuccessMsg, setResetSuccessMsg] = useState<string>('');
  const [phoneSuccessMsg, setPhoneSuccessMsg] = useState<string>('');

  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleEmailOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!emailOtpSent) {
      if (!emailForOtp || !emailForOtp.includes('@')) {
        setError(language === 'hi' ? 'कृपया एक मान्य ईमेल पता दर्ज करें' : 'Please enter a valid email address');
        return;
      }
      setLoading(true);
      try {
        const code = await sendEmailOtp(emailForOtp);
        setGeneratedOtp(code);
        setEmailOtpSent(true);
        alert(
          language === 'hi'
            ? `📩 ईमेल OTP भेजा गया!\nप्राप्तकर्ता: ${emailForOtp}\n\nआपका 6-अंकों का सत्यापन कोड है: ${code}`
            : `Email OTP dispatched to ${emailForOtp}\nVerification Code: ${code}`
        );
      } catch (err: any) {
        setError(err.message || 'Failed to dispatch email OTP');
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(true);
      try {
        await loginWithEmailOtp(emailForOtp, emailOtpVal, generatedOtp);
        onClose();
      } catch (err: any) {
        setError(err.message || 'OTP verification failed');
      } finally {
        setLoading(false);
      }
    }
  };

  const handlePhoneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setPhoneSuccessMsg('');

    if (!otpSent) {
      const cleanDigits = phoneNumber.replace(/\D/g, '');
      if (!isValidIndianMobile(cleanDigits)) {
        setError(t('errPhoneInvalid'));
        return;
      }
      setLoading(true);
      try {
        await phoneAuthService.sendRealOtp(cleanDigits);
        setOtpSent(true);
        setPhoneSuccessMsg(
          language === 'hi'
            ? `OTP आपके मोबाइल नंबर +91 ${cleanDigits} पर SMS द्वारा भेज दिया गया है।`
            : `OTP sent via SMS to your mobile number +91 ${cleanDigits}`
        );
      } catch (err: any) {
        setError(err.message || (language === 'hi' ? 'SMS भेजने में असमर्थ। कृपया पुनः प्रयास करें।' : 'Could not send SMS. Please try again.'));
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(true);
      try {
        await phoneAuthService.verifyOtp(otp);
        await loginWithPhoneOtp(phoneNumber, otp);
        onClose();
      } catch (err: any) {
        setError(language === 'hi' ? 'गलत OTP कोड दर्ज किया गया है। कृपया पुनः प्रयास करें।' : (err.message || 'OTP verification failed'));
      } finally {
        setLoading(false);
      }
    }
  };

  const handleForgotMobileSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetSuccessMsg('');
    const cleanDigits = forgotMobile.replace(/\D/g, '');
    if (!isValidIndianMobile(cleanDigits)) {
      setError(language === 'hi' ? 'कृपया 10-अंकों का मान्य भारतीय मोबाइल नंबर दर्ज करें।' : 'Please enter a valid 10-digit mobile number.');
      return;
    }

    setLoading(true);
    try {
      const exists = await checkMobileExists(cleanDigits);
      if (!exists) {
        throw new Error(
          language === 'hi'
            ? `इस मोबाइल नंबर (+91 ${cleanDigits}) के साथ कोई पंजीकृत खाता नहीं मिला। कृपया सही नंबर दर्ज करें या नया खाता बनाएं।`
            : `No registered account found for this mobile number (+91 ${cleanDigits}).`
        );
      }

      await phoneAuthService.sendRealOtp(cleanDigits);
      setForgotOtpSent(true);
      setResetSuccessMsg(
        language === 'hi'
          ? `✓ आपके मोबाइल नंबर +91 ${cleanDigits} पर 6-अंकों का SMS OTP भेज दिया गया है।`
          : `✓ 6-digit SMS OTP sent to +91 ${cleanDigits}`
      );
    } catch (err: any) {
      setError(err.message || (language === 'hi' ? 'SMS भेजने में असमर्थ। कृपया पुनः प्रयास करें।' : 'Failed to send SMS OTP'));
    } finally {
      setLoading(false);
    }
  };

  const handleForgotMobileResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetSuccessMsg('');

    const cleanOtp = forgotOtp.replace(/\D/g, '');
    if (cleanOtp.length !== 6) {
      setError(language === 'hi' ? 'कृपया मोबाइल पर प्राप्त 6-अंकों का सही OTP दर्ज करें।' : 'Please enter 6-digit OTP code.');
      return;
    }
    if (!forgotNewPass || forgotNewPass.length < 6) {
      setError(language === 'hi' ? 'नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।' : 'New password must be at least 6 characters.');
      return;
    }
    if (forgotNewPass !== forgotConfirmPass) {
      setError(language === 'hi' ? 'दोनों पासवर्ड मेल नहीं खाते हैं। कृपया दोनों में एक समान पासवर्ड दर्ज करें।' : 'Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await resetPasswordWithMobileOtp(forgotMobile, cleanOtp, forgotNewPass);
      setResetSuccessMsg(
        language === 'hi'
          ? '✓ आपका नया पासवर्ड सफलतापूर्वक सेट हो गया है और आप लॉगिन हो चुके हैं!'
          : '✓ Password reset successfully! You are now logged in.'
      );
      setTimeout(() => {
        onClose();
      }, 1500);
    } catch (err: any) {
      setError(err.message || (language === 'hi' ? 'पासवर्ड रीसेट विफल रहा।' : 'Password reset failed.'));
    } finally {
      setLoading(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !isValidPassword(password)) {
      setError(
        language === 'hi' 
          ? 'कृपया सही ईमेल और पासवर्ड (कम से कम 6 अक्षर) भरें' 
          : 'Please enter valid email and password (minimum 6 characters)'
      );
      return;
    }

    setLoading(true);
    try {
      await loginWithEmailPassword(email, password);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResetSuccessMsg('');

    if (!forgotEmail || !forgotEmail.includes('@')) {
      setError(
        language === 'hi'
          ? 'कृपया एक मान्य ईमेल पता दर्ज करें।'
          : 'Please enter a valid email address.'
      );
      return;
    }

    setLoading(true);
    try {
      await sendPasswordResetLink(forgotEmail);
      setResetSuccessMsg(
        language === 'hi'
          ? `पासवर्ड रीसेट लिंक आपके ईमेल (${forgotEmail}) पर भेज दिया गया है! कृपया अपना इनबॉक्स और स्पैम फ़ोल्डर देखें और उस लिंक पर क्लिक करके नया पासवर्ड बनाएं।`
          : `Password reset link sent to ${forgotEmail}! Please check your email inbox and spam folder to create a new password.`
      );
    } catch (err: any) {
      setError(err.message || 'Failed to send reset link');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden my-auto border border-slate-200">
        {/* Header */}
        <div className="bg-sky-900 text-white px-6 py-4 flex items-center justify-between border-b border-sky-800">
          <div>
            <h3 className="font-bold text-lg text-white">
              {activeTab === 'forgot_password'
                ? (language === 'hi' ? 'पासवर्ड रीसेट करें • Labour Bazar' : 'Reset Password • Labour Bazar')
                : `${t('btnLogin')} • Labour Bazar`}
            </h3>
            <p className="text-xs text-sky-200">
              {activeTab === 'forgot_password'
                ? (language === 'hi' ? 'ईमेल द्वारा नया पासवर्ड बनाने का सुरक्षित लिंक प्राप्त करें' : 'Receive a secure link to create a new password')
                : (language === 'hi' ? 'अपने खाते में सुरक्षित प्रवेश करें' : 'Sign in securely with Firebase Auth')}
            </p>
          </div>
          <button 
            onClick={onClose}
            className="text-sky-300 hover:text-white p-1 rounded-lg hover:bg-sky-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab selection (Hidden during forgot password) */}
        {activeTab !== 'forgot_password' && (
          <div className="flex border-b border-slate-200 text-xs font-semibold bg-sky-50/60">
            <button
              type="button"
              onClick={() => { setActiveTab('email'); setError(''); }}
              className={`flex-1 py-3 text-center flex items-center justify-center space-x-1 transition ${
                activeTab === 'email'
                  ? 'border-b-2 border-blue-600 text-blue-900 bg-white font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Mail className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'पासवर्ड लॉगिन' : 'Password'}</span>
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab('phone'); setError(''); }}
              className={`flex-1 py-3 text-center flex items-center justify-center space-x-1 transition ${
                activeTab === 'phone'
                  ? 'border-b-2 border-blue-600 text-blue-900 bg-white font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? 'मोबाइल OTP' : 'Phone OTP'}</span>
            </button>

            <button
              type="button"
              onClick={() => { setActiveTab('email_otp'); setError(''); }}
              className={`flex-1 py-3 text-center flex items-center justify-center space-x-1 transition ${
                activeTab === 'email_otp'
                  ? 'border-b-2 border-blue-600 text-blue-900 bg-white font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Send className="w-3.5 h-3.5 text-amber-600" />
              <span>{language === 'hi' ? 'ईमेल OTP' : 'Email OTP'}</span>
            </button>
          </div>
        )}

        {/* Body */}
        <div className="p-6">
          {error && (
            <div className="mb-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-xs font-medium flex items-start space-x-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div className="flex-1">{error}</div>
            </div>
          )}

          {resetSuccessMsg && (
            <div className="mb-4 p-3.5 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-medium flex items-start space-x-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              <div className="flex-1 leading-relaxed">{resetSuccessMsg}</div>
            </div>
          )}

          {/* TAB 1: EMAIL & PASSWORD (REAL FIREBASE AUTH) */}
          {activeTab === 'email' && (
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'ईमेल या 10-अंकों का मोबाइल नंबर' : 'Email Address or Mobile Number'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="text"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com या 9876543210"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-semibold text-slate-700">
                    {t('password')}
                  </label>
                  {/* Forgot Password Trigger Link */}
                  <button
                    type="button"
                    onClick={() => {
                      if (email.includes('@')) {
                        setForgotEmail(email);
                        setForgotMode('email');
                      } else if (email.replace(/\D/g, '').length === 10) {
                        setForgotMobile(email.replace(/\D/g, ''));
                        setForgotMode('mobile');
                      }
                      setActiveTab('forgot_password');
                      setError('');
                      setResetSuccessMsg('');
                    }}
                    className="text-xs font-semibold text-blue-600 hover:text-blue-800 hover:underline transition"
                  >
                    {language === 'hi' ? 'पासवर्ड भूल गए?' : 'Forgot Password?'}
                  </button>
                </div>

                <div className="relative">
                  <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center space-x-1.5 shadow-sm shadow-blue-500/25"
              >
                <span>{loading ? (language === 'hi' ? 'प्रतीक्षा करें...' : 'Logging in...') : t('btnLogin')}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </form>
          )}

          {/* TAB 3: EMAIL OTP (SUPER ADMIN & USER) */}
          {activeTab === 'email_otp' && (
            <form onSubmit={handleEmailOtpSubmit} className="space-y-4">
              <div className="bg-amber-50/70 border border-amber-300/80 rounded-xl p-3 text-xs text-amber-950 font-medium">
                <div className="flex items-center space-x-1.5 font-bold mb-1">
                  <span className="text-base">👑</span>
                  <span>{language === 'hi' ? 'सुपर एडमिन / ईमेल OTP लॉगिन' : 'Super Admin / Email OTP Login'}</span>
                </div>
                <p className="text-[11px] text-amber-900 leading-relaxed">
                  {language === 'hi' 
                    ? 'बिना पासवर्ड के सीधे ईमेल पर 6-अंकों का OTP प्राप्त कर सुरक्षित लॉगिन करें।' 
                    : 'Sign in passwordless using a 6-digit OTP sent to your email.'}
                </p>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'पंजीकृत ईमेल पता (Registered Email):' : 'Registered Email Address:'}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                  <input
                    type="email"
                    required
                    disabled={emailOtpSent}
                    value={emailForOtp}
                    onChange={(e) => setEmailForOtp(e.target.value)}
                    placeholder="smart.webpage.storage@gmail.com"
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                  />
                </div>
              </div>

              {emailOtpSent && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'hi' ? 'ईमेल में प्राप्त 6-अंकों का OTP कोड दर्ज करें:' : 'Enter 6-digit Email OTP:'}
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    required
                    value={emailOtpVal}
                    onChange={(e) => setEmailOtpVal(e.target.value.replace(/\D/g, ''))}
                    placeholder="123456"
                    className="w-full px-3 py-2 text-sm border-2 border-amber-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono tracking-widest text-center text-lg font-bold bg-amber-50/40"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center space-x-1.5 shadow-sm shadow-blue-500/25 cursor-pointer"
              >
                <span>
                  {loading
                    ? (language === 'hi' ? 'प्रतीक्षा करें...' : 'Please wait...')
                    : emailOtpSent
                    ? (language === 'hi' ? 'सत्यापित करें व लॉगिन करें' : 'Verify & Login')
                    : (language === 'hi' ? 'ईमेल पर OTP भेजें' : 'Send Email OTP')}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              {emailOtpSent && (
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => { setEmailOtpSent(false); setEmailOtpVal(''); }}
                    className="text-xs text-blue-700 hover:underline font-bold"
                  >
                    {language === 'hi' ? 'ईमेल बदलें / पुनः भेजें' : 'Change email / resend'}
                  </button>
                </div>
              )}
            </form>
          )}

          {/* TAB 2: FORGOT PASSWORD (EMAIL RESET LINK OR REAL MOBILE SMS OTP) */}
          {activeTab === 'forgot_password' && (
            <div className="space-y-4">
              <div className="p-3 bg-sky-50 rounded-xl border border-sky-200 text-xs text-sky-900 leading-relaxed">
                <div className="font-bold mb-1 flex items-center space-x-1.5 text-blue-900">
                  <KeyRound className="w-4 h-4 text-blue-600" />
                  <span>{language === 'hi' ? 'पासवर्ड रीसेट सहायता' : 'Password Reset Assistance'}</span>
                </div>
                <p>
                  {language === 'hi'
                    ? 'आप अपना पासवर्ड दो आसान तरीकों से रीसेट कर सकते हैं: अपने पंजीकृत मोबाइल नंबर पर SMS OTP मंगाकर अथवा ईमेल पर सुरक्षित पासवर्ड रीसेट लिंक भेजकर।'
                    : 'Reset your password using either Mobile SMS OTP or a secure password reset link sent to your registered email.'}
                </p>
              </div>

              {/* Mode Switcher Tabs */}
              <div className="flex border border-slate-200 rounded-xl p-1 bg-slate-100 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode('mobile');
                    setError('');
                    setResetSuccessMsg('');
                  }}
                  className={`flex-1 py-2 text-center rounded-lg flex items-center justify-center space-x-1.5 transition ${
                    forgotMode === 'mobile'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? '📱 मोबाइल OTP द्वारा' : '📱 Mobile SMS OTP'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setForgotMode('email');
                    setError('');
                    setResetSuccessMsg('');
                  }}
                  className={`flex-1 py-2 text-center rounded-lg flex items-center justify-center space-x-1.5 transition ${
                    forgotMode === 'email'
                      ? 'bg-blue-600 text-white shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Mail className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? '📧 ईमेल लिंक द्वारा' : '📧 Email Link'}</span>
                </button>
              </div>

              {/* SUB-MODE 1: MOBILE SMS OTP PASSWORD RESET */}
              {forgotMode === 'mobile' && (
                <div>
                  {!forgotOtpSent ? (
                    <form onSubmit={handleForgotMobileSendOtp} className="space-y-4">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {language === 'hi' ? 'पंजीकृत 10-अंकों का मोबाइल नंबर' : 'Registered 10-Digit Mobile Number'}
                        </label>
                        <div className="relative">
                          <div className="absolute left-3 top-2.5 text-sm font-semibold text-slate-500">
                            +91
                          </div>
                          <input
                            type="tel"
                            maxLength={10}
                            required
                            value={forgotMobile}
                            onChange={(e) => setForgotMobile(e.target.value.replace(/\D/g, ''))}
                            placeholder="9876543210"
                            className="w-full pl-12 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center space-x-1.5 shadow-sm shadow-blue-500/25 cursor-pointer"
                      >
                        <Send className="w-3.5 h-3.5" />
                        <span>{loading ? (language === 'hi' ? 'OTP भेजा जा रहा है...' : 'Sending SMS OTP...') : (language === 'hi' ? 'मोबाइल पर OTP भेजें' : 'Send OTP to Mobile')}</span>
                      </button>
                    </form>
                  ) : (
                    <form onSubmit={handleForgotMobileResetPassword} className="space-y-3.5">
                      <div className="p-2.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-800 flex items-center justify-between">
                        <span className="font-semibold">+91 {forgotMobile} पर SMS भेजा गया</span>
                        <button
                          type="button"
                          onClick={() => {
                            setForgotOtpSent(false);
                            setForgotOtp('');
                            setError('');
                          }}
                          className="text-blue-700 hover:underline font-bold text-[11px]"
                        >
                          {language === 'hi' ? 'नंबर बदलें' : 'Change'}
                        </button>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {language === 'hi' ? 'मोबाइल पर आया 6-अंकों का OTP कोड दर्ज करें:' : 'Enter 6-Digit SMS OTP:'}
                        </label>
                        <input
                          type="text"
                          maxLength={6}
                          required
                          value={forgotOtp}
                          onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, ''))}
                          placeholder="••••••"
                          className="w-full px-3 py-2 text-sm border-2 border-blue-400 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono tracking-widest text-center text-lg font-bold"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {language === 'hi' ? 'नया पासवर्ड (कम से कम 6 अक्षर):' : 'New Password (min 6 chars):'}
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                          <input
                            type="password"
                            required
                            minLength={6}
                            value={forgotNewPass}
                            onChange={(e) => setForgotNewPass(e.target.value)}
                            placeholder="••••••••"
                            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {language === 'hi' ? 'नए पासवर्ड की पुष्टि करें:' : 'Confirm New Password:'}
                        </label>
                        <div className="relative">
                          <Lock className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                          <input
                            type="password"
                            required
                            minLength={6}
                            value={forgotConfirmPass}
                            onChange={(e) => setForgotConfirmPass(e.target.value)}
                            placeholder="••••••••"
                            className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center space-x-1.5 shadow-sm shadow-emerald-500/25 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{loading ? (language === 'hi' ? 'सत्यापित हो रहा है...' : 'Verifying...') : (language === 'hi' ? 'पासवर्ड रीसेट करें व लॉगिन करें' : 'Reset Password & Sign In')}</span>
                      </button>
                    </form>
                  )}
                </div>
              )}

              {/* SUB-MODE 2: EMAIL RESET LINK */}
              {forgotMode === 'email' && (
                <form onSubmit={handleForgotPasswordSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {language === 'hi' ? 'पंजीकृत ईमेल पता (Registered Email)' : 'Your Registered Email'}
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
                      <input
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="name@example.com"
                        className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center space-x-1.5 shadow-sm shadow-blue-500/25 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{loading ? (language === 'hi' ? 'लिंक भेजा जा रहा है...' : 'Sending link...') : (language === 'hi' ? 'ईमेल पर रीसेट लिंक भेजें' : 'Send Reset Link via Email')}</span>
                  </button>
                </form>
              )}

              {/* Back to Login Button */}
              <div className="pt-2 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab('email');
                    setError('');
                    setResetSuccessMsg('');
                  }}
                  className="inline-flex items-center space-x-1 text-xs text-blue-700 hover:text-blue-900 font-bold hover:underline"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? '← वापस लॉगिन पर जाएं' : '← Back to Sign In'}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: PHONE OTP */}
          {activeTab === 'phone' && (
            <form onSubmit={handlePhoneSubmit} className="space-y-4">
              {phoneSuccessMsg && (
                <div className="p-3 bg-emerald-50 border border-emerald-300 text-emerald-800 rounded-xl text-xs font-semibold flex items-center space-x-2 animate-in fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{phoneSuccessMsg}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {t('mobileNumber')}
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-2.5 text-sm font-semibold text-slate-500">
                    +91
                  </div>
                  <input
                    type="tel"
                    maxLength={10}
                    disabled={otpSent}
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                    placeholder="9876543210"
                    className="w-full pl-12 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono"
                  />
                </div>
              </div>

              {otpSent && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    {language === 'hi' ? 'एसएमएस में आया 6-अंकों का OTP कोड दर्ज करें:' : 'Enter 6-digit SMS OTP:'}
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="••••••"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono tracking-widest text-center text-lg font-bold"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2.5 rounded-xl text-xs transition flex items-center justify-center space-x-1.5 shadow-sm shadow-blue-500/25 cursor-pointer"
              >
                <span>
                  {loading
                    ? (language === 'hi' ? 'प्रतीक्षा करें...' : 'Please wait...')
                    : otpSent
                    ? t('btnVerifyOtp')
                    : t('btnSendOtp')}
                </span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>

              <div className="flex flex-col sm:flex-row items-center justify-between gap-2 text-xs pt-1">
                <button
                  type="button"
                  onClick={() => {
                    if (phoneNumber.replace(/\D/g, '').length === 10) {
                      setForgotMobile(phoneNumber.replace(/\D/g, ''));
                      setForgotMode('mobile');
                    }
                    setActiveTab('forgot_password');
                    setError('');
                  }}
                  className="text-blue-700 hover:underline font-bold"
                >
                  {language === 'hi' ? '🔑 पासवर्ड भूल गए? मोबाइल OTP या ईमेल से रीसेट करें' : 'Forgot Password? Reset via Mobile OTP or Email'}
                </button>

                {otpSent && (
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtp('');
                      setPhoneSuccessMsg('');
                      setError('');
                    }}
                    className="text-slate-600 hover:underline font-bold"
                  >
                    {language === 'hi' ? 'नंबर बदलें / पुनः भेजें' : 'Change number'}
                  </button>
                )}
              </div>
            </form>
          )}

          {/* Secure Firebase Backend Badge */}
          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-center space-x-1.5 text-[11px] text-slate-500">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>{language === 'hi' ? 'Firebase Authentication द्वारा सुरक्षित' : 'Secured by Firebase Authentication (kamgar-b179a)'}</span>
          </div>

          {/* Switch to Register */}
          <div className="mt-4 p-3 bg-sky-50 rounded-xl border border-sky-200 text-center text-xs text-blue-950 flex items-center justify-between">
            <span className="font-medium">{language === 'hi' ? 'नया खाता बनाना चाहते हैं?' : 'New to Labour Bazar?'}</span>
            <button
              type="button"
              onClick={() => { onClose(); onOpenRegister(); }}
              className="text-white bg-blue-600 hover:bg-blue-700 font-bold px-3 py-1.5 rounded-lg shadow-2xs transition flex items-center space-x-1"
            >
              <UserPlus className="w-3 h-3" />
              <span>{language === 'hi' ? 'नया पंजीकरण' : 'Sign Up Free'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
