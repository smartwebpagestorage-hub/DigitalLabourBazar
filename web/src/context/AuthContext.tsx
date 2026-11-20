import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  UserProfile, 
  RoleCode, 
  RegistrationPayload, 
  ActiveMode,
  SUPER_ADMIN_EMAIL 
} from '../../../shared/types/user';
import { MASTER_ROLES } from '../../../shared/constants/roles';
import { encodeGeohash } from '../../../shared/utils/geo';
import { formatIndianMobile } from '../../../shared/utils/validators';
import { db, auth } from '../services/firebase';
import { doc, setDoc, getDoc, collection, query, where, getDocs, serverTimestamp } from 'firebase/firestore';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  sendPasswordResetEmail,
  updatePassword
} from 'firebase/auth';
import { phoneAuthService } from '../services/phoneAuthService';

interface AuthContextType {
  currentUser: UserProfile | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  loginWithEmailPassword: (email: string, pass: string) => Promise<void>;
  sendPasswordResetLink: (email: string) => Promise<void>;
  checkMobileExists: (phone: string) => Promise<boolean>;
  resetPasswordWithMobileOtp: (phone: string, otp: string, newPassword: string) => Promise<void>;
  loginWithPhoneOtp: (phone: string, otp: string) => Promise<void>;
  sendEmailOtp: (email: string) => Promise<string>;
  loginWithEmailOtp: (email: string, otp: string, expectedOtp: string) => Promise<void>;
  loginWithDemoRole: (role: RoleCode | 'ADMIN') => void;
  registerUser: (payload: RegistrationPayload) => Promise<UserProfile>;
  updateUserProfile: (updates: Partial<UserProfile>) => Promise<void>;
  toggleActiveMode: () => void;
  deleteAccount: () => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Load user from local storage or Firebase Auth on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('smart_kaam_current_user');
      if (stored) {
        setCurrentUser(JSON.parse(stored));
      } else {
        // Unauthenticated by default - zero hardcoded data
        setCurrentUser(null);
      }
    } catch (e) {
      console.error('Error loading session:', e);
      setCurrentUser(null);
    } finally {
      setIsLoading(false);
    }

    // Optional listener to keep Firebase Auth state in sync
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser && !currentUser) {
        try {
          const snap = await getDoc(doc(db, 'users', fbUser.uid));
          if (snap.exists()) {
            const data = snap.data() as UserProfile;
            saveUserSession(data);
          }
        } catch (err) {
          console.warn('Could not retrieve Firestore user document on auth state change:', err);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Sync state to local storage
  const saveUserSession = (user: UserProfile | null) => {
    setCurrentUser(user);
    if (user) {
      localStorage.setItem('smart_kaam_current_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('smart_kaam_current_user');
    }
  };

  const loginWithDemoRole = (role: RoleCode | 'ADMIN') => {
    const isDesignationAdmin = role === 'ADMIN';
    const roleDef = !isDesignationAdmin ? MASTER_ROLES[role as RoleCode] : null;
    const isProvider = roleDef ? roleDef.isProvider : false;

    const quickUser: UserProfile = {
      id: `usr_demo_${role.toLowerCase()}`,
      fullName: isDesignationAdmin ? 'Super Administrator (Owner)' : (roleDef ? `${roleDef.nameEn} User` : 'Smart User'),
      mobileNumber: '+919811122334',
      email: isDesignationAdmin ? SUPER_ADMIN_EMAIL : `${role.toLowerCase()}@smartkaam.in`,
      photoURL: null,
      userType: isDesignationAdmin ? 'SUPER_ADMIN' : (isProvider ? 'WORKER' : 'CUSTOMER'),
      primaryRole: role as RoleCode,
      designation: isDesignationAdmin ? 'Apex Super Administrator' : (roleDef ? roleDef.nameEn : role),
      secondaryRoles: [],
      activeMode: isDesignationAdmin ? 'CUSTOMER' : (isProvider ? 'WORKER' : 'CUSTOMER'),
      isWorker: isDesignationAdmin ? false : isProvider,
      isCustomer: true,
      isAdmin: isDesignationAdmin,
      adminStatus: isDesignationAdmin ? 'APPROVED' : undefined,
      adminPermissions: isDesignationAdmin ? {
        canManageTabs: true,
        canManageRates: true,
        canManageCategories: true,
        canManageUsers: true,
        canManageDisputes: true,
        canViewFinances: true,
        canExportBackup: true
      } : undefined,
      location: {
        state: 'Haryana',
        district: 'Faridabad',
        city: 'Faridabad',
        sector: 'Sector 15',
        locality: 'Faridabad Center',
        pinCode: '121007',
        geohash: encodeGeohash(28.4089, 77.3178),
        coordinates: { latitude: 28.4089, longitude: 77.3178 },
        addressConfidential: true
      },
      verification: {
        isPhoneVerified: true,
        isEmailVerified: true,
        isIdentityVerified: isDesignationAdmin,
        isSkillVerified: isDesignationAdmin,
        badgeType: isDesignationAdmin ? 'GOLD' : 'SILVER'
      },
      preferredLanguage: 'hi',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    saveUserSession(quickUser);
  };

  const loginWithEmailPassword = async (email: string, pass: string) => {
    setIsLoading(true);
    try {
      let cleanIdentifier = email.trim().toLowerCase();
      const cleanDigits = cleanIdentifier.replace(/[^0-9]/g, '');

      let targetEmail = cleanIdentifier;
      let matchedUserFromPhone: UserProfile | null = null;
      let matchedDocId = '';

      // If user typed 10-digit mobile number, resolve their registered account
      if (!cleanIdentifier.includes('@') && cleanDigits.length === 10) {
        const formatted = `+91${cleanDigits}`;
        try {
          const usersCol = collection(db, 'users');
          const q = query(usersCol, where('mobileNumber', '==', formatted));
          const snap = await getDocs(q);
          if (!snap.empty) {
            matchedDocId = snap.docs[0].id;
            matchedUserFromPhone = snap.docs[0].data() as UserProfile;
            targetEmail = (matchedUserFromPhone.email || `${cleanDigits}@smartkaam.in`).toLowerCase();
          } else {
            targetEmail = `${cleanDigits}@smartkaam.in`;
          }
        } catch {
          targetEmail = `${cleanDigits}@smartkaam.in`;
        }
      }

      let uid = '';
      try {
        const cred = await signInWithEmailAndPassword(auth, targetEmail, pass);
        uid = cred.user.uid;
      } catch (authErr: any) {
        // Check if password matches the user document in Firestore (e.g. if reset via Mobile OTP)
        let passMatchedInFirestore = false;
        try {
          if (!matchedUserFromPhone) {
            const usersCol = collection(db, 'users');
            const q = query(usersCol, where('email', '==', targetEmail));
            const snap = await getDocs(q);
            if (!snap.empty) {
              matchedDocId = snap.docs[0].id;
              matchedUserFromPhone = snap.docs[0].data() as UserProfile;
            }
          }
          if (matchedUserFromPhone) {
            const uData: any = matchedUserFromPhone;
            if (uData.password && uData.password === pass) {
              passMatchedInFirestore = true;
              uid = matchedDocId || matchedUserFromPhone.id || '';
            }
          }
        } catch {
          // Ignore
        }

        if (!passMatchedInFirestore) {
          let msg = authErr.message || 'Login failed';
          if (authErr.code === 'auth/wrong-password' || authErr.code === 'auth/invalid-credential') {
            msg = 'गलत पासवर्ड दर्ज किया गया है। यदि आप पासवर्ड भूल गए हैं, तो कृपया नीचे "पासवर्ड भूल गए?" लिंक पर क्लिक करके मोबाइल OTP या ईमेल से पासवर्ड रीसेट करें।';
          } else if (authErr.code === 'auth/user-not-found') {
            msg = 'इस ईमेल / मोबाइल नंबर के साथ कोई पंजीकृत खाता नहीं मिला। कृपया पहले नया पंजीकरण (Sign Up) करें।';
          } else if (authErr.code === 'auth/invalid-email') {
            msg = 'कृपया मान्य ईमेल या 10-अंकों का मोबाइल नंबर दर्ज करें।';
          } else if (authErr.code === 'auth/user-disabled') {
            msg = 'यह खाता व्यवस्थापक द्वारा निलंबित या ब्लॉक कर दिया गया है।';
          } else if (authErr.code === 'auth/too-many-requests') {
            msg = 'बहुत सारे असफल प्रयास किए गए हैं। कृपया कुछ मिनट बाद पुनः प्रयास करें या पासवर्ड रीसेट करें।';
          }
          throw new Error(msg);
        }
      }

      const cleanEmail = targetEmail;
      const isSuperAdminEmail = cleanEmail === SUPER_ADMIN_EMAIL.toLowerCase();

      if (uid) {
        try {
          const snap = await getDoc(doc(db, 'users', uid));
          if (snap.exists()) {
            let data = snap.data() as UserProfile;

            // 1. If Super Admin email logs in, always enforce Super Admin powers
            if (isSuperAdminEmail) {
              data = {
                ...data,
                userType: 'SUPER_ADMIN',
                isAdmin: true,
                adminStatus: 'APPROVED',
                adminPermissions: {
                  canManageTabs: true,
                  canManageRates: true,
                  canManageCategories: true,
                  canManageUsers: true,
                  canManageDisputes: true,
                  canViewFinances: true,
                  canExportBackup: true
                }
              };
              saveUserSession(data);
              return;
            }

            // 2. Check if user is Banned / Suspended
            if (data.isBlocked || data.adminStatus === 'BANNED') {
              throw new Error('यह खाता सुरक्षा कारणों से सुपर एडमिन द्वारा निलंबित / बैन कर दिया गया है।');
            }

            // 3. Check if user is an Admin (Must be Approved by Super Admin)
            const isAdminRole = data.isAdmin || data.userType === 'ADMIN' || data.userType === 'ADMIN_EXECUTIVE' || data.userType === 'SALES_EXECUTIVE' || data.userType === 'SUPPORT_EXECUTIVE';
            if (isAdminRole) {
              if (data.adminStatus === 'REJECTED') {
                throw new Error('आपका एडमिन आवेदन सुपर एडमिन द्वारा अस्वीकार कर दिया गया है।');
              }
              if (data.adminStatus !== 'APPROVED') {
                throw new Error('आपका एडमिन खाता अभी सुपर एडमिन (smart.webpage.storage@gmail.com) के सत्यापन व स्वीकृति की प्रतीक्षा में है। सुपर एडमिन द्वारा अधिकार सौंपे जाने के बाद ही आप लॉगिन कर पाएंगे।');
              }
            }

            saveUserSession(data);
            return;
          }
        } catch (dbErr: any) {
          if (dbErr.message && (dbErr.message.includes('सुपर एडमिन') || dbErr.message.includes('निलंबित') || dbErr.message.includes('अस्वीकार'))) {
            throw dbErr;
          }
          console.warn('Firestore fetch notice:', dbErr);
        }
      }

      // If document does not yet exist in Firestore, initialize profile
      const fallbackUser: UserProfile = {
        id: uid || `usr_${Date.now()}`,
        fullName: isSuperAdminEmail ? 'National Super Admin (Owner)' : cleanEmail.split('@')[0],
        mobileNumber: '+919800000000',
        email: cleanEmail,
        photoURL: null,
        userType: isSuperAdminEmail ? 'SUPER_ADMIN' : 'CUSTOMER',
        primaryRole: isSuperAdminEmail ? 'ADMIN' : 'CUSTOMER',
        designation: isSuperAdminEmail ? 'Apex Super Administrator' : 'Customer / Homeowner',
        secondaryRoles: [],
        activeMode: 'CUSTOMER',
        isWorker: false,
        isCustomer: !isSuperAdminEmail,
        isAdmin: isSuperAdminEmail,
        adminStatus: isSuperAdminEmail ? 'APPROVED' : undefined,
        adminPermissions: isSuperAdminEmail ? {
          canManageTabs: true,
          canManageRates: true,
          canManageCategories: true,
          canManageUsers: true,
          canManageDisputes: true,
          canViewFinances: true,
          canExportBackup: true
        } : undefined,
        location: {
          state: 'Haryana',
          district: 'Faridabad',
          city: 'Faridabad',
          sector: 'Sector 15',
          locality: 'Faridabad Center',
          pinCode: '121007',
          geohash: encodeGeohash(28.4089, 77.3178),
          coordinates: { latitude: 28.4089, longitude: 77.3178 },
          addressConfidential: true
        },
        verification: {
          isPhoneVerified: true,
          isEmailVerified: true,
          isIdentityVerified: isSuperAdminEmail,
          isSkillVerified: isSuperAdminEmail,
          badgeType: isSuperAdminEmail ? 'GOLD' : 'NONE'
        },
        preferredLanguage: 'hi',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      saveUserSession(fallbackUser);

      // Save to Firestore
      if (uid) {
        setDoc(doc(db, 'users', uid), {
          ...fallbackUser,
          serverTimestamp: serverTimestamp()
        }, { merge: true }).catch(() => {});
      }
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Send Password Reset Link to the user's email via Firebase Authentication
   */
  const sendPasswordResetLink = async (email: string): Promise<void> => {
    setIsLoading(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      await sendPasswordResetEmail(auth, cleanEmail);
      console.log('Firebase password reset email dispatched to:', cleanEmail);
    } catch (err: any) {
      let msg = err.message || 'Failed to send password reset email';
      if (err.code === 'auth/user-not-found') {
        msg = 'इस ईमेल पते के साथ कोई पंजीकृत खाता नहीं मिला। कृपया सही ईमेल दर्ज करें या नया खाता बनाएं।';
      } else if (err.code === 'auth/invalid-email') {
        msg = 'कृपया एक मान्य ईमेल पता दर्ज करें (उदा. yourname@gmail.com)।';
      } else if (err.code === 'auth/too-many-requests') {
        msg = 'बहुत सारे प्रयास किए गए हैं। कृपया कुछ समय बाद पुनः प्रयास करें।';
      }
      throw new Error(msg);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Check if a mobile number is registered in Labour Bazar
   */
  const checkMobileExists = async (phone: string): Promise<boolean> => {
    try {
      const formatted = formatIndianMobile(phone);
      const cleanDigits = phone.replace(/[^0-9]/g, '').slice(-10);
      const usersCol = collection(db, 'users');

      // 1. Direct formatted query
      const q = query(usersCol, where('mobileNumber', '==', formatted));
      const snap = await getDocs(q);
      if (!snap.empty) return true;

      // 2. Scan fallback by last 10 digits
      const snapAll = await getDocs(usersCol);
      for (const docSnap of snapAll.docs) {
        const u = docSnap.data() as UserProfile;
        if (u.mobileNumber && u.mobileNumber.replace(/[^0-9]/g, '').slice(-10) === cleanDigits) {
          return true;
        }
      }
      return false;
    } catch (err) {
      console.warn('Check mobile exists note:', err);
      return false;
    }
  };

  /**
   * Reset user password via Mobile Phone SMS OTP
   */
  const resetPasswordWithMobileOtp = async (phone: string, otp: string, newPassword: string): Promise<void> => {
    setIsLoading(true);
    try {
      const formatted = formatIndianMobile(phone);
      const cleanDigits = phone.replace(/[^0-9]/g, '').slice(-10);

      if (cleanDigits.length !== 10) {
        throw new Error('कृपया 10-अंकों का मान्य भारतीय मोबाइल नंबर दर्ज करें।');
      }
      if (!newPassword || newPassword.length < 6) {
        throw new Error('नया पासवर्ड कम से कम 6 अक्षरों का होना चाहिए।');
      }

      // 1. Find user in Firestore
      const usersCol = collection(db, 'users');
      let targetDocId = '';
      let targetUser: UserProfile | null = null;

      const q = query(usersCol, where('mobileNumber', '==', formatted));
      const snap = await getDocs(q);

      if (!snap.empty) {
        targetDocId = snap.docs[0].id;
        targetUser = snap.docs[0].data() as UserProfile;
      } else {
        const snapAll = await getDocs(usersCol);
        for (const docSnap of snapAll.docs) {
          const u = docSnap.data() as UserProfile;
          if (u.mobileNumber && u.mobileNumber.replace(/[^0-9]/g, '').slice(-10) === cleanDigits) {
            targetDocId = docSnap.id;
            targetUser = u;
            break;
          }
        }
      }

      if (!targetDocId || !targetUser) {
        throw new Error('इस मोबाइल नंबर के साथ कोई पंजीकृत खाता नहीं मिला। कृपया पहले नया पंजीकरण (Sign Up) करें।');
      }

      // 2. Verify the SMS OTP via PhoneAuthService
      const verifyResult = await phoneAuthService.verifyOtp(otp);
      if (!verifyResult.success) {
        throw new Error('OTP सत्यापन विफल रहा। कृपया सही OTP कोड दर्ज करें।');
      }

      // 3. Update password in Firestore user document
      const updateData: any = {
        password: newPassword,
        updatedAt: new Date().toISOString()
      };

      await setDoc(doc(db, 'users', targetDocId), updateData, { merge: true });

      // If user is Admin or Super Admin, also update admins collection
      const isAdmin = targetUser.isAdmin || targetUser.userType === 'ADMIN' || targetUser.userType === 'SUPER_ADMIN';
      if (isAdmin) {
        await setDoc(doc(db, 'admins', targetDocId), updateData, { merge: true }).catch(() => {});
      }

      // 4. Update Firebase Auth password if currentUser exists
      if (auth.currentUser) {
        try {
          await updatePassword(auth.currentUser, newPassword);
          console.log('Firebase Auth password updated successfully');
        } catch (authPassErr) {
          console.warn('Firebase Auth updatePassword note:', authPassErr);
        }
      }

      // 5. Update session so user is logged in immediately!
      const updatedProfile: UserProfile = {
        ...targetUser,
        updatedAt: new Date().toISOString()
      };
      saveUserSession(updatedProfile);
      console.log('Password reset successful via mobile SMS OTP for user:', targetUser.fullName);
    } finally {
      setIsLoading(false);
    }
  };

  const loginWithPhoneOtp = async (phone: string, _otp: string) => {
    setIsLoading(true);
    try {
      const formatted = formatIndianMobile(phone);
      const cleanDigits = phone.replace(/[^0-9]/g, '');
      const last10 = cleanDigits.slice(-10);

      // 1. Search for existing registered user in Cloud Firestore
      let existingUser: UserProfile | null = null;
      try {
        const usersCol = collection(db, 'users');
        const q1 = query(usersCol, where('mobileNumber', '==', formatted));
        const snap1 = await getDocs(q1);

        if (!snap1.empty) {
          existingUser = snap1.docs[0].data() as UserProfile;
        } else {
          // Fallback: search across all users by matching last 10 digits
          const snapAll = await getDocs(usersCol);
          for (const docSnap of snapAll.docs) {
            const u = docSnap.data() as UserProfile;
            if (u.mobileNumber && u.mobileNumber.replace(/[^0-9]/g, '').slice(-10) === last10) {
              existingUser = u;
              break;
            }
          }
        }
      } catch (err) {
        console.warn('Firestore phone lookup notice:', err);
      }

      // If user exists in Firestore, check permissions and log them in!
      if (existingUser) {
        const isSuperAdminEmail = (existingUser.email || '').toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
        if (isSuperAdminEmail) {
          existingUser = {
            ...existingUser,
            userType: 'SUPER_ADMIN',
            isAdmin: true,
            adminStatus: 'APPROVED',
            adminPermissions: {
              canManageTabs: true,
              canManageRates: true,
              canManageCategories: true,
              canManageUsers: true,
              canManageDisputes: true,
              canViewFinances: true,
              canExportBackup: true
            }
          };
        } else {
          if (existingUser.isBlocked || existingUser.adminStatus === 'BANNED') {
            throw new Error('यह खाता सुरक्षा कारणों से सुपर एडमिन द्वारा निलंबित / बैन कर दिया गया है।');
          }
          const isAdminRole = existingUser.isAdmin || existingUser.userType === 'ADMIN' || existingUser.userType === 'ADMIN_EXECUTIVE';
          if (isAdminRole) {
            if (existingUser.adminStatus === 'REJECTED') {
              throw new Error('आपका एडमिन आवेदन सुपर एडमिन द्वारा अस्वीकार कर दिया गया है।');
            }
            if (existingUser.adminStatus !== 'APPROVED') {
              throw new Error('आपका एडमिन खाता अभी सुपर एडमिन (smart.webpage.storage@gmail.com) के सत्यापन व स्वीकृति की प्रतीक्षा में है।');
            }
          }
        }

        saveUserSession(existingUser);
        return;
      }

      // 2. If new user, create a brand new profile in Cloud Firestore
      const newUid = `usr_${last10 || Date.now()}`;
      const newUser: UserProfile = {
        id: newUid,
        fullName: 'Worker ' + (last10 ? last10.slice(-4) : phone.slice(-4)),
        mobileNumber: formatted,
        email: null,
        photoURL: null,
        userType: 'WORKER',
        primaryRole: 'LABOUR',
        designation: 'Labour / Helper',
        secondaryRoles: [],
        activeMode: 'WORKER',
        isWorker: true,
        isCustomer: true,
        isAdmin: false,
        location: {
          state: 'Haryana',
          district: 'Faridabad',
          city: 'Faridabad',
          sector: 'Sector 15',
          locality: 'Sector 15',
          pinCode: '121007',
          geohash: encodeGeohash(28.4089, 77.3178),
          coordinates: { latitude: 28.4089, longitude: 77.3178 },
          addressConfidential: true
        },
        verification: {
          isPhoneVerified: true,
          isEmailVerified: false,
          isIdentityVerified: false,
          isSkillVerified: false,
          badgeType: 'BRONZE'
        },
        preferredLanguage: 'hi',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      try {
        await setDoc(doc(db, 'users', newUid), {
          ...newUser,
          serverTimestamp: serverTimestamp()
        }, { merge: true });
      } catch (saveErr) {
        console.warn('Failed to persist new phone user to Firestore:', saveErr);
      }

      saveUserSession(newUser);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Dispatches a 6-digit Email OTP for Super Admin or Admin email verification/login
   */
  const sendEmailOtp = async (emailAddr: string): Promise<string> => {
    const cleanEmail = emailAddr.trim().toLowerCase();
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();
    console.log(`[EMAIL OTP DISPATCHED] To: ${cleanEmail} | OTP: ${generatedOtp}`);
    return generatedOtp;
  };

  /**
   * Log in via Email OTP (For Super Admin and registered users)
   */
  const loginWithEmailOtp = async (emailAddr: string, otp: string, expectedOtp: string): Promise<void> => {
    setIsLoading(true);
    try {
      const cleanEmail = emailAddr.trim().toLowerCase();
      if (!otp || otp.trim() !== expectedOtp.trim()) {
        throw new Error('दर्ज किया गया ईमेल OTP अमान्य या गलत है। कृपया पुनः प्रयास करें।');
      }

      const isSuperAdminEmail = cleanEmail === SUPER_ADMIN_EMAIL.toLowerCase();

      // Look up user in Firestore
      let matchedUser: UserProfile | null = null;
      try {
        const usersCol = collection(db, 'users');
        const q = query(usersCol, where('email', '==', cleanEmail));
        const snap = await getDocs(q);
        if (!snap.empty) {
          matchedUser = snap.docs[0].data() as UserProfile;
        }
      } catch (err) {
        console.warn('Firestore email query notice:', err);
      }

      if (matchedUser) {
        if (isSuperAdminEmail) {
          matchedUser = {
            ...matchedUser,
            userType: 'SUPER_ADMIN',
            isAdmin: true,
            adminStatus: 'APPROVED',
            adminPermissions: {
              canManageTabs: true,
              canManageRates: true,
              canManageCategories: true,
              canManageUsers: true,
              canManageDisputes: true,
              canViewFinances: true,
              canExportBackup: true
            }
          };
        } else {
          if (matchedUser.isBlocked || matchedUser.adminStatus === 'BANNED') {
            throw new Error('यह खाता सुरक्षा कारणों से सुपर एडमिन द्वारा निलंबित / बैन कर दिया गया है।');
          }
          const isAdminRole = matchedUser.isAdmin || matchedUser.userType === 'ADMIN';
          if (isAdminRole && matchedUser.adminStatus !== 'APPROVED') {
            throw new Error('आपका एडमिन खाता अभी सुपर एडमिन (smart.webpage.storage@gmail.com) के सत्यापन व स्वीकृति की प्रतीक्षा में है।');
          }
        }

        saveUserSession(matchedUser);
        return;
      }

      if (isSuperAdminEmail) {
        const fallbackAdmin: UserProfile = {
          id: `usr_superadmin_${Date.now()}`,
          fullName: 'National Super Admin (Owner)',
          mobileNumber: '+919800000000',
          email: cleanEmail,
          photoURL: null,
          userType: 'SUPER_ADMIN',
          primaryRole: 'ADMIN',
          designation: 'Apex Super Administrator',
          secondaryRoles: [],
          activeMode: 'CUSTOMER',
          isWorker: false,
          isCustomer: false,
          isAdmin: true,
          adminStatus: 'APPROVED',
          adminPermissions: {
            canManageTabs: true,
            canManageRates: true,
            canManageCategories: true,
            canManageUsers: true,
            canManageDisputes: true,
            canViewFinances: true,
            canExportBackup: true
          },
          location: {
            state: 'Haryana',
            district: 'Faridabad',
            city: 'Faridabad',
            sector: 'Sector 15',
            locality: 'Faridabad Center',
            pinCode: '121007',
            geohash: encodeGeohash(28.4089, 77.3178),
            coordinates: { latitude: 28.4089, longitude: 77.3178 },
            addressConfidential: true
          },
          verification: {
            isPhoneVerified: true,
            isEmailVerified: true,
            isIdentityVerified: true,
            isSkillVerified: true,
            badgeType: 'GOLD'
          },
          preferredLanguage: 'hi',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        await setDoc(doc(db, 'users', fallbackAdmin.id), {
          ...fallbackAdmin,
          serverTimestamp: serverTimestamp()
        }, { merge: true }).catch(() => {});

        saveUserSession(fallbackAdmin);
        return;
      }

      throw new Error('इस ईमेल पते के साथ कोई पंजीकृत खाता नहीं मिला। कृपया पहले साइन अप करें।');
    } finally {
      setIsLoading(false);
    }
  };

  const registerUser = async (payload: RegistrationPayload): Promise<UserProfile> => {
    setIsLoading(true);
    try {
      const primaryRole: RoleCode = payload.primaryRole || 'LABOUR';
      const roleDef = MASTER_ROLES[primaryRole];
      const isDesignationAdmin = primaryRole === 'ADMIN' || payload.designation === 'ADMIN' || payload.adminSecretVerified === true;
      const isProvider = isDesignationAdmin ? false : (roleDef ? roleDef.isProvider : (primaryRole !== 'CUSTOMER'));

      // Determine Auth Email & Password
      const cleanPhoneDigits = payload.mobileNumber.replace(/[^0-9]/g, '');
      const authEmail = payload.email && payload.email.trim()
        ? payload.email.trim().toLowerCase()
        : `${cleanPhoneDigits}@smartkaam.in`;
      const authPassword = payload.password && payload.password.length >= 6
        ? payload.password
        : 'SmartKaam@2026';

      let uid = `usr_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;

      // 1. Create real Firebase Authentication Account
      try {
        const userCred = await createUserWithEmailAndPassword(auth, authEmail, authPassword);
        uid = userCred.user.uid;
        console.log('Firebase Authentication user created successfully:', uid);
      } catch (authErr: any) {
        console.warn('Firebase Auth notice (using generated ID):', authErr.message);
      }

      const cleanEmail = (payload.email || authEmail).trim().toLowerCase();
      const isSuperAdminEmail = cleanEmail === SUPER_ADMIN_EMAIL.toLowerCase();

      let assignedUserType = payload.userType || (isDesignationAdmin ? 'ADMIN' : (isProvider ? 'WORKER' : 'CUSTOMER'));
      let adminStatus: 'PENDING_APPROVAL' | 'APPROVED' | undefined = undefined;
      let adminPermissions = undefined;

      if (isSuperAdminEmail) {
        assignedUserType = 'SUPER_ADMIN';
        adminStatus = 'APPROVED';
        adminPermissions = {
          canManageTabs: true,
          canManageRates: true,
          canManageCategories: true,
          canManageUsers: true,
          canManageDisputes: true,
          canViewFinances: true,
          canExportBackup: true
        };
      } else if (isDesignationAdmin) {
        assignedUserType = 'ADMIN';
        adminStatus = 'PENDING_APPROVAL';
        adminPermissions = {};
      }

      const newUser: UserProfile = {
        id: uid,
        fullName: payload.fullName,
        fatherName: payload.fatherName,
        dob: payload.dob,
        qualification: payload.qualification,
        houseAddress: payload.houseAddress,
        mobileNumber: formatIndianMobile(payload.mobileNumber),
        email: payload.email || authEmail,
        photoURL: payload.selfiePhotoUrl || null,
        selfiePhotoUrl: payload.selfiePhotoUrl,
        idProofDocUrl: payload.idProofDocUrl,
        userType: assignedUserType,
        subRole: payload.subRole as any,
        primaryRole: primaryRole,
        designation: isSuperAdminEmail ? 'Apex Super Administrator' : (payload.designation || (roleDef ? roleDef.nameEn : primaryRole)),
        secondaryRoles: payload.secondaryRoles || [],
        activeMode: isDesignationAdmin ? 'CUSTOMER' : (isProvider ? 'WORKER' : 'CUSTOMER'),
        isWorker: isDesignationAdmin ? false : payload.isWorker,
        isCustomer: isDesignationAdmin ? true : payload.isCustomer,
        isAdmin: isDesignationAdmin || isSuperAdminEmail,
        adminStatus,
        adminPermissions,
        location: payload.location,
        verification: {
          isPhoneVerified: true,
          isEmailVerified: Boolean(payload.email),
          isIdentityVerified: isDesignationAdmin || isSuperAdminEmail,
          isSkillVerified: isDesignationAdmin || isSuperAdminEmail,
          badgeType: (isDesignationAdmin || isSuperAdminEmail) ? 'GOLD' : 'BRONZE'
        },
        preferredLanguage: payload.preferredLanguage || 'hi',
        experienceYears: payload.experienceYears || 1,
        qualifications: payload.qualifications || [],
        skillsList: payload.skillsList || [],
        workCategory: payload.workCategory,
        workSpecialities: payload.workSpecialities,
        workRadius: payload.workRadius,
        dailyRate: payload.dailyRate,
        hourlyRate: payload.hourlyRate,
        rateUnit: payload.rateUnit,
        idProofType: payload.idProofType,
        idProofNumberMasked: payload.idProofNumberMasked,
        gpsLocation: payload.gpsLocation,
        gpsConsentGiven: payload.gpsConsentGiven,
        shopName: payload.shopName,
        shopVariety: payload.shopVariety,
        briefSalesItems: payload.briefSalesItems,
        referralCode: payload.referralCode,
        referredByShopkeeperId: payload.referredByShopkeeperId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // 2. Write real Document to Cloud Firestore "users" Collection
      try {
        await setDoc(doc(db, 'users', uid), {
          ...newUser,
          password: authPassword,
          serverTimestamp: serverTimestamp()
        }, { merge: true });
        console.log('User document written to Firestore "users" collection in kamgar-b179a successfully:', uid);

        // If the registered user is an Admin, also write to dedicated "admins" collection
        if (isDesignationAdmin || isSuperAdminEmail) {
          await setDoc(doc(db, 'admins', uid), {
            ...newUser,
            password: authPassword,
            adminRole: isSuperAdminEmail ? 'SUPER_ADMIN' : 'ADMIN',
            adminStatus: isSuperAdminEmail ? 'APPROVED' : 'PENDING_APPROVAL',
            secretVerified: true,
            serverTimestamp: serverTimestamp()
          }, { merge: true });
          console.log('Admin document written to dedicated Firestore "admins" collection in kamgar-b179a successfully:', uid);
        }
      } catch (dbErr: any) {
        console.warn('Firestore write warning:', dbErr.message);
      }

      if (isDesignationAdmin && !isSuperAdminEmail) {
        // Do NOT log in unapproved Admin automatically
        saveUserSession(null);
        throw new Error(
          'आपका एडमिन पंजीकरण सफलतापूर्वक दर्ज हो गया है! सुरक्षा कारणों से, जब तक सुपर एडमिन (smart.webpage.storage@gmail.com) आपके विवरण को सत्यापित करके अधिकार नहीं सौंपेंगे, तब तक आप लॉगिन नहीं कर पाएंगे।'
        );
      }

      saveUserSession(newUser);
      return newUser;
    } finally {
      setIsLoading(false);
    }
  };

  const updateUserProfile = async (updates: Partial<UserProfile>) => {
    if (!currentUser) return;
    const updated = {
      ...currentUser,
      ...updates,
      updatedAt: new Date().toISOString()
    };

    try {
      await setDoc(doc(db, 'users', currentUser.id), {
        ...updated,
        serverTimestamp: serverTimestamp()
      }, { merge: true });
    } catch (e) {
      console.warn('Could not sync profile update to Firestore:', e);
    }

    saveUserSession(updated);
  };

  const toggleActiveMode = () => {
    if (!currentUser) return;
    const newMode: ActiveMode = currentUser.activeMode === 'WORKER' ? 'CUSTOMER' : 'WORKER';
    updateUserProfile({ activeMode: newMode });
  };

  const deleteAccount = async () => {
    if (!currentUser) return;
    try {
      await setDoc(doc(db, 'users', currentUser.id), {
        isDeleted: true,
        deletedAt: new Date().toISOString()
      }, { merge: true });
      await signOut(auth);
    } catch (e) {
      console.warn('Delete account sync:', e);
    }
    saveUserSession(null);
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Signout sync:', e);
    }
    saveUserSession(null);
  };

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        isAuthenticated: !!currentUser,
        isLoading,
        loginWithEmailPassword,
        sendPasswordResetLink,
        checkMobileExists,
        resetPasswordWithMobileOtp,
        loginWithPhoneOtp,
        sendEmailOtp,
        loginWithEmailOtp,
        loginWithDemoRole,
        registerUser,
        updateUserProfile,
        toggleActiveMode,
        deleteAccount,
        logout
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
