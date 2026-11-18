import { describe, it, expect, beforeEach } from 'vitest';
import { jobsService } from '../web/src/services/jobsService';
import { encodeGeohash } from '../shared/utils/geo';
import { CostEstimate } from '../shared/types/jobs';

describe('SMART KAAM - Jobs Board & Worker Bidding (Phase 3)', () => {
  beforeEach(() => {
    // Reset service state if needed
  });

  it('retrieves pre-seeded Faridabad jobs with location details', () => {
    const jobs = jobsService.getAllJobs();
    expect(jobs.length).toBeGreaterThanOrEqual(2);

    const firstJob = jobs.find((j) => j.id === 'job_faridabad_01');
    expect(firstJob).toBeDefined();
    expect(firstJob?.location.city).toBe('Faridabad');
    expect(firstJob?.location.sector).toBe('Sector 15');
    expect(firstJob?.status).toBe('OPEN');
    expect(firstJob?.budgetType).toBe('DAILY');
  });

  it('creates a new job requirement with sector, workers, and budget', () => {
    const newJob = jobsService.createJob({
      customerId: 'usr_cust_test',
      customerName: 'Ramesh Sharma',
      title: 'False Ceiling & POP in Sector 28',
      description: 'Need master false ceiling worker for 2 rooms and drawing hall.',
      primaryRole: 'FALSE_CEILING',
      categoryId: 'false_ceiling_pop',
      skillsRequired: ['Gypsum Board Ceiling', 'POP Punning'],
      location: {
        state: 'Haryana',
        district: 'Faridabad',
        city: 'Faridabad',
        sector: 'Sector 28',
        locality: 'Near Old Faridabad Metro',
        pinCode: '121008',
        geohash: encodeGeohash(28.4100, 77.3200),
        coordinates: { latitude: 28.4100, longitude: 77.3200 },
        addressConfidential: true
      },
      budgetType: 'SQFT',
      budgetAmount: 45,
      durationDays: 4,
      workersNeeded: 2,
      expectedStartDate: '2026-03-20'
    });

    expect(newJob.id).toBeDefined();
    expect(newJob.status).toBe('OPEN');
    expect(newJob.applicationsCount).toBe(0);

    const retrieved = jobsService.getJobById(newJob.id);
    expect(retrieved).toBeDefined();
    expect(retrieved?.title).toBe('False Ceiling & POP in Sector 28');
  });

  it('converts a Smart Cost Calculator Estimate directly into a Job Posting', () => {
    const dummyEstimate: CostEstimate = {
      id: 'est_calc_123',
      customerId: 'usr_cust_amit',
      title: 'Bathroom Renovation Estimate',
      items: [
        {
          id: 'item_1',
          category: 'plumbing',
          skillNameEn: 'Sanitary Pipeline Work',
          skillNameHi: 'प्लम्बिंग कार्य',
          calculationType: 'DAILY',
          unit: 'PER_DAY',
          rate: 800,
          workersCount: 1,
          durationOrQuantity: 3,
          subtotal: 2400
        }
      ],
      totalLabourCost: 2400,
      estimatedDurationDays: 3,
      isNonBinding: true,
      disclaimer: 'Indicative estimate',
      createdAt: new Date().toISOString()
    };

    const location = {
      state: 'Haryana',
      district: 'Faridabad',
      city: 'Faridabad',
      sector: 'Sector 14',
      locality: 'Market Road',
      pinCode: '121007',
      geohash: encodeGeohash(28.4120, 77.3150),
      coordinates: { latitude: 28.4120, longitude: 77.3150 },
      addressConfidential: true
    };

    const job = jobsService.convertEstimateToJob(dummyEstimate, location, 'Amit Gupta');

    expect(job.title).toBe('Bathroom Renovation Estimate');
    expect(job.budgetAmount).toBe(2400);
    expect(job.durationDays).toBe(3);
    expect(job.status).toBe('OPEN');
    expect(job.categoryId).toBe('plumbing');
  });

  it('submits a worker bid, increments job applications count, and allows customer acceptance', () => {
    const testJob = jobsService.getAllJobs()[0];
    const initialAppsCount = testJob.applicationsCount;

    const application = jobsService.submitApplication({
      jobId: testJob.id,
      workerId: 'wkr_sunil_plumber',
      workerName: 'Sunil Plumber (सुनील)',
      workerRole: 'PLUMBER',
      workerRating: 4.9,
      proposedRate: 850,
      rateUnit: 'PER_DAY',
      estimatedDays: 4,
      coverNote: 'Ready to start immediately with pipe threading machine and tools.'
    });

    expect(application.id).toBeDefined();
    expect(application.status).toBe('PENDING');

    const updatedJob = jobsService.getJobById(testJob.id);
    expect(updatedJob?.applicationsCount).toBe(initialAppsCount + 1);

    // Customer accepts the bid
    jobsService.updateApplicationStatus(testJob.id, application.id, 'ACCEPTED');
    const apps = jobsService.getApplicationsForJob(testJob.id);
    const acceptedApp = apps.find((a) => a.id === application.id);
    expect(acceptedApp?.status).toBe('ACCEPTED');

    const awardedJob = jobsService.getJobById(testJob.id);
    expect(awardedJob?.status).toBe('AWARDED');
  });
});

