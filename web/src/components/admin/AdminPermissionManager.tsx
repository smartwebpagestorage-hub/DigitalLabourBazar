import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  UserCheck, 
  XCircle, 
  Trash2, 
  Ban, 
  Check, 
  Layers, 
  Package, 
  Building2, 
  Users, 
  Scale, 
  DollarSign, 
  HardDrive, 
  AlertCircle,
  Clock,
  Sparkles,
  KeyRound,
  Eye,
  CheckCircle2
} from 'lucide-react';
import { collection, onSnapshot, doc, updateDoc, deleteDoc, setDoc } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { UserProfile, SUPER_ADMIN_EMAIL } from '../../../../shared/types/user';
import { AdminPermissions } from '../../../../shared/types/admin';
import { adminService } from '../../services/adminService';
import { useLanguage } from '../../context/LanguageContext';

export const AdminPermissionManager: React.FC = () => {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [adminUsers, setAdminUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState<string | null>(null);

  // Permission selection state for pending or editing admins: adminId -> AdminPermissions
  const [permissionDrafts, setPermissionDrafts] = useState<Record<string, AdminPermissions>>({});
  const [editingAdminId, setEditingAdminId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const usersCol = collection(db, 'users');
      const unsub = onSnapshot(usersCol, (snap) => {
        const list: UserProfile[] = [];
        snap.forEach((d) => {
          const u = { id: d.id, ...d.data() } as UserProfile;
          const isAdminType = u.userType === 'ADMIN' || u.userType === 'ADMIN_EXECUTIVE' || u.userType === 'SALES_EXECUTIVE' || u.userType === 'SUPPORT_EXECUTIVE' || Boolean(u.isAdmin);
          if (isAdminType) {
            list.push(u);
          }
        });

        list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        setAdminUsers(list);
        setLoading(false);
      }, (err) => {
        console.warn('Admin users listener warning:', err.message);
        setLoading(false);
      });

      return () => unsub();
    } catch {
      setLoading(false);
    }
  }, []);

  const getDraftPermissions = (admin: UserProfile): AdminPermissions => {
    if (permissionDrafts[admin.id]) {
      return permissionDrafts[admin.id];
    }
    return admin.adminPermissions || {
      canManageTabs: false,
      canManageRates: false,
      canManageCategories: false,
      canManageUsers: false,
      canManageDisputes: false,
      canViewFinances: false,
      canExportBackup: false
    };
  };

  const handleTogglePermission = (adminId: string, current: AdminPermissions, key: keyof AdminPermissions) => {
    const updated: AdminPermissions = {
      ...current,
      [key]: !current[key]
    };
    setPermissionDrafts({
      ...permissionDrafts,
      [adminId]: updated
    });
  };

  const handleApproveAdmin = async (admin: UserProfile) => {
    const perms = getDraftPermissions(admin);
    const hasAtLeastOne = Object.values(perms).some(Boolean);

    if (!hasAtLeastOne) {
      alert(isHi ? 'कृपया एडमिन को कम से कम एक अधिकार (Permission) अवश्य सौंपें।' : 'Please grant at least one permission to this admin.');
      return;
    }

    try {
      await adminService.approveAdmin(admin.id, perms, SUPER_ADMIN_EMAIL);
      setEditingAdminId(null);
      setNotification(
        isHi 
          ? `एडमिन '${admin.fullName}' को सफलतापूर्वक स्वीकार किया गया और अधिकार सौंप दिए गए!` 
          : `Admin '${admin.fullName}' approved with assigned permissions!`
      );
      setTimeout(() => setNotification(null), 4000);
    } catch (e: any) {
      alert('Error approving admin: ' + e.message);
    }
  };

  const handleRejectAdmin = async (admin: UserProfile) => {
    const reason = window.prompt(isHi ? 'अस्वीकृति का कारण दर्ज करें:' : 'Enter rejection reason:');
    if (reason === null) return;

    try {
      await adminService.rejectAdmin(admin.id, reason);
      setNotification(
        isHi ? `एडमिन आवेदन '${admin.fullName}' अस्वीकार कर दिया गया।` : `Admin request for '${admin.fullName}' rejected.`
      );
      setTimeout(() => setNotification(null), 4000);
    } catch (e: any) {
      alert('Error rejecting admin: ' + e.message);
    }
  };

  const handleBanAdmin = async (admin: UserProfile) => {
    const confirmed = window.confirm(
      isHi ? `क्या आप सचमुच एडमिन '${admin.fullName}' को ब्लॉक/बैन करना चाहते हैं?` : `Are you sure you want to ban admin '${admin.fullName}'?`
    );
    if (!confirmed) return;

    try {
      await adminService.banUser(admin.id, 'Banned by Super Admin');
      setNotification(
        isHi ? `एडमिन '${admin.fullName}' को ब्लॉक कर दिया गया!` : `Admin '${admin.fullName}' banned!`
      );
      setTimeout(() => setNotification(null), 4000);
    } catch (e: any) {
      alert('Error banning admin: ' + e.message);
    }
  };

  const handleDeleteAdmin = async (admin: UserProfile) => {
    const confirmed = window.confirm(
      isHi 
        ? `⚠️ क्या आप एडमिन '${admin.fullName}' का खाता डेटाबेस से स्थायी रूप से हटाना चाहते हैं?` 
        : `⚠️ Permanently delete admin '${admin.fullName}' from the database?`
    );
    if (!confirmed) return;

    try {
      await adminService.deleteUserPermanently(admin.id);
      setNotification(
        isHi ? `एडमिन खाता '${admin.fullName}' हटा दिया गया!` : `Admin account '${admin.fullName}' deleted!`
      );
      setTimeout(() => setNotification(null), 4000);
    } catch (e: any) {
      alert('Error deleting admin: ' + e.message);
    }
  };

  // Split into Pending vs Approved (excluding Apex Super Admin themselves)
  const isSuperAdminEmail = (email?: string | null) => (email || '').toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();

  const pendingAdmins = adminUsers.filter(
    (u) => !isSuperAdminEmail(u.email) && u.adminStatus !== 'APPROVED' && u.adminStatus !== 'BANNED'
  );

  const approvedAdmins = adminUsers.filter(
    (u) => !isSuperAdminEmail(u.email) && (u.adminStatus === 'APPROVED' || u.adminStatus === 'BANNED')
  );

  const permissionItems: { key: keyof AdminPermissions; labelHi: string; labelEn: string; icon: any; color: string }[] = [
    { key: 'canManageTabs', labelHi: 'नेविगेशन टैब्स CMS (नए टैब जोड़ना/हटाना)', labelEn: 'Dynamic Navigation Tabs CMS', icon: Layers, color: 'blue' },
    { key: 'canManageRates', labelHi: 'मटेरियल मंडी रेट्स व BOQ लाइव दरें', labelEn: 'Mandi Rates & BOQ Benchmarks', icon: Package, color: 'emerald' },
    { key: 'canManageCategories', labelHi: '16 राष्ट्रीय श्रेणियां व 22 निर्माण ट्रेड', labelEn: '16 National Categories & Trade Skills', icon: Building2, color: 'indigo' },
    { key: 'canManageUsers', labelHi: 'कामगार व ग्राहक KYC सत्यापन व विवरण', labelEn: 'Users & Kamgar KYC Verifications', icon: Users, color: 'amber' },
    { key: 'canManageDisputes', labelHi: 'विवाद निवारण व फ्रॉड अलर्ट्स', labelEn: 'Disputes & Fraud Redressal', icon: Scale, color: 'rose' },
    { key: 'canViewFinances', labelHi: 'सब्सक्रिप्शन योजनाएं व वित्तीय सारांश', labelEn: 'Subscription Plans & Owner Finances', icon: DollarSign, color: 'purple' },
    { key: 'canExportBackup', labelHi: 'डेटाबेस बैकअप एक्सपोर्ट (JSON)', labelEn: 'Export Database Backup (JSON)', icon: HardDrive, color: 'cyan' },
  ];

  return (
    <div className="space-y-8">
      {/* Super Admin Ownership Banner */}
      <div className="bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 text-white rounded-2xl p-5 border border-sky-400/30 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-black shrink-0 shadow-md shadow-amber-400/20">
            <KeyRound className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-base font-black text-white">
                {isHi ? 'सुपर एडमिन नियंत्रण कक्ष (Super Admin Apex Authority)' : 'Super Admin Apex Authority'}
              </span>
              <span className="text-[10px] bg-amber-400 text-slate-950 font-black px-2 py-0.5 rounded-full">
                Apex Owner
              </span>
            </div>
            <p className="text-xs text-sky-200 mt-0.5 font-mono">
              {SUPER_ADMIN_EMAIL}
            </p>
            <p className="text-[11px] text-slate-300 mt-1 max-w-2xl leading-relaxed">
              {isHi 
                ? 'केवल आपके पास नए एडमिन को स्वीकार करने और उन्हें विशिष्ट अधिकार (Permissions) सौंपने की पूर्ण शक्ति है। आपके अनुमोदन के बिना कोई भी एडमिन लॉगिन नहीं कर सकता।' 
                : 'You hold supreme authority to approve new admins and grant specific permissions. Unapproved admins cannot log in.'}
            </p>
          </div>
        </div>

        <div className="text-right shrink-0">
          <span className="text-xs text-slate-300 block">{isHi ? 'समीक्षा हेतु प्रतीक्षारत:' : 'Pending Review:'}</span>
          <span className="text-2xl font-black text-amber-400">{pendingAdmins.length} {isHi ? 'एडमिन' : 'Admins'}</span>
        </div>
      </div>

      {notification && (
        <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* SECTION 1: PENDING ADMIN SIGNUPS AWAITING APPROVAL */}
      <div className="bg-white rounded-2xl border border-sky-200 shadow-sm p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-amber-500" />
            <h3 className="text-base font-black text-slate-900">
              {isHi ? '1. नए एडमिन आवेदन (स्वीकृति की प्रतीक्षा में)' : '1. Pending Admin Applications'}
            </h3>
            <span className="text-xs bg-amber-100 text-amber-900 px-2 py-0.5 rounded-full font-bold">
              {pendingAdmins.length}
            </span>
          </div>
          <span className="text-xs text-slate-500">
            {isHi ? 'अधिकार चयन करके स्वीकार करें' : 'Select powers and approve'}
          </span>
        </div>

        {loading ? (
          <div className="text-center py-8 text-xs text-slate-500">
            {isHi ? 'डेटा लोड हो रहा है...' : 'Loading admin requests...'}
          </div>
        ) : pendingAdmins.length === 0 ? (
          <div className="text-center py-8 bg-sky-50/40 rounded-xl border border-dashed border-sky-200">
            <ShieldCheck className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <p className="text-xs font-bold text-slate-700">
              {isHi ? 'कोई भी नया एडमिन आवेदन लंबित नहीं है!' : 'No pending admin applications.'}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              {isHi ? 'जब कोई नया व्यक्ति Admin रोल में साइन अप करेगा, तो उसका आवेदन यहाँ समीक्षा के लिए दिखेगा।' : 'New admin signups will appear here for your review and approval.'}
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {pendingAdmins.map((admin) => {
              const currentDraft = getDraftPermissions(admin);

              return (
                <div 
                  key={admin.id}
                  className="bg-slate-50 rounded-2xl border-2 border-amber-200/90 p-4 sm:p-5 shadow-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4 pb-3 border-b border-slate-200">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2">
                        <span className="text-sm font-black text-slate-900">{admin.fullName}</span>
                        <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-2 py-0.5 rounded">
                          {isHi ? 'स्वीकृति प्रतीक्षारत' : 'Pending Approval'}
                        </span>
                        {admin.designation && (
                          <span className="text-[10px] bg-purple-100 text-purple-900 font-bold px-2 py-0.5 rounded">
                            {admin.designation}
                          </span>
                        )}
                      </div>

                      {/* Complete Administrative Profile Details with Photo & Document Verification */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-y-2 gap-x-4 text-xs text-slate-700 mt-2 bg-white/90 p-3.5 rounded-xl border border-slate-200">
                        {/* Selfie & ID Proof Visual Thumbnails */}
                        <div className="sm:col-span-2 md:col-span-3 flex items-center space-x-4 pb-2 border-b border-slate-100">
                          {/* Live Face Selfie */}
                          <div className="flex items-center space-x-2">
                            {(admin.photoURL || admin.selfiePhotoUrl) ? (
                              <img
                                src={admin.photoURL || admin.selfiePhotoUrl}
                                alt={admin.fullName}
                                className="w-12 h-12 rounded-full object-cover border-2 border-emerald-500 shadow-xs"
                              />
                            ) : (
                              <div className="w-12 h-12 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-xs">
                                No Pic
                              </div>
                            )}
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">लाइव सेल्फ़ी फ़ोटो</span>
                              <span className="text-xs font-bold text-emerald-800">
                                {(admin.photoURL || admin.selfiePhotoUrl) ? '✓ फ़ोटो सत्यापित' : 'फ़ोटो उपलब्ध नहीं'}
                              </span>
                            </div>
                          </div>

                          {/* ID Document Proof */}
                          <div className="flex items-center space-x-2 border-l border-slate-200 pl-4">
                            {admin.idProofDocUrl ? (
                              <a 
                                href={admin.idProofDocUrl} 
                                target="_blank" 
                                rel="noreferrer"
                                className="group relative block"
                                title="दस्तावेज़ पूर्ण आकार में देखें"
                              >
                                <img
                                  src={admin.idProofDocUrl}
                                  alt="ID Document"
                                  className="w-12 h-12 rounded-lg object-cover border-2 border-blue-500 shadow-xs group-hover:scale-105 transition"
                                />
                              </a>
                            ) : (
                              <div className="w-12 h-12 rounded-lg bg-slate-200 text-slate-500 flex items-center justify-center font-bold text-xs">
                                🪪 ID
                              </div>
                            )}
                            <div>
                              <span className="text-[10px] uppercase font-bold text-slate-400 block">पहचान दस्तावेज़</span>
                              <span className="text-xs font-bold text-blue-900">
                                {admin.idProofType || 'सरकारी ID'}: {admin.idProofNumberMasked || 'संलग्न'}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div>
                          <span className="text-slate-400 font-semibold">{isHi ? 'पिता का नाम:' : "Father's Name:"} </span>
                          <span className="font-bold text-slate-900">{admin.fatherName || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-semibold">{isHi ? 'जन्म तिथि (DOB):' : 'DOB:'} </span>
                          <span className="font-bold text-slate-900">{admin.dob || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-semibold">{isHi ? 'योग्यता:' : 'Qualification:'} </span>
                          <span className="font-bold text-blue-900">{admin.qualification || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-semibold">{isHi ? 'मोबाइल:' : 'Mobile:'} </span>
                          <span className="font-mono font-bold text-slate-900">{admin.mobileNumber}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-semibold">{isHi ? 'ईमेल:' : 'Email:'} </span>
                          <span className="font-mono font-bold text-slate-900">{admin.email || 'N/A'}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 font-semibold">{isHi ? 'आवेदन तिथि:' : 'Applied Date:'} </span>
                          <span className="font-bold text-slate-600">{new Date(admin.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="sm:col-span-2 md:col-span-3">
                          <span className="text-slate-400 font-semibold">{isHi ? 'स्थाई पता (Address):' : 'Address:'} </span>
                          <span className="font-bold text-slate-900">
                            {admin.houseAddress ? `${admin.houseAddress}, ` : ''}
                            {admin.location?.sector || ''}, {admin.location?.city || 'Faridabad'}, {admin.location?.state || 'Haryana'} - {admin.location?.pinCode || '121007'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleRejectAdmin(admin)}
                        className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-xl transition border border-rose-200 cursor-pointer"
                      >
                        {isHi ? 'अस्वीकार करें' : 'Reject'}
                      </button>
                      <button
                        onClick={() => handleApproveAdmin(admin)}
                        className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black rounded-xl transition shadow-sm cursor-pointer flex items-center space-x-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{isHi ? 'स्वीकार करें व अधिकार दें' : 'Approve & Assign Powers'}</span>
                      </button>
                    </div>
                  </div>

                  {/* Permission Selection Checkboxes */}
                  <div>
                    <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block mb-2.5">
                      {isHi ? 'सुपर एडमिन द्वारा इस एडमिन को सौंपे जाने वाले अधिकार:' : 'Select Granular Powers to Grant:'}
                    </span>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                      {permissionItems.map((p) => {
                        const Icon = p.icon;
                        const isGranted = Boolean(currentDraft[p.key]);

                        return (
                          <div
                            key={p.key}
                            onClick={() => handleTogglePermission(admin.id, currentDraft, p.key)}
                            className={`p-3 rounded-xl border-2 transition cursor-pointer flex items-start space-x-2.5 select-none ${
                              isGranted 
                                ? 'bg-blue-50/80 border-blue-600 shadow-2xs' 
                                : 'bg-white border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isGranted}
                              onChange={() => {}} // Handled by div click
                              className="w-4 h-4 mt-0.5 rounded text-blue-600 focus:ring-blue-500 pointer-events-none"
                            />
                            <div className="flex-1">
                              <div className="flex items-center space-x-1.5">
                                <Icon className="w-3.5 h-3.5 text-blue-700 shrink-0" />
                                <span className={`text-xs font-bold ${isGranted ? 'text-blue-950' : 'text-slate-800'}`}>
                                  {isHi ? p.labelHi : p.labelEn}
                                </span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* SECTION 2: APPROVED ACTIVE ADMINS & THEIR POWERS */}
      <div className="bg-white rounded-2xl border border-sky-200 shadow-sm p-5 sm:p-6">
        <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-emerald-600" />
            <h3 className="text-base font-black text-slate-900">
              {isHi ? '2. स्वीकृत सक्रिय एडमिन सूची (Active Approved Admins)' : '2. Active Approved Admins'}
            </h3>
            <span className="text-xs bg-emerald-100 text-emerald-900 px-2 py-0.5 rounded-full font-bold">
              {approvedAdmins.length}
            </span>
          </div>
          <span className="text-xs text-slate-500">
            {isHi ? 'सुपर एडमिन कभी भी अधिकार संशोधित या निरस्त कर सकता है' : 'Modify or revoke rights anytime'}
          </span>
        </div>

        {approvedAdmins.length === 0 ? (
          <div className="text-center py-6 text-xs text-slate-400">
            {isHi ? 'वर्तमान में कोई अन्य स्वीकृत एडमिन सक्रिय नहीं है।' : 'No other active approved admins.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-sky-50/70 text-slate-700 font-bold border-b border-sky-100">
                  <th className="py-3 px-4">{isHi ? 'एडमिन नाम व संपर्क' : 'Admin Details'}</th>
                  <th className="py-3 px-4">{isHi ? 'स्थिति' : 'Status'}</th>
                  <th className="py-3 px-4">{isHi ? 'स्वीकृत अधिकार (Assigned Powers)' : 'Assigned Permissions'}</th>
                  <th className="py-3 px-4">{isHi ? 'सत्यापन विवरण' : 'Approval Details'}</th>
                  <th className="py-3 px-4 text-right">{isHi ? 'कार्य (Actions)' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {approvedAdmins.map((adm) => {
                  const isBanned = adm.adminStatus === 'BANNED' || adm.isBlocked;
                  const perms = adm.adminPermissions || {};
                  const isEditing = editingAdminId === adm.id;
                  const currentDraft = isEditing ? getDraftPermissions(adm) : perms;

                  return (
                    <tr key={adm.id} className="hover:bg-sky-50/30 transition">
                      <td className="py-3 px-4">
                        <div className="font-bold text-slate-900">{adm.fullName}</div>
                        {adm.fatherName && <div className="text-[10px] text-slate-600">पिता: {adm.fatherName}</div>}
                        {(adm.dob || adm.qualification) && (
                          <div className="text-[10px] text-slate-500">
                            {adm.dob ? `DOB: ${adm.dob}` : ''} {adm.qualification ? `• ${adm.qualification}` : ''}
                          </div>
                        )}
                        <div className="text-[11px] font-mono text-slate-500">{adm.mobileNumber}</div>
                        <div className="text-[10px] text-slate-400">{adm.email}</div>
                      </td>

                      <td className="py-3 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          isBanned ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                        }`}>
                          {isBanned ? (isHi ? 'बैन / ब्लॉक' : 'Banned') : (isHi ? 'सक्रिय स्वीकृत' : 'Active Approved')}
                        </span>
                      </td>

                      <td className="py-3 px-4 max-w-md">
                        {isEditing ? (
                          <div className="space-y-1.5 p-2 bg-slate-50 rounded-xl border border-sky-200">
                            <span className="text-[10px] font-bold text-slate-600 block mb-1">
                              {isHi ? 'अधिकार अपडेट करें:' : 'Toggle Permissions:'}
                            </span>
                            <div className="grid grid-cols-2 gap-1">
                              {permissionItems.map((p) => (
                                <label key={p.key} className="flex items-center space-x-1.5 text-[11px] text-slate-700 cursor-pointer">
                                  <input
                                    type="checkbox"
                                    checked={Boolean(currentDraft[p.key])}
                                    onChange={() => handleTogglePermission(adm.id, currentDraft, p.key)}
                                    className="rounded text-blue-600 w-3 h-3"
                                  />
                                  <span>{isHi ? p.labelHi.split('(')[0] : p.labelEn}</span>
                                </label>
                              ))}
                            </div>
                            <div className="flex items-center space-x-2 pt-1">
                              <button
                                onClick={() => handleApproveAdmin(adm)}
                                className="px-2.5 py-1 bg-emerald-600 text-white rounded font-bold text-[10px]"
                              >
                                {isHi ? 'सेव करें' : 'Save Changes'}
                              </button>
                              <button
                                onClick={() => setEditingAdminId(null)}
                                className="px-2 py-1 bg-slate-200 text-slate-700 rounded text-[10px]"
                              >
                                {isHi ? 'रद्द' : 'Cancel'}
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-wrap gap-1">
                            {perms.canManageTabs && <span className="bg-blue-50 text-blue-700 px-2 py-0.5 rounded text-[10px] font-semibold border border-blue-200">Tabs CMS</span>}
                            {perms.canManageRates && <span className="bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-semibold border border-emerald-200">Rates & Materials</span>}
                            {perms.canManageCategories && <span className="bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded text-[10px] font-semibold border border-indigo-200">16 Categories</span>}
                            {perms.canManageUsers && <span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded text-[10px] font-semibold border border-amber-200">Users KYC</span>}
                            {perms.canManageDisputes && <span className="bg-rose-50 text-rose-700 px-2 py-0.5 rounded text-[10px] font-semibold border border-rose-200">Disputes</span>}
                            {perms.canViewFinances && <span className="bg-purple-50 text-purple-700 px-2 py-0.5 rounded text-[10px] font-semibold border border-purple-200">Finances</span>}
                            {perms.canExportBackup && <span className="bg-cyan-50 text-cyan-700 px-2 py-0.5 rounded text-[10px] font-semibold border border-cyan-200">Backup</span>}
                            {!Object.values(perms).some(Boolean) && (
                              <span className="text-[10px] text-slate-400 italic">{isHi ? 'कोई अधिकार नहीं' : 'No powers assigned'}</span>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="py-3 px-4 text-slate-500 text-[11px]">
                        <div>{isHi ? 'द्वारा स्वीकृत:' : 'By:'} <span className="font-mono text-slate-700">{adm.approvedBy || SUPER_ADMIN_EMAIL}</span></div>
                        {adm.approvedAt && <div className="text-[10px] text-slate-400">{new Date(adm.approvedAt).toLocaleDateString()}</div>}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end space-x-1.5">
                          <button
                            onClick={() => setEditingAdminId(adm.id)}
                            className="p-1.5 bg-sky-50 text-blue-700 hover:bg-sky-100 rounded-lg transition"
                            title={isHi ? 'अधिकार संपादित करें' : 'Edit Permissions'}
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleBanAdmin(adm)}
                            className={`p-1.5 rounded-lg transition ${
                              isBanned ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                            }`}
                            title={isBanned ? (isHi ? 'अनबैन करें' : 'Unban') : (isHi ? 'बैन करें' : 'Ban Admin')}
                          >
                            <Ban className="w-3.5 h-3.5" />
                          </button>

                          <button
                            onClick={() => handleDeleteAdmin(adm)}
                            className="p-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg transition"
                            title={isHi ? 'स्थायी रूप से हटाएं' : 'Delete Admin'}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

