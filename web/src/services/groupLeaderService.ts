/**
 * SMART KAAM 2.0 - LB Group Leader Service (2 to 20 Workers)
 * Rural Labour Bazar LLP
 * Group formation, Worker Roster, collective job applications and commission management
 */

import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  getDoc,
  onSnapshot
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { LBGroup, GroupMemberWorker, GroupJobApplication } from '../../../shared/types/group';
import { systemSettingsService } from './systemSettingsService';

const LB_GROUPS_LOCAL_KEY = 'smart_kaam_lb_groups';
const LB_GROUP_APPS_KEY = 'smart_kaam_lb_group_apps';

class GroupLeaderService {
  private groups: LBGroup[] = [];
  private groupApplications: GroupJobApplication[] = [];
  private listeners: (() => void)[] = [];
  private activeLeaderId: string = 'DEMO_LEADER';

  constructor() {
    this.loadFromCache();
    this.initFirestoreSync();
  }

  private loadFromCache() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const grps = localStorage.getItem(LB_GROUPS_LOCAL_KEY);
        if (grps) this.groups = JSON.parse(grps);
        const apps = localStorage.getItem(LB_GROUP_APPS_KEY);
        if (apps) this.groupApplications = JSON.parse(apps);
      }
    } catch {
      // In-memory fallback
    }
  }

  private saveToCache() {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(LB_GROUPS_LOCAL_KEY, JSON.stringify(this.groups));
        localStorage.setItem(LB_GROUP_APPS_KEY, JSON.stringify(this.groupApplications));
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
      const groupsCol = collection(db, 'lb_groups');
      onSnapshot(groupsCol, (snapshot) => {
        if (!snapshot.empty) {
          const list: LBGroup[] = [];
          snapshot.forEach((snap) => list.push(snap.data() as LBGroup));
          this.groups = list;
          this.saveToCache();
          this.notify();
        }
      }, () => {});

      auth.onAuthStateChanged((user) => {
        if (!user) return;
        const appsCol = collection(db, 'lb_group_applications');
        onSnapshot(appsCol, (snapshot) => {
          if (!snapshot.empty) {
            const list: GroupJobApplication[] = [];
            snapshot.forEach((snap) => list.push(snap.data() as GroupJobApplication));
            this.groupApplications = list;
            this.saveToCache();
            this.notify();
          }
        }, () => {});
      });
    } catch (err) {
      // Fallback gracefully
    }
  }

  public getGroupByLeaderId(leaderId: string): LBGroup | undefined {
    return this.groups.find((g) => g.leaderId === leaderId);
  }

  public getGroupById(groupId: string): LBGroup | undefined {
    return this.groups.find((g) => g.id === groupId);
  }

  public async createOrUpdateGroup(
    groupData: Omit<LBGroup, 'createdAt' | 'updatedAt' | 'totalCompletedJobs'>
  ): Promise<LBGroup> {
    const existing = this.groups.find((g) => g.id === groupData.id || g.leaderId === groupData.leaderId);
    const now = new Date().toISOString();

    const group: LBGroup = {
      ...groupData,
      id: groupData.id || ('LBG_' + Date.now()),
      uniqueGroupId: groupData.uniqueGroupId || ('LBG-FBD-' + Math.floor(1000 + Math.random() * 9000)),
      totalCompletedJobs: existing ? existing.totalCompletedJobs : 0,
      createdAt: existing ? existing.createdAt : now,
      updatedAt: now
    };

    const idx = this.groups.findIndex((g) => g.id === group.id);
    if (idx >= 0) {
      this.groups[idx] = group;
    } else {
      this.groups.push(group);
    }

    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await setDoc(doc(db, 'lb_groups', group.id), group, { merge: true });
      } catch (err) {
        console.warn('Failed to save group to Firestore:', err);
      }
    }

    return group;
  }

  public async addWorkerToGroup(
    groupId: string,
    worker: Omit<GroupMemberWorker, 'id' | 'joinedAt'>
  ): Promise<LBGroup> {
    const group = this.groups.find((g) => g.id === groupId);
    if (!group) throw new Error('Group not found');

    if (group.members.length >= (group.maxMembers || 20)) {
      throw new Error(`Group already has the maximum of ${group.maxMembers || 20} workers.`);
    }

    // Check if worker already in group
    if (group.members.some((m) => m.mobileNumber === worker.mobileNumber)) {
      throw new Error('This worker is already a member of this group.');
    }

    const newMember: GroupMemberWorker = {
      ...worker,
      id: 'MEM_' + Date.now(),
      joinedAt: new Date().toISOString()
    };

    group.members.push(newMember);
    group.updatedAt = new Date().toISOString();

    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await setDoc(doc(db, 'lb_groups', groupId), group, { merge: true });
      } catch (err) {
        console.warn('Failed to add worker in Firestore:', err);
      }
    }

    return group;
  }

  public async removeWorkerFromGroup(groupId: string, memberId: string): Promise<LBGroup> {
    const group = this.groups.find((g) => g.id === groupId);
    if (!group) throw new Error('Group not found');

    group.members = group.members.filter((m) => m.id !== memberId);
    group.updatedAt = new Date().toISOString();

    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await setDoc(doc(db, 'lb_groups', groupId), group, { merge: true });
      } catch (err) {
        console.warn('Failed to remove worker in Firestore:', err);
      }
    }

    return group;
  }

  // Collective Job Application
  public async applyForJobAsGroup(
    groupId: string,
    jobId: string,
    jobTitle: string,
    assignedWorkerIds: string[],
    proposedBudget: number
  ): Promise<GroupJobApplication> {
    const group = this.groups.find((g) => g.id === groupId);
    if (!group) throw new Error('Group not found');

    const workerCount = assignedWorkerIds.length;
    if (workerCount < 2) {
      throw new Error('A group job application must include at least 2 workers.');
    }

    const settings = systemSettingsService.getSettings();
    const feePerWorker = settings.groupLeader.jobApplyOrPostFee || 10;
    const totalApplicationFee = feePerWorker * workerCount;

    const id = 'GRP_APP_' + Date.now();
    const now = new Date();
    const validUntil = new Date(now.getTime() + 20 * 24 * 60 * 60 * 1000).toISOString(); // 20 days validity

    const application: GroupJobApplication = {
      id,
      groupId,
      groupName: group.groupName,
      leaderId: group.leaderId,
      jobId,
      jobTitle,
      assignedWorkerIds,
      workerCount,
      totalDailyRate: group.ratePerDay * workerCount,
      proposedBudget,
      feePaidPerWorker: feePerWorker,
      totalApplicationFeePaid: totalApplicationFee,
      validUntil,
      status: 'APPLIED',
      createdAt: now.toISOString()
    };

    this.groupApplications.unshift(application);
    this.saveToCache();
    this.notify();

    if (typeof window !== 'undefined') {
      try {
        await setDoc(doc(db, 'lb_group_applications', id), application);
      } catch (err) {
        console.warn('Failed to submit group job application to Firestore:', err);
      }
    }

    return application;
  }

  public getApplicationsForGroup(groupId: string): GroupJobApplication[] {
    return this.groupApplications.filter((a) => a.groupId === groupId);
  }
}

export const groupLeaderService = new GroupLeaderService();

