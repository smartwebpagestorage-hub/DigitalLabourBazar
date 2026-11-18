import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot 
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { WorkAgreement, MilestoneStage, DailySiteLog, AgreementStatus, MaterialResponsibility } from '../../../shared/types/agreement';
import { Quotation } from '../../../shared/types/jobs';

const AGREEMENTS_STORAGE_KEY = 'smart_kaam_work_agreements';
const DAILY_LOGS_STORAGE_KEY = 'smart_kaam_daily_site_logs';

const INITIAL_AGREEMENTS: WorkAgreement[] = [
  {
    id: 'agr_faridabad_01',
    agreementNumber: 'SK-AGR-2026-001',
    jobId: 'job_faridabad_01',
    quotationId: 'quote_001',
    customerId: 'usr_customer_amit',
    customerName: 'Amit Gupta (अमित गुप्ता)',
    customerPhone: '+919811002233',
    customerAddress: 'House 42, Pocket B, Sector 15, Faridabad, Haryana - 121007',
    workerId: 'wkr_rajesh_mason',
    workerName: 'Rajesh Mistri (राजेश मिस्त्री)',
    workerRole: 'Senior Mason / Raj Mistri',
    workerPhone: '+919876543210',
    siteAddress: {
      sector: 'Sector 15',
      city: 'Faridabad',
      locality: 'Pocket B, Near Main Market',
      pinCode: '121007'
    },
    workDescription: 'Complete boundary wall 60 Rft (9" thick brickwork, RCC tie beam, foundation) and 2nd floor room construction (brickwork, lintel, 2 coats cement plaster).',
    startDate: '2026-03-05',
    estimatedCompletionDate: '2026-03-20',
    workingHours: '9:00 AM to 5:00 PM (1 hour lunch break)',
    overtimeRatePerHour: 150,
    totalAgreedAmount: 22800,
    materialResponsibility: 'CUSTOMER',
    paymentMode: 'DIRECT_CASH_UPI',
    milestones: [
      {
        id: 'ms_01',
        stageNumber: 1,
        title: 'Site Layout, Foundation Excavation & Lean Concrete',
        titleHi: 'साइट लेआउट, नींव खुदाई व पीसीसी कंक्रीट',
        description: 'Marking boundary line, 3 ft foundation trench excavation and 3" PCC bed laying.',
        targetDays: 3,
        amount: 5000,
        status: 'VERIFIED',
        completionPhotos: ['https://images.unsplash.com/photo-1541888946425-d0fbb1861564?auto=format&fit=crop&w=400&q=80'],
        completedAt: '2026-03-07T17:00:00Z',
        verifiedAt: '2026-03-07T18:30:00Z',
        isDirectPaid: true
      },
      {
        id: 'ms_02',
        stageNumber: 2,
        title: 'Boundary Wall 9" Brickwork up to 6 Feet Height',
        titleHi: '6 फीट ऊंचाई तक 9 इंच ईंट चुनाई कार्य',
        description: 'First class kiln brickwork in cement mortar 1:6 with vertical RCC stiffener columns.',
        targetDays: 5,
        amount: 8000,
        status: 'IN_PROGRESS',
        completionPhotos: [],
        isDirectPaid: false
      },
      {
        id: 'ms_03',
        stageNumber: 3,
        title: 'RCC Coping Beam, 2nd Floor Room Brickwork & Lintel Beam',
        titleHi: 'आरसीसी बीम, कमरा चुनाई व लेंटर ढलाई',
        description: 'Continuous RCC tie beam over boundary wall, 2nd floor room masonry and window lintels.',
        targetDays: 5,
        amount: 6000,
        status: 'PENDING',
        completionPhotos: [],
        isDirectPaid: false
      },
      {
        id: 'ms_04',
        stageNumber: 4,
        title: 'Internal & External 12mm Cement Plaster (2 Coats) & Site Clearance',
        titleHi: 'आंतरिक व बाहरी सीमेंट प्लास्टर (2 कोट) व सफाई',
        description: 'Smooth troweled 12mm plaster with proper water curing for 7 days and final debris removal.',
        targetDays: 4,
        amount: 3800,
        status: 'PENDING',
        completionPhotos: [],
        isDirectPaid: false
      }
    ],
    termsAndConditions: [
      'Customer to arrange cement, sand and water curing pipes at site on time.',
      'Worker responsible for tools, plumb bob, levels and skilled mason execution.',
      'Direct payment: Customer will pay worker directly upon mutual milestone inspection. 0% platform commission.',
      'Overtime payable at ₹150/hr beyond standard 8 hours.'
    ],
    customerSignedAt: '2026-03-04T11:00:00Z',
    workerSignedAt: '2026-03-04T11:30:00Z',
    status: 'ACTIVE',
    createdAt: '2026-03-04T10:00:00Z',
    updatedAt: '2026-03-07T18:30:00Z'
  }
];

