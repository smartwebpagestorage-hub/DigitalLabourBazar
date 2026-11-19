import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Users, 
  AlertTriangle, 
  Scale, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  Search, 
  FileText, 
  Plus, 
  Clock, 
  ExternalLink,
  Ban,
  UserCheck,
  Eye,
  Building,
  RefreshCw,
  Trash2,
  Edit,
  Database,
  Award,
  Phone,
  Mail,
  HardHat,
  Filter,
  Check,
  X,
  Layers,
  Sparkles,
  Briefcase,
  FileSpreadsheet,
  History,
  RotateCcw,
  Receipt,
  Calendar,
  CreditCard,
  HardDrive,
  Download,
  DollarSign,
  Package,
  Building2,
  Landmark,
  ShieldAlert
} from 'lucide-react';
import { collection, doc, onSnapshot, updateDoc, deleteDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../../services/firebase';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { adminService } from '../../services/adminService';
import { jobsService } from '../../services/jobsService';
import { agreementService } from '../../services/agreementService';
import { ledgerService } from '../../services/ledgerService';
import { auditService } from '../../services/auditService';
import { backupService } from '../../services/backupService';
import { categoriesService } from '../../services/categoriesService';
import { siteSettingsService, SiteSettings } from '../../services/siteSettingsService';
import { DynamicCategoryManager } from './DynamicCategoryManager';
import { BackupRestoreManager } from './BackupRestoreManager';
import { PlatformPricingManager } from './PlatformPricingManager';
import { PlatformTabManager } from './PlatformTabManager';
import { MaterialMarketManager } from './MaterialMarketManager';
import { BOQBenchmarkRatesManager } from './BOQBenchmarkRatesManager';
import { AdminPermissionManager } from './AdminPermissionManager';
import { PlatformBankingManager } from './PlatformBankingManager';
import { SiteCmsCustomizer } from './SiteCmsCustomizer';
import { TestMaintenanceManager } from './TestMaintenanceManager';
import { UserProfile, RoleCode, UserType, SUPER_ADMIN_EMAIL } from '../../../../shared/types/user';
import { ROLE_LIST, MASTER_ROLES } from '../../../../shared/constants/roles';
import { JobPost } from '../../../../shared/types/jobs';
import { WorkAgreement } from '../../../../shared/types/agreement';
import { AttendanceRecord, AdvancePaymentRecord, DirectPaymentReceipt } from '../../../../shared/types/ledger';
import { AuditLogEntry } from '../../../../shared/types/audit';
import { 
  VerificationRequest, 
  DisputeTicket, 
  FraudAlert, 
  CityLocation, 
  AdminDashboardMetrics,
  DisputeStatus,
  AdminPermissions
} from '../../../../shared/types/admin';

interface SuperAdminDashboardProps {
  onOpenRegister?: () => void;
}

export const SuperAdminDashboard: React.FC<SuperAdminDashboardProps> = ({ onOpenRegister }) => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();
  const isHi = language === 'hi';

  const isSuperAdmin = 
    (currentUser?.email || '').trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() ||
    currentUser?.userType === 'SUPER_ADMIN';

  const [activeTab, setActiveTab] = useState<
    'admin_approvals' | 'test_mode' | 'cms' | 'banking' | 'users' | 'pricing' | 'tabs' | 'materials' | 'boq_rates' | 'categories' | 'jobs' | 'agreements' | 'ledger' | 'audit' | 'backup' | 'overview' | 'verifications' | 'disputes' | 'fraud' | 'cities'
  >(isSuperAdmin ? 'admin_approvals' : 'users');

  // Real-time Site Settings (including Test / Maintenance Mode status)
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(siteSettingsService.getSettings());
  useEffect(() => {
    const unsub = siteSettingsService.subscribe((s) => setSiteSettings(s));
    return unsub;
  }, []);
  
  // Real-time Firestore Registered Users
  const [firestoreUsers, setFirestoreUsers] = useState<UserProfile[]>([]);
  const [usersLoading, setUsersLoading] = useState<boolean>(true);
  
  // User Filters
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRoleFilter, setSelectedRoleFilter] = useState<string>('ALL');
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('ALL');
  const [selectedStatusFilter, setSelectedStatusFilter] = useState<string>('ALL');

  // Modals for User Management
  const [viewingUser, setViewingUser] = useState<UserProfile | null>(null);
  const [editingUser, setEditingUser] = useState<UserProfile | null>(null);
  const [newDesignation, setNewDesignation] = useState<string>('');
  const [newRoleCode, setNewRoleCode] = useState<RoleCode>('MASON');

  // Platform Entities State
  const [jobsList, setJobsList] = useState<JobPost[]>(jobsService.getJobs());
  const [agreementsList, setAgreementsList] = useState<WorkAgreement[]>(agreementService.getAllAgreements());
  const [attendanceList, setAttendanceList] = useState<AttendanceRecord[]>(ledgerService.getAllAttendanceRecords());
  const [receiptsList, setReceiptsList] = useState<DirectPaymentReceipt[]>(ledgerService.getAllPaymentReceipts());
  const [advancesList, setAdvancesList] = useState<AdvancePaymentRecord[]>(ledgerService.getAllAdvanceRecords());
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(auditService.getAuditLogs());
  const [auditSearchQuery, setAuditSearchQuery] = useState<string>('');
  const [auditFilterType, setAuditFilterType] = useState<string>('ALL');

  // Existing Admin states
  const [metrics, setMetrics] = useState<AdminDashboardMetrics>(adminService.getDashboardMetrics());
  const [verifications, setVerifications] = useState<VerificationRequest[]>(adminService.getVerificationRequests());
  const [disputes, setDisputes] = useState<DisputeTicket[]>(adminService.getDisputes());
  const [fraudAlerts, setFraudAlerts] = useState<FraudAlert[]>(adminService.getFraudAlerts(false));
  const [cities, setCities] = useState<CityLocation[]>(adminService.getCities());

  const [notification, setNotification] = useState<string | null>(null);

  // Rejection modal state
  const [selectedVerForReject, setSelectedVerForReject] = useState<VerificationRequest | null>(null);
  const [rejectReason, setRejectReason] = useState<string>('Document image blurry, please re-upload clear Aadhaar card');

  // Dispute resolution modal state
  const [selectedDisputeForResolve, setSelectedDisputeForResolve] = useState<DisputeTicket | null>(null);
  const [disputeNotes, setDisputeNotes] = useState<string>('');
  const [disputeNextStatus, setDisputeNextStatus] = useState<DisputeStatus>('RESOLVED');

  // Add City modal state
  const [isAddCityOpen, setIsAddCityOpen] = useState(false);
  const [newCityName, setNewCityName] = useState('');
  const [newCityNameHi, setNewCityNameHi] = useState('');
  const [newCityState, setNewCityState] = useState('Haryana');
  const [newCitySectors, setNewCitySectors] = useState(40);

  // Image preview modal
  const [previewImageUrl, setPreviewImageUrl] = useState<string | null>(null);

  // 1. Subscribe to Cloud Firestore "users" collection
  useEffect(() => {
    try {
      const usersCol = collection(db, 'users');
      const unsubscribe = onSnapshot(usersCol, (snapshot) => {
        const usersList: UserProfile[] = [];
        snapshot.forEach((docSnap) => {
          usersList.push({ id: docSnap.id, ...docSnap.data() } as UserProfile);
        });
        // Sort newest first
        usersList.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
        setFirestoreUsers(usersList);
        setUsersLoading(false);
      }, (err) => {
        console.warn('Firestore users listener error:', err.message);
        setUsersLoading(false);
      });

      return () => unsubscribe();
    } catch (err) {
      console.warn('Firestore users init error:', err);
      setUsersLoading(false);
    }
  }, []);

  const refreshData = () => {
    setMetrics(adminService.getDashboardMetrics());
    setVerifications(adminService.getVerificationRequests());
    setDisputes(adminService.getDisputes());
    setFraudAlerts(adminService.getFraudAlerts(false));
    setCities(adminService.getCities());
    setJobsList(jobsService.getJobs());
    setAgreementsList(agreementService.getAllAgreements());
    setAttendanceList(ledgerService.getAllAttendanceRecords());
    setReceiptsList(ledgerService.getAllPaymentReceipts());
    setAdvancesList(ledgerService.getAllAdvanceRecords());
    setAuditLogs(auditService.getAuditLogs());
  };

  useEffect(() => {
    refreshData();
    const unsubAdmin = adminService.subscribe(refreshData);
    const unsubJobs = jobsService.subscribe(() => setJobsList(jobsService.getJobs()));
    const unsubAgr = agreementService.subscribe(() => setAgreementsList(agreementService.getAllAgreements()));
    const unsubLedger = ledgerService.subscribe(() => {
      setAttendanceList(ledgerService.getAllAttendanceRecords());
      setReceiptsList(ledgerService.getAllPaymentReceipts());
      setAdvancesList(ledgerService.getAllAdvanceRecords());
    });
    const unsubAudit = auditService.subscribe(() => setAuditLogs(auditService.getAuditLogs()));

    return () => {
      unsubAdmin();
      unsubJobs();
      unsubAgr();
      unsubLedger();
      unsubAudit();
    };
  }, []);

  // Admin User Action: Verify and grant Gold Badge
  const handleVerifyUser = async (user: UserProfile) => {
    try {
      await updateDoc(doc(db, 'users', user.id), {
        'verification.isIdentityVerified': true,
        'verification.isSkillVerified': true,
        'verification.badgeType': 'GOLD',
        'verification.verifiedAt': new Date().toISOString()
      });

      await auditService.logAdminAction(
        'VERIFY_USER',
        'USER',
        user.id,
        `User ${user.fullName} (${user.mobileNumber}) verified with Gold Badge by Super Admin`,
        user.fullName
      );

      setNotification(
        language === 'hi'
          ? `${user.fullName} को सत्यापित किया गया और गोल्ड बैज प्रदान किया गया!`
          : `${user.fullName} has been verified and awarded Gold Badge!`
      );
      setTimeout(() => setNotification(null), 3500);
    } catch (err: any) {
      alert('Error updating user: ' + err.message);
    }
  };

  // Admin User Action: Toggle Suspend / Reactivate
  const handleToggleSuspendUser = async (user: UserProfile) => {
    if ((user.email || '').toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
      alert(language === 'hi' ? 'सर्वोच्च सुपर एडमिन खाते को निलंबित या बैन नहीं किया जा सकता!' : 'Apex Super Admin account cannot be suspended or banned!');
      return;
    }

    if ((user.isAdmin || user.userType === 'ADMIN' || user.userType === 'SUPER_ADMIN') && !isSuperAdmin) {
      alert(language === 'hi' ? 'केवल सर्वोच्च सुपर एडमिन (smart.webpage.storage@gmail.com) ही अन्य एडमिन को निलंबित या बैन कर सकते हैं!' : 'Only Apex Super Admin can suspend other admins!');
      return;
    }

    const newStatus = !user.isBlocked;
    try {
      await updateDoc(doc(db, 'users', user.id), {
        isBlocked: newStatus,
        adminStatus: newStatus ? 'BANNED' : 'APPROVED'
      });

      await auditService.logAdminAction(
        newStatus ? 'SUSPEND_USER' : 'UNSUSPEND_USER',
        'USER',
        user.id,
        `User ${user.fullName} (${user.mobileNumber}) account ${newStatus ? 'suspended' : 'reactivated'} by ${isSuperAdmin ? 'Apex Super Admin' : 'Admin'}`,
        user.fullName
      );

      setNotification(
        language === 'hi'
          ? `${user.fullName} का खाता ${newStatus ? 'निलंबित (Suspended/Banned)' : 'सक्रिय (Reactivated)'} किया गया!`
          : `${user.fullName} account ${newStatus ? 'Suspended/Banned' : 'Reactivated'}!`
      );
      setTimeout(() => setNotification(null), 3500);
    } catch (err: any) {
      alert('Error updating user status: ' + err.message);
    }
  };

  // Admin User Action: Delete user from Firestore
  const handleDeleteUser = async (user: UserProfile) => {
    if ((user.email || '').toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()) {
      alert(language === 'hi' ? 'सर्वोच्च सुपर एडमिन खाते को हटाया नहीं जा सकता!' : 'Apex Super Admin account cannot be deleted!');
      return;
    }

    if (!isSuperAdmin) {
      alert(language === 'hi' ? 'केवल सर्वोच्च सुपर एडमिन (smart.webpage.storage@gmail.com) ही उपयोगकर्ता खाता स्थायी रूप से हटा सकते हैं!' : 'Only Apex Super Admin can delete user accounts!');
      return;
    }

    const confirmed = window.confirm(
      language === 'hi'
        ? `⚠️ चेतावनी: क्या आप सचमुच '${user.fullName}' (${user.mobileNumber}) का खाता डेटाबेस (Firestore) से स्थायी रूप से हटाना चाहते हैं? यह क्रिया वापस नहीं ली जा सकती!`
        : `⚠️ Warning: Are you sure you want to delete '${user.fullName}' (${user.mobileNumber}) from Firestore permanently? This cannot be undone!`
    );
    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, 'users', user.id));
      await deleteDoc(doc(db, 'admins', user.id)).catch(() => {});
      await deleteDoc(doc(db, 'workerProfiles', user.id)).catch(() => {});

      await auditService.logAdminAction(
        'DELETE_USER',
        'USER',
        user.id,
        `User ${user.fullName} (${user.mobileNumber}, Role: ${user.primaryRole}) permanently deleted from Firestore by Super Admin`,
        user.fullName
      );

      setNotification(
        language === 'hi'
          ? `${user.fullName} का खाता Firestore से स्थायी रूप से हटा दिया गया!`
          : `${user.fullName} has been permanently deleted from Firestore!`
      );
      setTimeout(() => setNotification(null), 3500);
    } catch (err: any) {
      alert('Error deleting user: ' + err.message);
    }
  };

  // Admin User Action: Open Designation Edit Modal
  const handleOpenEditDesignation = (user: UserProfile) => {
    setEditingUser(user);
    setNewDesignation(user.designation || user.primaryRole);
    setNewRoleCode(user.primaryRole);
  };

  const handleSaveDesignation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;

    try {
      const roleDef = MASTER_ROLES[newRoleCode];
      const desigTitle = newDesignation.trim() || (roleDef ? (language === 'hi' ? roleDef.nameHi : roleDef.nameEn) : newRoleCode);
      await updateDoc(doc(db, 'users', editingUser.id), {
        primaryRole: newRoleCode,
        designation: desigTitle,
        isWorker: roleDef ? roleDef.isProvider : editingUser.isWorker
      });

      await auditService.logAdminAction(
        'UPDATE_USER_ROLE',
        'USER',
        editingUser.id,
        `Updated role & designation to '${desigTitle}' (${newRoleCode}) for user ${editingUser.fullName}`,
        editingUser.fullName
      );

      setEditingUser(null);
      setNotification(
        language === 'hi'
          ? `${editingUser.fullName} का पद '${desigTitle}' सफलतापूर्वक अपडेट हुआ!`
          : `${editingUser.fullName} designation updated to '${desigTitle}'!`
      );
      setTimeout(() => setNotification(null), 3500);
    } catch (err: any) {
      alert('Error updating designation: ' + err.message);
    }
  };

  // Admin Action: Delete Job
  const handleDeleteJob = async (job: JobPost) => {
    const confirmed = window.confirm(
      language === 'hi'
        ? `क्या आप सचमुच नौकरी '${job.title}' को हटाना चाहते हैं?`
        : `Are you sure you want to delete job '${job.title}'?`
    );
    if (!confirmed) return;

    jobsService.deleteJob(job.id);
    await auditService.logAdminAction(
      'DELETE_JOB',
      'JOB',
      job.id,
      `Job post '${job.title}' (ID: ${job.id}) deleted by Admin`,
      job.title
    );

    setNotification(
      language === 'hi' ? `नौकरी '${job.title}' हटा दी गई!` : `Job '${job.title}' deleted successfully!`
    );
    setTimeout(() => setNotification(null), 3500);
  };

  // Admin Action: Delete Work Agreement
  const handleDeleteAgreement = async (agr: WorkAgreement) => {
    const confirmed = window.confirm(
      language === 'hi'
        ? `क्या आप सचमुच अनुबंध '${agr.agreementNumber}' को हटाना चाहते हैं?`
        : `Are you sure you want to delete agreement '${agr.agreementNumber}'?`
    );
    if (!confirmed) return;

    agreementService.deleteAgreement(agr.id);
    await auditService.logAdminAction(
      'DELETE_AGREEMENT',
      'AGREEMENT',
      agr.id,
      `Work agreement #${agr.agreementNumber} between ${agr.customerName} and ${agr.workerName} deleted`,
      agr.agreementNumber
    );

    setNotification(
      language === 'hi' ? `अनुबंध #${agr.agreementNumber} हटा दिया गया!` : `Agreement #${agr.agreementNumber} deleted!`
    );
    setTimeout(() => setNotification(null), 3500);
  };

  // Admin Action: Delete Attendance Record
  const handleDeleteAttendance = async (att: AttendanceRecord) => {
    ledgerService.deleteAttendanceRecord(att.id);
    await auditService.logAdminAction(
      'DELETE_ATTENDANCE',
      'ATTENDANCE',
      att.id,
      `Attendance record of ${att.workerName} (${att.date}, Status: ${att.status}) deleted`,
      att.workerName
    );

    setNotification(
      language === 'hi' ? `${att.workerName} का हाजिरी रिकॉर्ड हटा दिया गया!` : `Attendance record for ${att.workerName} deleted!`
    );
    setTimeout(() => setNotification(null), 3500);
  };

  // Admin Action: Delete Payment Receipt
  const handleDeleteReceipt = async (rcp: DirectPaymentReceipt) => {
    const confirmed = window.confirm(
      language === 'hi'
        ? `क्या आप सचमुच रसीद #${rcp.receiptNumber} (₹${rcp.amount}) को हटाना चाहते हैं?`
        : `Are you sure you want to delete receipt #${rcp.receiptNumber} (₹${rcp.amount})?`
    );
    if (!confirmed) return;

    ledgerService.deletePaymentReceipt(rcp.id);
    await auditService.logAdminAction(
      'DELETE_RECEIPT',
      'RECEIPT',
      rcp.id,
      `Payment receipt #${rcp.receiptNumber} (₹${rcp.amount} to ${rcp.workerName}) deleted`,
      rcp.receiptNumber
    );

    setNotification(
      language === 'hi' ? `रसीद #${rcp.receiptNumber} हटा दी गई!` : `Receipt #${rcp.receiptNumber} deleted!`
    );
    setTimeout(() => setNotification(null), 3500);
  };

  // Admin Action: Delete Advance Payment Record
  const handleDeleteAdvance = async (adv: AdvancePaymentRecord) => {
    ledgerService.deleteAdvanceRecord(adv.id);
    await auditService.logAdminAction(
      'DELETE_ADVANCE',
      'ADVANCE',
      adv.id,
      `Advance payment of ₹${adv.amount} to ${adv.workerName} deleted`,
      adv.workerName
    );

    setNotification(
      language === 'hi' ? `₹${adv.amount} की पेशगी (Advance) हटा दी गई!` : `Advance of ₹${adv.amount} deleted!`
    );
    setTimeout(() => setNotification(null), 3500);
  };

  // Admin Action: Purge All Demo / Mock Cache for 100% Fresh Start (with Auto-Snapshot to avoid data loss)
  const handlePurgeMockCache = async () => {
    const confirmed = window.confirm(
      language === 'hi'
        ? '⚠️ क्या आप सचमुच सारा लोकल डेमो/मोक डेटा (हाजिरी, लेजर, अनुबंध, जॉब्स) खाली करके 100% फ्रेश स्टार्ट करना चाहते हैं? (डेटा सुरक्षा के लिए वर्तमान स्थिति का एक ऑटो-स्नैपशॉट पहले से सुरक्षित कर लिया जाएगा)'
        : '⚠️ Are you sure you want to purge all local mock/demo caches across Ledger, Attendance, Agreements, and Jobs for a 100% fresh start? (An automated safety snapshot will be recorded first)'
    );
    if (!confirmed) return;

    // Automatic pre-purge safety snapshot to prevent accidental data loss!
    try {
      const currentBackup = await backupService.generateFullBackupData('Pre-Purge Auto Snapshot');
      backupService.createSafetySnapshot(
        'Auto Snapshot Before Purge',
        currentBackup,
        `Auto-snapshot created before admin cache purge (${currentBackup.metadata.totalEntities} items captured)`
      );
    } catch (e) {
      console.warn('Could not record pre-purge safety snapshot:', e);
    }

    ledgerService.clearAllMockData();
    agreementService.clearAllMockData();
    jobsService.clearAllMockData();
    adminService.clearAllMockData();

    await auditService.logAdminAction(
      'PURGE_SYSTEM_CACHE',
      'SYSTEM',
      'local_cache',
      'Super Admin purged all demo caches across Ledger, Attendance, Agreements, Jobs, and Admin Services for clean test launch',
      'Local Storage'
    );

    refreshData();
    setNotification(
      language === 'hi'
        ? '✨ सभी डेमो व मोक डेटा हटा दिया गया है! सिस्टम अब पूरी तरह फ्रेश स्थिति में है। (सुरक्षा स्नैपशॉट बैकअप में सहेज लिया गया है)'
        : '✨ All demo and mock data cleared! Platform is now 100% fresh. (Safety snapshot saved in Backup Hub)'
    );
    setTimeout(() => setNotification(null), 5000);
  };

  // Verification & Dispute Handlers
  const handleApproveVerification = (req: VerificationRequest) => {
    adminService.approveVerification(req.id);
    setNotification(
      language === 'hi'
        ? `${req.userName} का सत्यापन स्वीकृत! सत्यापित ब्लू टिक बैज प्रदान किया गया।`
        : `KYC approved for ${req.userName}! Verified Blue Tick badge granted.`
    );
    setTimeout(() => setNotification(null), 3500);
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVerForReject) return;

    adminService.rejectVerification(selectedVerForReject.id, rejectReason);
    setSelectedVerForReject(null);
    setNotification(
      language === 'hi'
        ? `सत्यापन अस्वीकृत किया गया और उपयोगकर्ता को कारण भेजा गया।`
        : `Verification rejected with feedback sent to worker.`
    );
    setTimeout(() => setNotification(null), 3500);
  };

  const handleConfirmDisputeUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDisputeForResolve) return;

    adminService.updateDisputeStatus(selectedDisputeForResolve.id, disputeNextStatus, disputeNotes);
    setSelectedDisputeForResolve(null);
    setNotification(
      language === 'hi'
        ? `विवाद टिकट ${selectedDisputeForResolve.ticketNumber} की स्थिति बदलकर '${disputeNextStatus}' की गई!`
        : `Dispute ticket ${selectedDisputeForResolve.ticketNumber} marked as ${disputeNextStatus}!`
    );
    setTimeout(() => setNotification(null), 3500);
  };

  const handleDismissFraud = (alertId: string) => {
    adminService.dismissFraudAlert(alertId);
    setNotification(
      language === 'hi' ? 'सुरक्षा चेतावनी खारिज की गई।' : 'Fraud security alert dismissed.'
    );
    setTimeout(() => setNotification(null), 3000);
  };

  const handleCreateCity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCityName || !newCityNameHi) return;

    adminService.addCity(
      newCityName,
      newCityNameHi,
      newCityState,
      newCitySectors
    );

    setIsAddCityOpen(false);
    setNewCityName('');
    setNewCityNameHi('');
    setNotification(
      language === 'hi'
        ? `नया शहर '${newCityNameHi}' सक्रिय किया गया!`
        : `New city '${newCityName}' onboarded!`
    );
    setTimeout(() => setNotification(null), 3500);
  };

  // Filtered Users List
  const filteredUsers = firestoreUsers.filter((u) => {
    // 1. Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = u.fullName?.toLowerCase().includes(q);
      const matchPhone = u.mobileNumber?.includes(q);
      const matchEmail = u.email?.toLowerCase().includes(q);
      const matchDesig = (u.designation || u.primaryRole)?.toLowerCase().includes(q);
      const matchSector = u.location?.sector?.toLowerCase().includes(q);
      if (!matchName && !matchPhone && !matchEmail && !matchDesig && !matchSector) {
        return false;
      }
    }

    // 2. Role Filter
    if (selectedRoleFilter !== 'ALL' && u.primaryRole !== selectedRoleFilter) {
      return false;
    }

    // 3. User Type Filter
    if (selectedTypeFilter !== 'ALL' && u.userType !== selectedTypeFilter) {
      return false;
    }

    // 4. Status Filter
    if (selectedStatusFilter === 'ACTIVE' && u.isBlocked) return false;
    if (selectedStatusFilter === 'BLOCKED' && !u.isBlocked) return false;
    if (selectedStatusFilter === 'VERIFIED' && (!u.verification?.isIdentityVerified && u.verification?.badgeType !== 'GOLD')) return false;

    return true;
  });

  const totalWorkers = firestoreUsers.filter((u) => u.isWorker || u.userType === 'WORKER').length;
  const totalCustomers = firestoreUsers.filter((u) => u.isCustomer && !u.isWorker).length;
  const totalAdmins = firestoreUsers.filter((u) => u.isAdmin || u.userType === 'ADMIN').length;
  const totalVerified = firestoreUsers.filter((u) => u.verification?.isIdentityVerified || u.verification?.badgeType === 'GOLD').length;

  return (
    <div className="space-y-6 w-full mx-auto px-1 sm:px-3 lg:px-4 py-4">
      {/* Super Admin Top Header */}
      <div className="bg-sky-950 text-white p-6 rounded-3xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4 border border-sky-800">
        <div>
          <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-sky-300 uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>{language === 'hi' ? 'लेबर बाज़ार सुपर एडमिन पोर्टल' : 'Labour Bazar Super Admin Center'}</span>
            <span className="text-slate-400">•</span>
            <span className="text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30 flex items-center space-x-1">
              <Database className="w-3 h-3" />
              <span>Firebase Console: kamgar-b179a</span>
            </span>
            {isSuperAdmin ? (
              <span className="bg-amber-500/20 text-amber-300 border border-amber-500/40 px-2.5 py-0.5 rounded-full font-bold flex items-center gap-1">
                <span>👑 Apex Super Admin</span>
                <span className="text-[10px] text-amber-200 font-mono">({SUPER_ADMIN_EMAIL})</span>
              </span>
            ) : (
              <span className="bg-blue-500/20 text-blue-200 border border-blue-400/40 px-2.5 py-0.5 rounded-full font-bold">
                🛡️ Delegated Admin ({currentUser?.email || currentUser?.designation})
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-black mt-1">
            {language === 'hi' ? 'केंद्रीय प्रशासनिक नियंत्रण कक्ष' : 'Master Operations & Security Control'}
          </h1>
          <p className="text-xs text-sky-200 mt-1 max-w-2xl">
            {isSuperAdmin
              ? (language === 'hi' 
                  ? 'सर्वोच्च नियंत्रण: एडमिन अधिकार आवंटन, डेटाबेस प्रबंधन, सभी उपयोगकर्ताओं पर बैन/डिलीट अधिकार।'
                  : 'Apex Authority: Manage admins, grant/revoke permissions, full database access, ban/delete any user.')
              : (language === 'hi'
                  ? 'विभागीय एडमिन कंसोल: केवल सुपर एडमिन द्वारा सौंपे गए अधिकारों व टैब्स का प्रबंधन।'
                  : 'Delegated Admin Console: Manage only the modules authorized by Super Admin.')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenRegister && (
            <button
              onClick={onOpenRegister}
              className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? '+ नया कामगार' : '+ Register'}</span>
            </button>
          )}

          {/* Backup button only if Super Admin or has canExportBackup */}
          {(isSuperAdmin || currentUser?.adminPermissions?.canExportBackup) && (
            <button
              onClick={() => setActiveTab('backup')}
              title={language === 'hi' ? 'डेटा बैकअप, रीस्टोर व सुरक्षा स्नैपशॉट्स' : 'System Backup, Restore & Safety Snapshots'}
              className="flex items-center gap-1.5 px-3 py-2 bg-emerald-700/80 hover:bg-emerald-600 text-white rounded-xl text-xs font-bold transition shadow-sm border border-emerald-500/40"
            >
              <HardDrive className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? '💾 बैकअप व रीस्टोर' : '💾 Backup Hub'}</span>
            </button>
          )}

          {isSuperAdmin && (
            <button
              onClick={() => setActiveTab('backup')}
              title={language === 'hi' ? 'सभी टेस्ट डेटा हटाकर रियल-वर्ल्ड फ्रेश स्टार्ट करें (पासवर्ड संरक्षित)' : 'Purge test data for real-world launch (password protected)'}
              className="flex items-center gap-1.5 px-3 py-2 bg-rose-700/80 hover:bg-rose-600 text-white rounded-xl text-xs font-bold transition shadow-sm border border-rose-500/40 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? '⚡ क्लीन डेटा (Sarwan@824201)' : '⚡ Clean Test Data'}</span>
            </button>
          )}

          <button
            onClick={() => setActiveTab('test_mode')}
            title={language === 'hi' ? 'टेस्ट व मेंटेनेंस मोड कंट्रोलर (डेटा सुरक्षा शील्ड)' : 'Test & Maintenance Mode Controller'}
            className={`flex items-center gap-1.5 px-3 py-2 ${
              siteSettings.maintenanceMode
                ? 'bg-amber-600 hover:bg-amber-500 ring-2 ring-amber-300 text-white animate-pulse'
                : 'bg-indigo-700/90 hover:bg-indigo-600 text-white'
            } rounded-xl text-xs font-bold transition shadow-sm border border-indigo-400/40`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>
              {siteSettings.maintenanceMode 
                ? (language === 'hi' ? '🧪 टेस्ट मोड [चालू ⚠️]' : '🧪 Test Mode [ON ⚠️]') 
                : (language === 'hi' ? '🧪 टेस्ट मोड' : '🧪 Test Mode')}
            </span>
          </button>

          <button
            onClick={refreshData}
            className="flex items-center gap-1.5 px-3 py-2 bg-sky-900 hover:bg-sky-800 text-sky-200 rounded-xl text-xs font-semibold transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'ताज़ा करें' : 'Refresh'}</span>
          </button>
        </div>
      </div>

      {notification && (
        <div className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-800 px-4 py-3 rounded-xl text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Main Navigation Tabs - Fully Justified Across Screen */}
      <div className="flex flex-wrap items-stretch justify-between gap-2 border-b border-sky-200 pb-3 w-full">
        {[
          ...(isSuperAdmin ? [{
            key: 'admin_approvals',
            label: language === 'hi' ? '🔐 एडमिन स्वीकृति व अधिकार' : '🔐 Admin Rights & Approvals',
            icon: ShieldCheck,
            badge: 'Super Admin',
            requiredPerm: null
          }] : []),
          { 
            key: 'test_mode', 
            label: language === 'hi' ? '🧪 टेस्ट व मेंटेनेंस मोड' : '🧪 Test & Maintenance', 
            icon: ShieldAlert, 
            badge: siteSettings.maintenanceMode ? (language === 'hi' ? 'चालू ⚠️' : 'ON ⚠️') : null, 
            requiredPerm: null 
          },
          { 
            key: 'cms', 
            label: language === 'hi' ? '✨ वेबसाइट कस्टमाइज़र व Gemini AI' : '✨ Site CMS & Gemini AI', 
            icon: Sparkles, 
            badge: 'Gemini AI ✨', 
            requiredPerm: 'canManageTabs' 
          },
          { 
            key: 'banking', 
            label: language === 'hi' ? '🏦 बैंक खाता व UPI पेमेंट गेटवे' : '🏦 Platform Banking & UPI', 
            icon: Landmark, 
            badge: 'Live', 
            requiredPerm: 'canViewFinances' 
          },
          { key: 'users', label: language === 'hi' ? '👥 पंजीकृत कामगार व उपयोगकर्ता' : '👥 Users & Kamgars', icon: Users, badge: firestoreUsers.length, requiredPerm: 'canManageUsers' },
          { key: 'tabs', label: language === 'hi' ? '🧭 नेविगेशन टैब CMS' : '🧭 Dynamic Tabs CMS', icon: Layers, badge: null, requiredPerm: 'canManageTabs' },
          { key: 'materials', label: language === 'hi' ? '🧱 निर्माण सामग्री बाजार' : '🧱 Material Market', icon: Package, badge: null, requiredPerm: 'canManageRates' },
          { key: 'boq_rates', label: language === 'hi' ? '📐 बीओक्यू मंडी दरें' : '📐 BOQ Mandi Rates', icon: Building2, badge: null, requiredPerm: 'canManageRates' },
          { key: 'pricing', label: language === 'hi' ? '⚙️ प्लेटफॉर्म शुल्क व दरें' : '⚙️ Fee Engine', icon: DollarSign, badge: null, requiredPerm: 'canManageRates' },
          { key: 'categories', label: language === 'hi' ? '🏷️ कार्य व पेशा श्रेणियां' : '🏷️ Categories', icon: Layers, badge: 22, requiredPerm: 'canManageCategories' },
          { key: 'jobs', label: language === 'hi' ? '🔨 सक्रिय नौकरियां' : '🔨 Posted Jobs', icon: Briefcase, badge: jobsList.length, requiredPerm: 'canManageUsers' },
          { key: 'agreements', label: language === 'hi' ? '📝 अनुबंध व हाजिरी' : '📝 Agreements & Haziri', icon: FileSpreadsheet, badge: agreementsList.length, requiredPerm: 'canManageUsers' },
          { key: 'ledger', label: language === 'hi' ? '💰 भुगतान रसीदें व लेजर' : '💰 Payment Receipts', icon: Receipt, badge: receiptsList.length, requiredPerm: 'canViewFinances' },
          { key: 'audit', label: language === 'hi' ? '📋 सिस्टम ऑडिट लॉग' : '📋 System Audit Logs', icon: History, badge: auditLogs.length, requiredPerm: null },
          { key: 'backup', label: language === 'hi' ? '💾 बैकअप व रीस्टोर' : '💾 Backup & Restore', icon: HardDrive, badge: null, requiredPerm: 'canExportBackup' },
          { key: 'overview', label: language === 'hi' ? '📊 स्थिति सारांश' : '📊 Overview', icon: FileText, badge: null, requiredPerm: null },
          { key: 'verifications', label: language === 'hi' ? '🛡️ पहचान सत्यापन KYC' : '🛡️ KYC Approvals', icon: UserCheck, badge: verifications.filter(v => v.status === 'PENDING').length, requiredPerm: 'canManageUsers' },
          { key: 'disputes', label: language === 'hi' ? '⚖️ विवाद निवारण' : '⚖️ Disputes', icon: Scale, badge: metrics.openDisputes, requiredPerm: 'canManageDisputes' },
          { key: 'fraud', label: language === 'hi' ? '⚠️ सुरक्षा अलर्ट' : '⚠️ Fraud Alerts', icon: AlertTriangle, badge: metrics.activeFraudAlerts, requiredPerm: 'canManageDisputes' },
          { key: 'cities', label: language === 'hi' ? '📍 शहर कवरेज' : '📍 Cities', icon: MapPin, badge: metrics.activeCities, requiredPerm: null }
        ]
        .filter((tab) => {
          if (isSuperAdmin) return true;
          if (!tab.requiredPerm) return true;
          const perms = currentUser?.adminPermissions;
          return Boolean(perms && perms[tab.requiredPerm as keyof AdminPermissions]);
        })
        .map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key as any)}
              className={`flex-1 min-w-[160px] sm:min-w-[200px] flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-xs font-bold transition shadow-2xs ${
                isActive
                  ? 'bg-blue-600 text-white shadow-sm ring-2 ring-blue-500/20'
                  : 'bg-white text-slate-700 hover:bg-sky-50 border border-sky-200'
              }`}
            >
              <span className="flex items-center gap-1.5 truncate">
                <Icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? 'text-white' : 'text-blue-600'}`} />
                <span className="truncate">{tab.label}</span>
              </span>
              {tab.badge !== null && (
                <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                  isActive ? 'bg-white text-blue-900' : 'bg-sky-100 text-blue-800'
                }`}>
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ========================================================= */}
      {/* TAB 0: SUPER ADMIN APPROVALS & PERMISSION ASSIGNMENT */}
      {/* ========================================================= */}
      {activeTab === 'admin_approvals' && isSuperAdmin && (
        <AdminPermissionManager />
      )}

      {/* ========================================================= */}
      {/* TAB 0.05: TEST & MAINTENANCE MODE (DATA PROTECTION SHIELD) */}
      {/* ========================================================= */}
      {activeTab === 'test_mode' && (
        <TestMaintenanceManager />
      )}

      {/* ========================================================= */}
      {/* TAB 0.1: ZERO-CODE WEBSITE CMS & APPEARANCE CUSTOMIZER */}
      {/* ========================================================= */}
      {activeTab === 'cms' && (
        <SiteCmsCustomizer onNavigateToCategories={() => setActiveTab('categories')} />
      )}

      {/* ========================================================= */}
      {/* TAB 0.5: PLATFORM OFFICIAL BANKING & UPI GATEWAY MANAGER */}
      {/* ========================================================= */}
      {activeTab === 'banking' && (
        <PlatformBankingManager />
      )}

      {/* ========================================================= */}
      {/* TAB 1: ALL REGISTERED USERS & KAMGAR DETAILS (PRIMARY TAB) */}
      {/* ========================================================= */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Top Metrics Row */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div className="bg-white p-4 rounded-2xl border border-sky-200 shadow-sm">
              <span className="text-[11px] font-bold text-slate-500 uppercase">
                {language === 'hi' ? 'कुल पंजीकृत' : 'Total Registered'}
              </span>
              <div className="text-2xl font-black text-blue-950 mt-1">{firestoreUsers.length}</div>
              <p className="text-[11px] text-blue-800 font-medium mt-0.5">Firestore 'users'</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-sky-200 shadow-sm">
              <span className="text-[11px] font-bold text-slate-500 uppercase">
                {language === 'hi' ? 'कामगार / कारीगर' : 'Total Workers'}
              </span>
              <div className="text-2xl font-black text-amber-600 mt-1">{totalWorkers}</div>
              <p className="text-[11px] text-amber-800 font-medium mt-0.5">Provider Roles</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-sky-200 shadow-sm">
              <span className="text-[11px] font-bold text-slate-500 uppercase">
                {language === 'hi' ? 'ग्राहक / उपभोक्ता' : 'Customers'}
              </span>
              <div className="text-2xl font-black text-emerald-600 mt-1">{totalCustomers}</div>
              <p className="text-[11px] text-emerald-800 font-medium mt-0.5">Homeowners / Hirers</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-sky-200 shadow-sm">
              <span className="text-[11px] font-bold text-slate-500 uppercase">
                {language === 'hi' ? 'सत्यापित (Verified)' : 'Verified Accounts'}
              </span>
              <div className="text-2xl font-black text-blue-600 mt-1">{totalVerified}</div>
              <p className="text-[11px] text-blue-800 font-medium mt-0.5">Gold / Blue Tick</p>
            </div>

            <div className="bg-white p-4 rounded-2xl border border-sky-200 shadow-sm">
              <span className="text-[11px] font-bold text-slate-500 uppercase">
                {language === 'hi' ? 'सुपर एडमिन' : 'Super Admins'}
              </span>
              <div className="text-2xl font-black text-rose-600 mt-1">{totalAdmins}</div>
              <p className="text-[11px] text-rose-800 font-medium mt-0.5">Secret Authorized</p>
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="bg-white p-4 rounded-2xl border border-sky-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-3">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={language === 'hi' ? 'नाम, मोबाइल, पद या सेक्टर खोजें...' : 'Search name, phone, designation...'}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              {/* Role Dropdown */}
              <select
                value={selectedRoleFilter}
                onChange={(e) => setSelectedRoleFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="ALL">{language === 'hi' ? 'सभी 22 कार्य पद (All)' : 'All Designations'}</option>
                {ROLE_LIST.map((r) => (
                  <option key={r.code} value={r.code}>
                    {language === 'hi' ? r.nameHi : r.nameEn} ({r.code})
                  </option>
                ))}
              </select>

              {/* User Type Dropdown */}
              <select
                value={selectedTypeFilter}
                onChange={(e) => setSelectedTypeFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="ALL">{language === 'hi' ? 'सभी प्रकार' : 'All Types'}</option>
                <option value="WORKER">WORKER (कारीगर)</option>
                <option value="CUSTOMER">CUSTOMER (ग्राहक)</option>
                <option value="ADMIN">ADMIN (सुपर एडमिन)</option>
              </select>

              {/* Status Filter */}
              <select
                value={selectedStatusFilter}
                onChange={(e) => setSelectedStatusFilter(e.target.value)}
                className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="ALL">{language === 'hi' ? 'सभी स्टेटस' : 'All Status'}</option>
                <option value="ACTIVE">{language === 'hi' ? 'सक्रिय (Active)' : 'Active'}</option>
                <option value="VERIFIED">{language === 'hi' ? 'सत्यापित (Gold Badge)' : 'Verified'}</option>
                <option value="BLOCKED">{language === 'hi' ? 'निलंबित (Suspended)' : 'Suspended'}</option>
              </select>
            </div>
          </div>

          {/* Registered Users Data Table */}
          <div className="bg-white rounded-2xl border border-sky-200 shadow-sm overflow-hidden">
            <div className="p-4 border-b border-sky-100 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900 text-sm">
                  {language === 'hi' ? 'पंजीकृत उपयोगकर्ता सूची (Cloud Firestore Live)' : 'Live Registered Users Directory'}
                </h3>
                <p className="text-[11px] text-slate-500">
                  {filteredUsers.length} {language === 'hi' ? 'उपयोगकर्ता प्रदर्शित' : 'users matching filter'}
                </p>
              </div>

              <div className="flex items-center space-x-2 text-[11px] font-semibold text-blue-900 bg-sky-50 px-3 py-1 rounded-lg border border-sky-200">
                <Database className="w-3.5 h-3.5 text-blue-600" />
                <span>Collection: users</span>
              </div>
            </div>

            {usersLoading ? (
              <div className="p-12 text-center text-slate-400">
                <RefreshCw className="w-8 h-8 animate-spin mx-auto mb-2 text-blue-500" />
                <p className="text-xs">{language === 'hi' ? 'Firebase से डेटा लोड हो रहा है...' : 'Loading users from Firebase...'}</p>
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="p-12 text-center text-slate-400">
                <Users className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                <h4 className="font-bold text-slate-700 text-sm mb-1">
                  {language === 'hi' ? 'कोई उपयोगकर्ता नहीं मिला' : 'No users found matching query'}
                </h4>
                <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
                  {language === 'hi' 
                    ? 'सभी डमी डेटा हटा दिए गए हैं। आप "+ नया कामगार पंजीकृत करें" बटन दबाकर वास्तविक यूज़र जोड़ सकते हैं।' 
                    : 'Zero mock data. Click "+ Register Kamgar" to register real accounts.'}
                </p>
                {onOpenRegister && (
                  <button
                    onClick={onOpenRegister}
                    className="px-4 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition"
                  >
                    {language === 'hi' ? '+ नया कामगार पंजीकृत करें' : '+ Register Kamgar'}
                  </button>
                )}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-sky-50/70 text-slate-700 font-bold border-b border-sky-100">
                      <th className="py-3 px-4">{language === 'hi' ? 'कामगार / नाम' : 'User / Name'}</th>
                      <th className="py-3 px-4">{language === 'hi' ? 'पद व श्रेणी' : 'Designation / Role'}</th>
                      <th className="py-3 px-4">{language === 'hi' ? 'मोबाइल व संपर्क' : 'Contact'}</th>
                      <th className="py-3 px-4">{language === 'hi' ? 'लोकेशन / सेक्टर' : 'Location'}</th>
                      <th className="py-3 px-4">{language === 'hi' ? 'सत्यापन बैज' : 'Badge'}</th>
                      <th className="py-3 px-4">{language === 'hi' ? 'स्थिति' : 'Status'}</th>
                      <th className="py-3 px-4 text-right">{language === 'hi' ? 'नियंत्रण कार्य (Actions)' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredUsers.map((u) => {
                      const isVerified = u.verification?.isIdentityVerified || u.verification?.badgeType === 'GOLD';
                      const isBlocked = Boolean(u.isBlocked);
                      const isAdmin = Boolean(u.isAdmin || u.userType === 'ADMIN');

                      return (
                        <tr key={u.id} className="hover:bg-sky-50/40 transition">
                          {/* Name & Avatar */}
                          <td className="py-3 px-4">
                            <div className="flex items-center space-x-3">
                              {u.photoURL ? (
                                <img src={u.photoURL} alt={u.fullName} className="w-9 h-9 rounded-full object-cover border border-sky-300" />
                              ) : (
                                <div className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-white text-xs ${
                                  isAdmin ? 'bg-rose-600' : u.isWorker ? 'bg-amber-600' : 'bg-blue-600'
                                }`}>
                                  {u.fullName ? u.fullName.charAt(0).toUpperCase() : 'U'}
                                </div>
                              )}
                              <div>
                                <div className="font-bold text-slate-900 flex items-center space-x-1.5">
                                  <span>{u.fullName}</span>
                                  {isAdmin && (
                                    <span className="text-[9px] bg-rose-100 text-rose-800 font-bold px-1.5 py-0.2 rounded">
                                      Admin
                                    </span>
                                  )}
                                </div>
                                <span className="text-[10px] text-slate-400 font-mono">
                                  ID: {u.id.substring(0, 14)}...
                                </span>
                              </div>
                            </div>
                          </td>

                          {/* Designation */}
                          <td className="py-3 px-4">
                            <div className="font-semibold text-blue-950">
                              {u.designation || u.primaryRole}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {u.primaryRole} • {u.userType}
                            </div>
                          </td>

                          {/* Contact */}
                          <td className="py-3 px-4">
                            <div className="font-mono text-slate-900 font-medium">
                              {u.mobileNumber}
                            </div>
                            {u.email && (
                              <div className="text-[10px] text-slate-500 truncate max-w-[140px]">
                                {u.email}
                              </div>
                            )}
                          </td>

                          {/* Location */}
                          <td className="py-3 px-4">
                            <div className="font-medium text-slate-800">
                              {u.location?.sector || 'Faridabad'}
                            </div>
                            <div className="text-[10px] text-slate-500">
                              {u.location?.city || 'Faridabad'}, {u.location?.pinCode || '121007'}
                            </div>
                          </td>

                          {/* Badge */}
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold inline-flex items-center space-x-1 ${
                              isVerified 
                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' 
                                : 'bg-slate-100 text-slate-600'
                            }`}>
                              {isVerified && <CheckCircle2 className="w-3 h-3 text-emerald-600" />}
                              <span>{u.verification?.badgeType || 'NONE'}</span>
                            </span>
                          </td>

                          {/* Status */}
                          <td className="py-3 px-4">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                              isBlocked 
                                ? 'bg-rose-100 text-rose-800' 
                                : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {isBlocked ? (language === 'hi' ? 'निलंबित' : 'Suspended') : (language === 'hi' ? 'सक्रिय' : 'Active')}
                            </span>
                          </td>

                          {/* Actions */}
                          <td className="py-3 px-4 text-right">
                            <div className="flex items-center justify-end space-x-1.5">
                              {/* View Details */}
                              <button
                                onClick={() => setViewingUser(u)}
                                className="p-1.5 bg-sky-50 text-blue-700 hover:bg-sky-100 rounded-lg transition"
                                title={language === 'hi' ? 'पूर्ण विवरण देखें' : 'View Full Details'}
                              >
                                <Eye className="w-4 h-4" />
                              </button>

                              {/* Verify / Give Badge */}
                              <button
                                onClick={() => handleVerifyUser(u)}
                                className="p-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition"
                                title={language === 'hi' ? 'सत्यापित करें व गोल्ड बैज दें' : 'Verify & Grant Gold Badge'}
                              >
                                <Award className="w-4 h-4" />
                              </button>

                              {/* Edit Designation */}
                              <button
                                onClick={() => handleOpenEditDesignation(u)}
                                className="p-1.5 bg-amber-50 text-amber-700 hover:bg-amber-100 rounded-lg transition"
                                title={language === 'hi' ? 'पद व श्रेणी बदलें' : 'Change Designation / Trade'}
                              >
                                <Edit className="w-4 h-4" />
                              </button>

                              {/* Suspend / Ban / Active */}
                              {u.email?.toLowerCase() !== SUPER_ADMIN_EMAIL.toLowerCase() && (isSuperAdmin || currentUser?.adminPermissions?.canManageUsers) && (
                                <button
                                  onClick={() => handleToggleSuspendUser(u)}
                                  className={`p-1.5 rounded-lg transition ${
                                    isBlocked 
                                      ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100' 
                                      : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                                  }`}
                                  title={isBlocked ? (language === 'hi' ? 'सक्रिय करें' : 'Reactivate') : (language === 'hi' ? 'निलंबित/बैन करें' : 'Suspend / Ban')}
                                >
                                  <Ban className="w-4 h-4" />
                                </button>
                              )}

                              {/* Delete Account - SUPER ADMIN EXCLUSIVE */}
                              {u.email?.toLowerCase() !== SUPER_ADMIN_EMAIL.toLowerCase() && isSuperAdmin && (
                                <button
                                  onClick={() => handleDeleteUser(u)}
                                  className="p-1.5 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg transition"
                                  title={language === 'hi' ? 'खाता स्थायी रूप से हटाएं (केवल सुपर एडमिन)' : 'Delete Account permanently (Super Admin Only)'}
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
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
      )}

      {/* ========================================================= */}
      {/* TAB 2: CATEGORY & TRADE MANAGER (FULL FIRESTORE INTEGRATION) */}
      {/* ========================================================= */}
      {activeTab === 'categories' && (
        <div>
          <DynamicCategoryManager />
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB: JOBS & BIDS MANAGER */}
      {/* ========================================================= */}
      {activeTab === 'jobs' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-sky-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2 text-xs font-bold text-blue-700 uppercase">
                <Briefcase className="w-4 h-4 text-blue-600" />
                <span>{language === 'hi' ? 'क्लाउड नौकरियां व बोलियां' : 'Posted Jobs & Quotations'}</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mt-1">
                {language === 'hi' ? 'सक्रिय नौकरियां नियंत्रण' : 'Manage Posted Jobs'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {language === 'hi'
                  ? 'प्लेटफॉर्म पर ग्राहकों द्वारा पोस्ट की गई नौकरियां। एडमिन किसी भी नौकरी व उसकी बोलियों को हटा या प्रबंधित कर सकता है।'
                  : 'Manage customer job listings. Super Admin can review, award status, or permanently delete job postings.'}
              </p>
            </div>
            <div className="text-right">
              <span className="text-xs font-bold text-slate-500">{language === 'hi' ? 'कुल नौकरियां' : 'Total Jobs'}: </span>
              <span className="text-xl font-black text-blue-900">{jobsList.length}</span>
            </div>
          </div>

          {jobsList.length === 0 ? (
            <div className="bg-white rounded-2xl border border-sky-200 p-12 text-center">
              <Briefcase className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h4 className="font-bold text-slate-700 text-sm">
                {language === 'hi' ? 'वर्तमान में कोई नौकरी पोस्ट नहीं की गई है' : 'No posted jobs currently in the database'}
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                {language === 'hi' ? 'ग्राहक द्वारा नई नौकरी पोस्ट करने पर यहां वास्तविक विवरण दिखाई देगा।' : 'When homeowners post a job, real records will show here.'}
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-sky-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-sky-50 text-slate-700 font-bold border-b border-sky-200 uppercase tracking-wider">
                      <th className="py-3 px-4">Job Title / Role</th>
                      <th className="py-3 px-4">Location</th>
                      <th className="py-3 px-4">Budget / Duration</th>
                      <th className="py-3 px-4">Applications</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4">Posted Date</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {jobsList.map((job) => (
                      <tr key={job.id} className="hover:bg-sky-50/50 transition">
                        <td className="py-3 px-4">
                          <div className="font-bold text-slate-900">{job.title}</div>
                          <div className="text-[11px] text-slate-500">{job.categoryId} • {job.workersNeeded} Workers</div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="inline-flex items-center gap-1 text-slate-700">
                            <MapPin className="w-3 h-3 text-slate-400" />
                            {job.location.sector}, {job.location.city}
                          </span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-slate-800">
                          ₹{job.budgetAmount} ({job.budgetType}) • {job.durationDays} Days
                        </td>
                        <td className="py-3 px-4">
                          <span className="px-2 py-0.5 rounded-full bg-blue-50 text-blue-800 font-bold text-[11px] border border-blue-200">
                            {job.applicationsCount} {language === 'hi' ? 'आवेदन' : 'Bids'}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                            job.status === 'OPEN' ? 'bg-emerald-100 text-emerald-800' :
                            job.status === 'AWARDED' ? 'bg-blue-100 text-blue-800' :
                            job.status === 'COMPLETED' ? 'bg-purple-100 text-purple-800' :
                            'bg-slate-100 text-slate-700'
                          }`}>
                            {job.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-slate-500">
                          {new Date(job.createdAt || Date.now()).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            onClick={() => handleDeleteJob(job)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-bold transition border border-rose-200"
                            title="Delete this job"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{language === 'hi' ? 'हटाएं' : 'Delete'}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB: AGREEMENTS & ATTENDANCE MANAGER */}
      {/* ========================================================= */}
      {activeTab === 'agreements' && (
        <div className="space-y-6">
          {/* Subpanel 1: Work Agreements */}
          <div className="bg-white p-6 rounded-2xl border border-sky-200 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 pb-3 border-b border-sky-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <span>{language === 'hi' ? 'कार्य अनुबंध (Work Agreements)' : 'Work Agreements'}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'hi' ? 'ग्राहक और मुख्य मिस्त्री के बीच सीधे अनुबंध।' : 'Formal agreements created between customers and workers.'}
                </p>
              </div>
              <span className="text-xs font-bold text-slate-600 bg-sky-50 px-3 py-1 rounded-full border border-sky-200">
                {language === 'hi' ? 'कुल अनुबंध' : 'Agreements'}: {agreementsList.length}
              </span>
            </div>

            {agreementsList.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 bg-sky-50/40 rounded-xl">
                {language === 'hi' ? 'वर्तमान में कोई सक्रिय अनुबंध नहीं है।' : 'No active work agreements in the database.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-sky-50 text-slate-700 font-bold border-b border-sky-200 uppercase">
                      <th className="py-2.5 px-3">Agr No.</th>
                      <th className="py-2.5 px-3">Customer</th>
                      <th className="py-2.5 px-3">Worker / Mistri</th>
                      <th className="py-2.5 px-3">Amount</th>
                      <th className="py-2.5 px-3">Dates</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {agreementsList.map((agr) => (
                      <tr key={agr.id} className="hover:bg-sky-50/40 transition">
                        <td className="py-2.5 px-3 font-mono font-bold text-blue-900">{agr.agreementNumber}</td>
                        <td className="py-2.5 px-3 font-semibold text-slate-900">{agr.customerName}</td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-slate-800">{agr.workerName}</div>
                          <div className="text-[10px] text-slate-500">{agr.workerRole}</div>
                        </td>
                        <td className="py-2.5 px-3 font-bold text-emerald-700">₹{agr.totalAgreedAmount}</td>
                        <td className="py-2.5 px-3 text-slate-600">
                          {agr.startDate} → {agr.estimatedCompletionDate}
                        </td>
                        <td className="py-2.5 px-3">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                            {agr.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => handleDeleteAgreement(agr)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-bold border border-rose-200 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{language === 'hi' ? 'हटाएं' : 'Delete'}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Subpanel 2: Daily Attendance Records */}
          <div className="bg-white p-6 rounded-2xl border border-sky-200 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 pb-3 border-b border-sky-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-amber-600" />
                  <span>{language === 'hi' ? 'दैनिक हाजिरी रिकॉर्ड (Daily Haziri Logs)' : 'Daily Attendance Records'}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'hi' ? 'कारीगरों की दैनिक उपस्थिति, ओवरटाइम व पारिश्रमिक गणना।' : 'Attendance, overtime hours, and computed daily wages.'}
                </p>
              </div>
              <span className="text-xs font-bold text-slate-600 bg-sky-50 px-3 py-1 rounded-full border border-sky-200">
                {language === 'hi' ? 'कुल हाजिरी प्रविष्टियां' : 'Records'}: {attendanceList.length}
              </span>
            </div>

            {attendanceList.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 bg-sky-50/40 rounded-xl">
                {language === 'hi' ? 'वर्तमान में कोई हाजिरी रिकॉर्ड नहीं है।' : 'No attendance records recorded yet.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-sky-50 text-slate-700 font-bold border-b border-sky-200 uppercase">
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Worker Name</th>
                      <th className="py-2.5 px-3">Role</th>
                      <th className="py-2.5 px-3">Status</th>
                      <th className="py-2.5 px-3">Overtime</th>
                      <th className="py-2.5 px-3">Daily Wage</th>
                      <th className="py-2.5 px-3">Notes</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {attendanceList.map((att) => (
                      <tr key={att.id} className="hover:bg-sky-50/40 transition">
                        <td className="py-2.5 px-3 font-mono text-slate-700">{att.date}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{att.workerName}</td>
                        <td className="py-2.5 px-3 text-slate-600">{att.workerRole}</td>
                        <td className="py-2.5 px-3">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            att.status === 'PRESENT' ? 'bg-emerald-100 text-emerald-800' :
                            att.status === 'HALF_DAY' ? 'bg-amber-100 text-amber-800' :
                            'bg-rose-100 text-rose-800'
                          }`}>
                            {att.status}
                          </span>
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-700">{att.overtimeHours} hrs</td>
                        <td className="py-2.5 px-3 font-bold text-emerald-700">₹{att.calculatedDailyWage}</td>
                        <td className="py-2.5 px-3 text-slate-500 max-w-xs truncate">{att.notes || '-'}</td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => handleDeleteAttendance(att)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-bold border border-rose-200 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{language === 'hi' ? 'हटाएं' : 'Delete'}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB: PAYMENT LEDGER & ADVANCES MANAGER */}
      {/* ========================================================= */}
      {activeTab === 'ledger' && (
        <div className="space-y-6">
          {/* Subpanel 1: Payment Receipts */}
          <div className="bg-white p-6 rounded-2xl border border-sky-200 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 pb-3 border-b border-sky-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <Receipt className="w-5 h-5 text-emerald-600" />
                  <span>{language === 'hi' ? 'सीधे भुगतान रसीदें (Direct Payment Receipts)' : 'Direct Payment Receipts'}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'hi' ? '0% प्लेटफॉर्म कमीशन के साथ सीधे UPI/नकद किए गए भुगतान के डिजिटल वाउचर।' : 'Non-escrow peer-to-peer settlement vouchers.'}
                </p>
              </div>
              <span className="text-xs font-bold text-slate-600 bg-sky-50 px-3 py-1 rounded-full border border-sky-200">
                {language === 'hi' ? 'कुल रसीदें' : 'Receipts'}: {receiptsList.length}
              </span>
            </div>

            {receiptsList.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 bg-sky-50/40 rounded-xl">
                {language === 'hi' ? 'वर्तमान में कोई भुगतान रसीद दर्ज नहीं है।' : 'No payment receipts found in the database.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-sky-50 text-slate-700 font-bold border-b border-sky-200 uppercase">
                      <th className="py-2.5 px-3">Receipt No.</th>
                      <th className="py-2.5 px-3">Payee Worker</th>
                      <th className="py-2.5 px-3">Customer</th>
                      <th className="py-2.5 px-3">Amount</th>
                      <th className="py-2.5 px-3">Mode & Ref</th>
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Purpose</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {receiptsList.map((rcp) => (
                      <tr key={rcp.id} className="hover:bg-sky-50/40 transition">
                        <td className="py-2.5 px-3 font-mono font-bold text-blue-900">{rcp.receiptNumber}</td>
                        <td className="py-2.5 px-3">
                          <div className="font-bold text-slate-900">{rcp.workerName}</div>
                          <div className="text-[10px] text-slate-500">{rcp.workerRole}</div>
                        </td>
                        <td className="py-2.5 px-3 font-semibold text-slate-800">{rcp.customerName}</td>
                        <td className="py-2.5 px-3 font-black text-emerald-700">₹{rcp.amount}</td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-slate-700">{rcp.paymentMode}</div>
                          <div className="text-[10px] text-slate-500 font-mono">{rcp.transactionReference}</div>
                        </td>
                        <td className="py-2.5 px-3 text-slate-600">{rcp.receiptDate}</td>
                        <td className="py-2.5 px-3 text-slate-600 max-w-xs truncate">{rcp.purpose}</td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => handleDeleteReceipt(rcp)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-bold border border-rose-200 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{language === 'hi' ? 'हटाएं' : 'Delete'}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Subpanel 2: Advances */}
          <div className="bg-white p-6 rounded-2xl border border-sky-200 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4 pb-3 border-b border-sky-100">
              <div>
                <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-blue-600" />
                  <span>{language === 'hi' ? 'पेशगी व अग्रिम भुगतान (Advance Records)' : 'Advance Payment Records'}</span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  {language === 'hi' ? 'कारीगरों को कार्य के दौरान दी गई पेशगी (हफ्ते के हिसाब में कटौती योग्य)।' : 'On-site worker advances deducted during final milestone settlement.'}
                </p>
              </div>
              <span className="text-xs font-bold text-slate-600 bg-sky-50 px-3 py-1 rounded-full border border-sky-200">
                {language === 'hi' ? 'कुल एडवांस' : 'Advances'}: {advancesList.length}
              </span>
            </div>

            {advancesList.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500 bg-sky-50/40 rounded-xl">
                {language === 'hi' ? 'वर्तमान में कोई अग्रिम भुगतान रिकॉर्ड नहीं है।' : 'No advance records in the database.'}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-sky-50 text-slate-700 font-bold border-b border-sky-200 uppercase">
                      <th className="py-2.5 px-3">Date</th>
                      <th className="py-2.5 px-3">Worker Name</th>
                      <th className="py-2.5 px-3">Amount</th>
                      <th className="py-2.5 px-3">Mode & Ref</th>
                      <th className="py-2.5 px-3">Notes</th>
                      <th className="py-2.5 px-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {advancesList.map((adv) => (
                      <tr key={adv.id} className="hover:bg-sky-50/40 transition">
                        <td className="py-2.5 px-3 font-mono text-slate-700">{adv.paymentDate}</td>
                        <td className="py-2.5 px-3 font-bold text-slate-900">{adv.workerName}</td>
                        <td className="py-2.5 px-3 font-black text-amber-700">₹{adv.amount}</td>
                        <td className="py-2.5 px-3 text-slate-700">
                          {adv.paymentMode} {adv.referenceNumber ? `• ${adv.referenceNumber}` : ''}
                        </td>
                        <td className="py-2.5 px-3 text-slate-500 max-w-xs truncate">{adv.notes || '-'}</td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            onClick={() => handleDeleteAdvance(adv)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-bold border border-rose-200 transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>{language === 'hi' ? 'हटाएं' : 'Delete'}</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB: SYSTEM AUDIT LOGS */}
      {/* ========================================================= */}
      {activeTab === 'audit' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-2xl border border-sky-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="flex items-center space-x-2 text-xs font-bold text-sky-800 uppercase">
                <History className="w-4 h-4 text-blue-600" />
                <span>{language === 'hi' ? 'सुरक्षा व प्रशासनिक ऑडिट ट्रेल' : 'Security & Administrative Audit Logs'}</span>
              </div>
              <h3 className="text-xl font-bold text-slate-900 mt-1">
                {language === 'hi' ? 'सिस्टम ऑडिट लॉग (Audit Trail)' : 'Platform Audit Trail'}
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                {language === 'hi'
                  ? 'व्यवस्थापक द्वारा किए गए प्रत्येक कार्य (उपयोगकर्ता हटाना, सत्यापन, श्रेणी संशोधन, जॉब डिलीशन, फ्रेश रीसेट) का विस्तृत सुरक्षा लॉग।'
                  : 'Immutable record of every administrative action, entity changes, and deletions.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-500">{language === 'hi' ? 'कुल लॉग प्रविष्टियां' : 'Total Logs'}: </span>
              <span className="text-xl font-black text-blue-900">{auditLogs.length}</span>
            </div>
          </div>

          {/* Audit Filters */}
          <div className="bg-white p-4 rounded-xl border border-sky-200 shadow-sm flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={auditSearchQuery}
                onChange={(e) => setAuditSearchQuery(e.target.value)}
                placeholder={language === 'hi' ? 'ऑडिट विवरण, उपयोगकर्ता या एडमिन खोजें...' : 'Search audit actions, entities, or admin details...'}
                className="w-full pl-9 pr-3 py-2 bg-sky-50/50 border border-sky-200 rounded-lg text-xs text-slate-800 focus:outline-blue-600"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={auditFilterType}
                onChange={(e) => setAuditFilterType(e.target.value)}
                className="w-full sm:w-auto px-3 py-2 bg-white border border-sky-200 rounded-lg text-xs font-medium text-slate-700"
              >
                <option value="ALL">{language === 'hi' ? 'सभी कार्य (All Actions)' : 'All Action Types'}</option>
                <option value="DELETE_USER">DELETE_USER</option>
                <option value="UPDATE_USER_ROLE">UPDATE_USER_ROLE</option>
                <option value="VERIFY_USER">VERIFY_USER</option>
                <option value="SUSPEND_USER">SUSPEND_USER</option>
                <option value="DELETE_JOB">DELETE_JOB</option>
                <option value="DELETE_AGREEMENT">DELETE_AGREEMENT</option>
                <option value="DELETE_ATTENDANCE">DELETE_ATTENDANCE</option>
                <option value="DELETE_RECEIPT">DELETE_RECEIPT</option>
                <option value="DELETE_ADVANCE">DELETE_ADVANCE</option>
                <option value="PURGE_SYSTEM_CACHE">PURGE_SYSTEM_CACHE</option>
              </select>
            </div>
          </div>

          {/* Audit Table */}
          {auditLogs.length === 0 ? (
            <div className="bg-white rounded-2xl border border-sky-200 p-12 text-center">
              <History className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h4 className="font-bold text-slate-700 text-sm">
                {language === 'hi' ? 'अभी कोई ऑडिट लॉग दर्ज नहीं है' : 'No audit logs recorded yet'}
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                {language === 'hi' ? 'जब व्यवस्थापक कोई कार्य (हटाना/सत्यापन आदि) करेगा, तब लॉग स्वतः दर्ज होगा।' : 'Logs will populate as administrative actions are performed.'}
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-sky-200 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="bg-sky-50 text-slate-700 font-bold border-b border-sky-200 uppercase tracking-wider">
                      <th className="py-3 px-4">Timestamp</th>
                      <th className="py-3 px-4">Action</th>
                      <th className="py-3 px-4">Target Entity</th>
                      <th className="py-3 px-4">Admin Performer</th>
                      <th className="py-3 px-4">Details / Description</th>
                      <th className="py-3 px-4 text-right">Delete Log</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {auditLogs
                      .filter((l) => {
                        if (auditFilterType !== 'ALL' && l.action !== auditFilterType) return false;
                        if (auditSearchQuery.trim()) {
                          const q = auditSearchQuery.toLowerCase();
                          const m1 = l.action.toLowerCase().includes(q);
                          const m2 = l.details.toLowerCase().includes(q);
                          const m3 = l.adminName.toLowerCase().includes(q);
                          const m4 = (l.targetName || l.targetId).toLowerCase().includes(q);
                          if (!m1 && !m2 && !m3 && !m4) return false;
                        }
                        return true;
                      })
                      .map((log) => {
                        const isDelete = log.action.startsWith('DELETE');
                        const isVerify = log.action.startsWith('VERIFY');
                        const isPurge = log.action.includes('PURGE');
                        const isSuspend = log.action.includes('SUSPEND');

                        return (
                          <tr key={log.id} className="hover:bg-sky-50/40 transition">
                            <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                              {new Date(log.timestamp).toLocaleString()}
                            </td>
                            <td className="py-3 px-4">
                              <span className={`px-2 py-0.5 rounded-md text-[10px] font-black uppercase tracking-wider ${
                                isDelete ? 'bg-rose-100 text-rose-800 border border-rose-300' :
                                isVerify ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                                isPurge ? 'bg-purple-100 text-purple-800 border border-purple-300' :
                                isSuspend ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                                'bg-blue-100 text-blue-800 border border-blue-300'
                              }`}>
                                {log.action}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-slate-800 font-semibold">
                              <span className="text-[10px] text-slate-500 uppercase block font-normal">{log.targetType}</span>
                              {log.targetName || log.targetId}
                            </td>
                            <td className="py-3 px-4 text-slate-700 font-sans">
                              {log.adminName}
                            </td>
                            <td className="py-3 px-4 text-slate-600 font-sans max-w-md">
                              {log.details}
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                onClick={() => auditService.deleteLogEntry(log.id)}
                                className="text-slate-400 hover:text-rose-600 p-1 rounded transition"
                                title="Delete this audit record"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB: PLATFORM PRICING & COMMISSION SETTINGS */}
      {/* ========================================================= */}
      {activeTab === 'pricing' && (
        <div className="space-y-4">
          <PlatformPricingManager />
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB: DYNAMIC NAVIGATION TABS CMS */}
      {/* ========================================================= */}
      {activeTab === 'tabs' && (
        <div className="space-y-4">
          <PlatformTabManager />
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB: MATERIAL MARKET PRODUCTS & MANDI RATES */}
      {/* ========================================================= */}
      {activeTab === 'materials' && (
        <div className="space-y-4">
          <MaterialMarketManager />
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB: BOQ LIVE BENCHMARK RATES */}
      {/* ========================================================= */}
      {activeTab === 'boq_rates' && (
        <div className="space-y-4">
          <BOQBenchmarkRatesManager />
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB: BACKUP & RESTORE / DATA LOSS PREVENTION */}
      {/* ========================================================= */}
      {activeTab === 'backup' && (
        <div className="space-y-4">
          <BackupRestoreManager />
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: OVERVIEW & METRICS */}
      {/* ========================================================= */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-sky-200 shadow-sm">
              <div className="text-slate-500 text-xs mb-1">
                {language === 'hi' ? 'कुल पंजीकृत उपयोगकर्ता' : 'Total Platform Users'}
              </div>
              <div className="text-2xl font-black text-slate-900">{firestoreUsers.length}</div>
              <div className="text-[11px] text-slate-500 mt-1">
                {totalWorkers} कारीगर • {totalCustomers} ग्राहक
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-sky-200 shadow-sm">
              <div className="text-slate-500 text-xs mb-1">
                {language === 'hi' ? 'समीक्षा हेतु लंबित KYC' : 'Pending KYC Checks'}
              </div>
              <div className="text-2xl font-black text-amber-600">{verifications.filter(v => v.status === 'PENDING').length}</div>
              <div className="text-[11px] text-slate-500 mt-1">
                {language === 'hi' ? 'आधार व प्रमाणपत्र सत्यापन' : 'Aadhaar & Trade Certs'}
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-sky-200 shadow-sm">
              <div className="text-slate-500 text-xs mb-1">
                {language === 'hi' ? 'सक्रिय ग्राहक विवाद' : 'Open Disputes'}
              </div>
              <div className="text-2xl font-black text-rose-600">{metrics.openDisputes}</div>
              <div className="text-[11px] text-slate-500 mt-1">
                {language === 'hi' ? 'मध्यस्थता प्रक्रिया में' : 'Under admin mediation'}
              </div>
            </div>

            <div className="bg-white p-4 rounded-xl border border-sky-200 shadow-sm">
              <div className="text-slate-500 text-xs mb-1">
                {language === 'hi' ? 'सक्रिय शहर कवरेज' : 'Active Launch Cities'}
              </div>
              <div className="text-2xl font-black text-emerald-600">{metrics.activeCities}</div>
              <div className="text-[11px] text-slate-500 mt-1">Faridabad, Gurugram, Noida, Delhi</div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 4: WORKER KYC VERIFICATION */}
      {/* ========================================================= */}
      {activeTab === 'verifications' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-sky-200 shadow-sm flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {language === 'hi' ? 'कारीगर पहचान व प्रमाणपत्र सत्यापन (KYC Queue)' : 'Worker Identification & KYC Review Queue'}
              </h2>
              <p className="text-xs text-slate-500">
                {language === 'hi' ? 'सत्यापन के पश्चात कारीगर को प्रोफाइल पर ब्लू टिक (Verified) मिलता है' : 'Approved workers receive verified Blue Tick badge & top GPS search ranking'}
              </p>
            </div>
            <span className="text-xs font-bold bg-amber-100 text-amber-900 px-3 py-1 rounded-full">
              {verifications.filter(v => v.status === 'PENDING').length} {language === 'hi' ? 'लंबित' : 'Pending'}
            </span>
          </div>

          {verifications.length === 0 ? (
            <div className="bg-white rounded-2xl border border-sky-200 p-12 text-center">
              <UserCheck className="w-12 h-12 text-sky-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">
                {language === 'hi' ? 'कोई लंबित पहचान सत्यापन नहीं है' : 'No Pending KYC Verifications'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                {language === 'hi'
                  ? 'जब कोई पंजीकृत कारीगर आधार, वोटर आईडी या ट्रेड सर्टिफिकेट अपलोड करेगा, वह सत्यापन समीक्षा हेतु यहाँ सीधे प्रदर्शित होगा।'
                  : 'Real worker KYC submissions with identity proofs will appear here dynamically in real time.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {verifications.map((req) => (
                <div key={req.id} className="bg-white p-5 rounded-2xl border border-sky-200 shadow-sm space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <img 
                        src={req.selfPhotoUrl} 
                        alt={req.userName} 
                        className="w-12 h-12 rounded-full object-cover border-2 border-slate-200"
                      />
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{req.userName}</h4>
                        <p className="text-xs text-amber-700 font-semibold">{req.role}</p>
                        <p className="text-[11px] text-slate-500">{req.sector}, {req.city}</p>
                      </div>
                    </div>

                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      req.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                      req.status === 'REJECTED' ? 'bg-rose-100 text-rose-800' :
                      'bg-amber-100 text-amber-800'
                    }`}>
                      {req.status}
                    </span>
                  </div>

                  <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Document Type:</span>
                      <span className="font-semibold text-slate-800">{req.documentType}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Doc Number:</span>
                      <span className="font-mono font-semibold text-slate-800">{req.documentNumber}</span>
                    </div>
                  </div>

                  {req.status === 'PENDING' && (
                    <div className="flex items-center gap-2 pt-2">
                      <button
                        onClick={() => handleApproveVerification(req)}
                        className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>{language === 'hi' ? 'स्वीकृत करें (Approve)' : 'Approve'}</span>
                      </button>
                      <button
                        onClick={() => setSelectedVerForReject(req)}
                        className="flex-1 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>{language === 'hi' ? 'अस्वीकृत करें' : 'Reject'}</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 5: DISPUTE RESOLUTION */}
      {/* ========================================================= */}
      {activeTab === 'disputes' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-sky-200 shadow-sm flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {language === 'hi' ? 'सक्रिय ग्राहक-कारीगर विवाद' : 'Active Customer-Worker Disputes'}
              </h2>
              <p className="text-xs text-slate-500">
                {language === 'hi' ? 'स्मार्ट काम मध्यस्थता द्वारा विवादों का शांतिपूर्ण समाधान' : 'Mediate and resolve escrow, quality, or delay complaints'}
              </p>
            </div>
            <span className="text-xs font-bold bg-rose-100 text-rose-900 px-3 py-1 rounded-full">
              {disputes.length} Tickets
            </span>
          </div>

          {disputes.length === 0 ? (
            <div className="bg-white rounded-2xl border border-sky-200 p-12 text-center">
              <Scale className="w-12 h-12 text-sky-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">
                {language === 'hi' ? 'कोई सक्रिय विवाद टिकट नहीं है' : 'No Active Dispute Tickets'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                {language === 'hi'
                  ? 'प्लेटफॉर्म पर सभी ग्राहक व कारीगर शांतिपूर्वक कार्य कर रहे हैं। यदि कोई विवाद दर्ज होगा, तो मध्यस्थता हेतु यहाँ दिखाई देगा।'
                  : 'All contracts running smoothly. Any customer or worker dispute complaints will be arbitrated here.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {disputes.map((disp) => (
                <div key={disp.id} className="bg-white p-5 rounded-2xl border border-sky-200 shadow-sm space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
                    <div className="flex items-center space-x-2">
                      <span className="font-mono text-xs font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-800">
                        {disp.ticketNumber}
                      </span>
                      <span className="text-xs font-bold text-slate-900">{disp.category}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      disp.status === 'RESOLVED' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {disp.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100">
                    {disp.description}
                  </p>

                  <div className="flex justify-between items-center text-xs text-slate-500 pt-1">
                    <div>
                      Complainant: <span className="font-semibold text-slate-800">{disp.complainantName}</span>
                    </div>
                    <div>
                      Respondent: <span className="font-semibold text-slate-800">{disp.respondentName}</span>
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      onClick={() => setSelectedDisputeForResolve(disp)}
                      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition"
                    >
                      {language === 'hi' ? 'मध्यस्थता समाधान दर्ज करें' : 'Update Mediation Status'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 6: FRAUD ALERTS */}
      {/* ========================================================= */}
      {activeTab === 'fraud' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-sky-200 shadow-sm flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {language === 'hi' ? 'प्लेटफॉर्म सुरक्षा व धोखाधड़ी मॉनिटर' : 'Security Audit & Anomaly Detection'}
              </h2>
              <p className="text-xs text-slate-500">
                {language === 'hi' ? 'दर छेड़छाड़, नकली स्थान और जीपीएस विसंगति अलर्ट' : 'Rate tampering, fake location GPS mismatch alerts'}
              </p>
            </div>
          </div>

          {fraudAlerts.length === 0 ? (
            <div className="bg-white rounded-2xl border border-sky-200 p-12 text-center">
              <ShieldCheck className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">
                {language === 'hi' ? 'प्लेटफॉर्म 100% सुरक्षित है (0 धोखाधड़ी अलर्ट)' : 'All Platform Operations Normal'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                {language === 'hi'
                  ? 'कोई दर छेड़छाड़ या असामान्य गतिविधि नहीं पाई गई। सुरक्षा इंजन 24x7 निगरानी कर रहा है।'
                  : 'Zero rate tampering or GPS anomaly alerts detected. Platform security engine running 24x7.'}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {fraudAlerts.map((alert) => (
                <div key={alert.id} className="bg-white p-4 rounded-2xl border border-rose-200 shadow-sm flex items-center justify-between">
                  <div>
                    <div className="flex items-center space-x-2">
                      <AlertTriangle className="w-4 h-4 text-rose-600" />
                      <span className="font-bold text-xs text-rose-900">{alert.alertType}</span>
                      <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-2 py-0.2 rounded">
                        {alert.severity}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 mt-1">{alert.details}</p>
                  </div>

                  <button
                    onClick={() => handleDismissFraud(alert.id)}
                    className="px-3 py-1.5 border border-slate-300 text-slate-600 hover:bg-slate-50 rounded-xl text-xs font-semibold"
                  >
                    {language === 'hi' ? 'खारिज करें' : 'Dismiss'}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 7: CITIES & COVERAGE */}
      {/* ========================================================= */}
      {activeTab === 'cities' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-sky-200 shadow-sm flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                {language === 'hi' ? 'सक्रिय शहर कवरेज' : 'Active Launch Cities'}
              </h2>
              <p className="text-xs text-slate-500">
                {language === 'hi' ? 'हरियाणा व संपूर्ण भारत कवरेज' : 'Haryana & Pan-India operational footprint'}
              </p>
            </div>

            <button
              onClick={() => setIsAddCityOpen(true)}
              className="px-3 py-2 bg-blue-600 text-white rounded-xl text-xs font-bold hover:bg-blue-700 transition flex items-center space-x-1"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{language === 'hi' ? '+ नया शहर जोड़ें' : '+ Add City'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {cities.map((city) => (
              <div key={city.id} className="bg-white p-4 rounded-2xl border border-sky-200 shadow-sm">
                <div className="flex items-center space-x-2 font-bold text-sm text-slate-900">
                  <MapPin className="w-4 h-4 text-blue-600" />
                  <span>{language === 'hi' ? city.cityNameHi : city.cityName}</span>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 px-2 py-0.2 rounded font-bold">
                    {city.isActive ? (language === 'hi' ? 'सक्रिय' : 'Active') : (language === 'hi' ? 'निष्क्रिय' : 'Inactive')}
                  </span>
                </div>
                <p className="text-xs text-slate-500 mt-1">{city.state} • {city.sectorsCount} Sectors</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: VIEW FULL USER DETAILS */}
      {/* ========================================================= */}
      {viewingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-slate-200">
            <div className="bg-sky-950 text-white px-6 py-4 flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <HardHat className="w-6 h-6 text-sky-400" />
                <div>
                  <h3 className="font-bold text-base">{viewingUser.fullName}</h3>
                  <p className="text-xs text-sky-200 font-mono">UID: {viewingUser.id}</p>
                </div>
              </div>
              <button onClick={() => setViewingUser(null)} className="text-slate-300 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 max-h-[75vh] overflow-y-auto space-y-4 text-xs">
              {/* Profile Card Summary */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 bg-sky-50 p-4 rounded-xl border border-sky-200">
                <div>
                  <span className="text-slate-500 font-semibold block">{language === 'hi' ? 'कार्य पद (Designation)' : 'Designation'}</span>
                  <span className="font-bold text-blue-950 text-sm">{viewingUser.designation || viewingUser.primaryRole}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">{language === 'hi' ? 'मोबाइल' : 'Mobile'}</span>
                  <span className="font-bold text-slate-900 font-mono text-sm">{viewingUser.mobileNumber}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">{language === 'hi' ? 'उपयोगकर्ता प्रकार' : 'User Type'}</span>
                  <span className="font-bold text-slate-900">{viewingUser.userType}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">{language === 'hi' ? 'ईमेल' : 'Email'}</span>
                  <span className="font-semibold text-slate-800">{viewingUser.email || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">{language === 'hi' ? 'सत्यापन बैज' : 'Badge'}</span>
                  <span className="font-bold text-emerald-700">{viewingUser.verification?.badgeType || 'NONE'}</span>
                </div>
                <div>
                  <span className="text-slate-500 font-semibold block">{language === 'hi' ? 'पंजीकरण तिथि' : 'Created At'}</span>
                  <span className="font-semibold text-slate-800">{viewingUser.createdAt ? new Date(viewingUser.createdAt).toLocaleDateString() : 'N/A'}</span>
                </div>
              </div>

              {/* Location Breakdown */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">{language === 'hi' ? 'स्थान व जीपीएस विवरण' : 'Location Details'}</h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  <div>
                    <span className="text-slate-400 block">Sector:</span>
                    <span className="font-semibold text-slate-800">{viewingUser.location?.sector || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">City / District:</span>
                    <span className="font-semibold text-slate-800">{viewingUser.location?.city || 'Faridabad'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Pin Code:</span>
                    <span className="font-mono font-semibold text-slate-800">{viewingUser.location?.pinCode || '121007'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Geohash:</span>
                    <span className="font-mono text-slate-700">{viewingUser.location?.geohash || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block">Latitude / Longitude:</span>
                    <span className="font-mono text-slate-700">
                      {viewingUser.location?.coordinates?.latitude?.toFixed(4)}, {viewingUser.location?.coordinates?.longitude?.toFixed(4)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Skills & Experience */}
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider">{language === 'hi' ? 'कौशल व अनुभव' : 'Skills & Experience'}</h4>
                <div>
                  <span className="text-slate-400 block">{language === 'hi' ? 'अनुभव वर्ष' : 'Experience Years'}:</span>
                  <span className="font-bold text-slate-800">{viewingUser.experienceYears || 1} {language === 'hi' ? 'वर्ष' : 'Years'}</span>
                </div>

                {viewingUser.skillsList && viewingUser.skillsList.length > 0 && (
                  <div>
                    <span className="text-slate-400 block mb-1">{language === 'hi' ? 'कौशल सूची' : 'Configured Skills'}:</span>
                    <div className="flex flex-wrap gap-1.5">
                      {viewingUser.skillsList.map((skill, i) => (
                        <span key={i} className="px-2 py-0.5 bg-sky-100 text-blue-900 font-semibold rounded-md text-[11px]">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Raw JSON inspect button */}
              <div className="pt-2 flex justify-between items-center">
                <button
                  onClick={() => handleVerifyUser(viewingUser)}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold transition flex items-center space-x-1"
                >
                  <Award className="w-3.5 h-3.5" />
                  <span>{language === 'hi' ? 'सत्यापित करें (Gold Badge)' : 'Verify & Grant Gold Badge'}</span>
                </button>
                <button
                  onClick={() => setViewingUser(null)}
                  className="px-4 py-2 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition"
                >
                  {language === 'hi' ? 'बंद करें' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* MODAL: EDIT DESIGNATION & ROLE */}
      {/* ========================================================= */}
      {editingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-slate-200">
            <div className="bg-sky-950 text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm">
                  {language === 'hi' ? 'कार्य पद व श्रेणी बदलें' : 'Edit Designation & Trade'}
                </h4>
                <p className="text-xs text-sky-200">{editingUser.fullName}</p>
              </div>
              <button onClick={() => setEditingUser(null)} className="text-slate-300 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDesignation} className="p-5 space-y-4 text-xs sm:text-sm">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'कार्य पद व श्रेणी चुनें (Master & Dynamic Trades):' : 'Select Primary Role / Trade:'}
                </label>
                <select
                  value={newRoleCode}
                  onChange={(e) => {
                    const code = e.target.value as RoleCode;
                    setNewRoleCode(code);
                    const def = MASTER_ROLES[code];
                    if (def) {
                      setNewDesignation(language === 'hi' ? def.nameHi : def.nameEn);
                    } else {
                      const dynamicCat = categoriesService.getCategoryById(code.toLowerCase());
                      if (dynamicCat) {
                        setNewDesignation(language === 'hi' ? dynamicCat.nameHi : dynamicCat.nameEn);
                      }
                    }
                  }}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                >
                  <optgroup label={language === 'hi' ? 'मास्टर श्रेणियां (Master Roles)' : 'Master Roles'}>
                    {ROLE_LIST.map((r) => (
                      <option key={r.code} value={r.code}>
                        {language === 'hi' ? r.nameHi : r.nameEn} ({r.code})
                      </option>
                    ))}
                  </optgroup>
                  {categoriesService.getAllCategories().filter((c: any) => !ROLE_LIST.some((r) => r.code.toLowerCase() === c.id.toLowerCase())).length > 0 && (
                    <optgroup label={language === 'hi' ? 'कस्टम / नई श्रेणियां (Firestore Categories)' : 'Custom Firestore Categories'}>
                      {categoriesService.getAllCategories().filter((c: any) => !ROLE_LIST.some((r) => r.code.toLowerCase() === c.id.toLowerCase())).map((c: any) => (
                        <option key={c.id} value={c.id.toUpperCase() as RoleCode}>
                          {language === 'hi' ? c.nameHi : c.nameEn} ({c.id})
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'कस्टम पद नाम (Designation Title):' : 'Custom Designation Title:'}
                </label>
                <input
                  type="text"
                  required
                  value={newDesignation}
                  onChange={(e) => setNewDesignation(e.target.value)}
                  placeholder="उदा. सीनियर राजमिस्त्री / Civil Contractor"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setEditingUser(null)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold"
                >
                  {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-sm"
                >
                  {language === 'hi' ? 'Firestore में सहेजें' : 'Save to Firestore'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
