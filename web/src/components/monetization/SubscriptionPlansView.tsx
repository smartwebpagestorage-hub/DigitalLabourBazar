import React, { useState, useEffect } from 'react';
import { 
  Check, 
  Crown, 
  ShieldCheck, 
  Sparkles, 
  Building2, 
  Zap, 
  HelpCircle, 
  CreditCard, 
  ArrowRight,
  TrendingUp,
  MapPin,
  CheckCircle2,
  Calendar,
  IndianRupee
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { monetizationService } from '../../services/monetizationService';
import { 
  SubscriptionPlan, 
  UserSubscription, 
  BillingCycle,
  MonetizationSettings 
} from '../../../../shared/types/monetization';
import { PaymentCheckoutModal } from '../common/PaymentCheckoutModal';

interface SubscriptionPlansViewProps {
  onPlanSelected?: (planId: string) => void;
}

export const SubscriptionPlansView: React.FC<SubscriptionPlansViewProps> = ({
  onPlanSelected
}) => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();

  const [billingCycle, setBillingCycle] = useState<BillingCycle>('MONTHLY');
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [settings, setSettings] = useState<MonetizationSettings>(monetizationService.getSettings());
  const [currentSub, setCurrentSub] = useState<UserSubscription | null>(null);
  const [selectedPlanForCheckout, setSelectedPlanForCheckout] = useState<SubscriptionPlan | null>(null);
  
  // Featured Listing modal state
  const [isFeaturedModalOpen, setIsFeaturedModalOpen] = useState(false);
  const [featuredDays, setFeaturedDays] = useState(15);

  const [notification, setNotification] = useState<string | null>(null);

  const refreshData = () => {
    setPlans(monetizationService.getAllPlans());
    setSettings(monetizationService.getSettings());
    if (currentUser) {
      setCurrentSub(monetizationService.getUserSubscription(currentUser.id));
    }
  };

  useEffect(() => {
    refreshData();
    const unsub = monetizationService.subscribe(refreshData);
    return () => unsub();
  }, [currentUser]);

  const handleSubscribe = (plan: SubscriptionPlan) => {
    if (!currentUser) {
      setNotification(
        language === 'hi' 
          ? 'योजना सक्रिय करने के लिए कृपया पहले लॉगिन करें।' 
          : 'Please login first to subscribe or activate a plan.'
      );
      setTimeout(() => setNotification(null), 3000);
      return;
    }

    const price = settings.mode === 'FREE_LAUNCH_MODE' 
      ? 0 
      : (billingCycle === 'YEARLY' ? plan.priceYearly : plan.priceMonthly);

    if (price > 0) {
      // Open real Online & UPI Payment Modal!
      setSelectedPlanForCheckout(plan);
      return;
    }

    const sub = monetizationService.subscribeUser({
      userId: currentUser.id,
      userName: currentUser.fullName,
      userRole: currentUser.primaryRole,
      planId: plan.id,
      billingCycle,
      paymentMode: 'FREE_LAUNCH',
      transactionRef: 'FREE-FARIDABAD-LAUNCH'
    });

    setSelectedPlanForCheckout(null);
    setNotification(
      language === 'hi'
        ? `बधाई! ${plan.nameHi} सफलतापूर्वक सक्रिय हो गई है।`
        : `Congratulations! ${plan.name} has been activated successfully.`
    );
    setTimeout(() => setNotification(null), 4000);

    if (onPlanSelected) {
      onPlanSelected(plan.id);
    }
  };

  const handlePaymentSuccess = (tx: any) => {
    if (!selectedPlanForCheckout || !currentUser) return;

    monetizationService.subscribeUser({
      userId: currentUser.id,
      userName: currentUser.fullName,
      userRole: currentUser.primaryRole,
      planId: selectedPlanForCheckout.id,
      billingCycle,
      paymentMode: tx.paymentMethod,
      transactionRef: `INV:${tx.invoiceNumber}/UTR:${tx.utrNumber}`
    });

    setNotification(
      language === 'hi'
        ? `बधाई! ${selectedPlanForCheckout.nameHi} सफलतापूर्वक सक्रिय हो गई है। रसीद #${tx.invoiceNumber}`
        : `Congratulations! ${selectedPlanForCheckout.name} has been activated. Invoice #${tx.invoiceNumber}`
    );
    setTimeout(() => setNotification(null), 5000);

    if (onPlanSelected) {
      onPlanSelected(selectedPlanForCheckout.id);
    }
  };

  const handleBookFeatured = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;

    monetizationService.bookFeaturedListing({
      userId: currentUser.id,
      userName: currentUser.fullName,
      role: currentUser.primaryRole,
      sector: currentUser.location?.sector || 'Sector 15',
      city: currentUser.location?.city || 'Faridabad',
      durationDays: featuredDays,
      paymentRef: settings.mode === 'FREE_LAUNCH_MODE' ? 'FREE-FEATURED-LAUNCH' : `UPI/BOOST-${Date.now()}`
    });

    setIsFeaturedModalOpen(false);
    setNotification(
      language === 'hi'
        ? `आपकी प्रोफाइल को फरीदाबाद सर्च में ${featuredDays} दिनों के लिए शीर्ष स्थान (Featured Boost 2.5x) दिया गया है!`
        : `Your profile is now Featured (2.5x search boost) in Faridabad for ${featuredDays} days!`
    );
    setTimeout(() => setNotification(null), 5000);
  };

  const isFreeLaunch = settings.mode === 'FREE_LAUNCH_MODE';

  return (
    <div className="space-y-8 w-full mx-auto">
      {/* Launch City Promo Banner */}
      <div className={`p-6 rounded-2xl shadow-xl border flex flex-col md:flex-row items-center justify-between gap-4 transition ${
        isFreeLaunch 
          ? 'bg-gradient-to-r from-amber-950 via-slate-900 to-emerald-950 text-white border-amber-500/40'
          : 'bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 text-white border-blue-500/40'
      }`}>
        <div className="flex items-start gap-3">
          <div className="p-3 bg-amber-500/20 border border-amber-500/40 rounded-xl text-amber-400 shrink-0">
            <Sparkles className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-500 text-slate-950">
                {isFreeLaunch ? (language === 'hi' ? '100% मुफ्त लॉन्च ऑफर' : '100% Free Launch Offer') : (language === 'hi' ? 'लेबर बाज़ार प्रीमियम' : 'Labour Bazar Premium')}
              </span>
              <span className="text-xs text-amber-300 font-semibold flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> Faridabad Hub &amp; NCR
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-bold mt-1 text-slate-100">
              {isFreeLaunch
                ? (language === 'hi' ? 'फरीदाबाद निर्माण हब: सभी बुनियादी सेवाएं व बोलियां 100% मुफ्त' : 'Faridabad Launch: All Basic Services & Bidding 100% Free')
                : (language === 'hi' ? 'व्यापार बढ़ाएं - लेबर बाज़ार सदस्यता योजनाएं' : 'Grow Your Business with Labour Bazar')}
            </h1>
            <p className="text-xs text-slate-300 mt-1 max-w-2xl">
              {isFreeLaunch
                ? (language === 'hi' 
                    ? 'वर्तमान में किसी भी मजदूर, ठेकेदार या ग्राहक के लिए कोई सदस्यता शुल्क नहीं है। कोई कमीशन नहीं काटा जाता।'
                    : 'Currently, no subscription or bidding fee is charged to any worker, contractor or customer. Zero commission.')
                : (language === 'hi'
                    ? 'उन्नत योजनाएं चुनें और फरीदाबाद व दिल्ली एनसीआर में सबसे अधिक ग्राहक और काम पाएं।'
                    : 'Choose advanced plans for maximum leads, top search ranking and verified badge in Faridabad & Delhi NCR.')}
            </p>
          </div>
        </div>

        <button
          onClick={() => setIsFeaturedModalOpen(true)}
          className="shrink-0 flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold rounded-xl text-xs transition shadow-lg shadow-amber-500/20"
        >
          <TrendingUp className="w-4 h-4" />
          <span>{language === 'hi' ? 'प्रोफाइल बूस्ट करें (Top Search)' : 'Boost Profile (Featured)'}</span>
        </button>
      </div>

      {notification && (
        <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* User's Current Active Plan Card (if active) */}
      {currentSub && (
        <div className="bg-white p-5 rounded-2xl border border-emerald-500/30 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-emerald-100 text-emerald-800 rounded-xl">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                {language === 'hi' ? 'आपकी वर्तमान सक्रिय योजना' : 'Your Current Active Plan'}
              </div>
              <div className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                <span>{currentSub.tier} Tier</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold">
                  {currentSub.status}
                </span>
              </div>
              <div className="text-xs text-slate-500 mt-0.5">
                {language === 'hi' 
                  ? `वैधता: ${currentSub.startDate} से ${currentSub.endDate} तक`
                  : `Valid: ${currentSub.startDate} to ${currentSub.endDate}`}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500">
              {currentSub.paymentMode === 'FREE_LAUNCH' 
                ? (language === 'hi' ? 'मुफ्त लॉन्च योजना' : 'Free Launch Promo') 
                : `Paid: ₹${currentSub.amountPaid}`}
            </span>
          </div>
        </div>
      )}

      {/* Billing Cycle Switcher */}
      <div className="flex flex-col items-center justify-center space-y-2">
        <div className="inline-flex items-center p-1 bg-slate-200 rounded-xl border border-slate-300">
          <button
            onClick={() => setBillingCycle('MONTHLY')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
              billingCycle === 'MONTHLY'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {language === 'hi' ? 'मासिक भुगतान (Monthly)' : 'Monthly Billing'}
          </button>
          <button
            onClick={() => setBillingCycle('YEARLY')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              billingCycle === 'YEARLY'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <span>{language === 'hi' ? 'वार्षिक (Yearly)' : 'Yearly Billing'}</span>
            <span className="bg-amber-400 text-slate-950 text-[10px] px-1.5 py-0.5 rounded font-extrabold">
              {language === 'hi' ? '17% छूट' : 'Save 17%'}
            </span>
          </button>
        </div>
        <p className="text-[11px] text-slate-500">
          {language === 'hi' 
            ? 'वार्षिक योजना में 2 महीने मुफ्त सेवा शामिल है' 
            : 'Yearly plans include 2 months of free subscription'}
        </p>
      </div>

      {/* Plans Pricing Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {plans.map((plan) => {
          const isCurrent = currentSub?.planId === plan.id;
          const price = isFreeLaunch ? 0 : (billingCycle === 'YEARLY' ? plan.priceYearly : plan.priceMonthly);
          const perMonthEquiv = billingCycle === 'YEARLY' ? Math.round(plan.priceYearly / 12) : plan.priceMonthly;

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-2xl bg-white border transition shadow-sm hover:shadow-xl ${
                plan.isPopular 
                  ? 'border-amber-500 ring-2 ring-amber-500/30' 
                  : 'border-slate-200'
              }`}
            >
              {plan.isPopular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-black text-[10px] uppercase tracking-wider px-3 py-0.5 rounded-full shadow-md">
                  {language === 'hi' ? 'सर्वाधिक लोकप्रिय' : 'Most Popular'}
                </div>
              )}

              {/* Card Header */}
              <div className="p-6 border-b border-slate-100 flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {plan.badge}
                  </span>
                  {plan.tier === 'PLATINUM' && <Crown className="w-5 h-5 text-amber-500" />}
                  {plan.tier === 'GOLD' && <Sparkles className="w-5 h-5 text-amber-500" />}
                  {plan.tier === 'SILVER' && <ShieldCheck className="w-5 h-5 text-blue-500" />}
                  {plan.tier === 'FREE' && <Zap className="w-5 h-5 text-emerald-500" />}
                </div>

                <h3 className="text-lg font-bold text-slate-900">
                  {language === 'hi' ? plan.nameHi : plan.name}
                </h3>

                {/* Price Display */}
                <div className="mt-4 flex items-baseline gap-1">
                  {isFreeLaunch ? (
                    <div>
                      <span className="text-3xl font-extrabold text-emerald-600">₹0</span>
                      <span className="text-xs text-slate-500 ml-1.5">
                        {language === 'hi' ? '/लॉन्च ऑफर' : '/Launch Offer'}
                      </span>
                      {plan.priceMonthly > 0 && (
                        <div className="text-[11px] text-slate-400 line-through">
                          मूल दर: ₹{plan.priceMonthly}/माह
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <span className="text-3xl font-extrabold text-slate-900">
                        ₹{price.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-slate-500 ml-1">
                        /{billingCycle === 'YEARLY' ? (language === 'hi' ? 'वर्ष' : 'year') : (language === 'hi' ? 'माह' : 'month')}
                      </span>
                      {billingCycle === 'YEARLY' && plan.priceYearly > 0 && (
                        <div className="text-[11px] text-emerald-600 font-semibold">
                          ₹{perMonthEquiv}/माह प्रभावी
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Features List */}
                <ul className="mt-6 space-y-3">
                  {(language === 'hi' ? plan.featuresHi : plan.features).map((feat, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-xs text-slate-600">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Card Footer / Action */}
              <div className="p-6 bg-slate-50 rounded-b-2xl border-t border-slate-100">
                {isCurrent ? (
                  <button
                    disabled
                    className="w-full py-2.5 bg-emerald-100 text-emerald-800 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{language === 'hi' ? 'वर्तमान में सक्रिय' : 'Currently Active'}</span>
                  </button>
                ) : (
                  <button
                    onClick={() => handleSubscribe(plan)}
                    className={`w-full py-2.5 font-bold rounded-xl text-xs transition shadow-md flex items-center justify-center gap-1.5 ${
                      plan.isPopular
                        ? 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-amber-500/20'
                        : 'bg-slate-900 hover:bg-slate-800 text-white'
                    }`}
                  >
                    <span>
                      {isFreeLaunch
                        ? (language === 'hi' ? 'मुफ्त सक्रिय करें' : 'Activate Free')
                        : (language === 'hi' ? 'सदस्यता लें (Subscribe)' : 'Subscribe Now')}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Featured Listing Promotion Modal */}
      {isFeaturedModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center gap-2 mb-2">
              <TrendingUp className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-bold text-slate-900">
                {language === 'hi' ? 'प्रोफाइल को शीर्ष पर लाएं (Featured Boost)' : 'Boost Profile to Top of Search'}
              </h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">
              {language === 'hi'
                ? 'फरीदाबाद में ग्राहक जब आपके काम की खोज करें तो आपकी प्रोफाइल शीर्ष 3 स्थानों में 2.5x प्राथमिकता से दिखाई देगी।'
                : 'Appear in top 3 search results with 2.5x priority whenever customers search for your trade in Faridabad.'}
            </p>

            <form onSubmit={handleBookFeatured} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'बूस्ट अवधि (दिन)' : 'Boost Duration (Days)'}
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[7, 15, 30].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setFeaturedDays(days)}
                      className={`py-2 text-xs font-bold rounded-xl border transition ${
                        featuredDays === days
                          ? 'bg-slate-900 text-amber-400 border-slate-900'
                          : 'border-slate-300 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      {days} {language === 'hi' ? 'दिन' : 'Days'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="text-slate-500">{language === 'hi' ? 'दैनिक दर:' : 'Daily Rate:'}</span>
                  <span className="font-bold text-slate-900">
                    {isFreeLaunch ? '₹0 (Free Launch)' : `₹${settings.featuredListingRatePerDay}/day`}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">{language === 'hi' ? 'कुल देय राशि:' : 'Total Amount:'}</span>
                  <span className="font-extrabold text-emerald-700 text-sm">
                    {isFreeLaunch ? '₹0 (मुफ्त)' : `₹${featuredDays * settings.featuredListingRatePerDay}`}
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3">
                <button
                  type="button"
                  onClick={() => setIsFeaturedModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition shadow-md"
                >
                  {language === 'hi' ? 'बूस्ट सक्रिय करें' : 'Activate Boost'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Online & UPI Payment Checkout Modal */}
      {selectedPlanForCheckout && (
        <PaymentCheckoutModal
          isOpen={Boolean(selectedPlanForCheckout)}
          onClose={() => setSelectedPlanForCheckout(null)}
          orderTitle={`${language === 'hi' ? selectedPlanForCheckout.nameHi : selectedPlanForCheckout.name} (${billingCycle === 'YEARLY' ? (language === 'hi' ? 'वार्षिक' : '1 Year') : (language === 'hi' ? 'मासिक' : '1 Month')})`}
          baseAmount={billingCycle === 'YEARLY' ? selectedPlanForCheckout.priceYearly : selectedPlanForCheckout.priceMonthly}
          purposeType="SUBSCRIPTION"
          onSuccess={handlePaymentSuccess}
        />
      )}
    </div>
  );
};

