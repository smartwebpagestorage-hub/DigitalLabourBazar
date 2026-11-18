import React, { useState } from 'react';
import { 
  ShieldCheck, 
  FileCheck2, 
  Users, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Eye, 
  MapPin, 
  DollarSign,
  Search
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const AdminExecutiveDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [activeTab, setActiveTab] = useState<'approvals' | 'categories' | 'audits'>('approvals');

  return (
    <div className="space-y-6">
      {/* Admin Executive Banner */}
      <div className="bg-gradient-to-r from-blue-900 via-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-white/20 border-2 border-white/30 flex items-center justify-center text-2xl font-black text-white">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl md:text-2xl font-black">{currentUser?.fullName || 'एडमिन एग्जीक्यूटिव'}</h1>
                <span className="bg-blue-400 text-blue-950 text-xs font-bold px-2 py-0.5 rounded-full">
                  {isHi ? 'प्रशासनिक व सत्यापन अनुभाग' : 'Administration & Verification'}
                </span>
              </div>
              <p className="text-blue-200 text-xs md:text-sm mt-0.5">
                {isHi ? 'दस्तावेज सत्यापन, अनुमोदन एवं अनुपालन नियंत्रण' : 'Document verification, KYC & approvals'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold">{isHi ? 'लंबित KYC सत्यापन' : 'Pending KYC Approvals'}</p>
          <p className="text-2xl font-black text-amber-600 mt-1">7</p>
          <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'आधार, जॉब कार्ड, पैन' : 'Aadhaar, Job Card, PAN'}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold">{isHi ? 'सत्यापित कामगार' : 'Verified Workers'}</p>
          <p className="text-2xl font-black text-emerald-700 mt-1">142</p>
          <p className="text-[11px] text-emerald-600 mt-1">100% {isHi ? 'गोपनीयता सुरक्षित' : 'Encrypted ID'}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold">{isHi ? 'सत्यापित संस्थाएं' : 'Verified Enterprises'}</p>
          <p className="text-2xl font-black text-indigo-700 mt-1">19</p>
          <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'GST एवं प्रमाण पत्र' : 'GST & Certs'}</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
          <p className="text-xs text-slate-500 font-semibold">{isHi ? 'दैनिक ऑडिट लॉग्स' : 'Daily Audit Checks'}</p>
          <p className="text-2xl font-black text-slate-900 mt-1">48</p>
          <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'शून्य विसंगति' : 'Zero discrepancies'}</p>
        </div>
      </div>

      {/* Pending KYC Table */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <h3 className="font-bold text-sm text-slate-900">
          {isHi ? 'लंबित दस्तावेज सत्यापन कतार (Queue)' : 'Pending Document Verification Queue'}
        </h3>
        <div className="divide-y divide-slate-100 text-xs">
          <div className="py-3 flex items-center justify-between">
            <div>
              <p className="font-bold text-slate-900">राजेश कुमार (कामगार - राजमिस्त्री)</p>
              <p className="text-slate-500 text-[11px]">
                दस्तावेज: आधार कार्ड (XXXX-XXXX-4589) • जीपीएस: फरीदाबाद सेक्टर 15 • मोबाइल: +91-9811122334
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg">
                {isHi ? 'सत्यापित करें' : 'Approve'}
              </button>
              <button className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold px-3 py-1.5 rounded-lg">
                {isHi ? 'पुनः जांच' : 'Reject'}
              </button>
            </div>
          </div>
          <div className="py-3 flex items-center justify-between">
            <div>
              <p className="font-bold text-slate-900">भारत इंफ्रा प्राइवेट लिमिटेड (संस्था नियोक्ता)</p>
              <p className="text-slate-500 text-[11px]">
                दस्तावेज: GST प्रमाण पत्र + PAN (AABCB1234F) • कार्यस्थल: फरीदाबाद इंडस्ट्रियल एरिया
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3 py-1.5 rounded-lg">
                {isHi ? 'सत्यापित करें' : 'Approve'}
              </button>
              <button className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold px-3 py-1.5 rounded-lg">
                {isHi ? 'पुनः जांच' : 'Reject'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

