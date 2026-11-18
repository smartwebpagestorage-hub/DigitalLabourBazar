import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  onSnapshot 
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { JobPost, JobApplication, CostEstimate, ApplicationStatus } from '../../../shared/types/jobs';
import { UserLocation } from '../../../shared/types/user';
import { encodeGeohash, calculateDistanceKm } from '../../../shared/utils/geo';
import { LAUNCH_CITY } from '../../../shared/constants/locations';

const JOBS_STORAGE_KEY = 'smart_kaam_jobs';
const APPS_STORAGE_KEY = 'smart_kaam_job_applications';

// Initial master requirements in Faridabad
const INITIAL_FARIDABAD_JOBS: JobPost[] = [
  {
    id: 'job_faridabad_01',
    customerId: 'usr_customer_amit',
    customerName: 'Amit Gupta (अमित गुप्ता)',
    title: '3-BHK Brick Wall Construction & Plaster Work',
    description: 'Need experienced raj mistri with 2 helpers for complete boundary wall and 2nd floor room construction in Sector 15.',
    primaryRole: 'MASON',
    categoryId: 'masonry',
    skillsRequired: ['Brick Wall Construction', 'Cement Plastering'],
    location: {
      state: 'Haryana',
      district: 'Faridabad',
      city: 'Faridabad',
      sector: 'Sector 15',
      locality: 'Pocket B, Near Main Market',
      pinCode: '121007',
      geohash: encodeGeohash(28.4089, 77.3178),
      coordinates: { latitude: 28.4089, longitude: 77.3178 },
      addressConfidential: true
    },
    budgetType: 'DAILY',
    budgetAmount: 900,
    durationDays: 12,
    workersNeeded: 3,
    expectedStartDate: '2026-03-15',
    status: 'OPEN',
    applicationsCount: 2,
    createdAt: '2026-03-01T10:00:00Z',
    updatedAt: '2026-03-01T10:00:00Z'
  },
  {
    id: 'job_faridabad_02',
    customerId: 'usr_customer_2',
    customerName: 'Sunita Verma (सुनीता वर्मा)',
    title: 'Bathroom & Balcony Floor Tile Laying (450 Sq Ft)',
    description: 'Looking for a skilled tile mistri for vitrified floor tiles and kitchen granite counter fixing in Sector 21C.',
    primaryRole: 'TILE_MARBLE',
    categoryId: 'tiling_marble',
    skillsRequired: ['Floor Tile Fitting', 'Kitchen Granite Slab Counter'],
    location: {
      state: 'Haryana',
      district: 'Faridabad',
      city: 'Faridabad',
      sector: 'Sector 21C',
      locality: 'Near Community Center',
      pinCode: '121007',
      geohash: encodeGeohash(28.4200, 77.3100),
      coordinates: { latitude: 28.4200, longitude: 77.3100 },
      addressConfidential: true
    },
    budgetType: 'SQFT',
    budgetAmount: 35,
    durationDays: 4,
    workersNeeded: 2,
    expectedStartDate: '2026-03-18',
    status: 'OPEN',
    applicationsCount: 3,
    createdAt: '2026-03-02T14:30:00Z',
    updatedAt: '2026-03-02T14:30:00Z'
  },
  {
    id: 'job_faridabad_03',
    customerId: 'usr_customer_3',
    customerName: 'Rakesh Sharma (राकेश शर्मा)',
    title: 'Complete 2-BHK Interior Wall Putty & Emulsion Painting',
    description: 'Full house painting with 2 coats wall putty, primer and Royale emulsion in NIT 2, Faridabad.',
    primaryRole: 'PAINTER',
    categoryId: 'painting',
    skillsRequired: ['Wall Putty', 'Interior Emulsion Painting'],
    location: {
      state: 'Haryana',
      district: 'Faridabad',
      city: 'Faridabad',
      sector: 'NIT 2',
      locality: 'Bata Chowk Area',
      pinCode: '121001',
      geohash: encodeGeohash(28.3980, 77.3080),
      coordinates: { latitude: 28.3980, longitude: 77.3080 },
      addressConfidential: true
    },
    budgetType: 'SQFT',
    budgetAmount: 14,
    durationDays: 7,
    workersNeeded: 3,
    expectedStartDate: '2026-03-20',
    status: 'OPEN',
    applicationsCount: 1,
    createdAt: '2026-03-03T09:15:00Z',
    updatedAt: '2026-03-03T09:15:00Z'
  }
];

