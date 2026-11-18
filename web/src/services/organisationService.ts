/**
 * SMART KAAM 2.0 - Organisation / Company Employer Service
 * Rural Labour Bazar LLP
 * Multi-vacancy postings, bulk hiring, employee roster, attendance and corporate work orders
 */

import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  onSnapshot
} from 'firebase/firestore';
import { db, auth } from './firebase';
import {
  OrganisationProfile,
  OrganisationVacancy,
  OrganisationRosterEmployee
} from '../../../shared/types/organisation';
import { systemSettingsService } from './systemSettingsService';

const ORG_PROFILES_KEY = 'smart_kaam_org_profiles';
const ORG_VACANCIES_KEY = 'smart_kaam_org_vacancies';
const ORG_ROSTER_KEY = 'smart_kaam_org_roster';

class OrganisationService {
  private profiles: OrganisationProfile[] = [];
  private vacancies: OrganisationVacancy[] = [];
  private rosterEmployees: OrganisationRosterEmployee[] = [];
  private listeners: (() => void)[] = [];

  constructor() {
    this.loadFromCache();
    this.initFirestoreSync();
  }

  private loadFromCache() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const p = localStorage.getItem(ORG_PROFILES_KEY);
        if (p) this.profiles = JSON.parse(p);
        const v = localStorage.getItem(ORG_VACANCIES_KEY);
        if (v) this.vacancies = JSON.parse(v);
        const r = localStorage.getItem(ORG_ROSTER_KEY);
        if (r) this.rosterEmployees = JSON.parse(r);
      }
    } catch {
      // In-memory fallback
    }
  }

  private saveToCache() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(ORG_PROFILES_KEY, JSON.stringify(this.profiles));
        localStorage.setItem(ORG_VACANCIES_KEY, JSON.stringify(this.vacancies));
        localStorage.setItem(ORG_ROSTER_KEY, JSON.stringify(this.rosterEmployees));
      }
    } catch {
      // In-memory fallback
    }
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public subscribe(listener: () => void): () => void {
    this.listeners.push(listener);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== listener);
    };
  }

  private initFirestoreSync() {
    if (typeof window === 'undefined') return;
    try {
      const orgsCol = collection(db, 'organisations');
      onSnapshot(orgsCol, (snapshot) => {
        if (!snapshot.empty) {
          const list: OrganisationProfile[] = [];
          snapshot.forEach((snap) => list.push(snap.data() as OrganisationProfile));
          this.profiles = list;
          this.saveToCache();
          this.notify();
        }
      }, () => {});

      const vacCol = collection(db, 'organisation_vacancies');
      onSnapshot(vacCol, (snapshot) => {
        if (!snapshot.empty) {
          const list: OrganisationVacancy[] = [];
          snapshot.forEach((snap) => list.push(snap.data() as OrganisationVacancy));
          this.vacancies = list;
          this.saveToCache();
          this.notify();
        }
      }, () => {});

      auth.onAuthStateChanged((user) => {
        if (!user) return;
        const rosterCol = collection(db, 'organisation_roster');
        onSnapshot(rosterCol, (snapshot) => {
          if (!snapshot.empty) {
            const list: OrganisationRosterEmployee[] = [];
            snapshot.forEach((snap) => list.push(snap.data() as OrganisationRosterEmployee));
            this.rosterEmployees = list;
            this.saveToCache();
            this.notify();
          }
        }, () => {});
      });
    } catch (err) {
      // Fallback gracefully
    }
  }

  public getProfileByUserId(userId: string): OrganisationProfile | undefined {
    return this.profiles.find((p) => p.userId === userId);
  }

  public getProfileById(orgId: string): OrganisationProfile | undefined {
    return this.profiles.find((p) => p.id === orgId);
  }

  public async saveOrganisationProfile(
    profileData: Omit<OrganisationProfile, 'createdAt' | 'updatedAt' | 'isVerified' | 'registrationFeePaid'>
  ): Promise<OrganisationProfile> {
    const existing = this.profiles.find((p) => p.id === profileData.id || p.userId === profileData.userId);
    const now = new Date().toISOString();
    const settings = systemSettingsService.getSettings();

    const profile: OrganisationProfile = {
      ...profileData,
      id: profileData.id || ('ORG_' + Date.now()),
      registrationFeePaid: existing ? existing.registrationFeePaid : settings.employerOrganisation.registrationFee,
      isVerified: existing ? existing.isVerified : false,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now
    };

    const idx = this.profiles.findIndex((p) => p.id === profile.id);
    if (idx >= 0) {
      this.profiles[idx] = profile;
    } else {
      this.profiles.push(profile);
    }

    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await setDoc(doc(db, 'organisations', profile.id), profile, { merge: true });
      } catch (err) {
        console.warn('Failed to save organisation profile to Firestore:', err);
      }
    }

    return profile;
  }

  // Vacancy Posting
  public async postVacancy(
    vacancyData: Omit<OrganisationVacancy, 'id' | 'createdAt' | 'postingFeePaid' | 'validUntil' | 'status' | 'applicantsCount'>
  ): Promise<OrganisationVacancy> {
    const settings = systemSettingsService.getSettings();
    const feePerWorker = settings.employerOrganisation.jobApplyOrPostFee || 10;
    const totalFee = feePerWorker * Math.max(1, vacancyData.workersNeeded || 1);

    const id = 'VAC_' + Date.now();
    const now = new Date();
    const validUntil = new Date(now.getTime() + 20 * 24 * 60 * 60 * 1000).toISOString();

    const vacancy: OrganisationVacancy = {
      ...vacancyData,
      id,
      postingFeePaid: totalFee,
      validUntil,
      status: 'OPEN',
      applicantsCount: 0,
      createdAt: now.toISOString()
    };

    this.vacancies.unshift(vacancy);
    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await setDoc(doc(db, 'organisation_vacancies', id), vacancy);
      } catch (err) {
        console.warn('Failed to post vacancy in Firestore:', err);
      }
    }

    return vacancy;
  }

  public getVacanciesForOrganisation(orgId: string): OrganisationVacancy[] {
    return this.vacancies.filter((v) => v.organisationId === orgId);
  }

  public getAllOpenVacancies(): OrganisationVacancy[] {
    return this.vacancies.filter((v) => v.status === 'OPEN');
  }

  // Employee Roster Management
  public async addRosterEmployee(
    employeeData: Omit<OrganisationRosterEmployee, 'id' | 'joinedDate'>
  ): Promise<OrganisationRosterEmployee> {
    const id = 'EMP_' + Date.now();
    const employee: OrganisationRosterEmployee = {
      ...employeeData,
      id,
      joinedDate: new Date().toISOString()
    };

    this.rosterEmployees.unshift(employee);
    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await setDoc(doc(db, 'organisation_roster', id), employee);
      } catch (err) {
        console.warn('Failed to save roster employee to Firestore:', err);
      }
    }

    return employee;
  }

  public getRosterEmployees(orgId: string): OrganisationRosterEmployee[] {
    return this.rosterEmployees.filter((e) => e.organisationId === orgId);
  }

  public async updateEmployeeStatus(employeeId: string, status: 'ACTIVE' | 'ON_LEAVE' | 'TERMINATED'): Promise<boolean> {
    const emp = this.rosterEmployees.find((e) => e.id === employeeId);
    if (!emp) return false;

    emp.status = status;
    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await setDoc(doc(db, 'organisation_roster', employeeId), { status }, { merge: true });
      } catch (err) {
        console.warn('Failed to update employee status in Firestore:', err);
      }
    }

    return true;
  }
}

export const organisationService = new OrganisationService();

