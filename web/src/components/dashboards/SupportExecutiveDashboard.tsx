import React, { useState } from 'react';
import { 
  LifeBuoy, 
  MessageSquare, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  PhoneCall, 
  User, 
  DollarSign 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const SupportExecutiveDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { language } = useLanguage();
  const isHi = language === 'hi';

  return (
    <div className="space-y-6">
      {/* Support Executive Banner */}
      <div className="bg-gradient-to-r from-teal-700 via-cyan-800 to-slate-900 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 border-2 border-white/30 flex items-center justify-center text-2xl font-black text-white">
              <LifeBuoy className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl md:text-2xl font-black">{currentUser?.fullName || 'सपोर्ट एग्जीक्यूटिव'}</h1>
                <span className="bg-teal-300 text-teal-950 text-xs font-bold px-2 py-0.5 rounded-full">
                  {isHi ? 'कामगार व नियोक्ता सहायता डेस्क' : 'Worker & Employer Support Desk'}
                </span>
              </div>
              <p className="text-teal-100 text-xs md:text-sm mt-0.5">
                {isHi ? 'शिकायत निवारण, भुगतान विवाद मध्यस्थता व सहायता हेल्पलाइन' : 'Grievance redressal, payment disputes & helpline'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold">{isHi ? 'सक्रिय सहायता टिकट' : 'Active Tickets'}</p>
          <p className="text-2xl font-black text-amber-600 mt-1">4</p>
          <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'औसत समाधान: 2 घंटे' : 'Avg resolution: 2h'}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold">{isHi ? 'हल की गई शिकायतें' : 'Resolved Tickets'}</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">56</p>
          <p className="text-[11px] text-emerald-600 mt-1">98.2% {isHi ? 'संतुष्टि दर' : 'satisfaction'}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold">{isHi ? 'भुगतान विवाद' : 'Payment Disputes'}</p>
          <p className="text-2xl font-black text-blue-900 mt-1">1</p>
          <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'मध्यस्थता प्रगति पर' : 'Mediation ongoing'}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold">{isHi ? 'हेल्पलाइन कॉल्स' : 'Helpline Calls'}</p>
          <p className="text-2xl font-black text-purple-700 mt-1">18</p>
          <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'आज की कॉल्स' : 'Today'}</p>
        </div>
      </div>

      {/* Ticket Queue */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <h3 className="font-bold text-sm text-slate-900">
          {isHi ? 'प्राथमिकता सहायता टिकट कतार (Priority Support Queue)' : 'Priority Support Queue'}
        </h3>
        <div className="divide-y divide-slate-100 text-xs">
          <div className="py-3 flex items-center justify-between">
            <div>
              <p className="font-bold text-slate-900">टिकट #TCK-1082: हाजिरी समय विसंगति (कामगार: दिनेश कुमार)</p>
              <p className="text-slate-500 text-[11px]">
                मुद्दा: साइट GPS 10 मीटर की दूरी पर था परंतु क्लाइंट ने हाजिरी अस्वीकृत की • फरीदाबाद सेक्टर 16
              </p>
            </div>
            <button className="bg-teal-600 hover:bg-teal-700 text-white font-bold px-3 py-1.5 rounded-lg">
              {isHi ? 'मध्यस्थता करें' : 'Open Ticket'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

