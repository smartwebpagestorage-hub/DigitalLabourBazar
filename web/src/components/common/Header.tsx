import React, { useState, useEffect } from 'react';
import { 
  HardHat, 
  Globe, 
  MapPin, 
  User, 
  LogOut, 
  ArrowLeftRight, 
  ShieldCheck, 
  ChevronDown,
  Calendar,
  CreditCard,
  Sparkles,
  DollarSign,
  Home,
  Users,
  Briefcase,
  FileSpreadsheet,
  Package,
  Calculator,
  Scale,
  Wrench,
  MessageSquare,
  FileCheck2,
  Activity,
  Layers,
  UserPlus,
  LogIn
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { platformTabService } from '../../services/platformTabService';
import { PlatformTab } from '../../../../shared/types/platformTab';
import { SUPER_ADMIN_EMAIL, UserType } from '../../../../shared/types/user';

interface HeaderProps {
  onOpenLogin: () => void;
  onOpenRegister: () => void;
  onOpenRegisterWithTrack?: (track: UserType) => void;
  onNavigate: (view: 'home' | 'profile' | 'roles' | 'search' | 'categories' | 'calculator' | 'jobs' | 'quotes' | 'boq' | 'materials' | 'chat' | 'agreements' | 'projects' | 'attendance' | 'ledger' | 'plans' | 'finances' | 'admin' | 'dashboard') => void;
  currentView: string;
}

export const Header: React.FC<HeaderProps> = ({ 
  onOpenLogin, 
  onOpenRegister, 
  onOpenRegisterWithTrack,
  onNavigate,
  currentView 
}) => {
  const { language, toggleLanguage, t } = useLanguage();
  const isHi = language === 'hi';
  const { currentUser, isAuthenticated, logout, toggleActiveMode } = useAuth();
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showRegisterMenu, setShowRegisterMenu] = useState(false);
  const [showLoginMenu, setShowLoginMenu] = useState(false);
  const [platformTabs, setPlatformTabs] = useState<PlatformTab[]>(platformTabService.getTabs());

  useEffect(() => {
    const unsub = platformTabService.subscribe((tabs) => setPlatformTabs(tabs));
    return unsub;
  }, []);

  const getTabIcon = (iconName: string) => {
    switch (iconName) {
      case 'Home': return <Home className="w-3.5 h-3.5" />;
      case 'Users': return <Users className="w-3.5 h-3.5" />;
      case 'Briefcase': return <Briefcase className="w-3.5 h-3.5" />;
      case 'FileSpreadsheet': return <FileSpreadsheet className="w-3.5 h-3.5" />;
      case 'ShoppingBag':
      case 'Package': return <Package className="w-3.5 h-3.5" />;
      case 'Calculator': return <Calculator className="w-3.5 h-3.5" />;
      case 'Scale': return <Scale className="w-3.5 h-3.5" />;
      case 'Wrench': return <Wrench className="w-3.5 h-3.5" />;
      case 'Layers': return <Layers className="w-3.5 h-3.5" />;
      case 'MessageSquare': return <MessageSquare className="w-3.5 h-3.5" />;
      case 'FileCheck2': return <FileCheck2 className="w-3.5 h-3.5" />;
      case 'Activity': return <Activity className="w-3.5 h-3.5" />;
      case 'Calendar': return <Calendar className="w-3.5 h-3.5" />;
      case 'CreditCard': return <CreditCard className="w-3.5 h-3.5" />;
      case 'Sparkles': return <Sparkles className="w-3.5 h-3.5" />;
      case 'DollarSign': return <DollarSign className="w-3.5 h-3.5" />;
      case 'ShieldCheck': return <ShieldCheck className="w-3.5 h-3.5" />;
      default: return <Layers className="w-3.5 h-3.5" />;
    }
  };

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

  const filterTabByRole = (t: PlatformTab) => {
    if (!t.isActive) return false;
    // Strict admin security: tabs requiring admin access are hidden from regular users & guests
    if (t.requiresAdmin || t.viewKey === 'admin' || t.viewKey === 'finances') {
      return isUserAdmin;
    }
    return true;
  };

  const marketTabs = platformTabs.filter((t) => t.group === 'MARKET' && filterTabByRole(t));
  const manageTabs = platformTabs.filter((t) => t.group === 'MANAGE' && filterTabByRole(t));

  // Helper for rendering a clean navigation item in FULL JUSTIFY MODE
  const renderNavItem = (
    id: 'home' | 'profile' | 'roles' | 'search' | 'categories' | 'calculator' | 'jobs' | 'quotes' | 'boq' | 'materials' | 'chat' | 'agreements' | 'projects' | 'attendance' | 'ledger' | 'plans' | 'finances' | 'admin' | 'dashboard',
    labelEn: string,
    labelHi: string,
    icon: React.ReactNode
  ) => {
    const isActive = currentView === id;
    return (
      <button
        key={id}
        onClick={() => onNavigate(id)}
        className={`flex-1 flex items-center justify-center space-x-1 sm:space-x-1.5 px-2 py-1 rounded-md text-xs font-semibold transition shrink-0 sm:shrink whitespace-nowrap text-center ${
          isActive 
            ? 'bg-blue-600 text-white shadow-sm font-bold' 
            : 'text-blue-950/80 hover:text-blue-900 hover:bg-sky-200/80'
        }`}
        title={language === 'hi' ? labelHi : labelEn}
      >
        <span className={isActive ? 'text-white' : 'text-blue-700'}>{icon}</span>
        <span className="truncate">{language === 'hi' ? labelHi : labelEn}</span>
      </button>
    );
  };

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm text-slate-800 w-full max-w-full">
      {/* 1. Main Navigation Bar (Clean White Background as in original website) */}
      <div className="w-full max-w-full px-2 sm:px-4 md:px-6 lg:px-8 xl:px-12 py-1.5 sm:py-2.5 flex items-center justify-between gap-1 sm:gap-3">
        {/* Brand Logo: Digital Labour Bazar (Large, Crisp & Transparent Emblem) */}
        <div 
          onClick={() => onNavigate('home')}
          className="flex items-center space-x-1 sm:space-x-2.5 cursor-pointer group shrink min-w-0 py-0.5"
        >
          <img 
            src="/logo.png" 
            alt="Digital Labour Bazar Emblem" 
            className="h-8 sm:h-12 md:h-14 w-auto object-contain drop-shadow-xs group-hover:scale-105 transition transform select-none shrink-0"
          />
          <div className="flex flex-col leading-none min-w-0">
            <span className="text-[8px] sm:text-[10px] font-black text-blue-800 uppercase tracking-widest hidden xs:block sm:block">DIGITAL</span>
            <span className="text-[11px] xs:text-xs sm:text-base md:text-xl font-black tracking-tight text-slate-900 group-hover:text-blue-700 transition truncate whitespace-nowrap">
              LABOUR BAZAR
            </span>
          </div>
        </div>

        {/* Center Nav Links */}
        <div className="hidden md:flex items-center space-x-4 text-xs font-bold text-slate-700">
          <button
            onClick={() => onNavigate('materials')}
            className="flex items-center space-x-1.5 hover:text-blue-700 transition"
          >
            <span>उपकरण किराए पर लें</span>
            <span className="bg-emerald-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase">
              NEW
            </span>
          </button>

          <button
            onClick={() => onNavigate('jobs')}
            className="flex items-center space-x-1.5 hover:text-blue-700 transition"
          >
            <span>Careers</span>
            <span className="bg-emerald-500 text-white text-[9px] font-black px-1.5 py-0.5 rounded-full uppercase">
              HIRING
            </span>
          </button>
        </div>

        {/* Right Action / Auth Controls */}
        <div className="flex items-center space-x-1 sm:space-x-3 shrink-0">
          {/* Download App Button (Green) */}
          <button
            onClick={() => {
              const el = document.getElementById('download-app-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
              else onNavigate('home');
            }}
            className="hidden sm:flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 sm:px-3.5 py-2 rounded-lg text-xs shadow-xs transition"
          >
            <span>📱</span>
            <span>Download App</span>
          </button>

          {/* Language Switcher Dropdown */}
          <button
            onClick={toggleLanguage}
            className="flex items-center space-x-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold px-1.5 sm:px-2.5 py-1.5 rounded-lg text-[11px] sm:text-xs transition border border-slate-200 shrink-0"
            title="Switch Language / भाषा बदलें"
          >
            <Globe className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-600 shrink-0" />
            <span className="hidden sm:inline">{language === 'hi' ? 'हिंदी ˇ' : 'Eng ˇ'}</span>
            <span className="sm:hidden text-[11px] font-bold">{language === 'hi' ? 'हि' : 'EN'}</span>
          </button>

          {isAuthenticated && currentUser ? (
            <div className="flex items-center space-x-1 sm:space-x-2 shrink-0">
              {/* Dual Mode Switcher Pill (Compact on Mobile to Prevent Overflow) */}
              <button
                onClick={toggleActiveMode}
                className={`flex items-center space-x-1 sm:space-x-1.5 px-1.5 sm:px-3 py-1 sm:py-1.5 rounded-lg text-[10px] sm:text-xs font-bold transition shadow-2xs border shrink-0 ${
                  currentUser.activeMode === 'WORKER'
                    ? 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
                    : 'bg-emerald-100 text-emerald-900 border-emerald-300 hover:bg-emerald-200'
                }`}
                title={currentUser.activeMode === 'WORKER' ? t('modeSwitchToCustomer') : t('modeSwitchToWorker')}
              >
                <ArrowLeftRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
                <span className="hidden md:inline">{t('activeModeBadge')}:</span>
                <span className="underline font-black">
                  {currentUser.activeMode === 'WORKER' ? (isHi ? 'कारीगर' : 'Worker') : (isHi ? 'ग्राहक' : 'Customer')}
                </span>
                <span className="hidden lg:inline text-[10px] text-slate-600 font-medium">
                  {currentUser.activeMode === 'WORKER' ? '(काम पाने)' : '(काम देने)'}
                </span>
              </button>

              {/* User Avatar & Menu */}
              <div className="relative shrink-0">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-1 sm:space-x-2 bg-white hover:bg-slate-100 p-1 sm:p-1.5 rounded-lg border border-slate-300 transition shadow-2xs cursor-pointer"
                >
                  {currentUser.photoURL ? (
                    <img 
                      src={currentUser.photoURL} 
                      alt={currentUser.fullName} 
                      className="w-6 h-6 sm:w-7 sm:h-7 rounded-full object-cover border border-blue-500"
                    />
                  ) : (
                    <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-blue-600 text-white font-bold flex items-center justify-center text-xs">
                      {currentUser.fullName.charAt(0)}
                    </div>
                  )}
                  <span className="text-xs font-semibold text-slate-900 hidden lg:inline max-w-[120px] truncate">
                    {currentUser.fullName.split(' ')[0]}
                  </span>
                  <ChevronDown className="w-3 h-3 text-slate-600" />
                </button>

                {showUserMenu && (
                  <>
                    <div className="fixed inset-0 z-40" onClick={() => setShowUserMenu(false)} />
                    <div 
                      className="absolute right-0 mt-2 w-60 max-w-[calc(100vw-24px)] bg-white border border-slate-200 rounded-xl shadow-2xl py-2 z-50 text-xs animate-in fade-in zoom-in-95 duration-100"
                    >
                      <div className="px-4 py-2 border-b border-slate-100 bg-slate-50">
                      <p className="font-bold text-slate-900 truncate">{currentUser.fullName}</p>
                      <p className="text-xs text-blue-700 font-semibold">{currentUser.designation || currentUser.primaryRole}</p>
                      <p className="text-[11px] text-slate-500">{currentUser.location.sector}, {currentUser.location.city}</p>
                    </div>

                    <button
                      onClick={() => { onNavigate('dashboard'); setShowUserMenu(false); }}
                      className="w-full text-left px-4 py-2 hover:bg-sky-50 flex items-center space-x-2 text-blue-900 font-bold bg-sky-50/50"
                    >
                      <Layers className="w-4 h-4 text-blue-600" />
                      <span>{language === 'hi' ? '⚡ मेरा समर्पित डैशबोर्ड' : '⚡ My Role Dashboard'}</span>
                    </button>

                    <button
                      onClick={() => { onNavigate('profile'); setShowUserMenu(false); }}
                      className="w-full text-left px-4 py-2 hover:bg-sky-50 flex items-center space-x-2 text-slate-700 hover:text-blue-900"
                    >
                      <User className="w-4 h-4 text-blue-600" />
                      <span>{t('navProfile')}</span>
                    </button>

                    <button
                      onClick={() => { onNavigate('attendance'); setShowUserMenu(false); }}
                      className="w-full text-left px-4 py-2 hover:bg-sky-50 flex items-center space-x-2 text-slate-700 hover:text-blue-900"
                    >
                      <Calendar className="w-4 h-4 text-blue-600" />
                      <span>{language === 'hi' ? 'दैनिक हाजिरी व मजदूरी' : 'Daily Haziri & Wages'}</span>
                    </button>

                    <button
                      onClick={() => { onNavigate('ledger'); setShowUserMenu(false); }}
                      className="w-full text-left px-4 py-2 hover:bg-sky-50 flex items-center space-x-2 text-slate-700 hover:text-blue-900"
                    >
                      <CreditCard className="w-4 h-4 text-emerald-600" />
                      <span>{language === 'hi' ? 'सीधा भुगतान खाता बही' : 'Payment Ledger'}</span>
                    </button>

                    <button
                      onClick={() => { onNavigate('plans'); setShowUserMenu(false); }}
                      className="w-full text-left px-4 py-2 hover:bg-sky-50 flex items-center space-x-2 text-slate-700 hover:text-blue-900"
                    >
                      <Sparkles className="w-4 h-4 text-amber-600" />
                      <span>{language === 'hi' ? 'सदस्यता योजनाएं' : 'Subscription Plans'}</span>
                    </button>

                    {isUserAdmin && (
                      <button
                        onClick={() => { onNavigate('finances'); setShowUserMenu(false); }}
                        className="w-full text-left px-4 py-2 hover:bg-sky-50 flex items-center space-x-2 text-slate-700 hover:text-blue-900"
                      >
                        <DollarSign className="w-4 h-4 text-emerald-600" />
                        <span>{language === 'hi' ? 'मालिक वित्तीय डैशबोर्ड' : 'Owner Finance P&L'}</span>
                      </button>
                    )}

                    {isUserAdmin && (
                      <button
                        onClick={() => { onNavigate('admin'); setShowUserMenu(false); }}
                        className="w-full text-left px-4 py-2 hover:bg-rose-50 flex items-center space-x-2 text-rose-700 hover:text-rose-800 font-black bg-rose-50/60"
                      >
                        <ShieldCheck className="w-4 h-4 text-rose-600" />
                        <span>
                          {isSuperAdmin
                            ? (language === 'hi' ? '👑 सुप्रीम सुपर एडमिन कंट्रोल' : '👑 Apex Super Admin Portal')
                            : (language === 'hi' ? '🛡️ विभागीय एडमिन पोर्टल' : '🛡️ Admin Portal')}
                        </span>
                      </button>
                    )}

                    <button
                      onClick={toggleActiveMode}
                      className="w-full text-left px-4 py-2 hover:bg-sky-50 flex items-center space-x-2 text-slate-700 hover:text-blue-900"
                    >
                      <ArrowLeftRight className="w-4 h-4 text-emerald-600" />
                      <span>{currentUser.activeMode === 'WORKER' ? t('modeSwitchToCustomer') : t('modeSwitchToWorker')}</span>
                    </button>

                    <div className="border-t border-slate-100 my-1"></div>

                    <button
                      onClick={() => { logout(); setShowUserMenu(false); }}
                      className="w-full text-left px-4 py-2 hover:bg-rose-50 text-rose-600 hover:text-rose-700 flex items-center space-x-2 font-medium cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t('navLogout')}</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="flex items-center space-x-1 sm:space-x-2 relative shrink-0">
            {/* Login Button with Dropdown (लॉगिन / Login ˇ) */}
            <div className="relative shrink-0">
              <button
                onClick={() => {
                  setShowLoginMenu(!showLoginMenu);
                  setShowRegisterMenu(false);
                }}
                className="flex items-center space-x-1 sm:space-x-1.5 px-1.5 sm:px-3 py-1 sm:py-1.5 text-[11px] sm:text-xs font-bold text-slate-800 hover:text-blue-700 bg-white hover:bg-slate-50 border border-slate-300 rounded-lg shadow-2xs transition cursor-pointer"
              >
                <span className="hidden sm:inline">{language === 'hi' ? 'लॉगिन / Login ˇ' : 'Login ˇ'}</span>
                <span className="sm:hidden">{language === 'hi' ? 'लॉगिन ˇ' : 'Login ˇ'}</span>
              </button>

              {showLoginMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowLoginMenu(false)} />
                  <div 
                    className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-24px)] bg-white border border-slate-200 rounded-2xl shadow-2xl py-2 z-50 text-xs animate-in fade-in zoom-in-95 duration-100"
                  >
                    <button
                      onClick={() => { onOpenLogin(); setShowLoginMenu(false); }}
                      className="w-full text-left px-4 py-2.5 hover:bg-sky-50 flex items-center space-x-2.5 text-slate-800 font-semibold cursor-pointer"
                    >
                      <span className="text-base">👷</span>
                      <div>
                        <div className="font-bold text-slate-900">कामगार लॉगिन</div>
                        <div className="text-[10px] text-slate-500">Worker Sign In</div>
                      </div>
                    </button>

                    <button
                      onClick={() => { onOpenLogin(); setShowLoginMenu(false); }}
                      className="w-full text-left px-4 py-2.5 hover:bg-sky-50 flex items-center space-x-2.5 text-slate-800 font-semibold cursor-pointer"
                    >
                      <span className="text-base">💼</span>
                      <div>
                        <div className="font-bold text-slate-900">नियोक्ता / ठेकेदार लॉगिन</div>
                        <div className="text-[10px] text-slate-500">Employer / Contractor Sign In</div>
                      </div>
                    </button>

                    <button
                      onClick={() => { onOpenLogin(); setShowLoginMenu(false); }}
                      className="w-full text-left px-4 py-2.5 hover:bg-sky-50 flex items-center space-x-2.5 text-slate-800 font-semibold cursor-pointer"
                    >
                      <span className="text-base">🏪</span>
                      <div>
                        <div className="font-bold text-slate-900">दुकानदार / ग्रुप लीडर लॉगिन</div>
                        <div className="text-[10px] text-slate-500">Shopkeeper / Group Leader Sign In</div>
                      </div>
                    </button>

                    <div className="border-t border-slate-100 my-1"></div>

                    <button
                      onClick={() => { onOpenLogin(); setShowLoginMenu(false); }}
                      className="w-full text-left px-4 py-2.5 hover:bg-rose-50 flex items-center space-x-2.5 text-rose-700 font-bold bg-rose-50/50 cursor-pointer"
                    >
                      <span className="text-base">👑</span>
                      <div>
                        <div className="font-bold text-rose-900">एडमिन / सुपर एडमिन पोर्टल</div>
                        <div className="text-[10px] text-rose-600 font-mono">Restricted Admin Access</div>
                      </div>
                    </button>
                  </div>
                </>
              )}
            </div>

            {/* Register Button with Dropdown (Always visible on mobile!) */}
            <div className="relative shrink-0">
              <button
                onClick={() => {
                  setShowRegisterMenu(!showRegisterMenu);
                  setShowLoginMenu(false);
                }}
                className="flex items-center space-x-1 sm:space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold px-1.5 sm:px-3.5 py-1 sm:py-1.5 rounded-lg text-[11px] sm:text-xs shadow-sm transition cursor-pointer"
              >
                <span>👤</span>
                <span className="hidden sm:inline">{language === 'hi' ? 'रजिस्टर / Register ^' : 'Register ^'}</span>
                <span className="sm:hidden">{language === 'hi' ? 'रजिस्टर ^' : 'Register ^'}</span>
              </button>

              {showRegisterMenu && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setShowRegisterMenu(false)} />
                  <div 
                    className="absolute right-0 mt-2 w-64 max-w-[calc(100vw-24px)] bg-white border border-slate-200 rounded-2xl shadow-2xl py-2 z-50 text-xs animate-in fade-in zoom-in-95 duration-100"
                  >
                    <button
                      onClick={() => { 
                        if (onOpenRegisterWithTrack) onOpenRegisterWithTrack('WORKER');
                        else onOpenRegister();
                        setShowRegisterMenu(false); 
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-sky-50 flex items-center space-x-3 text-slate-800 cursor-pointer"
                    >
                      <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 flex items-center justify-center text-sm shrink-0">
                        👷
                      </span>
                      <div>
                        <div className="font-bold text-slate-900">कामगार पंजीकरण</div>
                        <div className="text-[11px] text-slate-500 font-medium">Worker Registration</div>
                      </div>
                    </button>

                    <button
                      onClick={() => { 
                        if (onOpenRegisterWithTrack) onOpenRegisterWithTrack('CUSTOMER');
                        else onOpenRegister();
                        setShowRegisterMenu(false); 
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-sky-50 flex items-center space-x-3 text-slate-800 cursor-pointer"
                    >
                      <span className="w-8 h-8 rounded-full bg-blue-100 text-blue-800 flex items-center justify-center text-sm shrink-0">
                        💼
                      </span>
                      <div>
                        <div className="font-bold text-slate-900">नियोक्ता पंजीकरण</div>
                        <div className="text-[11px] text-slate-500 font-medium">Employer Registration</div>
                      </div>
                    </button>

                    <button
                      onClick={() => { 
                        if (onOpenRegisterWithTrack) onOpenRegisterWithTrack('LB_SHOPKEEPER');
                        else onOpenRegister();
                        setShowRegisterMenu(false); 
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-sky-50 flex items-center space-x-3 text-slate-800 cursor-pointer"
                    >
                      <span className="w-8 h-8 rounded-full bg-orange-100 text-orange-800 flex items-center justify-center text-sm shrink-0">
                        🛒
                      </span>
                      <div>
                        <div className="font-bold text-slate-900">एलबी दुकानदार पंजीकरण</div>
                        <div className="text-[11px] text-slate-500 font-medium">LB Shopkeeper Registration</div>
                      </div>
                    </button>

                    <button
                      onClick={() => { 
                        if (onOpenRegisterWithTrack) onOpenRegisterWithTrack('LB_GROUP_LEADER');
                        else onOpenRegister();
                        setShowRegisterMenu(false); 
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-sky-50 flex items-center space-x-3 text-slate-800 cursor-pointer"
                    >
                      <span className="w-8 h-8 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center text-sm shrink-0">
                        ⭐
                      </span>
                      <div>
                        <div className="font-bold text-slate-900">एलबी ग्रुप लीडर पंजीकरण</div>
                        <div className="text-[11px] text-slate-500 font-medium">LB Group Leader Registration</div>
                      </div>
                    </button>

                    <div className="border-t border-slate-100 my-1"></div>

                    {/* Admin Registration Option */}
                    <button
                      onClick={() => { 
                        if (onOpenRegisterWithTrack) onOpenRegisterWithTrack('ADMIN');
                        else onOpenRegister();
                        setShowRegisterMenu(false); 
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-purple-50 flex items-center space-x-3 text-purple-900 bg-purple-50/40 cursor-pointer"
                    >
                      <span className="w-8 h-8 rounded-full bg-purple-100 text-purple-800 flex items-center justify-center text-sm shrink-0">
                        🛡️
                      </span>
                      <div>
                        <div className="font-bold text-purple-950">एडमिन स्टाफ पंजीकरण</div>
                        <div className="text-[11px] text-purple-700 font-medium">Admin Staff Registration</div>
                      </div>
                    </button>

                    {/* Super Admin Registration Option */}
                    <button
                      onClick={() => { 
                        if (onOpenRegisterWithTrack) onOpenRegisterWithTrack('SUPER_ADMIN');
                        else onOpenRegister();
                        setShowRegisterMenu(false); 
                      }}
                      className="w-full text-left px-4 py-2.5 hover:bg-amber-50 flex items-center space-x-3 text-amber-900 bg-amber-50/40 cursor-pointer"
                    >
                      <span className="w-8 h-8 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center text-sm shrink-0">
                        👑
                      </span>
                      <div>
                        <div className="font-bold text-amber-950">सुपर एडमिन पंजीकरण</div>
                        <div className="text-[11px] text-amber-700 font-mono">smart.webpage.storage@gmail.com</div>
                      </div>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. DEDICATED ROLE-BASED NAVIGATION BAR (Only for Authenticated Users!) */}
      {/* ========================================================================= */}
      {isAuthenticated && currentUser && (
        <div className="w-full max-w-full bg-slate-50 border-t border-b border-slate-200 py-1 shadow-xs overflow-hidden">
          <div className="w-full max-w-full overflow-x-auto flex items-center gap-1.5 px-2 sm:px-4 md:px-6 py-0.5 no-scrollbar scrollbar-none touch-pan-x">
            {/* If Admin / Super Admin */}
            {isUserAdmin ? (
              <>
                <button
                  onClick={() => onNavigate('admin')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'admin' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>{isHi ? '👑 सुप्रीम एडमिन कंट्रोल' : '👑 Master Admin'}</span>
                </button>

                <button
                  onClick={() => onNavigate('admin')}
                  className="shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-200 transition whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                  <span>{isHi ? '🎨 साइट कस्टमाइज़र' : '🎨 Site CMS'}</span>
                </button>

                <button
                  onClick={() => onNavigate('admin')}
                  className="shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-200 transition whitespace-nowrap"
                >
                  <CreditCard className="w-3.5 h-3.5 text-blue-600" />
                  <span>{isHi ? '🏦 बैंक खाता व UPI गेटवे' : 'Treasury & UPI'}</span>
                </button>

                <button
                  onClick={() => onNavigate('admin')}
                  className="shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-slate-700 hover:bg-slate-200 transition whitespace-nowrap"
                >
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                  <span>{isHi ? '👥 कामगार व यूज़र्स' : 'Users & Kamgars'}</span>
                </button>

                <button
                  onClick={() => onNavigate('categories')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'categories' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-blue-600" />
                  <span>{isHi ? '🏷️ श्रेणियां व दरें' : 'Categories & Rates'}</span>
                </button>

                <button
                  onClick={() => onNavigate('finances')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'finances' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isHi ? '💰 प्लेटफॉर्म वित्तीय लेजर' : 'Finances & P&L'}</span>
                </button>
              </>
            ) : currentUser.activeMode === 'WORKER' || currentUser.isWorker ? (
              /* If Worker Role */
              <>
                <button
                  onClick={() => onNavigate('dashboard')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{isHi ? '⚡ मेरा डैशबोर्ड' : 'My Dashboard'}</span>
                </button>

                <button
                  onClick={() => onNavigate('jobs')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'jobs' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                  <span>{isHi ? '🔨 उपलब्ध काम (Jobs)' : 'Browse Jobs'}</span>
                </button>

                <button
                  onClick={() => onNavigate('attendance')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'attendance' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  <span>{isHi ? '📅 दैनिक हाजिरी व मजदूरी' : 'Daily Haziri'}</span>
                </button>

                <button
                  onClick={() => onNavigate('ledger')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'ledger' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isHi ? '💳 मजदूरी भुगतान लेजर' : 'Wage Ledger'}</span>
                </button>

                <button
                  onClick={() => onNavigate('agreements')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'agreements' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <FileCheck2 className="w-3.5 h-3.5 text-purple-600" />
                  <span>{isHi ? '📝 कार्य अनुबंध' : 'Agreements'}</span>
                </button>

                <button
                  onClick={() => onNavigate('profile')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'profile' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <User className="w-3.5 h-3.5 text-blue-600" />
                  <span>{isHi ? '🛡️ मेरी प्रोफाइल व KYC' : 'Profile & KYC'}</span>
                </button>
              </>
            ) : (
              /* If Employer / Contractor Role */
              <>
                <button
                  onClick={() => onNavigate('dashboard')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'dashboard' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" />
                  <span>{isHi ? '⚡ मालिक डैशबोर्ड' : 'Employer Dashboard'}</span>
                </button>

                <button
                  onClick={() => onNavigate('search')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'search' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Users className="w-3.5 h-3.5 text-blue-600" />
                  <span>{isHi ? '👥 कारीगर खोजें' : 'Hire Workers'}</span>
                </button>

                <button
                  onClick={() => onNavigate('jobs')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'jobs' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Briefcase className="w-3.5 h-3.5 text-blue-600" />
                  <span>{isHi ? '🔨 नया काम पोस्ट करें' : 'Post Work'}</span>
                </button>

                <button
                  onClick={() => onNavigate('agreements')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'agreements' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <FileCheck2 className="w-3.5 h-3.5 text-purple-600" />
                  <span>{isHi ? '📝 कार्य अनुबंध' : 'Agreements'}</span>
                </button>

                <button
                  onClick={() => onNavigate('attendance')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'attendance' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5 text-blue-600" />
                  <span>{isHi ? '📅 साइट हाजिरी' : 'Attendance'}</span>
                </button>

                <button
                  onClick={() => onNavigate('ledger')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'ledger' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{isHi ? '💳 भुगतान बहीखाता' : 'Payment Ledger'}</span>
                </button>

                <button
                  onClick={() => onNavigate('boq')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'boq' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 text-blue-600" />
                  <span>{isHi ? '📐 मकान BOQ खर्च' : 'House BOQ'}</span>
                </button>

                <button
                  onClick={() => onNavigate('materials')}
                  className={`shrink-0 flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition whitespace-nowrap ${
                    currentView === 'materials' ? 'bg-blue-600 text-white' : 'text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Package className="w-3.5 h-3.5 text-amber-600" />
                  <span>{isHi ? '🧱 मटेरियल मंडी' : 'Materials'}</span>
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
