import React, { useState, useEffect } from 'react';
import { Header } from './components/common/Header';
import { Footer } from './components/common/Footer';
import { MaintenanceGuard } from './components/common/MaintenanceGuard';
import { HeroBanner } from './components/home/HeroBanner';
import { HomeFeatureHighlights } from './components/home/HomeFeatureHighlights';
import { RoleGrid } from './components/home/RoleGrid';
import { UserProfileView } from './components/profile/UserProfileView';
import { WorkerSearch } from './components/marketplace/WorkerSearch';
import { DynamicCategoryManager } from './components/admin/DynamicCategoryManager';
import { SmartCostCalculator } from './components/calculator/SmartCostCalculator';
import { JobsBoard } from './components/jobs/JobsBoard';
import { QuotationComparison } from './components/quotations/QuotationComparison';
import { BOQEstimator } from './components/boq/BOQEstimator';
import { MaterialMarketplace } from './components/materials/MaterialMarketplace';
import { ChatMessenger } from './components/chat/ChatMessenger';
import { WorkAgreementView } from './components/agreement/WorkAgreementView';
import { ProjectMilestoneTracker } from './components/project/ProjectMilestoneTracker';
import { AttendanceWageManager } from './components/ledger/AttendanceWageManager';
import { DirectPaymentLedger } from './components/ledger/DirectPaymentLedger';
import { SubscriptionPlansView } from './components/monetization/SubscriptionPlansView';
import { OwnerFinancialDashboard } from './components/admin/OwnerFinancialDashboard';
import { SuperAdminDashboard } from './components/admin/SuperAdminDashboard';
import { RoleDashboardRouter } from './components/dashboards/RoleDashboardRouter';
import { LoginModal } from './components/auth/LoginModal';
import { RegisterWizard } from './components/auth/RegisterWizard';
import { RoleCode, SUPER_ADMIN_EMAIL, UserType } from '../../shared/types/user';
import { useLanguage } from './context/LanguageContext';
import { useAuth } from './context/AuthContext';
import { WifiOff, ShieldCheck, MapPin, Lock } from 'lucide-react';