const INITIAL_LOGS: DailySiteLog[] = [
  {
    id: 'log_01',
    agreementId: 'agr_faridabad_01',
    date: '2026-03-06',
    workerNotes: 'Layout marking completed with laser level. 3 ft trench digging finished by helpers.',
    photos: ['https://images.unsplash.com/photo-1541888946425-d0fbb1861564?auto=format&fit=crop&w=400&q=80'],
    workersPresent: 3,
    tasksCompleted: ['Site Marking', 'Trench Excavation', 'PCC Bed Preparation'],
    submittedAt: '2026-03-06T17:30:00Z'
  },
  {
    id: 'log_02',
    agreementId: 'agr_faridabad_01',
    date: '2026-03-07',
    workerNotes: 'Brickwork started up to 2.5 ft plinth height. Water curing completed for morning mortar.',
    photos: [],
    workersPresent: 3,
    tasksCompleted: ['9" Brick Masonry 30 Rft', 'Mortar Mixing 1:6', 'Curing'],
    submittedAt: '2026-03-07T17:15:00Z'
  }
];

class AgreementService {
  private agreements: WorkAgreement[] = [];
  private dailyLogs: DailySiteLog[] = [];
  private listeners: (() => void)[] = [];
  private isFirestoreSynced: boolean = false;

  constructor() {
    this.initAgreements();
  }

  private initAgreements() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        let storedAgr = localStorage.getItem(AGREEMENTS_STORAGE_KEY);
        let storedLogs = localStorage.getItem(DAILY_LOGS_STORAGE_KEY);

        // Auto-purge any stale mock agreements from previous demo sessions
        if (storedAgr && storedAgr.includes('agr_faridabad_01')) {
          localStorage.removeItem(AGREEMENTS_STORAGE_KEY);
          storedAgr = null;
        }
        if (storedLogs && storedLogs.includes('agr_faridabad_01')) {
          localStorage.removeItem(DAILY_LOGS_STORAGE_KEY);
          storedLogs = null;
        }

