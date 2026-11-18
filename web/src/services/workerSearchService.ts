import { collection, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';
import { WorkerSearchResult, WorkerSearchFilters, WorkerSkillRate } from '../../../shared/types/skills';
import { UserProfile, RoleCode } from '../../../shared/types/user';
import { calculateDistanceKm, encodeGeohash } from '../../../shared/utils/geo';
import { LAUNCH_CITY } from '../../../shared/constants/locations';
import { MASTER_ROLES } from '../../../shared/constants/roles';

// Test workers used ONLY in unit testing / Node environment when Firestore is disconnected
const TEST_ENV_WORKERS: Omit<WorkerSearchResult, 'distanceKm'>[] = [
  {
    id: 'test_worker_1',
    fullName: 'Test Mason (Faridabad Sec 15)',
    photoURL: null,
    primaryRole: 'MASON',
    roleNameEn: 'Mason / Raj Mistri',
    roleNameHi: 'राज मिस्त्री',
    location: {
      state: 'Haryana',
      district: 'Faridabad',
      city: 'Faridabad',
      sector: 'Sector 15',
      locality: 'Near Market',
      pinCode: '121007',
      geohash: encodeGeohash(28.4089, 77.3178),
      coordinates: { latitude: 28.4089, longitude: 77.3178 },
      addressConfidential: true
    },
    ratingAverage: 4.9,
    ratingCount: 50,
    completedJobsCount: 120,
    verification: {
      isPhoneVerified: true,
      isEmailVerified: true,
      isIdentityVerified: true,
      isSkillVerified: true,
      badgeType: 'GOLD'
    },
    availability: 'AVAILABLE',
    skillRates: [
      {
        id: 'brick_work',
        skillNameEn: 'Brick Wall Construction',
        skillNameHi: 'ईंट चुनाई कार्य',
        categoryId: 'masonry',
        rateUnit: 'PER_DAY',
        standardRate: 900,
        minimumRate: 850,
        isNegotiable: true,
        rateOnRequest: false,
        experienceYears: 10,
        isAvailable: true,
        updatedAt: '2026-03-01'
      }
    ],
    primaryRateDisplay: {
      amount: 900,
      unit: 'PER_DAY',
      unitLabel: '₹/day',
      isNegotiable: true,
      rateOnRequest: false
    }
  },
  {
    id: 'test_worker_2',
    fullName: 'Test Helper (Faridabad NIT)',
    photoURL: null,
    primaryRole: 'LABOUR',
    roleNameEn: 'Labour / Helper',
    roleNameHi: 'मजदूर / हेल्पर',
    location: {
      state: 'Haryana',
      district: 'Faridabad',
      city: 'Faridabad',
      sector: 'NIT 2',
      locality: 'Main Chowk',
      pinCode: '121001',
      geohash: encodeGeohash(28.3980, 77.3080),
      coordinates: { latitude: 28.3980, longitude: 77.3080 },
      addressConfidential: true
    },
    ratingAverage: 4.6,
    ratingCount: 30,
    completedJobsCount: 80,
    verification: {
      isPhoneVerified: true,
      isEmailVerified: false,
      isIdentityVerified: false,
      isSkillVerified: false,
      badgeType: 'BRONZE'
    },
    availability: 'AVAILABLE',
    skillRates: [
      {
        id: 'general_helper',
        skillNameEn: 'General Construction Helper',
        skillNameHi: 'सामान्य निर्माण सहायक',
        categoryId: 'labour',
        rateUnit: 'PER_DAY',
        standardRate: 600,
        minimumRate: 550,
        isNegotiable: true,
        rateOnRequest: false,
        experienceYears: 4,
        isAvailable: true,
        updatedAt: '2026-03-01'
      }
    ],
    primaryRateDisplay: {
      amount: 600,
      unit: 'PER_DAY',
      unitLabel: '₹/day',
      isNegotiable: true,
      rateOnRequest: false
    }
  },
  {
    id: 'test_worker_3',
    fullName: 'Test Electrician (Faridabad Sec 16)',
    photoURL: null,
    primaryRole: 'ELECTRICIAN',
    roleNameEn: 'Electrician',
    roleNameHi: 'इलेक्ट्रीशियन',
    location: {
      state: 'Haryana',
      district: 'Faridabad',
      city: 'Faridabad',
      sector: 'Sector 16',
      locality: 'Near Metro',
      pinCode: '121002',
      geohash: encodeGeohash(28.4120, 77.3150),
      coordinates: { latitude: 28.4120, longitude: 77.3150 },
      addressConfidential: true
    },
    ratingAverage: 4.85,
    ratingCount: 42,
    completedJobsCount: 95,
    verification: {
      isPhoneVerified: true,
      isEmailVerified: true,
      isIdentityVerified: true,
      isSkillVerified: true,
      badgeType: 'GOLD'
    },
    availability: 'AVAILABLE',
    skillRates: [
      {
        id: 'conduit_wiring',
        skillNameEn: 'House Wiring & Board Fitting',
        skillNameHi: 'हाउस वायरिंग व बोर्ड फिटिंग',
        categoryId: 'electrician',
        rateUnit: 'PER_DAY',
        standardRate: 850,
        minimumRate: 800,
        isNegotiable: true,
        rateOnRequest: false,
        experienceYears: 8,
        isAvailable: true,
        updatedAt: '2026-03-01'
      }
    ],
    primaryRateDisplay: {
      amount: 850,
      unit: 'PER_DAY',
      unitLabel: '₹/day',
      isNegotiable: true,
      rateOnRequest: false
    }
  }
];

export class WorkerSearchService {
  private registeredWorkers: Omit<WorkerSearchResult, 'distanceKm'>[] = [];
  private listeners: ((workers: Omit<WorkerSearchResult, 'distanceKm'>[]) => void)[] = [];
  private isBrowser: boolean = typeof window !== 'undefined';

  constructor() {
    this.initWorkers();
  }

  private initWorkers() {
    // If running in unit test / Node environment without browser
    if (!this.isBrowser) {
      this.registeredWorkers = [...TEST_ENV_WORKERS];
      return;
    }

    // Clean up any old mock data from previous sessions
    try {
      localStorage.removeItem('smartkaam_search_workers_v2');
      localStorage.removeItem('smart_kaam_demo_workers');
    } catch {}

    // In web browser: Pure real-time synchronization from Cloud Firestore "users"
    try {
      const usersCol = collection(db, 'users');
      onSnapshot(usersCol, (snapshot) => {
        const liveWorkers: Omit<WorkerSearchResult, 'distanceKm'>[] = [];

        snapshot.forEach((docSnap) => {
          const user = docSnap.data() as UserProfile;
          // Include users who are workers or have a service role (excluding Admin and pure customers)
          const isWorkerType = user.isWorker === true || user.userType === 'WORKER' || user.activeMode === 'WORKER';

          const CATEGORY_ROLE_MAP: Record<string, RoleCode> = {
            electrician: 'ELECTRICIAN',
            plumbing: 'PLUMBER',
            painting: 'PAINTER',
            construction: 'MASON',
            tractor: 'OTHER_PRO',
            driving: 'OTHER_PRO',
            agriculture: 'LABOUR',
            harvesting: 'LABOUR',
            security: 'OTHER_PRO'
          };

          let effectiveRole: RoleCode = user.primaryRole;
          const catKey = (user.workCategory || '').toLowerCase();
          if ((!effectiveRole || effectiveRole === 'LABOUR' || effectiveRole === 'CUSTOMER') && CATEGORY_ROLE_MAP[catKey]) {
            effectiveRole = CATEGORY_ROLE_MAP[catKey];
          } else if (!effectiveRole || effectiveRole === 'LABOUR') {
            const combinedText = `${user.designation || ''} ${(user.workSpecialities || []).join(' ')} ${(user.skillsList || []).join(' ')}`.toLowerCase();
            if (combinedText.includes('electrician') || combinedText.includes('इलेक्ट्रीशियन') || combinedText.includes('वायरिंग') || combinedText.includes('बिजली')) {
              effectiveRole = 'ELECTRICIAN';
            } else if (combinedText.includes('plumber') || combinedText.includes('प्लंबर') || combinedText.includes('नल')) {
              effectiveRole = 'PLUMBER';
            } else if (combinedText.includes('paint') || combinedText.includes('पेंटर') || combinedText.includes('पुट्टी')) {
              effectiveRole = 'PAINTER';
            } else if (combinedText.includes('mason') || combinedText.includes('मिस्त्री') || combinedText.includes('चुनाई')) {
              effectiveRole = 'MASON';
            }
          }

          const masterRolesAny = MASTER_ROLES as Record<string, any>;
          const roleDef = masterRolesAny[effectiveRole] || masterRolesAny[user.primaryRole];
          const isProviderRole = roleDef ? roleDef.isProvider : (effectiveRole !== 'CUSTOMER' && effectiveRole !== 'ADMIN');

          if (isWorkerType && isProviderRole) {
            const roleNameEn = roleDef ? roleDef.nameEn : (user.designation || effectiveRole);
            const roleNameHi = roleDef ? roleDef.nameHi : (user.designation || effectiveRole);

            // Construct skill rates from user profile or role template
            const skillRates: WorkerSkillRate[] = [];
            const collectedSkills: string[] = Array.from(new Set([
              ...(user.skillsList || []),
              ...(user.workSpecialities || []),
              ...(user.workCategory ? [user.workCategory] : []),
              ...(roleDef ? [roleDef.nameHi, roleDef.nameEn] : [])
            ])).filter(Boolean);

            if (collectedSkills.length > 0) {
              collectedSkills.forEach((skillName, idx) => {
                skillRates.push({
                  id: `skill_${idx}_${user.id || docSnap.id}`,
                  skillNameEn: skillName,
                  skillNameHi: skillName,
                  categoryId: effectiveRole.toLowerCase(),
                  rateUnit: roleDef?.defaultRateUnit || 'PER_DAY',
                  standardRate: user.dailyRate || roleDef?.suggestedMinRate || 800,
                  minimumRate: (user.dailyRate || roleDef?.suggestedMinRate || 800) * 0.9,
                  isNegotiable: true,
                  rateOnRequest: false,
                  experienceYears: user.experienceYears || 5,
                  isAvailable: true,
                  updatedAt: user.updatedAt || new Date().toISOString()
                });
              });
            } else if (roleDef && roleDef.typicalSkills) {
              roleDef.typicalSkills.forEach((ts: any) => {
                skillRates.push({
                  id: ts.id,
                  skillNameEn: ts.nameEn,
                  skillNameHi: ts.nameHi,
                  categoryId: effectiveRole.toLowerCase(),
                  rateUnit: ts.defaultUnit || 'PER_DAY',
                  standardRate: roleDef.suggestedMinRate || 750,
                  minimumRate: (roleDef.suggestedMinRate || 750) * 0.9,
                  isNegotiable: true,
                  rateOnRequest: false,
                  experienceYears: user.experienceYears || 5,
                  isAvailable: true,
                  updatedAt: user.updatedAt || new Date().toISOString()
                });
              });
            }

            const primaryRate = user.dailyRate || roleDef?.suggestedMinRate || 750;
            const primaryUnit = roleDef?.defaultRateUnit || 'PER_DAY';

            liveWorkers.push({
              id: user.id || docSnap.id,
              fullName: user.fullName || 'Registered Kamgar',
              photoURL: user.photoURL || null,
              mobileNumber: user.mobileNumber,
              primaryRole: effectiveRole,
              roleNameEn,
              roleNameHi,
              location: user.location || {
                state: LAUNCH_CITY.state,
                district: LAUNCH_CITY.district,
                city: LAUNCH_CITY.city,
                sector: 'Sector 15',
                locality: 'Faridabad',
                pinCode: '121007',
                geohash: encodeGeohash(LAUNCH_CITY.centerCoordinates.latitude, LAUNCH_CITY.centerCoordinates.longitude),
                coordinates: { latitude: LAUNCH_CITY.centerCoordinates.latitude, longitude: LAUNCH_CITY.centerCoordinates.longitude },
                addressConfidential: true
              },
              ratingAverage: user.ratingAverage || 5.0,
              ratingCount: user.ratingCount || 1,
              completedJobsCount: user.completedJobsCount || (user.experienceYears ? user.experienceYears * 10 : 12),
              verification: user.verification || {
                isPhoneVerified: true,
                isEmailVerified: false,
                isIdentityVerified: false,
                isSkillVerified: false,
                badgeType: 'BRONZE'
              },
              availability: 'AVAILABLE',
              skillRates,
              primaryRateDisplay: {
                amount: primaryRate,
                unit: primaryUnit,
                unitLabel: primaryUnit === 'PER_DAY' ? '₹/day' : primaryUnit === 'PER_SQ_FT' ? '₹/sq ft' : '₹/unit',
                isNegotiable: true,
                rateOnRequest: false
              }
            });
          }
        });

        this.registeredWorkers = liveWorkers;
        this.notifyListeners();
      }, (err) => {
        console.warn('Firestore real-time users sync notice:', err.message);
      });
    } catch (err) {
      console.warn('Firestore workers init notice:', err);
    }
  }

  private notifyListeners() {
    this.listeners.forEach((l) => l([...this.registeredWorkers]));
  }

  public subscribe(listener: (workers: Omit<WorkerSearchResult, 'distanceKm'>[]) => void): () => void {
    this.listeners.push(listener);
    listener([...this.registeredWorkers]);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  public getRawWorkers(): Omit<WorkerSearchResult, 'distanceKm'>[] {
    return [...this.registeredWorkers];
  }

  /**
   * Search workers within a given radius from customer coordinates
   */
  public searchNearbyWorkers(filters: WorkerSearchFilters): WorkerSearchResult[] {
    const {
      latitude,
      longitude,
      radiusKm,
      primaryRole,
      skillId,
      categoryId,
      minRating,
      onlyAvailable,
      onlyVerified,
      searchQuery,
      sortBy = 'distance'
    } = filters;

    const results: WorkerSearchResult[] = [];

    this.registeredWorkers.forEach((worker) => {
      // 1. Calculate Haversine distance
      const distance = calculateDistanceKm(
        latitude,
        longitude,
        worker.location.coordinates.latitude,
        worker.location.coordinates.longitude
      );

      // 2. Filter by radius boundary (1, 5, 10, 20, 50 km)
      if (distance > radiusKm) {
        return;
      }

      // 3. Filter by Role if specified
      if (primaryRole && worker.primaryRole !== primaryRole) {
        return;
      }

      // 4. Filter by Category if specified
      const catFilter = (categoryId || (filters as any).category || '').toLowerCase().trim();
      if (catFilter && catFilter !== 'all') {
        const matchesCategory = 
          worker.primaryRole.toLowerCase() === catFilter ||
          worker.primaryRole.toLowerCase().includes(catFilter) ||
          worker.roleNameEn.toLowerCase().includes(catFilter) ||
          worker.roleNameHi.toLowerCase().includes(catFilter) ||
          worker.skillRates.some((sr) => 
            sr.categoryId.toLowerCase() === catFilter || 
            sr.skillNameEn.toLowerCase().includes(catFilter) || 
            sr.skillNameHi.toLowerCase().includes(catFilter)
          );
        if (!matchesCategory) return;
      }

      // 5. Filter by specific skill
      if (skillId) {
        const hasSkill = worker.skillRates.some((sr) => sr.id === skillId && sr.isAvailable);
        if (!hasSkill) return;
      }

      // 6. Filter by availability
      if (onlyAvailable && worker.availability !== 'AVAILABLE') {
        return;
      }

      // 7. Filter by verification
      if (onlyVerified && !worker.verification.isPhoneVerified) {
        return;
      }

      // 8. Filter by minimum rating
      if (minRating && worker.ratingAverage < minRating) {
        return;
      }

      // 9. Filter by search query (name, skill, sector, trade keywords)
      if (searchQuery && searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();

        // Multi-lingual domain synonyms
        const isElectricianSearch = ['electrician', 'bijli', 'बिजली', 'इलेक्ट्रीशियन', 'लाइट', 'वायरिंग', 'wiring', 'switch', 'पंखा', 'fan'].some(kw => q.includes(kw));
        const isPlumberSearch = ['plumb', 'नल', 'प्लंबर', 'प्लम्बर', 'पानी', 'motor', 'पाइप', 'pipe', 'टंकी'].some(kw => q.includes(kw));
        const isPainterSearch = ['paint', 'पेंटर', 'पुट्टी', 'रंगाई', 'brush'].some(kw => q.includes(kw));
        const isMasonSearch = ['mason', 'मिस्त्री', 'राजमिस्त्री', 'चुनाई', 'सीमेंट', 'brick', 'प्लास्टर'].some(kw => q.includes(kw));
        const isDriverSearch = ['driver', 'ड्राइवर', 'गाड़ी', 'ट्रक'].some(kw => q.includes(kw));
        const isTractorSearch = ['tractor', 'ट्रैक्टर', 'जुताई'].some(kw => q.includes(kw));
        const isFarmSearch = ['kheti', 'खेती', 'किसान', 'मजदूर', 'कृषि', 'कटाई', 'रोपाई'].some(kw => q.includes(kw));

        const matchesSynonym = 
          (isElectricianSearch && (worker.primaryRole === 'ELECTRICIAN' || worker.roleNameEn.toLowerCase().includes('electrician') || worker.roleNameHi.includes('इलेक्ट्रीशियन'))) ||
          (isPlumberSearch && (worker.primaryRole === 'PLUMBER' || worker.roleNameEn.toLowerCase().includes('plumber') || worker.roleNameHi.includes('प्लंबर'))) ||
          (isPainterSearch && (worker.primaryRole === 'PAINTER' || worker.roleNameEn.toLowerCase().includes('paint') || worker.roleNameHi.includes('पेंटर'))) ||
          (isMasonSearch && (worker.primaryRole === 'MASON' || worker.roleNameEn.toLowerCase().includes('mason') || worker.roleNameHi.includes('मिस्त्री'))) ||
          (isDriverSearch && (worker.roleNameEn.toLowerCase().includes('driver') || worker.roleNameHi.includes('ड्राइवर'))) ||
          (isTractorSearch && (worker.roleNameEn.toLowerCase().includes('tractor') || worker.roleNameHi.includes('ट्रैक्टर'))) ||
          (isFarmSearch && (worker.primaryRole === 'LABOUR' || worker.roleNameHi.includes('कृषि') || worker.roleNameHi.includes('मजदूर')));

        const matchesName = worker.fullName.toLowerCase().includes(q);
        const matchesRole = worker.roleNameEn.toLowerCase().includes(q) || worker.roleNameHi.toLowerCase().includes(q);
        const matchesSector = (worker.location.sector || '').toLowerCase().includes(q) || 
                              (worker.location.locality || '').toLowerCase().includes(q) || 
                              (worker.location.city || '').toLowerCase().includes(q);
        const matchesSkill = worker.skillRates.some(
          (s) => s.skillNameEn.toLowerCase().includes(q) || s.skillNameHi.toLowerCase().includes(q)
        );

        if (!matchesName && !matchesRole && !matchesSector && !matchesSkill && !matchesSynonym) {
          return;
        }
      }

      // Construct item with calculated distance
      results.push({
        ...worker,
        distanceKm: distance
      });
    });

    // Sort results
    results.sort((a, b) => {
      if (sortBy === 'distance') {
        return a.distanceKm - b.distanceKm;
      }
      if (sortBy === 'rating') {
        return b.ratingAverage - a.ratingAverage;
      }
      if (sortBy === 'price') {
        return a.primaryRateDisplay.amount - b.primaryRateDisplay.amount;
      }
      if (sortBy === 'experience') {
        return b.completedJobsCount - a.completedJobsCount;
      }
      return 0;
    });

    return results;
  }
}

export const workerSearchService = new WorkerSearchService();
