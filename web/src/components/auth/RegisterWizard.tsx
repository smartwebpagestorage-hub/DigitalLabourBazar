import React, { useState, useEffect, useRef } from 'react';
import { 
  X, 
  Check, 
  ArrowLeft, 
  ArrowRight, 
  MapPin, 
  ShieldCheck, 
  HardHat, 
  CheckCircle2, 
  Phone, 
  Mail, 
  User, 
  Briefcase, 
  KeyRound, 
  Eye, 
  EyeOff, 
  Store, 
  Users2, 
  Building, 
  Camera, 
  ChevronDown, 
  Send,
  UploadCloud,
  FileCheck,
  AlertTriangle,
  RotateCcw,
  Sparkles,
  AlertCircle
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { LAUNCH_CITY } from '../../../../shared/constants/locations';
import { nationalCategoriesService } from '../../services/nationalCategoriesService';
import { systemSettingsService } from '../../services/systemSettingsService';
import { RoleCode, RegistrationPayload, UserType, SUPER_ADMIN_EMAIL } from '../../../../shared/types/user';
import { MASTER_ROLES } from '../../../../shared/constants/roles';
import { NationalCategory } from '../../../../shared/types/nationalCategories';
import { phoneAuthService } from '../../services/phoneAuthService';
import { 
  isValidIndianMobile, 
  formatIndianMobile 
} from '../../../../shared/utils/validators';
import { encodeGeohash } from '../../../../shared/utils/geo';

interface RegisterWizardProps {
  isOpen: boolean;
  onClose: () => void;
  initialRole?: RoleCode;
  initialTrack?: UserType;
  onSuccess?: () => void;
}

// Cryptographic one-way SHA-256 digest of Admin Secret Code: 824201121004
const SECURE_ADMIN_HASH = '056172126c0e5fa9f2d3a4b502bc7d3936868ad353945049d4e4f928f7393683';

export const RegisterWizard: React.FC<RegisterWizardProps> = ({
  isOpen,
  onClose,
  initialRole = 'MASON',
  initialTrack = 'WORKER',
  onSuccess
}) => {
  const { language } = useLanguage();
  const isHi = language === 'hi';
  const { registerUser } = useAuth();

  // 5-Step Progress Matching Image 8:
  // Step 1: OTP
  // Step 2: जानकारी (Personal & Credentials)
  // Step 3: कौशल (Work & Skills)
  // Step 4: Selfie (Mandatory Face Photo)
  // Step 5: Documents (Mandatory ID Proof)
  const [step, setStep] = useState<number>(1);
  const [userRoleTrack, setUserRoleTrack] = useState<UserType>(initialTrack);

  // Sync initialTrack when modal opens
  useEffect(() => {
    if (initialTrack) {
      setUserRoleTrack(initialTrack);
    }
  }, [initialTrack, isOpen]);

  // Step 1: Mobile & OTP State
  const [mobileNumber, setMobileNumber] = useState<string>('');
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [otpInput, setOtpInput] = useState<string>('');
  const [otpVerified, setOtpVerified] = useState<boolean>(false);
  const [generatedOtp, setGeneratedOtp] = useState<string>('');
  const [resendTimer, setResendTimer] = useState<number>(30);
  const [isSendingOtp, setIsSendingOtp] = useState<boolean>(false);
  const [mobileFeedback, setMobileFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Step 2: Personal Details State
  const [fullName, setFullName] = useState<string>('');
  const [fatherName, setFatherName] = useState<string>('');
  const [dob, setDob] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [email, setEmail] = useState<string>('');
  const [houseAddress, setHouseAddress] = useState<string>('');
  const [stateName, setStateName] = useState<string>('Haryana');
  const [cityName, setCityName] = useState<string>('Faridabad');
  const [selectedSector, setSelectedSector] = useState<string>('Sector 15');
  const [pinCode, setPinCode] = useState<string>('121007');

  // Super Admin Email OTP State
  const [emailOtpSent, setEmailOtpSent] = useState<boolean>(false);
  const [emailOtpInput, setEmailOtpInput] = useState<string>('');
  const [emailOtpVerified, setEmailOtpVerified] = useState<boolean>(false);
  const [generatedEmailOtp, setGeneratedEmailOtp] = useState<string>('');

  // Admin Specific Secret & Designation
  const [adminCodeInput, setAdminCodeInput] = useState<string>('');
  const [isAdminCodeVerified, setIsAdminCodeVerified] = useState<boolean>(false);
  const [adminCodeError, setAdminCodeError] = useState<string>('');
  const [adminDesignation, setAdminDesignation] = useState<'SUPER_ADMIN' | 'SALES_EXECUTIVE' | 'ADMIN_EXECUTIVE' | 'SUPPORT_EXECUTIVE'>('ADMIN_EXECUTIVE');

  // Employer / Shopkeeper / Group Leader Details
  const [organisationName, setOrganisationName] = useState<string>('');
  const [gstNumber, setGstNumber] = useState<string>('');
  const [shopName, setShopName] = useState<string>('');
  const [shopVariety, setShopVariety] = useState<string>('हार्डवेयर व बिल्डिंग सामग्री');
  const [groupName, setGroupName] = useState<string>('');
  const [initialWorkerCount, setInitialWorkerCount] = useState<number>(5);

  // Step 3: Work & Skills State
  const [nationalCategories, setNationalCategories] = useState<NationalCategory[]>(nationalCategoriesService.getAllCategories(true));
  const [selectedCategory, setSelectedCategory] = useState<string>('construction');
  const [selectedSubTasks, setSelectedSubTasks] = useState<string[]>(['चुनाई कार्य', 'प्लास्टर कार्य']);
  const [experienceYears, setExperienceYears] = useState<number>(3);
  const [dailyRate, setDailyRate] = useState<number>(850);
  const [workRadius, setWorkRadius] = useState<'5KM' | '10KM' | '25KM' | 'OTHER_CITY' | 'ANYWHERE'>('10KM');

  // Step 4: MANDATORY Selfie Photo State
  const [selfiePhotoUrl, setSelfiePhotoUrl] = useState<string>('');
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const selfieFileInputRef = useRef<HTMLInputElement | null>(null);

  // Step 5: MANDATORY ID Document State
  const [docType, setDocType] = useState<'AADHAAR' | 'JOB_CARD' | 'VOTER_ID' | 'PAN' | 'DRIVING_LICENSE'>('AADHAAR');
  const [docNumber, setDocNumber] = useState<string>('');
  const [docFileUrl, setDocFileUrl] = useState<string>('');
  const [docFileName, setDocFileName] = useState<string>('');
  const [declarationAgreed, setDeclarationAgreed] = useState<boolean>(true);
  const docFileInputRef = useRef<HTMLInputElement | null>(null);

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Subscribe to national categories
  useEffect(() => {
    const unsub = nationalCategoriesService.subscribe((cats) => setNationalCategories(cats));
    return () => unsub();
  }, []);

  // Timer countdown for OTP resend
  useEffect(() => {
    let interval: any = null;
    if (otpSent && resendTimer > 0 && !otpVerified) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpSent, resendTimer, otpVerified]);

  // Clean up camera stream on unmount or close
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach((track) => track.stop());
      }
    };
  }, [cameraStream]);

  if (!isOpen) return null;

  // -------------------------------------------------------------
  // Camera Handlers for Step 4
  // -------------------------------------------------------------
  const handleStartCamera = async () => {
    try {
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } }
        });
        setCameraStream(stream);
        setIsCameraActive(true);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play();
        }
      } else {
        alert(isHi ? 'कैमरा उपलब्ध नहीं है। कृपया फ़ाइल से सेल्फ़ी फ़ोटो चुनें।' : 'Camera not supported. Please select from files.');
      }
    } catch (err) {
      alert(isHi ? 'कैमरा शुरू करने में समस्या हुई। कृपया फ़ोटो फ़ाइल से चुनें।' : 'Could not access camera. Please upload from gallery.');
      setIsCameraActive(false);
    }
  };

  const handleStopCamera = () => {
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      setCameraStream(null);
    }
    setIsCameraActive(false);
  };

  const handleCapturePhoto = () => {
    if (!videoRef.current) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth || 640;
      canvas.height = videoRef.current.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        setSelfiePhotoUrl(dataUrl);
        handleStopCamera();
      }
    } catch (err) {
      alert(isHi ? 'फ़ोटो खींचने में त्रुटि।' : 'Error capturing photo.');
    }
  };

  const handleSelfieFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setSelfiePhotoUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // -------------------------------------------------------------
  // Document File Upload for Step 5
  // -------------------------------------------------------------
  const handleDocFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setDocFileName(file.name);
    const reader = new FileReader();
    reader.onloadend = () => {
      setDocFileUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // -------------------------------------------------------------
  // Admin Secret Code verification
  // -------------------------------------------------------------
  const handleAdminCodeChange = async (val: string) => {
    setAdminCodeInput(val);
    if (!val.trim()) {
      setIsAdminCodeVerified(false);
      setAdminCodeError('');
      return;
    }
    try {
      const encoder = new TextEncoder();
      const data = encoder.encode(val.trim());
      const hashBuffer = await crypto.subtle.digest('SHA-256', data);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      const hashHex = hashArray.map((b) => b.toString(16).padStart(2, '0')).join('');

      if (hashHex === SECURE_ADMIN_HASH) {
        setIsAdminCodeVerified(true);
        setAdminCodeError('');
      } else {
        setIsAdminCodeVerified(false);
        if (val.trim().length >= 10) {
          setAdminCodeError(isHi ? 'अमान्य एडमिन कोड।' : 'Invalid Admin Secret Code.');
        }
      }
    } catch {
      setIsAdminCodeVerified(false);
    }
  };

  // -------------------------------------------------------------
  // Step 1: Real Mobile OTP Flow via Firebase Phone Auth
  // -------------------------------------------------------------
  const handleSendMobileOtp = async () => {
    const cleaned = mobileNumber.replace(/[^0-9]/g, '');
    if (cleaned.length !== 10) {
      setMobileFeedback({
        type: 'error',
        message: isHi ? 'कृपया 10-अंकों का वैध मोबाइल नंबर दर्ज करें।' : 'Please enter a valid 10-digit mobile number.'
      });
      return;
    }
    setIsSendingOtp(true);
    setMobileFeedback(null);
    try {
      const res = await phoneAuthService.sendRealOtp(cleaned);
      setGeneratedOtp(res.fallbackOtp || '');
      setOtpSent(true);
      setResendTimer(30);
      setMobileFeedback({
        type: 'success',
        message: isHi 
          ? `OTP आपके मोबाइल नंबर +91 ${cleaned} पर भेज दिया गया है।`
          : `OTP has been sent to your mobile number +91 ${cleaned}`
      });
    } catch (err: any) {
      setMobileFeedback({
        type: 'error',
        message: err?.message || (isHi ? 'SMS भेजने में असमर्थ। कृपया पुनः प्रयास करें।' : 'Could not send SMS. Please try again.')
      });
    } finally {
      setIsSendingOtp(false);
    }
  };

  const handleVerifyMobileOtp = async () => {
    if (!otpInput.trim()) {
      setMobileFeedback({
        type: 'error',
        message: isHi ? 'कृपया 6-अंकों का OTP कोड दर्ज करें।' : 'Please enter 6-digit OTP code.'
      });
      return;
    }
    setIsSendingOtp(true);
    try {
      const res = await phoneAuthService.verifyOtp(otpInput.trim());
      if (res.success) {
        setOtpVerified(true);
        setMobileFeedback({
          type: 'success',
          message: isHi 
            ? `✓ मोबाइल नंबर (+91 ${mobileNumber}) सफलतापूर्वक सत्यापित हो गया!`
            : `✓ Mobile (+91 ${mobileNumber}) verified successfully!`
        });
      }
    } catch (err: any) {
      setMobileFeedback({
        type: 'error',
        message: err?.message || (isHi ? 'गलत OTP कोड दर्ज किया गया है। कृपया पुनः प्रयास करें।' : 'Invalid OTP code. Please try again.')
      });
    } finally {
      setIsSendingOtp(false);
    }
  };

  // -------------------------------------------------------------
  // Super Admin Email OTP Flow
  // -------------------------------------------------------------
  const handleSendEmailOtp = () => {
    if (!email || !email.includes('@')) {
      alert(isHi ? 'कृपया मान्य ईमेल पता दर्ज करें।' : 'Enter a valid email address.');
      return;
    }
    const cleanEmail = email.trim().toLowerCase();
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    setGeneratedEmailOtp(otpCode);
    setEmailOtpSent(true);
    alert(
      isHi 
        ? `📩 ईमेल OTP भेजा गया!\nप्राप्तकर्ता: ${cleanEmail}\n\nआपका 6-अंकों का सत्यापन OTP है: ${otpCode}` 
        : `Email OTP dispatched to ${cleanEmail}\nVerification Code: ${otpCode}`
    );
  };

  const handleVerifyEmailOtp = () => {
    if (emailOtpInput.trim() === generatedEmailOtp.trim() && generatedEmailOtp.length > 0) {
      setEmailOtpVerified(true);
      alert(isHi ? '✅ ईमेल OTP सफलतापूर्वक सत्यापित हो गया!' : 'Email OTP verified successfully!');
    } else {
      alert(isHi ? 'गलत ईमेल OTP कोड दर्ज किया गया।' : 'Invalid Email OTP.');
    }
  };

  // -------------------------------------------------------------
  // Validation for Moving to Next Steps
  // -------------------------------------------------------------
  const handleNextFromStep1 = () => {
    if (!otpVerified) {
      setMobileFeedback({
        type: 'error',
        message: isHi ? 'कृपया पहले मोबाइल नंबर को OTP से सत्यापित करें।' : 'Please verify mobile with OTP first.'
      });
      return;
    }
    setStep(2);
  };

  const handleNextFromStep2 = () => {
    if (!fullName.trim()) {
      alert(isHi ? 'कृपया अपना पूरा नाम दर्ज करें।' : 'Please enter your full name.');
      return;
    }
    if (!fatherName.trim()) {
      alert(isHi ? 'कृपया पिता का नाम दर्ज करें।' : 'Please enter father\'s name.');
      return;
    }
    if (!dob.trim()) {
      alert(isHi ? 'कृपया जन्म तिथि (DOB) दर्ज करें।' : 'Please enter date of birth.');
      return;
    }
    if (!password || password.length < 4) {
      alert(isHi ? 'कृपया कम से कम 4 अक्षरों का पासवर्ड बनाएं।' : 'Password must be at least 4 characters.');
      return;
    }
    if (!houseAddress.trim()) {
      alert(isHi ? 'कृपया अपना पूरा पता दर्ज करें।' : 'Please enter your address.');
      return;
    }
    if (!pinCode.trim() || pinCode.length !== 6) {
      alert(isHi ? 'कृपया 6-अंकों का मान्य पिन कोड दर्ज करें।' : 'Enter valid 6-digit pin code.');
      return;
    }

    // Role-specific validations
    if (userRoleTrack === 'ADMIN') {
      if (!isAdminCodeVerified) {
        alert(isHi ? 'कृपया मान्य 12-अंकों का एडमिन गुप्त कोड दर्ज करें।' : 'Please enter valid 12-digit Admin Secret Code.');
        return;
      }
      if (!email.trim() || !email.includes('@')) {
        alert(isHi ? 'एडमिन पंजीकरण के लिए मान्य ईमेल आवश्यक है।' : 'Valid email required for admin registration.');
        return;
      }
      if (email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() && !emailOtpVerified) {
        alert(isHi ? 'कृपया पहले सुपर एडमिन ईमेल OTP सत्यापित करें।' : 'Please verify Super Admin Email OTP first.');
        return;
      }
    }

    setStep(3);
  };

  const handleNextFromStep3 = () => {
    setStep(4);
  };

  const handleNextFromStep4 = () => {
    // MANDATORY PHOTO CHECK (Requested by user)
    if (!selfiePhotoUrl) {
      alert(isHi ? '⚠️ आगे बढ़ने के लिए सेल्फ़ी / प्रोफ़ाइल फ़ोटो अपलोड करना अनिवार्य है।' : 'Selfie photo is mandatory to proceed.');
      return;
    }
    setStep(5);
  };

  // -------------------------------------------------------------
  // Final Registration Submission (Step 5)
  // -------------------------------------------------------------
  const handleFinalSubmit = async () => {
    // MANDATORY DOCUMENT CHECK (Requested by user)
    if (!docNumber.trim()) {
      alert(isHi ? 'कृपया अपने पहचान दस्तावेज़ की संख्या दर्ज करें।' : 'Please enter document ID number.');
      return;
    }
    if (!docFileUrl) {
      alert(isHi ? '⚠️ पंजीकरण पूर्ण करने के लिए पहचान दस्तावेज़ (आधार / ई-श्रम आदि) अपलोड करना अनिवार्य है।' : 'Document upload is mandatory.');
      return;
    }
    if (!declarationAgreed) {
      alert(isHi ? 'कृपया सत्यता स्व-घोषणा स्वीकार करें।' : 'Please agree to self-declaration.');
      return;
    }

    setIsSubmitting(true);
    try {
      const cleanEmail = email.trim().toLowerCase();
      const isSuperAdminEmail = cleanEmail === SUPER_ADMIN_EMAIL.toLowerCase();

      // Masked doc string
      const maskedDoc = `${docType}_${docNumber.slice(-4)}`;

      if (userRoleTrack === 'ADMIN') {
        const adminPayload: RegistrationPayload = {
          fullName: fullName.trim(),
          fatherName: fatherName.trim(),
          dob: dob.trim(),
          qualification: 'स्नातक (Graduate)',
          houseAddress: houseAddress.trim(),
          mobileNumber: formatIndianMobile(mobileNumber),
          email: cleanEmail,
          password: password,
          userType: isSuperAdminEmail ? 'SUPER_ADMIN' : 'ADMIN',
          subRole: isSuperAdminEmail ? 'SUPER_ADMIN' : adminDesignation,
          primaryRole: 'ADMIN',
          designation: isSuperAdminEmail ? 'Apex Super Administrator' : (adminDesignation || 'Admin Executive'),
          adminSecretVerified: true,
          isWorker: false,
          isCustomer: true,
          selfiePhotoUrl: selfiePhotoUrl,
          idProofDocUrl: docFileUrl,
          idProofType: docType as any,
          idProofNumberMasked: maskedDoc,
          location: {
            state: stateName || 'Haryana',
            district: cityName || 'Faridabad',
            city: cityName || 'Faridabad',
            sector: selectedSector || 'Sector 15',
            locality: houseAddress || selectedSector,
            pinCode: pinCode || '121007',
            geohash: encodeGeohash(28.4089, 77.3178),
            coordinates: { latitude: 28.4089, longitude: 77.3178 },
            addressConfidential: true
          },
          preferredLanguage: language
        };

        await registerUser(adminPayload);

        if (isSuperAdminEmail) {
          alert(
            isHi 
              ? '🎉 सर्वोच्च सुप्रीम सुपर एडमिन खाता सफलतापूर्वक बन गया है और आप Apex Super Admin के रूप में लॉग इन हो चुके हैं।' 
              : 'Super Admin registered and logged in successfully!'
          );
        } else {
          alert(
            isHi 
              ? '✅ आपका एडमिन आवेदन दर्ज हो गया है! आपकी पूरी जानकारी (नाम, पिता का नाम, सेल्फ़ी, पहचान दस्तावेज़) सुपर एडमिन (smart.webpage.storage@gmail.com) को समीक्षा हेतु भेज दी गई है। सुपर एडमिन द्वारा स्वीकृति के बाद ही आप लॉगिन कर पाएंगे।' 
              : 'Admin registered! Awaiting Super Admin approval.'
          );
        }
      } else {
        // Regular Worker / Employer / Shopkeeper / Group Leader
        const CATEGORY_TO_ROLE: Record<string, RoleCode> = {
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

        const assignedRole: RoleCode = userRoleTrack === 'WORKER'
          ? (CATEGORY_TO_ROLE[selectedCategory] || (initialRole as RoleCode) || 'ELECTRICIAN')
          : 'CUSTOMER';
        const roleDef = MASTER_ROLES[assignedRole];
        const designation = userRoleTrack === 'WORKER'
          ? (roleDef ? `${roleDef.nameHi} / ${roleDef.nameEn}` : 'कामगार / Skilled Worker')
          : 'Registered Member';

        const combinedSkills = Array.from(new Set([
          roleDef?.nameHi || 'इलेक्ट्रीशियन',
          roleDef?.nameEn || 'Electrician',
          ...(selectedSubTasks || []),
          selectedCategory
        ])).filter(Boolean);

        const payload: RegistrationPayload = {
          fullName: fullName.trim(),
          fatherName: fatherName.trim(),
          dob: dob.trim(),
          houseAddress: houseAddress.trim(),
          mobileNumber: formatIndianMobile(mobileNumber),
          email: email.trim() || undefined,
          password: password,
          userType: userRoleTrack,
          primaryRole: assignedRole,
          designation: designation,
          adminSecretVerified: false,
          isWorker: userRoleTrack === 'WORKER' || userRoleTrack === 'LB_GROUP_LEADER',
          isCustomer: userRoleTrack === 'EMPLOYER_INDIVIDUAL' || userRoleTrack === 'EMPLOYER_ORGANISATION' || userRoleTrack === 'CUSTOMER',
          selfiePhotoUrl: selfiePhotoUrl,
          idProofDocUrl: docFileUrl,
          idProofType: docType as any,
          idProofNumberMasked: maskedDoc,
          location: {
            state: stateName || 'Haryana',
            district: cityName || 'Faridabad',
            city: cityName || 'Faridabad',
            sector: selectedSector || 'Sector 15',
            locality: houseAddress || selectedSector,
            pinCode: pinCode || '121007',
            geohash: encodeGeohash(28.4089, 77.3178),
            coordinates: { latitude: 28.4089, longitude: 77.3178 },
            addressConfidential: true
          },
          experienceYears,
          workCategory: selectedCategory,
          workSpecialities: selectedSubTasks,
          skillsList: combinedSkills,
          workRadius,
          dailyRate,
          rateUnit: 'PER_DAY',
          preferredLanguage: language,
          organisationName: userRoleTrack === 'EMPLOYER_ORGANISATION' ? organisationName : undefined,
          groupName: userRoleTrack === 'LB_GROUP_LEADER' ? groupName : undefined,
          shopName: userRoleTrack === 'LB_SHOPKEEPER' ? shopName : undefined,
          shopVariety: userRoleTrack === 'LB_SHOPKEEPER' ? shopVariety : undefined
        };

        await registerUser(payload);
        alert(
          isHi 
            ? '🎉 बधाई हो! आपका Verified पंजीकरण सफलतापूर्वक पूर्ण हो गया है।' 
            : 'Registration completed successfully with photo and ID verification!'
        );
      }

      if (onSuccess) onSuccess();
      onClose();
    } catch (err: any) {
      alert(err.message || 'पंजीकरण में त्रुटि। कृपया पुनः प्रयास करें।');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Role Heading Labels Matching Image 8
  const getRoleHeaderInfo = () => {
    switch (userRoleTrack) {
      case 'SUPER_ADMIN':
        return {
          titleHi: 'सुपर एडमिन पंजीकरण',
          titleEn: 'Apex Super Administrator Registration',
          badge: '👑 Apex Master Admin'
        };
      case 'ADMIN':
        return {
          titleHi: 'एडमिन स्टाफ पंजीकरण',
          titleEn: 'Admin Staff Application',
          badge: '🛡️ विभागीय एडमिन (Super Admin Approval)'
        };
      case 'EMPLOYER_INDIVIDUAL':
      case 'EMPLOYER_ORGANISATION':
      case 'CUSTOMER':
        return {
          titleHi: 'नियोक्ता पंजीकरण',
          titleEn: 'Employer Registration',
          badge: '⬡ मुफ्त Verified पंजीकरण'
        };
      case 'LB_SHOPKEEPER':
        return {
          titleHi: 'एलबी दुकानदार पंजीकरण',
          titleEn: 'LB Shopkeeper Registration',
          badge: '⬡ मुफ्त Verified पंजीकरण'
        };
      case 'LB_GROUP_LEADER':
        return {
          titleHi: 'एलबी ग्रुप लीडर पंजीकरण',
          titleEn: 'LB Group Leader Registration',
          badge: '⬡ मुफ्त Verified पंजीकरण'
        };
      case 'WORKER':
      default:
        return {
          titleHi: 'कामगार पंजीकरण',
          titleEn: 'Labour Registration',
          badge: '⬡ मुफ्त Verified पंजीकरण'
        };
    }
  };

  const headerInfo = getRoleHeaderInfo();

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-200">
        
        {/* ========================================================================= */}
        {/* HEADER SECTION (EXACT MATCH TO IMAGE 8: Logo, Badge, Title, Stepper) */}
        {/* ========================================================================= */}
        <div className="pt-6 pb-4 px-6 text-center border-b border-slate-100 relative bg-gradient-to-b from-sky-50/40 to-white">
          <button
            onClick={() => {
              handleStopCamera();
              onClose();
            }}
            className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 bg-white hover:bg-slate-100 p-2 rounded-full border border-slate-200 transition"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Logo Center */}
          <div className="flex items-center justify-center space-x-2 mb-2">
            <img 
              src="/logo.png" 
              alt="Digital Labour Bazar" 
              className="w-9 h-9 rounded-xl object-contain border border-slate-200 shadow-xs bg-white p-0.5"
            />
            <div className="text-left leading-none">
              <span className="text-[9px] font-black text-blue-700 uppercase tracking-widest block">Digital</span>
              <span className="text-base font-black tracking-tight text-slate-900">Labour Bazar</span>
            </div>
          </div>

          {/* Green Hexagon Badge: ⬡ मुफ्त Verified पंजीकरण */}
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full border border-emerald-500/40 bg-emerald-50 text-emerald-800 text-[11px] font-bold shadow-2xs mb-2">
            <span className="text-emerald-600 font-black">⬡</span>
            <span>{headerInfo.badge}</span>
          </div>

          {/* Main Titles */}
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
            {headerInfo.titleHi}
          </h1>
          <p className="text-xs text-slate-500 font-semibold mt-0.5">
            {headerInfo.titleEn}
          </p>

          {/* Quick Role Switcher Pills */}
          <div className="flex items-center justify-center flex-wrap gap-1.5 pt-3">
            {[
              { id: 'WORKER', label: '👷 कामगार' },
              { id: 'CUSTOMER', label: '💼 नियोक्ता' },
              { id: 'LB_SHOPKEEPER', label: '🛒 दुकानदार' },
              { id: 'LB_GROUP_LEADER', label: '⭐ ग्रुप लीडर' },
              { id: 'ADMIN', label: '🛡️ एडमिन स्टाफ' },
              { id: 'SUPER_ADMIN', label: '👑 सुपर एडमिन' }
            ].map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => {
                  setUserRoleTrack(r.id as any);
                  if (r.id === 'SUPER_ADMIN') {
                    setEmail(SUPER_ADMIN_EMAIL);
                  }
                }}
                className={`px-3 py-1 rounded-full text-xs font-bold transition border cursor-pointer ${
                  userRoleTrack === r.id
                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* 5-Step Progress Stepper (Image 8 Exact Match) */}
          <div className="max-w-md mx-auto mt-6 flex items-center justify-between relative px-2">
            {/* Background connecting line */}
            <div className="absolute left-6 right-6 top-3.5 h-0.5 bg-slate-200 -z-0"></div>

            {[
              { num: 1, label: 'OTP' },
              { num: 2, label: 'जानकारी' },
              { num: 3, label: 'कौशल' },
              { num: 4, label: 'Selfie' },
              { num: 5, label: 'Documents' }
            ].map((s) => {
              const isPassed = step > s.num;
              const isCurrent = step === s.num;

              return (
                <div key={s.num} className="flex flex-col items-center relative z-10">
                  <div
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-xs ${
                      isPassed
                        ? 'bg-emerald-600 text-white'
                        : isCurrent
                        ? 'bg-blue-600 text-white ring-4 ring-blue-100 font-black scale-110'
                        : 'bg-white border-2 border-slate-300 text-slate-400'
                    }`}
                  >
                    {isPassed ? <Check className="w-4 h-4 stroke-[3]" /> : s.num}
                  </div>
                  <span
                    className={`text-[10px] sm:text-[11px] mt-1.5 font-bold whitespace-nowrap ${
                      isCurrent ? 'text-blue-700 font-black' : isPassed ? 'text-emerald-700' : 'text-slate-400'
                    }`}
                  >
                    {s.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* ========================================================================= */}
        {/* BODY CONTENT: STEP BY STEP CONTAINER */}
        {/* ========================================================================= */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">

          {/* ------------------------------------------------------------- */}
          {/* STEP 1: OTP (Mobile Number Verification - Image 8 Match)       */}
          {/* ------------------------------------------------------------- */}
          {step === 1 && (
            <div className="space-y-6 max-w-lg mx-auto py-2">
              <div className="bg-slate-50/80 p-5 rounded-2xl border border-slate-200 text-left space-y-4 shadow-2xs">
                <div>
                  <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                    <span className="text-lg">📱</span>
                    <span>Mobile Verify करें</span>
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    OTP से मोबाइल नंबर verify करें • Verify your mobile with OTP
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700">
                    मोबाइल नंबर <span className="text-rose-500">*</span>
                  </label>
                  
                  <div className="flex items-center space-x-2">
                    {/* +91 Country Code Box */}
                    <div className="bg-slate-200 border border-slate-300 rounded-xl px-3 py-2.5 font-bold text-slate-700 text-sm">
                      +91
                    </div>

                    {/* 10-Digit Mobile Input */}
                    <input
                      type="tel"
                      maxLength={10}
                      disabled={otpVerified}
                      placeholder="10 अंक का नंबर"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value.replace(/[^0-9]/g, ''))}
                      className="flex-1 bg-white border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-100"
                    />

                    {/* OTP Send Button */}
                    {!otpVerified && (
                      <button
                        type="button"
                        onClick={handleSendMobileOtp}
                        disabled={isSendingOtp || (otpSent && resendTimer > 0)}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white font-bold px-4 py-2.5 rounded-xl text-xs shadow-xs transition shrink-0 cursor-pointer disabled:cursor-not-allowed"
                      >
                        {isSendingOtp 
                          ? 'भेज रहे हैं...' 
                          : (otpSent 
                              ? (resendTimer > 0 ? `पुनः OTP (${resendTimer}s)` : 'पुनः OTP') 
                              : 'OTP से Verify')}
                      </button>
                    )}
                  </div>
                </div>

                {/* Inline Real-time Feedback Notice (No intrusive browser alerts!) */}
                {mobileFeedback && !otpVerified && (
                  <div className={`p-3 rounded-xl flex items-center space-x-2 text-xs font-semibold animate-in fade-in ${
                    mobileFeedback.type === 'success'
                      ? 'bg-emerald-50 border border-emerald-300 text-emerald-800'
                      : 'bg-rose-50 border border-rose-300 text-rose-800'
                  }`}>
                    {mobileFeedback.type === 'success' ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                    )}
                    <span className="flex-1">{mobileFeedback.message}</span>
                  </div>
                )}

                {/* If OTP Sent, show OTP Input Box */}
                {otpSent && !otpVerified && (
                  <div className="pt-3 border-t border-slate-200 space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-700">6-अंकों का OTP कोड दर्ज करें:</span>
                      <span className="text-slate-500 text-[11px]">
                        {resendTimer > 0 ? `पुनः भेजें ${resendTimer}s` : (
                          <button
                            type="button"
                            onClick={handleSendMobileOtp}
                            disabled={isSendingOtp}
                            className="text-blue-700 font-bold hover:underline cursor-pointer"
                          >
                            OTP दोबारा भेजें
                          </button>
                        )}
                      </span>
                    </div>

                    <div className="flex space-x-2">
                      <input
                        type="text"
                        maxLength={6}
                        placeholder="e.g. 123456"
                        value={otpInput}
                        onChange={(e) => setOtpInput(e.target.value.replace(/[^0-9]/g, ''))}
                        className="flex-1 bg-white border-2 border-blue-400 rounded-xl px-3.5 py-2 font-mono text-center tracking-widest text-base font-bold text-slate-900 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleVerifyMobileOtp}
                        disabled={isSendingOtp}
                        className="bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-400 text-white font-bold px-4 py-2 rounded-xl text-xs shadow-xs transition cursor-pointer"
                      >
                        {isSendingOtp ? 'जांच रहे हैं...' : 'सत्यापित करें'}
                      </button>
                    </div>

                    {generatedOtp && (
                      <div className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-xs text-amber-900 flex items-center justify-between">
                        <div>
                          <span className="font-bold">सत्यापन OTP: </span>
                          <span className="font-mono font-black text-sm text-blue-900 tracking-wider">{generatedOtp}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => setOtpInput(generatedOtp)}
                          className="text-[11px] bg-amber-600 hover:bg-amber-700 text-white font-bold px-2 py-1 rounded-lg cursor-pointer"
                        >
                          OTP भरें (Auto-fill)
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Verified Green Badge */}
                {otpVerified && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center space-x-2 text-emerald-800 text-xs font-bold">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>✓ मोबाइल नंबर (+91 {mobileNumber}) सफलतापूर्वक सत्यापित हो गया!</span>
                  </div>
                )}
              </div>

              {/* Next Step Action Button */}
              <button
                type="button"
                disabled={!otpVerified}
                onClick={handleNextFromStep1}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-black py-3 rounded-2xl text-sm shadow-md transition flex items-center justify-center space-x-2 cursor-pointer"
              >
                <span>अगला चरण: व्यक्तिगत जानकारी (Next)</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              {/* Forgot / Login Link */}
              <div className="text-center pt-1">
                <button
                  type="button"
                  onClick={onClose}
                  className="text-xs text-blue-700 font-bold hover:underline cursor-pointer"
                >
                  {isHi ? 'पहले से खाता है या पासवर्ड/OTP भूल गए? लॉगिन या रीसेट करें →' : 'Already registered or forgot password? Sign in / Reset →'}
                </button>
              </div>
            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* STEP 2: जानकारी (Personal Credentials & Address)              */}
          {/* ------------------------------------------------------------- */}
          {step === 2 && (
            <div className="space-y-4 max-w-xl mx-auto py-1">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                  <span>👤</span>
                  <span>व्यक्तिगत विवरण एवं खाता पासवर्ड</span>
                </h3>
                <p className="text-xs text-slate-500">
                  कृपया अपनी सही जानकारी भरें • Fill personal details and account password
                </p>
              </div>

              {/* Name & Father's Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    पूरा नाम (Full Name) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Niraj Kumar"
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-slate-900 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    पिता का नाम (Father's Name) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={fatherName}
                    onChange={(e) => setFatherName(e.target.value)}
                    placeholder="e.g. Shri Ram Kumar"
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-slate-900 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              {/* DOB & Password */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    जन्म तिथि (DOB) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm font-semibold text-slate-900 bg-white"
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    पासवर्ड बनाएं (Password) <span className="text-rose-500">*</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="कम से कम 4 अक्षर"
                      className="w-full border border-slate-300 rounded-xl px-3 py-2 pr-9 text-xs sm:text-sm font-bold text-slate-900"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  ईमेल पता (Email Address) {userRoleTrack === 'ADMIN' && <span className="text-rose-500">*</span>}
                </label>
                <div className="flex space-x-2">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setEmailOtpVerified(false);
                      setEmailOtpSent(false);
                    }}
                    placeholder="e.g. name@example.com"
                    className={`flex-1 border rounded-xl px-3 py-2 text-xs sm:text-sm font-medium ${
                      email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()
                        ? 'border-amber-400 bg-amber-50/60 font-bold text-amber-950 ring-2 ring-amber-300'
                        : 'border-slate-300 text-slate-900'
                    }`}
                  />
                  {email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() && (
                    <button
                      type="button"
                      onClick={handleSendEmailOtp}
                      className="px-3 py-2 bg-amber-600 hover:bg-amber-700 text-white font-bold rounded-xl text-xs shrink-0 cursor-pointer shadow-xs"
                    >
                      {emailOtpSent ? 'पुनः OTP' : 'ईमेल OTP'}
                    </button>
                  )}
                </div>

                {/* Super Admin Special Crown Verification */}
                {email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase() && (
                  <div className="mt-2 p-3 bg-amber-50 border border-amber-300 rounded-xl space-y-2 text-xs">
                    <div className="flex items-center space-x-1.5 text-amber-950 font-black">
                      <span>👑</span>
                      <span>सर्वोच्च सुप्रीम सुपर एडमिन खाता (Designated Super Admin)</span>
                    </div>
                    {emailOtpSent && !emailOtpVerified && (
                      <div className="flex items-center space-x-2 pt-1">
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="6-अंकों का ईमेल OTP"
                          value={emailOtpInput}
                          onChange={(e) => setEmailOtpInput(e.target.value.replace(/[^0-9]/g, ''))}
                          className="w-40 border-2 border-amber-400 rounded-lg p-1.5 text-center font-mono font-bold text-xs bg-white"
                        />
                        <button
                          type="button"
                          onClick={handleVerifyEmailOtp}
                          className="bg-amber-700 hover:bg-amber-800 text-white font-bold px-3 py-1.5 rounded-lg text-xs"
                        >
                          सत्यापित करें
                        </button>
                      </div>
                    )}
                    {emailOtpVerified && (
                      <p className="text-emerald-700 font-bold flex items-center space-x-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>✓ सुपर एडमिन ईमेल OTP सत्यापित हो गया!</span>
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Admin Secret Code Verification if Role is Admin */}
              {userRoleTrack === 'ADMIN' && (
                <div className="bg-purple-50 border border-purple-200 rounded-2xl p-4 space-y-3">
                  <div className="flex items-center space-x-1.5 text-purple-950 font-bold text-xs">
                    <KeyRound className="w-4 h-4 text-purple-700" />
                    <span>12-अंकों का गुप्त एडमिन कोड दर्ज करें: *</span>
                  </div>
                  <input
                    type="password"
                    placeholder="Enter Secret Code"
                    value={adminCodeInput}
                    onChange={(e) => handleAdminCodeChange(e.target.value)}
                    className="w-full border border-purple-300 rounded-xl p-2 font-mono text-sm tracking-widest text-center bg-white"
                  />
                  {isAdminCodeVerified && (
                    <p className="text-emerald-700 font-bold text-xs flex items-center space-x-1">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>✓ एडमिन कोड सत्यापित! प्रशासक अधिकार सक्षम।</span>
                    </p>
                  )}
                  {adminCodeError && <p className="text-rose-600 font-bold text-xs">{adminCodeError}</p>}
                </div>
              )}

              {/* Employer / Shopkeeper / Group Leader Specific Fields */}
              {userRoleTrack === 'EMPLOYER_ORGANISATION' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">कंपनी का नाम *</label>
                    <input
                      type="text"
                      value={organisationName}
                      onChange={(e) => setOrganisationName(e.target.value)}
                      placeholder="e.g. Acme Infra Buildcon"
                      className="w-full border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">GSTIN नंबर (वैकल्पिक)</label>
                    <input
                      type="text"
                      value={gstNumber}
                      onChange={(e) => setGstNumber(e.target.value)}
                      placeholder="06AAAAA0000A1Z5"
                      className="w-full border border-slate-300 rounded-xl p-2 text-xs font-mono font-bold text-slate-900 uppercase"
                    />
                  </div>
                </div>
              )}

              {userRoleTrack === 'LB_SHOPKEEPER' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">दुकान का नाम *</label>
                    <input
                      type="text"
                      value={shopName}
                      onChange={(e) => setShopName(e.target.value)}
                      placeholder="e.g. महालक्ष्मी हार्डवेयर स्टोर"
                      className="w-full border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">सामग्री प्रकार</label>
                    <input
                      type="text"
                      value={shopVariety}
                      onChange={(e) => setShopVariety(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-900"
                    />
                  </div>
                </div>
              )}

              {userRoleTrack === 'LB_GROUP_LEADER' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">ग्रुप / दल का नाम *</label>
                    <input
                      type="text"
                      value={groupName}
                      onChange={(e) => setGroupName(e.target.value)}
                      placeholder="e.g. जय किसान मजदूर दल"
                      className="w-full border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">कामगारों की संख्या (2-20)</label>
                    <input
                      type="number"
                      min={2}
                      max={20}
                      value={initialWorkerCount}
                      onChange={(e) => setInitialWorkerCount(parseInt(e.target.value) || 5)}
                      className="w-full border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-900"
                    />
                  </div>
                </div>
              )}

              {/* Address Fields */}
              <div className="space-y-3 pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    घर / दुकान का पूरा पता (House / Street Address) <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={houseAddress}
                    onChange={(e) => setHouseAddress(e.target.value)}
                    placeholder="e.g. मकान नं. 142, गली नंबर 3"
                    className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm font-medium text-slate-900"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">राज्य</label>
                    <select
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-900 bg-white"
                    >
                      <option value="Haryana">Haryana</option>
                      <option value="Bihar">Bihar</option>
                      <option value="Uttar Pradesh">Uttar Pradesh</option>
                      <option value="Delhi">Delhi NCR</option>
                      <option value="Rajasthan">Rajasthan</option>
                      <option value="Madhya Pradesh">Madhya Pradesh</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">शहर</label>
                    <input
                      type="text"
                      value={cityName}
                      onChange={(e) => setCityName(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">सेक्टर / क्षेत्र</label>
                    <input
                      type="text"
                      value={selectedSector}
                      onChange={(e) => setSelectedSector(e.target.value)}
                      className="w-full border border-slate-300 rounded-xl p-2 text-xs font-bold text-slate-900"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 mb-1">पिन कोड *</label>
                    <input
                      type="text"
                      maxLength={6}
                      value={pinCode}
                      onChange={(e) => setPinCode(e.target.value.replace(/[^0-9]/g, ''))}
                      className="w-full border border-slate-300 rounded-xl p-2 text-xs font-mono font-bold text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-2xl text-xs sm:text-sm transition flex items-center justify-center space-x-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>वापस (Back: OTP)</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextFromStep2}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black py-3 rounded-2xl text-xs sm:text-sm shadow-md transition flex items-center justify-center space-x-1 cursor-pointer"
                >
                  <span>अगला चरण: कौशल (Next)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* STEP 3: कौशल (Work Categories & Skills)                       */}
          {/* ------------------------------------------------------------- */}
          {step === 3 && (
            <div className="space-y-4 max-w-xl mx-auto py-1">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
                  <span>🛠️</span>
                  <span>कार्य श्रेणी व कौशल विवरण</span>
                </h3>
                <p className="text-xs text-slate-500">
                  {userRoleTrack === 'WORKER' || userRoleTrack === 'LB_GROUP_LEADER'
                    ? 'अपने काम की श्रेणी और अपेक्षित दैनिक दर चुनें • Select trade & daily rate'
                    : 'अपनी आवश्यकता और कार्य का विवरण दर्ज करें • Specify work category details'}
                </p>
              </div>

              {/* Category Selection Grid */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">
                  मुख्य कार्य श्रेणी (Main Work Category) <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {[
                    { id: 'agriculture', nameHi: 'कृषि मजदूर', icon: '🌾' },
                    { id: 'construction', nameHi: 'राजमिस्त्री / निर्माण', icon: '🧱' },
                    { id: 'harvesting', nameHi: 'फसल कटाई', icon: '🌿' },
                    { id: 'tractor', nameHi: 'ट्रैक्टर / कृषि यंत्र', icon: '🚜' },
                    { id: 'driving', nameHi: 'ड्राइवर / ट्रांसपोर्ट', icon: '🚚' },
                    { id: 'electrician', nameHi: 'इलेक्ट्रीशियन', icon: '⚡' },
                    { id: 'plumbing', nameHi: 'प्लंबर / सेनेटरी', icon: '🔧' },
                    { id: 'painting', nameHi: 'पेंटर व डेकोरेशन', icon: '🎨' },
                    { id: 'security', nameHi: 'सिक्योरिटी गार्ड', icon: '🛡️' }
                  ].map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`p-2.5 rounded-xl border text-left transition flex items-center space-x-2 text-xs font-bold ${
                        selectedCategory === cat.id
                          ? 'border-blue-600 bg-blue-50 text-blue-900 shadow-2xs'
                          : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-white'
                      }`}
                    >
                      <span className="text-base">{cat.icon}</span>
                      <span className="truncate">{cat.nameHi}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Trade Specialties Multiselect */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  विशिष्ट कौशल / ट्रेड (Select All Applicable Skills)
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    'चुनाई कार्य', 'प्लास्टर कार्य', 'टाइल व मार्बल', 'शटरिंग व सरिया',
                    'ट्रैक्टर जुताई', 'धान रोपाई / कटाई', 'कमर्शियल ड्राइविंग',
                    'घरेलू वायरिंग', 'पाइपलाइन फिटिंग', 'दीवार पेंटिंग व पुट्टी'
                  ].map((trade) => {
                    const isSelected = selectedSubTasks.includes(trade);
                    return (
                      <button
                        key={trade}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            setSelectedSubTasks(selectedSubTasks.filter((t) => t !== trade));
                          } else {
                            setSelectedSubTasks([...selectedSubTasks, trade]);
                          }
                        }}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition border ${
                          isSelected
                            ? 'bg-blue-600 border-blue-600 text-white font-bold'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                        }`}
                      >
                        {isSelected ? '✓ ' : '+ '}
                        {trade}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Experience & Daily Rate */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    कार्य अनुभव (Years of Experience)
                  </label>
                  <select
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(parseInt(e.target.value) || 3)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 text-xs font-bold text-slate-900 bg-white"
                  >
                    <option value={1}>1 वर्ष (Newbie / Semi-Skilled)</option>
                    <option value={3}>3 वर्ष (Skilled Artisan)</option>
                    <option value={5}>5+ वर्ष (Master Craftsman)</option>
                    <option value={10}>10+ वर्ष (Senior Head Artisan)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    अपेक्षित दैनिक मजदूरी दर (Daily Rate ₹) *
                  </label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-bold text-xs">
                      ₹
                    </span>
                    <input
                      type="number"
                      min={400}
                      max={3000}
                      value={dailyRate}
                      onChange={(e) => setDailyRate(parseInt(e.target.value) || 850)}
                      className="w-full border border-slate-300 rounded-xl py-2 pl-7 pr-3 text-xs sm:text-sm font-bold text-slate-900"
                    />
                  </div>
                </div>
              </div>

              {/* Work Radius */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  कार्य करने का दायरा (Work Radius)
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { id: '5KM', label: '5 KM' },
                    { id: '10KM', label: '10 KM' },
                    { id: '25KM', label: '25 KM' },
                    { id: 'ANYWHERE', label: 'पूरा जिला' }
                  ].map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => setWorkRadius(r.id as any)}
                      className={`p-2 rounded-xl text-xs font-bold border transition ${
                        workRadius === r.id
                          ? 'border-blue-600 bg-blue-50 text-blue-900'
                          : 'border-slate-200 text-slate-600 bg-white'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => setStep(2)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-2xl text-xs sm:text-sm transition flex items-center justify-center space-x-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>वापस (Back: जानकारी)</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextFromStep3}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-black py-3 rounded-2xl text-xs sm:text-sm shadow-md transition flex items-center justify-center space-x-1 cursor-pointer"
                >
                  <span>अगला चरण: सेल्फ़ी अपलोड (Next)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* STEP 4: Selfie (MANDATORY Photo Upload / Live Camera)        */}
          {/* ------------------------------------------------------------- */}
          {step === 4 && (
            <div className="space-y-4 max-w-lg mx-auto py-1 text-center">
              <div className="border-b border-slate-100 pb-2">
                <h3 className="text-base font-bold text-slate-900 flex items-center justify-center space-x-2">
                  <span>📸</span>
                  <span>लाइव सेल्फ़ी या प्रोफ़ाइल फ़ोटो</span>
                </h3>
                <p className="text-xs text-rose-600 font-bold mt-0.5">
                  ⚠️ पहचान सत्यापन हेतु आपकी साफ़ फ़ोटो अनिवार्य है (Mandatory Photo Upload)
                </p>
              </div>

              {/* Hidden File Input for Gallery / Upload */}
              <input
                ref={selfieFileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handleSelfieFileChange}
              />

              {/* Camera Video Viewfinder or Preview Box */}
              {isCameraActive ? (
                <div className="relative rounded-2xl overflow-hidden border-2 border-blue-500 shadow-md bg-black">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    className="w-full h-64 object-cover"
                  ></video>
                  <div className="absolute bottom-3 inset-x-0 flex items-center justify-center space-x-3">
                    <button
                      type="button"
                      onClick={handleCapturePhoto}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-black px-5 py-2.5 rounded-full text-xs shadow-lg flex items-center space-x-1.5"
                    >
                      <Camera className="w-4 h-4" />
                      <span>फ़ोटो क्लिक करें (Take Photo)</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleStopCamera}
                      className="bg-slate-800/80 hover:bg-slate-900 text-white font-bold px-4 py-2.5 rounded-full text-xs"
                    >
                      रद्द करें
                    </button>
                  </div>
                </div>
              ) : selfiePhotoUrl ? (
                <div className="flex flex-col items-center space-y-3 bg-emerald-50/60 border-2 border-emerald-300 rounded-3xl p-5">
                  <div className="relative">
                    <img
                      src={selfiePhotoUrl}
                      alt="Selfie Preview"
                      className="w-36 h-36 rounded-full object-cover border-4 border-white shadow-md ring-4 ring-emerald-400"
                    />
                    <div className="absolute bottom-1 right-1 bg-emerald-600 text-white p-1 rounded-full shadow-xs">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-black text-emerald-800">
                      ✓ सेल्फ़ी फ़ोटो सफलतापूर्वक तैयार (Photo Captured)
                    </p>
                    <p className="text-[11px] text-slate-500">
                      आपकी फ़ोटो प्रोफ़ाइल व सत्यापन हेतु सुरक्षित है
                    </p>
                  </div>

                  <div className="flex items-center space-x-2 pt-1">
                    <button
                      type="button"
                      onClick={handleStartCamera}
                      className="px-3.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-bold rounded-xl text-xs flex items-center space-x-1 shadow-2xs"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>कैमरा से दोबारा लें</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => selfieFileInputRef.current?.click()}
                      className="px-3.5 py-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-bold rounded-xl text-xs flex items-center space-x-1 shadow-2xs"
                    >
                      <UploadCloud className="w-3.5 h-3.5" />
                      <span>फ़ाइल बदलें</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-slate-300 rounded-3xl p-8 bg-slate-50 flex flex-col items-center justify-center space-y-3">
                  <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center">
                    <Camera className="w-8 h-8" />
                  </div>
                  <div className="space-y-1 text-center">
                    <h4 className="font-bold text-slate-900 text-sm">
                      यहाँ आपकी सेल्फ़ी दिखेगी
                    </h4>
                    <p className="text-xs text-slate-500 max-w-xs">
                      सत्यापित पहचान के लिए अपना चेहरा सीधा रखते हुए साफ़ फ़ोटो लें
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-2 pt-2">
                    <button
                      type="button"
                      onClick={handleStartCamera}
                      className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-xs"
                    >
                      <Camera className="w-4 h-4" />
                      <span>📸 कैमरा चालू करें (Live Selfie)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => selfieFileInputRef.current?.click()}
                      className="w-full sm:w-auto bg-white hover:bg-slate-100 border border-slate-300 text-slate-800 font-bold px-4 py-2.5 rounded-xl text-xs flex items-center justify-center space-x-1.5 shadow-2xs"
                    >
                      <UploadCloud className="w-4 h-4" />
                      <span>📁 फ़ाइल / गैलरी से चुनें</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center space-x-3 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    handleStopCamera();
                    setStep(3);
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-2xl text-xs sm:text-sm transition flex items-center justify-center space-x-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>वापस (Back: कौशल)</span>
                </button>

                <button
                  type="button"
                  onClick={handleNextFromStep4}
                  disabled={!selfiePhotoUrl}
                  className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-black py-3 rounded-2xl text-xs sm:text-sm shadow-md transition flex items-center justify-center space-x-1 cursor-pointer"
                >
                  <span>अगला चरण: दस्तावेज़ (Next)</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* ------------------------------------------------------------- */}
          {/* STEP 5: Documents (MANDATORY ID Proof Upload)                 */}
          {/* ------------------------------------------------------------- */}
          {step === 5 && (
            <div className="space-y-4 max-w-lg mx-auto py-1">
              <div className="border-b border-slate-100 pb-2 text-center">
                <h3 className="text-base font-bold text-slate-900 flex items-center justify-center space-x-2">
                  <span>🪪</span>
                  <span>पहचान पत्र दस्तावेज़ अपलोड</span>
                </h3>
                <p className="text-xs text-rose-600 font-bold mt-0.5">
                  ⚠️ सरकारी पहचान पत्र अपलोड करना अनिवार्य है (Mandatory Document Upload)
                </p>
              </div>

              {/* Hidden File Input for Documents */}
              <input
                ref={docFileInputRef}
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={handleDocFileChange}
              />

              {/* Document Type Dropdown */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  दस्तावेज़ का प्रकार (Document Type) <span className="text-rose-500">*</span>
                </label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as any)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-xs sm:text-sm font-bold text-slate-900 bg-white"
                >
                  <option value="AADHAAR">आधार कार्ड (Aadhaar Card)</option>
                  <option value="JOB_CARD">ई-श्रम कार्ड / जॉब कार्ड (e-Shram / Job Card)</option>
                  <option value="VOTER_ID">वोटर आईडी कार्ड (Voter ID Card)</option>
                  <option value="DRIVING_LICENSE">ड्राइविंग लाइसेंस (Driving License)</option>
                  <option value="PAN">पैन कार्ड (PAN Card)</option>
                </select>
              </div>

              {/* Document Number Input */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  दस्तावेज़ संख्या (ID Number) <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. 5421 8920 1142"
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl p-2.5 text-xs sm:text-sm font-mono font-bold text-slate-900"
                  required
                />
              </div>

              {/* File Upload Box */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  दस्तावेज़ की प्रति / फ़ाइल अपलोड करें <span className="text-rose-500">*</span>
                </label>

                {docFileUrl ? (
                  <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold text-sm">
                        <FileCheck className="w-5 h-5" />
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-bold text-emerald-950 truncate max-w-[200px]">
                          {docFileName || 'दस्तावेज़ फ़ाइल'}
                        </p>
                        <p className="text-[11px] text-emerald-700 font-semibold">
                          ✓ पहचान पत्र सफलतापूर्वक अपलोड हुआ
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => docFileInputRef.current?.click()}
                      className="px-3 py-1.5 bg-white border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      बदलें
                    </button>
                  </div>
                ) : (
                  <div
                    onClick={() => docFileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-300 hover:border-blue-400 bg-slate-50 hover:bg-blue-50/40 rounded-2xl p-6 text-center cursor-pointer transition"
                  >
                    <UploadCloud className="w-8 h-8 text-blue-600 mx-auto mb-2" />
                    <p className="text-xs font-bold text-slate-800">
                      क्लिक करके दस्तावेज़ की फ़ोटो या PDF चुनें
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      JPG, PNG, PDF (अधिकतम 5 MB)
                    </p>
                  </div>
                )}
              </div>

              {/* Self-declaration Checkbox */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                <label className="flex items-start space-x-2.5 cursor-pointer text-left">
                  <input
                    type="checkbox"
                    checked={declarationAgreed}
                    onChange={(e) => setDeclarationAgreed(e.target.checked)}
                    className="mt-0.5 rounded text-blue-600 focus:ring-blue-500 w-4 h-4 shrink-0"
                  />
                  <span className="text-[11px] text-slate-700 leading-snug">
                    मैं प्रमाणित करता/करती हूँ कि मेरे द्वारा दी गई सभी जानकारी, सेल्फ़ी एवं पहचान दस्तावेज़ पूर्णतः सत्य एवं प्रामाणिक हैं।
                  </span>
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center space-x-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(4)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold py-3 rounded-2xl text-xs sm:text-sm transition flex items-center justify-center space-x-1"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>वापस (Back: Selfie)</span>
                </button>

                <button
                  type="button"
                  disabled={!docNumber.trim() || !docFileUrl || !declarationAgreed || isSubmitting}
                  onClick={handleFinalSubmit}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-300 text-white font-black py-3 rounded-2xl text-xs sm:text-sm shadow-md transition flex items-center justify-center space-x-1.5 cursor-pointer"
                >
                  {isSubmitting ? (
                    <span>पंजीकरण हो रहा है...</span>
                  ) : (
                    <>
                      <span>🎉 पंजीकरण पूर्ण करें</span>
                      <Check className="w-4 h-4 stroke-[3]" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
