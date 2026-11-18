import React, { useState } from 'react';
import { 
  Briefcase, 
  Target, 
  Users, 
  MapPin, 
  TrendingUp, 
  CheckCircle, 
  Clock, 
  UserPlus, 
  PhoneCall, 
  DollarSign,
  Share2
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const SalesExecutiveDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [activeTab, setActiveTab] = useState<'targets' | 'leads' | 'onboarding'>('targets');

  return (
    <div className="space-y-6">
      {/* Sales Executive Banner */}
      <div className="bg-gradient-to-r from-orange-600 via-amber-600 to-red-700 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 border-2 border-white/30 flex items-center justify-center text-2xl font-black text-white">
              <Briefcase className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl md:text-2xl font-black">{currentUser?.fullName || 'सेल्स एग्जीक्यूटिव'}</h1>
                <span className="bg-white/20 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {isHi ? 'फील्ड ऑनबोर्डिंग टीम' : 'Field Onboarding Team'}
                </span>
              </div>
              <p className="text-amber-100 text-xs md:text-sm mt-0.5">
                {isHi ? 'क्षेत्र: फरीदाबाद, बल्लभगढ़, एनआईटी 1-5 एवं लेबर बाज़ार' : 'Faridabad, Ballabgarh & Labour Bazars'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold">{isHi ? 'मासिक ऑनबोर्डिंग लक्ष्य' : 'Monthly Target'}</p>
          <p className="text-2xl font-black text-orange-600 mt-1">120 / 150</p>
          <p className="text-[11px] text-emerald-600 mt-1 font-semibold">80% {isHi ? 'लक्ष्य प्राप्त' : 'Achieved'}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold">{isHi ? 'ऑनबोर्ड किए गए कामगार' : 'Workers Onboarded'}</p>
          <p className="text-2xl font-black text-blue-900 mt-1">84</p>
          <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'इस माह' : 'This month'}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold">{isHi ? 'पंजीकृत दुकानदार' : 'Shopkeepers Signed'}</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">14</p>
          <p className="text-[11px] text-slate-500 mt-1">{isHi ? '₹20 वार्षिक शुल्क प्राप्त' : '₹20/yr verified'}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold">{isHi ? 'सक्रिय ग्रुप लीडर' : 'Group Leaders Active'}</p>
          <p className="text-2xl font-black text-purple-700 mt-1">8</p>
          <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'कुल 92 कामगार' : '92 total workers'}</p>
        </div>
      </div>

      {/* Lead Pipeline */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <h3 className="font-bold text-sm text-slate-900">
          {isHi ? 'फील्ड ऑनबोर्डिंग लीड पाइपलाइन (Faridabad Hub)' : 'Field Onboarding Lead Pipeline'}
        </h3>
        <div className="divide-y divide-slate-100 text-xs">
          <div className="py-3 flex items-center justify-between">
            <div>
              <p className="font-bold text-slate-900">गुप्ता बिल्डिंग मटीरियल स्टोर (शॉपकीपर लीड)</p>
              <p className="text-slate-500 text-[11px]">स्थान: बल्लभगढ़ मेन बाजार • संपर्क: +91-9871122334</p>
            </div>
            <span className="bg-amber-100 text-amber-800 font-bold px-2 py-0.5 rounded text-[10px]">
              फॉलो-अप अपेक्षित
            </span>
          </div>
          <div className="py-3 flex items-center justify-between">
            <div>
              <p className="font-bold text-slate-900">शिव शक्ति मिस्त्री दल (12 कामगार ग्रुप लीडर लीड)</p>
              <p className="text-slate-500 text-[11px]">स्थान: एनआईटी फरीदाबाद • संपर्क: +91-9812233445</p>
            </div>
            <span className="bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded text-[10px]">
              सफलता से ऑनबोर्ड
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

