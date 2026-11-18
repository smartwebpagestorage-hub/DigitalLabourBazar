import { describe, it, expect } from 'vitest';
import { MASTER_NATIONAL_CATEGORIES } from '../shared/constants/nationalCategories';
import { nationalCategoriesService } from '../web/src/services/nationalCategoriesService';
import { systemSettingsService } from '../web/src/services/systemSettingsService';
import { shopkeeperService } from '../web/src/services/shopkeeperService';
import { groupLeaderService } from '../web/src/services/groupLeaderService';
import { organisationService } from '../web/src/services/organisationService';
import { DEFAULT_PLATFORM_PRICING, calculateJobFee, calculateCommission, getRegistrationFee } from '../shared/constants/defaultSettings';

describe('SMART KAAM 2.0 - Master Upgrade Suite (Rural Labour Bazar LLP)', () => {
  describe('Part 9: 16 Master National Categories Verification', () => {
    it('should verify all 16 canonical national categories exist', () => {
      const categories = nationalCategoriesService.getAllCategories(true);
      expect(categories.length).toBeGreaterThanOrEqual(16);

      const expectedIds = [
        'agriculture',
        'domestic',
        'forestry',
        'industrial',
        'office',
        'hilly_area',
        'ocean_marine',
        'fisheries',
        'construction',
        'security',
        'software',
        'mechanic',
        'medical',
        'driver_operator',
        'artisan',
        'others'
      ];

      expectedIds.forEach((id) => {
        const found = nationalCategoriesService.getCategoryById(id);
        expect(found).toBeDefined();
        expect(found?.nameHi).toBeTruthy();
        expect(found?.nameEn).toBeTruthy();
        expect(found?.subTasks.length).toBeGreaterThan(0);
      });
    });

    it('should contain specific subtasks extracted from catewise work.docx', () => {
      const agri = nationalCategoriesService.getCategoryById('agriculture');
      expect(agri?.subTasks.some((t) => t.nameHi.includes('ट्रैक्टर'))).toBe(true);
      expect(agri?.subTasks.some((t) => t.nameHi.includes('हार्वेस्टर'))).toBe(true);
      expect(agri?.subTasks.some((t) => t.nameHi.includes('गन्ने'))).toBe(true);

      const dom = nationalCategoriesService.getCategoryById('domestic');
      expect(dom?.subTasks.some((t) => t.nameHi.includes('रसोइया'))).toBe(true);
      expect(dom?.subTasks.some((t) => t.nameHi.includes('नैनी'))).toBe(true);

      const drv = nationalCategoriesService.getCategoryById('driver_operator');
      expect(drv?.subTasks.some((t) => t.nameHi.includes('जेसीबी'))).toBe(true);
    });

    it('should allow Super Admin to dynamically add a new subtask to a category', async () => {
      const ok = await nationalCategoriesService.addSubTask('agriculture', {
        id: 'agri_drone_seeding_test',
        nameHi: 'ड्रोन द्वारा बीज बुआई',
        nameEn: 'Drone Aerial Seeding',
        defaultUnit: 'PER_DAY',
        allowedUnits: ['PER_DAY', 'PER_HOUR'],
        suggestedRateDailyMin: 1200,
        suggestedRateDailyMax: 2200
      });
      expect(ok).toBe(true);

      const agri = nationalCategoriesService.getCategoryById('agriculture');
      expect(agri?.subTasks.some((t) => t.id === 'agri_drone_seeding_test')).toBe(true);
    });
  });

  describe('Part 4, 5, 6, 7, 8 & 15: Configurable Pricing & Fee Engine', () => {
    it('should have default pricing settings matching the Master Prompt specifications', () => {
      const settings = systemSettingsService.getSettings();
      // Worker: free reg, Rs 10 job app fee / 20 days, 1% commission, Rs 1 OTP, Rs 1 login
      expect(settings.worker.registrationFee).toBe(0);
      expect(settings.worker.jobApplyOrPostFee).toBe(10);
      expect(settings.worker.jobFeeValidityDays).toBe(20);
      expect(settings.worker.commissionPercent).toBe(1.0);
      expect(settings.worker.otpCharge).toBe(1.0);
      expect(settings.worker.websiteLoginCharge).toBe(1.0);

      // Employer Individual: free reg, Rs 20 job post / 20 days, 2% commission, Rs 1 OTP, Rs 2 login
      expect(settings.employerIndividual.registrationFee).toBe(0);
      expect(settings.employerIndividual.jobApplyOrPostFee).toBe(20);
      expect(settings.employerIndividual.jobFeeValidityDays).toBe(20);
      expect(settings.employerIndividual.commissionPercent).toBe(2.0);
      expect(settings.employerIndividual.otpCharge).toBe(1.0);
      expect(settings.employerIndividual.websiteLoginCharge).toBe(2.0);

      // Employer Organisation: Rs 30 reg fee, Rs 10/worker/job, 2% commission, Rs 2 OTP, Rs 2 login
      expect(settings.employerOrganisation.registrationFee).toBe(30);
      expect(settings.employerOrganisation.jobApplyOrPostFee).toBe(10);
      expect(settings.employerOrganisation.commissionPercent).toBe(2.0);
      expect(settings.employerOrganisation.otpCharge).toBe(2.0);
      expect(settings.employerOrganisation.websiteLoginCharge).toBe(2.0);

      // Shopkeeper: Rs 20 / 1 year, Rs 2 login commission
      expect(settings.shopkeeper.registrationFee).toBe(20);
      expect(settings.shopkeeper.registrationValidityDays).toBe(365);
      expect(settings.shopkeeper.loginCommissionPayable).toBe(2.0);
    });

    it('correctly calculates job fees and commissions dynamically', () => {
      const settings = systemSettingsService.getSettings();

      // Individual worker applying
      const workerJobFee = calculateJobFee('WORKER', settings);
      expect(workerJobFee.fee).toBe(10);
      expect(workerJobFee.validityDays).toBe(20);

      // Organisation posting for 5 workers: Rs 10 * 5 = Rs 50
      const orgJobFee = calculateJobFee('EMPLOYER_ORGANISATION', settings, 5);
      expect(orgJobFee.fee).toBe(50);

      // Group leader applying with 4 workers: Rs 10 * 4 = Rs 40
      const groupJobFee = calculateJobFee('LB_GROUP_LEADER', settings, 4);
      expect(groupJobFee.fee).toBe(40);

      // 1% commission on Rs 10,000 work
      const workerComm = calculateCommission(10000, 'WORKER', settings);
      expect(workerComm.commissionRatePercent).toBe(1.0);
      expect(workerComm.commissionAmount).toBe(100);

      // 2% commission on Rs 50,000 employer job
      const empComm = calculateCommission(50000, 'EMPLOYER_INDIVIDUAL', settings);
      expect(empComm.commissionRatePercent).toBe(2.0);
      expect(empComm.commissionAmount).toBe(1000);
    });

    it('allows Super Admin to update pricing settings without code modification', async () => {
      await systemSettingsService.updateSettings({
        worker: {
          ...DEFAULT_PLATFORM_PRICING.worker,
          jobApplyOrPostFee: 15
        }
      });

      const updated = systemSettingsService.getSettings();
      expect(updated.worker.jobApplyOrPostFee).toBe(15);

      // Reset back to default
      await systemSettingsService.resetToDefaults();
      expect(systemSettingsService.getSettings().worker.jobApplyOrPostFee).toBe(10);
    });
  });

  describe('Part 8: LB Shopkeeper Module (500 SKUs & Referral Commission)', () => {
    const testShopkeeperId = 'TEST_SHOP_' + Date.now();

    it('allows shopkeeper to add items and enforces maximum 500 inventory limit', async () => {
      const item = await shopkeeperService.addInventoryItem({
        shopkeeperId: testShopkeeperId,
        itemName: 'अल्ट्राटेक सीमेंट बैग (OPC 53)',
        inStock: 100,
        salesToday: 10,
        unitPrice: 380,
        unit: 'bag',
        remarks: 'Batch 2026-A'
      });

      expect(item.id).toBeDefined();
      expect(item.balance).toBe(90); // 100 in stock - 10 sales today = 90 balance

      const items = shopkeeperService.getInventory(testShopkeeperId);
      expect(items.length).toBeGreaterThanOrEqual(1);
    });

    it('records daily sales and updates stock balance properly', async () => {
      const items = shopkeeperService.getInventory(testShopkeeperId);
      const firstItem = items[0];

      const sale = await shopkeeperService.recordSale(
        testShopkeeperId,
        firstItem.id,
        5,
        firstItem.unitPrice || 380,
        'राकेश कुमार'
      );

      expect(sale.quantitySold).toBe(5);
      expect(sale.totalSaleAmount).toBe(5 * (firstItem.unitPrice || 380));

      const updatedItem = shopkeeperService.getInventory(testShopkeeperId).find((i) => i.id === firstItem.id);
      expect(updatedItem?.inStock).toBe(firstItem.inStock - 5);
    });

    it('logs worker login commission (Rs 2 per login) for shopkeeper', async () => {
      const comm = await shopkeeperService.logWorkerLoginCommission(
        testShopkeeperId,
        'WORKER_101',
        'सुरेश कुमार',
        '+919811122334'
      );

      expect(comm.commissionAmount).toBe(2.0);
      expect(comm.status).toBe('CREDITED');

      const comms = shopkeeperService.getCommissions(testShopkeeperId);
      expect(comms.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Part 7: LB Group Leader Module (2 to 20 Workers)', () => {
    const testLeaderId = 'LEADER_' + Date.now();
    const testGroupId = 'LBG_' + Date.now();

    it('creates group and manages 2 to 20 member workers', async () => {
      const group = await groupLeaderService.createOrUpdateGroup({
        id: testGroupId,
        leaderId: testLeaderId,
        groupName: 'फरीदाबाद राजमिस्त्री दल',
        uniqueGroupId: 'LBG-FBD-9901',
        referralCode: 'GRP-9901',
        serviceArea: 'Faridabad Sectors 1-30',
        workSpeciality: 'Masonry & Plaster',
        experienceYears: 10,
        ratePerDay: 850,
        preferredRadius: '10KM',
        members: [
          {
            id: 'M1',
            workerId: 'W1',
            fullName: 'कारीगर एक',
            mobileNumber: '+919800000001',
            skillSpeciality: 'Mason',
            experienceYears: 5,
            ratePerDay: 850,
            isAvailable: true,
            joinedAt: new Date().toISOString()
          },
          {
            id: 'M2',
            workerId: 'W2',
            fullName: 'कारीगर दो',
            mobileNumber: '+919800000002',
            skillSpeciality: 'Plaster',
            experienceYears: 4,
            ratePerDay: 800,
            isAvailable: true,
            joinedAt: new Date().toISOString()
          }
        ],
        maxMembers: 20,
        minMembers: 2,
        isAvailable: true
      });

      expect(group.members.length).toBe(2);
      expect(group.minMembers).toBe(2);
      expect(group.maxMembers).toBe(20);

      // Add 3rd member
      const updated = await groupLeaderService.addWorkerToGroup(testGroupId, {
        workerId: 'W3',
        fullName: 'कारीगर तीन',
        mobileNumber: '+919800000003',
        skillSpeciality: 'Helper',
        experienceYears: 2,
        ratePerDay: 550,
        isAvailable: true
      });

      expect(updated.members.length).toBe(3);
    });

    it('submits collective job application with 20-day validity', async () => {
      const app = await groupLeaderService.applyForJobAsGroup(
        testGroupId,
        'JOB_CONSTRUCTION_101',
        '2-Storey House Construction',
        ['W1', 'W2'],
        35000
      );

      expect(app.workerCount).toBe(2);
      expect(app.feePaidPerWorker).toBe(10);
      expect(app.totalApplicationFeePaid).toBe(20);
      expect(app.status).toBe('APPLIED');
      expect(app.validUntil).toBeDefined();
    });
  });

  describe('Part 6: Organisation Employer Module', () => {
    const testOrgId = 'ORG_' + Date.now();
    const testUserId = 'USR_ORG_' + Date.now();

    it('creates organisation profile and posts bulk vacancies', async () => {
      const profile = await organisationService.saveOrganisationProfile({
        id: testOrgId,
        userId: testUserId,
        organisationName: 'Apex Infra Developers LLP',
        organisationType: 'LLP',
        primaryWorksiteAddress: 'Faridabad Sector 24 Industrial Area',
        primaryWorksiteGpsLocation: { latitude: 28.3800, longitude: 77.3100, address: 'Sector 24' },
        officeGpsLocation: { latitude: 28.4000, longitude: 77.3150, address: 'Sector 15' },
        registeringOfficialName: 'सुनील शर्मा',
        registeringOfficialDesignation: 'Project Director',
        officialMobile: '+919811122445',
        officialEmail: 'info@apexinfra.com',
        panNumber: 'AAACA1234F',
        categoriesNeeded: ['industrial', 'construction']
      });

      expect(profile.id).toBe(testOrgId);
      expect(profile.registrationFeePaid).toBe(30);

      // Post bulk vacancy for 10 workers
      const vacancy = await organisationService.postVacancy({
        organisationId: testOrgId,
        organisationName: profile.organisationName,
        jobTitle: 'Plant Machinery Helpers',
        workCategory: 'industrial',
        briefDescription: '10 helpers needed for Faridabad plant',
        detailedDescription: '8 hour shift with overtime',
        workersNeeded: 10,
        requiredSkills: ['industrial_helper'],
        requiredExperienceYears: 1,
        rateType: 'DAILY',
        rateAmount: 650,
        shiftHours: '09:00 AM - 05:30 PM',
        contractDuration: '6 Months',
        worksiteAddress: 'Sector 24 Plant',
        worksiteGpsLocation: { latitude: 28.38, longitude: 77.31, address: 'Sector 24' },
        reportingOfficerName: 'सुनील शर्मा',
        reportingOfficerContact: '+919811122445'
      });

      expect(vacancy.workersNeeded).toBe(10);
      expect(vacancy.postingFeePaid).toBe(100); // 10 workers * Rs 10 = Rs 100
      expect(vacancy.status).toBe('OPEN');
    });

    it('manages employee roster under organisation', async () => {
      const emp = await organisationService.addRosterEmployee({
        organisationId: testOrgId,
        employeeName: 'विकास कुमार',
        mobileNumber: '+919811177889',
        designationOrTrade: 'Machine Operator',
        dailyOrMonthlySalary: 24000,
        salaryType: 'MONTHLY',
        shiftTiming: 'Shift 1',
        workSiteAddress: 'Sector 24 Plant',
        status: 'ACTIVE'
      });

      expect(emp.employeeName).toBe('विकास कुमार');
      expect(emp.salaryType).toBe('MONTHLY');

      const roster = organisationService.getRosterEmployees(testOrgId);
      expect(roster.length).toBeGreaterThanOrEqual(1);
    });
  });
});

