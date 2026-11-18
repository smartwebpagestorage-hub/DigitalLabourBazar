/**
 * Labour Bazar - Master Bilingual Dictionary (English & Hindi)
 */

export const TRANSLATIONS = {
  en: {
    // Brand & App
    appName: 'Labour Bazar',
    appTagline: 'Connecting Every Worker with Every Opportunity',
    launchCityBadge: 'Launched in Faridabad, Haryana',
    
    // Navigation
    navHome: 'Home',
    navFindWorkers: 'Find Workers',
    navPostJob: 'Post Work',
    navCalculator: 'Cost Calculator',
    navBOQ: 'BOQ & Materials',
    navMarketplace: 'Material Store',
    navLedger: 'Payment Ledger',
    navLogin: 'Login',
    navRegister: 'Register',
    navLogout: 'Logout',
    navProfile: 'My Profile',
    navDashboard: 'Dashboard',
    
    // Dual Mode Switcher
    modeWorker: 'Worker Mode',
    modeCustomer: 'Customer Mode',
    modeSwitchToCustomer: 'Switch to Customer (Hire Workers)',
    modeSwitchToWorker: 'Switch to Worker (Get Work)',
    activeModeBadge: 'Active Mode',
    
    // Auth / Registration Steps
    step1Title: 'Select Your Profession / Role',
    step1Subtitle: 'Choose your primary role. You can also select secondary skills or dual mode later.',
    step2Title: 'Personal Details & Mobile',
    step2Subtitle: 'Enter your phone number for instant verification.',
    step3Title: 'Location & Service Area',
    step3Subtitle: 'Set your Faridabad sector or locality for nearby customer discovery.',
    step4Title: 'Skills & Experience',
    step4Subtitle: 'Select the work you specialize in and your years of experience.',
    step5Title: 'Review & Finish',
    step5Subtitle: 'Verify your profile details before launching.',
    
    // Form Labels
    fullName: 'Full Name',
    fullNamePlaceholder: 'e.g. Ramesh Kumar',
    mobileNumber: 'Mobile Number',
    mobileNumberPlaceholder: '10-digit Mobile Number',
    emailOptional: 'Email Address (Optional)',
    emailPlaceholder: 'e.g. ramesh@example.com',
    password: 'Password',
    passwordPlaceholder: 'Minimum 6 characters',
    state: 'State',
    district: 'District',
    city: 'City',
    sectorLocality: 'Sector / Locality',
    pinCode: 'PIN Code',
    detectGpsLocation: 'Use Current GPS Location',
    gpsDetected: 'GPS Location Captured',
    experienceYears: 'Years of Experience',
    experiencePlaceholder: 'e.g. 5',
    qualifications: 'Certifications / Qualifications',
    qualificationsPlaceholder: 'e.g. ITI, Masonry Trade Certificate',
    bio: 'About Your Work / Bio',
    bioPlaceholder: 'Briefly describe your work experience and specialties...',
    
    // Dual Capability Checkbox
    dualCapabilityLabel: 'I also want to hire other workers (Operate as both Worker & Customer)',
    
    // Buttons
    btnNext: 'Next',
    btnBack: 'Back',
    btnSubmit: 'Complete Registration',
    btnLogin: 'Sign In',
    btnSendOtp: 'Send OTP',
    btnVerifyOtp: 'Verify & Login',
    btnSaveProfile: 'Save Profile',
    btnDeleteAccount: 'Delete Account',
    btnCancel: 'Cancel',
    
    // Quick Demo Login Personas
    demoLoginHeader: 'Quick Test Personas (One-Click Login)',
    demoWorker: 'Test Worker (Mason - Rajesh Mistri)',
    demoHelper: 'Test Labour (Sunil Helper)',
    demoContractor: 'Test Contractor (Sharma Builders)',
    demoCustomer: 'Test Customer (Amit Gupta)',
    demoAdmin: 'Test Admin (Super Admin)',
    
    // Status & Badges
    verifiedBadge: 'Verified',
    unverifiedBadge: 'Unverified',
    availableBadge: 'Available for Work',
    busyBadge: 'Currently Busy',
    
    // Errors & Validations
    errNameRequired: 'Full name is required',
    errPhoneInvalid: 'Please enter a valid 10-digit Indian mobile number',
    errPinInvalid: 'Please enter a valid 6-digit Indian PIN code (e.g. 121001)',
    errPasswordShort: 'Password must be at least 6 characters long',
    errRoleRequired: 'Please select a primary role',
    errLocationRequired: 'Please select a sector or enter locality'
  },
  hi: {
    // Brand & App
    appName: 'लेबर बाज़ार (Labour Bazar)',
    appTagline: 'हर हाथ को काम, हर काम को कामगार • राष्ट्रीय डिजिटल मंच',
    launchCityBadge: 'फरीदाबाद, हरियाणा में शुरू',
    
    // Navigation
    navHome: 'होम',
    navFindWorkers: 'कारीगर खोजें',
    navPostJob: 'काम पोस्ट करें',
    navCalculator: 'लागत कैलकुलेटर',
    navBOQ: 'बीओक्यू व सामग्री',
    navMarketplace: 'सामग्री स्टोर',
    navLedger: 'भुगतान बहीखाता',
    navLogin: 'लॉग इन',
    navRegister: 'पंजीकरण करें',
    navLogout: 'लॉग आउट',
    navProfile: 'मेरी प्रोफाइल',
    navDashboard: 'डैशबोर्ड',
    
    // Dual Mode Switcher
    modeWorker: 'कारीगर मोड (काम पाने हेतु)',
    modeCustomer: 'ग्राहक मोड (कारीगर hire करने हेतु)',
    modeSwitchToCustomer: 'ग्राहक मोड में बदलें (मजदूर/कारीगर बुलाएं)',
    modeSwitchToWorker: 'कारीगर मोड में बदलें (काम पाएं)',
    activeModeBadge: 'सक्रिय मोड',
    
    // Auth / Registration Steps
    step1Title: 'अपना पेशा / कार्य चुनें',
    step1Subtitle: 'अपना मुख्य काम चुनें। आप बाद में अन्य कौशल भी जोड़ सकते हैं।',
    step2Title: 'व्यक्तिगत विवरण व मोबाइल नंबर',
    step2Subtitle: 'सत्यापन के लिए अपना 10 अंकों का मोबाइल नंबर दर्ज करें।',
    step3Title: 'स्थान व कार्य क्षेत्र (लोकेशन)',
    step3Subtitle: 'आसपास के काम पाने के लिए फरीदाबाद का अपना सेक्टर या इलाका चुनें।',
    step4Title: 'कौशल व अनुभव',
    step4Subtitle: 'अपने काम के प्रकार और कितने वर्षों का अनुभव है, यह चुनें।',
    step5Title: 'जांचें और पूरा करें',
    step5Subtitle: 'पंजीकरण पूरा करने से पहले अपना विवरण जांच लें।',
    
    // Form Labels
    fullName: 'पूरा नाम',
    fullNamePlaceholder: 'उदा. रमेश कुमार',
    mobileNumber: 'मोबाइल नंबर',
    mobileNumberPlaceholder: '10 अंकों का मोबाइल नंबर',
    emailOptional: 'ईमेल आईडी (वैकल्पिक)',
    emailPlaceholder: 'उदा. ramesh@example.com',
    password: 'पासवर्ड',
    passwordPlaceholder: 'कम से कम 6 अक्षर',
    state: 'राज्य',
    district: 'जिला',
    city: 'शहर',
    sectorLocality: 'सेक्टर / इलाका',
    pinCode: 'पिन कोड',
    detectGpsLocation: 'वर्तमान जीपीएस स्थान का उपयोग करें',
    gpsDetected: 'जीपीएस स्थान प्राप्त हो गया',
    experienceYears: 'काम का अनुभव (वर्षों में)',
    experiencePlaceholder: 'उदा. 5 वर्ष',
    qualifications: 'योग्यता / सर्टिफिकेट',
    qualificationsPlaceholder: 'उदा. आईटीआई, ट्रेड सर्टिफिकेट',
    bio: 'अपने काम के बारे में (बायो)',
    bioPlaceholder: 'अपने अनुभव और खासियत के बारे में संक्षेप में बताएं...',
    
    // Dual Capability Checkbox
    dualCapabilityLabel: 'मैं काम करने के साथ-साथ अन्य कारीगरों को भी काम पर रखना चाहता हूँ (दोहरा मोड)',
    
    // Buttons
    btnNext: 'आगे बढ़ें',
    btnBack: 'पीछे जाएं',
    btnSubmit: 'पंजीकरण पूरा करें',
    btnLogin: 'लॉग इन करें',
    btnSendOtp: 'ओटीपी भेजें',
    btnVerifyOtp: 'सत्यापित कर लॉग इन करें',
    btnSaveProfile: 'प्रोफाइल सहेजें',
    btnDeleteAccount: 'खाता हटाएं',
    btnCancel: 'रद्द करें',
    
    // Quick Demo Login Personas
    demoLoginHeader: 'त्वरित डेमो टेस्ट खाते (एक क्लिक में लॉग इन)',
    demoWorker: 'टेस्ट कारीगर (राज मिस्त्री - राजेश)',
    demoHelper: 'टेस्ट हेल्पर (सुनील मजदूर)',
    demoContractor: 'टेस्ट ठेकेदार (शर्मा बिल्डर्स)',
    demoCustomer: 'टेस्ट ग्राहक (अमित गुप्ता - मकान मालिक)',
    demoAdmin: 'टेस्ट एडमिन (सुपर एडमिन)',
    
    // Status & Badges
    verifiedBadge: 'सत्यापित (Verified)',
    unverifiedBadge: 'असत्यापित',
    availableBadge: 'काम के लिए उपलब्ध',
    busyBadge: 'फिलहाल व्यस्त',
    
    // Errors & Validations
    errNameRequired: 'कृपया अपना पूरा नाम दर्ज करें',
    errPhoneInvalid: 'कृपया सही 10 अंकों का भारतीय मोबाइल नंबर दर्ज करें',
    errPinInvalid: 'कृपया सही 6 अंकों का पिन कोड दर्ज करें (उदा. 121001)',
    errPasswordShort: 'पासवर्ड कम से कम 6 अक्षरों का होना चाहिए',
    errRoleRequired: 'कृपया अपना पेशा चुनें',
    errLocationRequired: 'कृपया सेक्टर या इलाका चुनें'
  }
};