        this.agreements = storedAgr ? JSON.parse(storedAgr) : [];
        this.dailyLogs = storedLogs ? JSON.parse(storedLogs) : [];
      } else {
        // Node.js test environment: keep fixtures for tests
        this.agreements = [...INITIAL_AGREEMENTS];
        this.dailyLogs = [...INITIAL_LOGS];
      }
    } catch {
      this.agreements = typeof window !== 'undefined' ? [] : [...INITIAL_AGREEMENTS];
      this.dailyLogs = typeof window !== 'undefined' ? [] : [...INITIAL_LOGS];
    }
    this.notifyListeners();

    // Browser real-time Firebase Firestore synchronization (when authenticated)
    if (typeof window !== 'undefined') {
      try {
        auth.onAuthStateChanged((user) => {
          if (!user) return;

          const agrCol = collection(db, 'agreements');
          onSnapshot(agrCol, (snapshot) => {
            if (!snapshot.empty) {
              const list: WorkAgreement[] = [];
              snapshot.forEach((snap) => list.push(snap.data() as WorkAgreement));
              list.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
              this.agreements = list;
              this.isFirestoreSynced = true;
              this.saveState();
            } else {
              this.agreements = [];
              this.isFirestoreSynced = true;
              this.saveState();
            }
          }, () => {});

          const logsCol = collection(db, 'daily_site_logs');
          onSnapshot(logsCol, (snapshot) => {
            if (!snapshot.empty) {
              const logsList: DailySiteLog[] = [];
              snapshot.forEach((snap) => logsList.push(snap.data() as DailySiteLog));
              logsList.sort((a, b) => new Date(b.submittedAt || 0).getTime() - new Date(a.submittedAt || 0).getTime());
              this.dailyLogs = logsList;
              this.saveState();
            } else {
              this.dailyLogs = [];
              this.saveState();
            }
          }, () => {});
        });
      } catch (err) {
        // Fallback gracefully
      }
    }
  }

  private saveState() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(AGREEMENTS_STORAGE_KEY, JSON.stringify(this.agreements));
        localStorage.setItem(DAILY_LOGS_STORAGE_KEY, JSON.stringify(this.dailyLogs));
      }
      this.notifyListeners();
    } catch {
      this.notifyListeners();
    }
  }

  private notifyListeners() {
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  public getAllAgreements(): WorkAgreement[] {
    return [...this.agreements];
  }

  public getAgreementById(id: string): WorkAgreement | undefined {
    return this.agreements.find((a) => a.id === id);
  }

  public getAgreementsForUser(userId: string): WorkAgreement[] {
    return this.agreements.filter((a) => a.customerId === userId || a.workerId === userId);
  }

  public getDailyLogsForAgreement(agreementId: string): DailySiteLog[] {
    return this.dailyLogs.filter((l) => l.agreementId === agreementId);
  }

  /**
   * Generates a formal Digital Work Agreement from an accepted Quotation (saves to Firestore)
   */
  public createAgreementFromQuotation(
    quotation: Quotation,
    customerAddress: string,
    siteAddress: { sector: string; city: string; locality: string; pinCode: string },
    startDate: string,
    workingHours: string = '9:00 AM to 5:00 PM (1 hr lunch)'
  ): WorkAgreement {
    const agreementNumber = `SK-AGR-2026-${(this.agreements.length + 1).toString().padStart(3, '0')}`;
    const totalAmount = quotation.totalAmount;

    // Generate 3 standard milestones
    const m1Amount = Math.round(totalAmount * 0.3);
    const m2Amount = Math.round(totalAmount * 0.4);
    const m3Amount = totalAmount - m1Amount - m2Amount;

    const milestones: MilestoneStage[] = [
      {
        id: `ms_1_${Date.now()}`,
        stageNumber: 1,
        title: 'Initial Site Setup, Layout & Raw Material Arrangement',
        titleHi: 'साइट लेआउट व कच्ची सामग्री व्यवस्था',
        description: 'Laser levelling, marking, site safety barriers and commencement of initial work.',
        targetDays: Math.max(2, Math.round(quotation.estimatedDurationDays * 0.3)),
        amount: m1Amount,
        status: 'PENDING',
        completionPhotos: [],
        isDirectPaid: false
      },
      {
        id: `ms_2_${Date.now()}`,
        stageNumber: 2,
        title: 'Core Work Execution & Structural Masonry/Fitting',
        titleHi: 'मुख्य कार्य निष्पादन व ढांचागत निर्माण',
        description: 'Executing 70% of scope according to site drawings and technical specifications.',
        targetDays: Math.max(3, Math.round(quotation.estimatedDurationDays * 0.4)),
        amount: m2Amount,
        status: 'PENDING',
        completionPhotos: [],
        isDirectPaid: false
      },
      {
        id: `ms_3_${Date.now()}`,
        stageNumber: 3,
        title: 'Finishing, Curing, Joint Inspection & Handover',
        titleHi: 'अंतिम फिनिशिंग, तराई व संयुक्त निरीक्षण सुपुर्दगी',
        description: 'Final touches, surface cleaning, debris removal and final customer sign-off.',
        targetDays: Math.max(2, Math.round(quotation.estimatedDurationDays * 0.3)),
        amount: m3Amount,
        status: 'PENDING',
        completionPhotos: [],
        isDirectPaid: false
      }
    ];

    const newAgreement: WorkAgreement = {
      id: `agr_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      agreementNumber,
      jobId: quotation.jobId,
      quotationId: quotation.id,
      customerId: quotation.customerId,
      customerName: 'Amit Gupta',
      customerPhone: '+919811002233',
      customerAddress,
      workerId: quotation.workerId,
      workerName: quotation.workerName,
      workerRole: quotation.workerRole,
      workerPhone: '+919876543210',
      siteAddress,
      workDescription: quotation.workDescription,
      startDate,
      estimatedCompletionDate: new Date(Date.now() + quotation.estimatedDurationDays * 86400000).toISOString().split('T')[0],
      workingHours,
      overtimeRatePerHour: 150,
      totalAgreedAmount: totalAmount,
      materialResponsibility: quotation.materialCharges > 0 ? 'CONTRACTOR' : 'CUSTOMER',
      paymentMode: 'DIRECT_CASH_UPI',
      milestones,
      termsAndConditions: [
        ...quotation.termsAndConditions,
        'Direct settlement: Customer pays worker directly upon verified completion of each milestone. 0% platform fee.'
      ],
      status: 'PENDING_SIGNATURE',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.agreements.unshift(newAgreement);
    this.saveState();

    if (typeof window !== 'undefined') {
      setDoc(doc(db, 'agreements', newAgreement.id), newAgreement).catch(() => {});
    }

    return newAgreement;
  }

  /**
   * Customer digital sign-off
   */
  public signByCustomer(agreementId: string): WorkAgreement {
    const agr = this.agreements.find((a) => a.id === agreementId);
    if (!agr) throw new Error('Agreement not found');

    agr.customerSignedAt = new Date().toISOString();
    agr.updatedAt = new Date().toISOString();

    if (agr.workerSignedAt) {
      agr.status = 'ACTIVE';
      if (agr.milestones[0]) {
        agr.milestones[0].status = 'IN_PROGRESS';
      }
    } else {
      agr.status = 'PENDING_SIGNATURE';
    }

    this.saveState();

    if (typeof window !== 'undefined') {
      updateDoc(doc(db, 'agreements', agreementId), {
        customerSignedAt: agr.customerSignedAt,
        status: agr.status,
        milestones: agr.milestones,
        updatedAt: agr.updatedAt
      }).catch(() => {});
    }

    return agr;
  }

  /**
   * Worker digital sign-off
   */
  public signByWorker(agreementId: string): WorkAgreement {
    const agr = this.agreements.find((a) => a.id === agreementId);
    if (!agr) throw new Error('Agreement not found');

    agr.workerSignedAt = new Date().toISOString();
    agr.updatedAt = new Date().toISOString();

    if (agr.customerSignedAt) {
      agr.status = 'ACTIVE';
      if (agr.milestones[0]) {
        agr.milestones[0].status = 'IN_PROGRESS';
      }
    } else {
      agr.status = 'PENDING_SIGNATURE';
    }

    this.saveState();

    if (typeof window !== 'undefined') {
      updateDoc(doc(db, 'agreements', agreementId), {
        workerSignedAt: agr.workerSignedAt,
        status: agr.status,
        milestones: agr.milestones,
        updatedAt: agr.updatedAt
      }).catch(() => {});
    }

    return agr;
  }

  /**
   * Worker submits milestone completion with photos
   */
  public submitMilestoneCompletion(agreementId: string, milestoneId: string, photos: string[]): WorkAgreement {
    const agr = this.agreements.find((a) => a.id === agreementId);
    if (!agr) throw new Error('Agreement not found');

    const ms = agr.milestones.find((m) => m.id === milestoneId);
    if (ms) {
      ms.status = 'COMPLETED';
      ms.completionPhotos = photos;
      ms.completedAt = new Date().toISOString();
      agr.updatedAt = new Date().toISOString();
      this.saveState();

      if (typeof window !== 'undefined') {
        updateDoc(doc(db, 'agreements', agreementId), {
          milestones: agr.milestones,
          updatedAt: agr.updatedAt
        }).catch(() => {});
      }
    }
    return agr;
  }

  /**
   * Customer verifies milestone and marks direct payment recorded
   */
  public verifyMilestoneAndRecordPayment(agreementId: string, milestoneId: string): WorkAgreement {
    const agr = this.agreements.find((a) => a.id === agreementId);
    if (!agr) throw new Error('Agreement not found');

    const msIndex = agr.milestones.findIndex((m) => m.id === milestoneId);
    if (msIndex !== -1) {
      const ms = agr.milestones[msIndex];
      ms.status = 'VERIFIED';
      ms.isDirectPaid = true;
      ms.verifiedAt = new Date().toISOString();

      // If next milestone exists, activate it
      if (msIndex + 1 < agr.milestones.length) {
        agr.milestones[msIndex + 1].status = 'IN_PROGRESS';
      } else {
        // All milestones completed!
        agr.status = 'COMPLETED';
      }

      agr.updatedAt = new Date().toISOString();
      this.saveState();

      if (typeof window !== 'undefined') {
        updateDoc(doc(db, 'agreements', agreementId), {
          status: agr.status,
          milestones: agr.milestones,
          updatedAt: agr.updatedAt
        }).catch(() => {});
      }
    }
    return agr;
  }

  /**
   * Submit daily site progress log (saves to Firestore)
   */
  public addDailyLog(
    agreementId: string,
    workerNotes: string,
    tasksCompleted: string[],
    workersPresent: number,
    photos: string[] = []
  ): DailySiteLog {
    const newLog: DailySiteLog = {
      id: `log_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      agreementId,
      date: new Date().toISOString().split('T')[0],
      workerNotes,
      photos,
      workersPresent,
      tasksCompleted,
      submittedAt: new Date().toISOString()
    };

    this.dailyLogs.unshift(newLog);
    this.saveState();

    if (typeof window !== 'undefined') {
      setDoc(doc(db, 'daily_site_logs', newLog.id), newLog).catch(() => {});
    }

    return newLog;
  }

  /**
   * Admin / User delete work agreement
   */
  public deleteAgreement(agreementId: string): void {
    this.agreements = this.agreements.filter((a) => a.id !== agreementId);
    this.dailyLogs = this.dailyLogs.filter((l) => l.agreementId !== agreementId);
    this.saveState();

    if (typeof window !== 'undefined') {
      deleteDoc(doc(db, 'agreements', agreementId)).catch((err) => {
        console.warn('Failed to delete agreement from Firestore:', err);
      });
    }
  }

  /**
   * Admin / Worker delete daily site log
   */
  public deleteDailyLog(logId: string): void {
    this.dailyLogs = this.dailyLogs.filter((l) => l.id !== logId);
    this.saveState();

    if (typeof window !== 'undefined') {
      deleteDoc(doc(db, 'daily_site_logs', logId)).catch((err) => {
        console.warn('Failed to delete daily log from Firestore:', err);
      });
    }
  }

  /**
   * Purge all local mock agreement data
   */
  public clearAllMockData(): void {
    this.agreements = [];
    this.dailyLogs = [];
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(AGREEMENTS_STORAGE_KEY);
      localStorage.removeItem(DAILY_LOGS_STORAGE_KEY);
    }
    this.notifyListeners();
  }
}

export const agreementService = new AgreementService();