export const App: React.FC = () => {
  const { language } = useLanguage();
  const { currentUser, isAuthenticated } = useAuth();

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
  const [currentView, setCurrentView] = useState<'home' | 'profile' | 'roles' | 'search' | 'categories' | 'calculator' | 'jobs' | 'quotes' | 'boq' | 'materials' | 'chat' | 'agreements' | 'projects' | 'attendance' | 'ledger' | 'plans' | 'finances' | 'admin' | 'dashboard'>('home');
  const [selectedJobForQuotes, setSelectedJobForQuotes] = useState<string>('');
  const [selectedAgreementId, setSelectedAgreementId] = useState<string>('');
  const [isLoginOpen, setIsLoginOpen] = useState<boolean>(false);
  const [isRegisterOpen, setIsRegisterOpen] = useState<boolean>(false);
  const [selectedRoleForReg, setSelectedRoleForReg] = useState<RoleCode>('MASON');
  const [selectedTrackForReg, setSelectedTrackForReg] = useState<UserType>('WORKER');
  const [isOffline, setIsOffline] = useState<boolean>(!navigator.onLine);
  const [cookieConsent, setCookieConsent] = useState<boolean>(() => {
    try {
      return localStorage.getItem('lb_cookie_consent') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Handle URL Query Params for SEO & Direct Link Landing (Google Search, deep links)
  useEffect(() => {
    try {
      if (typeof window === 'undefined') return;
      const params = new URLSearchParams(window.location.search);
      const viewParam = params.get('view') || params.get('tab') || params.get('tool');
      if (viewParam) {
        const allowedViews = [
          'home', 'profile', 'roles', 'search', 'categories', 'calculator', 
          'jobs', 'quotes', 'boq', 'materials', 'chat', 'agreements', 
          'projects', 'attendance', 'ledger', 'plans', 'finances', 'admin', 'dashboard'
        ];
        if (allowedViews.includes(viewParam)) {
          setCurrentView(viewParam as any);
        }
      } else if (params.get('category') || params.get('q')) {
        setCurrentView('search');
      }
    } catch {
      // Ignored
    }
  }, []);

  const handleOpenRegisterWithRole = (role: RoleCode) => {
    setSelectedRoleForReg(role);
    setIsRegisterOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans text-slate-900 w-full max-w-full overflow-x-hidden">
      {/* Offline Alert Banner */}
      {isOffline && (
        <div className="bg-amber-600 text-white px-4 py-2 text-xs font-semibold flex items-center justify-center space-x-2">
          <WifiOff className="w-4 h-4" />
          <span>
            {language === 'hi' 
              ? 'आप अभी ऑफलाइन हैं। पहले से लोड किया गया डेटा उपलब्ध है।' 
              : 'You are currently offline. Cached data is accessible.'}
          </span>
        </div>
      )}

      {/* Test / Maintenance Mode Guard & Data Protection Interceptor */}
      <MaintenanceGuard onNavigateToAdmin={() => setCurrentView('admin')} />

      {/* Main Header */}
      <Header
        onOpenLogin={() => setIsLoginOpen(true)}
        onOpenRegister={() => {
          setSelectedTrackForReg('WORKER');
          setIsRegisterOpen(true);
        }}
        onOpenRegisterWithTrack={(track) => {
          setSelectedTrackForReg(track);
          setIsRegisterOpen(true);
        }}
        onNavigate={(view) => setCurrentView(view)}
        currentView={currentView}
      />

      {/* Content Body */}
      <main className="flex-1 w-full max-w-full px-2 sm:px-4 md:px-6 lg:px-8 xl:px-12 py-3 sm:py-6 overflow-x-hidden">
        {currentView === 'home' && (
          <>
            <HeroBanner
              onOpenRegister={() => setIsRegisterOpen(true)}
              onExploreTrades={() => setCurrentView('search')}
              onNavigate={(view) => setCurrentView(view)}
            />
            <HomeFeatureHighlights
              onOpenRegister={() => setIsRegisterOpen(true)}
              onNavigate={(view) => setCurrentView(view)}
            />
          </>
        )}

        {currentView === 'dashboard' && (
          <div>
            <div className="mb-2">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <RoleDashboardRouter />
          </div>
        )}

        {currentView === 'search' && (
          <div>
            <div className="mb-2">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <WorkerSearch onOpenRegister={() => setIsRegisterOpen(true)} />
          </div>
        )}

        {currentView === 'categories' && (
          <div>
            <div className="mb-2">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <DynamicCategoryManager />
          </div>
        )}

        {currentView === 'boq' && (
          <div>
            <div className="mb-2">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <BOQEstimator 
              onJobPosted={() => {
                setCurrentView('jobs');
              }}
            />
          </div>
        )}

        {currentView === 'materials' && (
          <div>
            <div className="mb-2">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <MaterialMarketplace />
          </div>
        )}

        {currentView === 'chat' && (
          <div>
            <div className="mb-2">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <ChatMessenger 
              onOpenAgreement={(agrId) => {
                setSelectedAgreementId(agrId);
                setCurrentView('agreements');
              }}
            />
          </div>
        )}

        {currentView === 'agreements' && (
          <div>
            <div className="mb-2">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <WorkAgreementView 
              initialAgreementId={selectedAgreementId}
              onNavigateToProject={(agrId) => {
                setSelectedAgreementId(agrId);
                setCurrentView('projects');
              }}
            />
          </div>
        )}

        {currentView === 'projects' && (
          <div>
            <div className="mb-2">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <ProjectMilestoneTracker 
              initialAgreementId={selectedAgreementId}
              onOpenAgreement={(agrId) => {
                setSelectedAgreementId(agrId);
                setCurrentView('agreements');
              }}
            />
          </div>
        )}

        {currentView === 'attendance' && (
          <div>
            <div className="mb-2">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <AttendanceWageManager 
              agreementId={selectedAgreementId}
              onNavigateToLedger={() => setCurrentView('ledger')}
            />
          </div>
        )}

        {currentView === 'ledger' && (
          <div>
            <div className="mb-2">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <DirectPaymentLedger 
              agreementId={selectedAgreementId}
              onNavigateToAttendance={() => setCurrentView('attendance')}
            />
          </div>
        )}

        {currentView === 'plans' && (
          <div>
            <div className="mb-2">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <SubscriptionPlansView 
              onPlanSelected={() => {
                setCurrentView('profile');
              }}
            />
          </div>
        )}

        {/* Restricted Admin Security Guard */}
        {(currentView === 'admin' || currentView === 'finances') && !isUserAdmin && (
          <div className="max-w-xl mx-auto my-12 bg-white rounded-3xl p-8 border border-rose-200 shadow-xl text-center">
            <div className="w-16 h-16 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4 shadow-inner">
              <ShieldCheck className="w-9 h-9" />
            </div>
            <span className="text-xs font-bold uppercase tracking-wider text-rose-600 bg-rose-50 px-3 py-1 rounded-full border border-rose-200">
              {language === 'hi' ? 'प्रतिबंधित प्रशासनिक क्षेत्र' : 'Restricted Administrative Portal'}
            </span>
            <h2 className="text-2xl font-black text-slate-900 mt-3 mb-2">
              {language === 'hi' ? 'केवल अधिकृत एडमिन के लिए' : 'Authorized Admins Only'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mb-6 leading-relaxed">
              {language === 'hi'
                ? 'यह पृष्ठ केवल अधिकृत सुपर एडमिन और विभागीय एडमिन के लिए सुरक्षित है। कृपया अपने अधिकृत एडमिन क्रेडेंशियल या ईमेल ओटीपी से लॉगिन करें।'
                : 'This portal is strictly restricted to verified administrators and super admins. Please sign in with your authorized admin credentials.'}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                onClick={() => setIsLoginOpen(true)}
                className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs sm:text-sm shadow-md transition"
              >
                {language === 'hi' ? '🔐 एडमिन लॉगिन करें' : '🔐 Admin Sign In'}
              </button>
              <button
                onClick={() => setCurrentView('home')}
                className="w-full sm:w-auto px-6 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs sm:text-sm transition"
              >
                {language === 'hi' ? '← मुख्य पृष्ठ पर जाएं' : '← Return Home'}
              </button>
            </div>
          </div>
        )}

        {currentView === 'finances' && isUserAdmin && (
          <div>
            <div className="mb-2">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <OwnerFinancialDashboard />
          </div>
        )}

        {currentView === 'admin' && isUserAdmin && (
          <div>
            <div className="mb-2">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <SuperAdminDashboard onOpenRegister={() => setIsRegisterOpen(true)} />
          </div>
        )}

        {currentView === 'calculator' && (
          <div>
            <div className="mb-2">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <SmartCostCalculator 
              onJobCreated={() => {
                setCurrentView('jobs');
              }}
            />
          </div>
        )}

        {currentView === 'jobs' && (
          <div>
            <div className="mb-2">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <JobsBoard 
              onOpenCalculator={() => setCurrentView('calculator')}
              onViewQuotes={(jobId) => {
                setSelectedJobForQuotes(jobId);
                setCurrentView('quotes');
              }}
            />
          </div>
        )}

        {currentView === 'quotes' && (
          <div>
            <div className="mb-2">
              <button
                onClick={() => setCurrentView('jobs')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'कार्य बोर्ड पर वापस जाएं' : 'Back to Jobs Board'}
              </button>
            </div>
            <QuotationComparison 
              initialJobId={selectedJobForQuotes}
              onNavigateToJobs={() => setCurrentView('jobs')}
            />
          </div>
        )}

        {currentView === 'roles' && (
          <div>
            <div className="mb-4">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <RoleGrid onSelectRoleForRegistration={handleOpenRegisterWithRole} />
          </div>
        )}

        {currentView === 'profile' && (
          <div>
            <div className="mb-4">
              <button
                onClick={() => setCurrentView('home')}
                className="text-xs font-semibold text-blue-700 hover:text-blue-900 hover:underline mb-2 block"
              >
                ← {language === 'hi' ? 'होम पर वापस जाएं' : 'Back to Home'}
              </button>
            </div>
            <UserProfileView />
          </div>
        )}
      </main>

      {/* Footer */}
      <Footer />

      {/* Cookie Consent Floating Bar (Exact Match to screenshots) */}
      {!cookieConsent && (
        <div className="fixed bottom-0 inset-x-0 z-50 bg-white border-t border-slate-200 shadow-2xl p-4 sm:p-5">
          <div className="w-full px-4 sm:px-8 lg:px-12 xl:px-16 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h4 className="font-bold text-slate-900 text-xs sm:text-sm">Cookie Consent</h4>
              <p className="text-[11px] sm:text-xs text-slate-600 leading-relaxed max-w-4xl">
                We serve cookies. We use tools, such as cookies, to enable essential services and functionality on our site and to collect data on how visitors interact with our site, products and services. By clicking Accept, you agree to our use of these tools for advertising, analytics and support.
              </p>
            </div>
            <div className="flex items-center space-x-2 shrink-0">
              <button
                onClick={() => {
                  try { localStorage.setItem('lb_cookie_consent', 'true'); } catch {}
                  setCookieConsent(true);
                }}
                className="px-4 py-2 border border-blue-900 text-blue-900 font-bold rounded-xl text-xs hover:bg-slate-50 transition"
              >
                Decline
              </button>
              <button
                onClick={() => {
                  try { localStorage.setItem('lb_cookie_consent', 'true'); } catch {}
                  setCookieConsent(true);
                }}
                className="px-5 py-2 bg-blue-900 hover:bg-blue-950 text-white font-bold rounded-xl text-xs transition shadow-sm"
              >
                Accept
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <LoginModal
        isOpen={isLoginOpen}
        onClose={() => setIsLoginOpen(false)}
        onOpenRegister={() => {
          setIsLoginOpen(false);
          setIsRegisterOpen(true);
        }}
      />

      <RegisterWizard
        isOpen={isRegisterOpen}
        initialRole={selectedRoleForReg}
        initialTrack={selectedTrackForReg}
        onClose={() => setIsRegisterOpen(false)}
        onSuccess={() => {
          setCurrentView('profile');
        }}
      />
    </div>
  );
};
export default App;