class JobsService {
  private jobs: JobPost[] = [];
  private applications: JobApplication[] = [];
  private listeners: (() => void)[] = [];
  private isFirestoreSynced: boolean = false;

  constructor() {
    this.initJobs();
  }

  private initJobs() {
    // 1. Initial local load
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        let storedJobs = localStorage.getItem(JOBS_STORAGE_KEY);
        let storedApps = localStorage.getItem(APPS_STORAGE_KEY);

        // Auto-purge stale mock jobs
        if (storedJobs && storedJobs.includes('job_faridabad_01')) {
          localStorage.removeItem(JOBS_STORAGE_KEY);
          storedJobs = null;
        }

        this.jobs = storedJobs ? JSON.parse(storedJobs) : [];
        this.applications = storedApps ? JSON.parse(storedApps) : [];
      } else {
        // Node.js test environment: retain test fixture
        this.jobs = [...INITIAL_FARIDABAD_JOBS];
        this.applications = [];
      }
    } catch {
      this.jobs = typeof window !== 'undefined' ? [] : [...INITIAL_FARIDABAD_JOBS];
      this.applications = [];
    }
    this.notifyListeners();

    // 2. Real-time Firebase Firestore Sync for "jobs" (in browser)
    if (typeof window !== 'undefined') {
      try {
        const jobsCol = collection(db, 'jobs');
        onSnapshot(jobsCol, (snapshot) => {
          if (!snapshot.empty) {
            const firestoreJobs: JobPost[] = [];
            snapshot.forEach((docSnap) => {
              firestoreJobs.push(docSnap.data() as JobPost);
            });
            // Sort newest first
            firestoreJobs.sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());
            this.jobs = firestoreJobs;
            this.isFirestoreSynced = true;
            this.saveState();
          } else {
            this.jobs = [];
            this.isFirestoreSynced = true;
            this.saveState();
          }
        }, () => {});

        // Sync job applications only when authenticated
        auth.onAuthStateChanged((user) => {
          if (!user) return;
          const appsCol = collection(db, 'job_applications');
          onSnapshot(appsCol, (snapshot) => {
            if (!snapshot.empty) {
              const firestoreApps: JobApplication[] = [];
              snapshot.forEach((docSnap) => {
                firestoreApps.push(docSnap.data() as JobApplication);
              });
              this.applications = firestoreApps;
              this.saveState();
            } else {
              this.applications = [];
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
        localStorage.setItem(JOBS_STORAGE_KEY, JSON.stringify(this.jobs));
        localStorage.setItem(APPS_STORAGE_KEY, JSON.stringify(this.applications));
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

  public getAllJobs(): JobPost[] {
    return [...this.jobs];
  }

  public getJobs(): JobPost[] {
    return this.getAllJobs();
  }

  public getJobById(id: string): JobPost | undefined {
    return this.jobs.find((j) => j.id === id);
  }

  /**
   * Returns jobs within a specified radius from customer coordinates
   */
  public getNearbyJobs(lat: number, lng: number, radiusKm: number): JobPost[] {
    return this.jobs.filter((job) => {
      const dist = calculateDistanceKm(
        lat,
        lng,
        job.location.coordinates.latitude,
        job.location.coordinates.longitude
      );
      return dist <= radiusKm && job.status === 'OPEN';
    });
  }

  /**
   * Post a new Job Requirement (stores in Firestore)
   */
  public createJob(jobData: Omit<JobPost, 'id' | 'createdAt' | 'updatedAt' | 'applicationsCount' | 'status'>): JobPost {
    const newJob: JobPost = {
      ...jobData,
      id: `job_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      status: 'OPEN',
      applicationsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.jobs.unshift(newJob);
    this.saveState();

    // Write to Cloud Firestore collection "jobs"
    if (typeof window !== 'undefined') {
      setDoc(doc(db, 'jobs', newJob.id), newJob).catch((err) => {
        console.warn('Could not write job to Firestore:', err.message);
      });
    }

    return newJob;
  }

  /**
   * Converts a Smart Cost Calculator Estimate into an active Job Posting!
   */
  public convertEstimateToJob(
    estimate: CostEstimate,
    customerLocation: UserLocation,
    customerName: string
  ): JobPost {
    const primaryItem = estimate.items[0];

    const newJob: JobPost = {
      id: `job_from_est_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      customerId: estimate.customerId,
      customerName,
      title: estimate.title,
      description: `Requirement generated from Smart Cost Estimate (${estimate.items.length} work items). Total estimated labour budget: ₹${estimate.totalLabourCost.toLocaleString('en-IN')}`,
      primaryRole: 'MASON',
      categoryId: primaryItem?.category || 'masonry',
      skillsRequired: estimate.items.map((i) => i.skillNameEn),
      location: customerLocation,
      budgetType: 'FIXED',
      budgetAmount: estimate.totalLabourCost,
      durationDays: estimate.estimatedDurationDays,
      workersNeeded: estimate.items.reduce((sum, i) => sum + i.workersCount, 0),
      expectedStartDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      status: 'OPEN',
      applicationsCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    this.jobs.unshift(newJob);
    this.saveState();

    if (typeof window !== 'undefined') {
      setDoc(doc(db, 'jobs', newJob.id), newJob).catch(() => {});
    }

    return newJob;
  }

  /**
   * Submit Worker application / bid for a job (stores in Firestore)
   */
  public submitApplication(appData: Omit<JobApplication, 'id' | 'appliedAt' | 'status'>): JobApplication {
    const job = this.jobs.find((j) => j.id === appData.jobId);
    if (!job) throw new Error('Job not found');

    const newApp: JobApplication = {
      ...appData,
      id: `app_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      status: 'PENDING',
      appliedAt: new Date().toISOString()
    };

    this.applications.unshift(newApp);
    job.applicationsCount = (job.applicationsCount || 0) + 1;
    this.saveState();

    if (typeof window !== 'undefined') {
      setDoc(doc(db, 'job_applications', newApp.id), newApp).catch(() => {});
      updateDoc(doc(db, 'jobs', appData.jobId), { applicationsCount: job.applicationsCount }).catch(() => {});
    }

    return newApp;
  }

  public getApplicationsForJob(jobId: string): JobApplication[] {
    return this.applications.filter((a) => a.jobId === jobId);
  }

  public getWorkerApplications(workerId: string): JobApplication[] {
    return this.applications.filter((a) => a.workerId === workerId);
  }

  public updateApplicationStatus(
    jobId: string,
    applicationId: string,
    newStatus: ApplicationStatus
  ): JobApplication {
    const app = this.applications.find((a) => a.id === applicationId);
    if (!app) throw new Error('Application not found');

    app.status = newStatus;

    if (newStatus === 'ACCEPTED') {
      const job = this.jobs.find((j) => j.id === jobId);
      if (job) {
        job.status = 'AWARDED';
        if (typeof window !== 'undefined') {
          updateDoc(doc(db, 'jobs', jobId), { status: 'AWARDED' }).catch(() => {});
        }
      }
    }

    this.saveState();

    if (typeof window !== 'undefined') {
      updateDoc(doc(db, 'job_applications', applicationId), { status: newStatus }).catch(() => {});
    }

    return app;
  }

  /**
   * Admin / Owner delete job
   */
  public deleteJob(jobId: string): void {
    this.jobs = this.jobs.filter((j) => j.id !== jobId);
    this.applications = this.applications.filter((a) => a.jobId !== jobId);
    this.saveState();

    if (typeof window !== 'undefined') {
      deleteDoc(doc(db, 'jobs', jobId)).catch((err) => {
        console.warn('Failed to delete job from Firestore:', err);
      });
    }
  }

  /**
   * Admin / Applicant delete job application
   */
  public deleteApplication(applicationId: string): void {
    this.applications = this.applications.filter((a) => a.id !== applicationId);
    this.saveState();

    if (typeof window !== 'undefined') {
      deleteDoc(doc(db, 'job_applications', applicationId)).catch((err) => {
        console.warn('Failed to delete application from Firestore:', err);
      });
    }
  }

  /**
   * Purge all local mock jobs
   */
  public clearAllMockData(): void {
    this.jobs = [];
    this.applications = [];
    if (typeof window !== 'undefined' && window.localStorage) {
      localStorage.removeItem(JOBS_STORAGE_KEY);
      localStorage.removeItem(APPS_STORAGE_KEY);
    }
    this.notifyListeners();
  }
}

export const jobsService = new JobsService();
