/**
 * SMART KAAM - Complete 22 Roles Definition with English & Hindi metadata
 */

import { RoleCategory, RoleCode } from '../types/user';
import { RateUnitCode } from '../types/skills';

export interface RoleDefinition {
  code: RoleCode;
  category: RoleCategory;
  nameEn: string;
  nameHi: string;
  descriptionEn: string;
  descriptionHi: string;
  icon: string;
  isProvider: boolean;     // Can offer services
  isHiring: boolean;       // Can post jobs / hire
  defaultRateUnit?: RateUnitCode;
  suggestedMinRate?: number;
  suggestedMaxRate?: number;
  typicalSkills: {
    id: string;
    nameEn: string;
    nameHi: string;
    defaultUnit: RateUnitCode;
  }[];
}

export const MASTER_ROLES: Record<RoleCode, RoleDefinition> = {
  LABOUR: {
    code: 'LABOUR',
    category: 'UNSKILLED',
    nameEn: 'Labour / Helper',
    nameHi: 'मजदूर / हेल्पर',
    descriptionEn: 'Daily wage construction helper, loading/unloading, site clearance',
    descriptionHi: 'दैनिक मजदूरी निर्माण सहायक, सामान उठाना/रखना, साइट सफाई',
    icon: 'HardHat',
    isProvider: true,
    isHiring: false,
    defaultRateUnit: 'PER_DAY',
    suggestedMinRate: 550,
    suggestedMaxRate: 750,
    typicalSkills: [
      { id: 'general_helper', nameEn: 'General Site Helper', nameHi: 'सामान्य साइट हेल्पर', defaultUnit: 'PER_DAY' },
      { id: 'mortar_mixing', nameEn: 'Mortar & Concrete Mixing', nameHi: 'मसाला व कंक्रीट मिश्रण', defaultUnit: 'PER_DAY' },
      { id: 'earth_digging', nameEn: 'Earth Digging & Excavation', nameHi: 'खुदाई व मिट्टी कार्य', defaultUnit: 'PER_DAY' },
      { id: 'loading_unloading', nameEn: 'Material Loading & Carrying', nameHi: 'सामग्री लोडिंग व ढुलाई', defaultUnit: 'PER_DAY' }
    ]
  },
  MASON: {
    code: 'MASON',
    category: 'SKILLED_TRADE',
    nameEn: 'Mason / Raj Mistri',
    nameHi: 'राज मिस्त्री',
    descriptionEn: 'Brickwork, plaster, foundation, concrete casting and structural masonry',
    descriptionHi: 'ईंट की चुनाई, प्लास्टर, नींव, लेंटर ढलाई और संरचनात्मक निर्माण',
    icon: 'Hammer',
    isProvider: true,
    isHiring: false,
    defaultRateUnit: 'PER_DAY',
    suggestedMinRate: 850,
    suggestedMaxRate: 1100,
    typicalSkills: [
      { id: 'brick_work', nameEn: 'Brick Wall Construction', nameHi: 'ईंट चुनाई कार्य', defaultUnit: 'PER_DAY' },
      { id: 'plaster_work', nameEn: 'Cement Plastering', nameHi: 'सीमेंट प्लास्टर', defaultUnit: 'PER_SQ_FT' },
      { id: 'slab_casting', nameEn: 'RCC Slab Casting', nameHi: 'आरसीसी छत ढलाई', defaultUnit: 'PER_SQ_FT' },
      { id: 'boundary_wall', nameEn: 'Boundary Wall Construction', nameHi: 'चारदीवारी निर्माण', defaultUnit: 'PER_RUNNING_FT' }
    ]
  },
  CARPENTER: {
    code: 'CARPENTER',
    category: 'SKILLED_TRADE',
    nameEn: 'Carpenter',
    nameHi: 'बढ़ई / कारपेंटर',
    descriptionEn: 'Doors, windows, modular furniture, wooden partitions, locks',
    descriptionHi: 'दरवाजे, खिड़कियां, मॉड्युलर फर्नीचर, लकड़ी का काम, ताला फिटिंग',
    icon: 'Wrench',
    isProvider: true,
    isHiring: false,
    defaultRateUnit: 'PER_DAY',
    suggestedMinRate: 800,
    suggestedMaxRate: 1100,
    typicalSkills: [
      { id: 'door_window_fitting', nameEn: 'Door & Window Installation', nameHi: 'दरवाजा व खिड़की फिटिंग', defaultUnit: 'PER_PIECE' },
      { id: 'modular_kitchen', nameEn: 'Modular Kitchen Fabrication', nameHi: 'मॉड्यूलर किचन कार्य', defaultUnit: 'PER_RUNNING_FT' },
      { id: 'wardrobe_work', nameEn: 'Wardrobe & Cupboards', nameHi: 'अलमारी व कपबोर्ड', defaultUnit: 'PER_SQ_FT' },
      { id: 'furniture_repair', nameEn: 'Furniture Repair & Polish', nameHi: 'फर्नीचर मरम्मत व पॉलिश', defaultUnit: 'PER_VISIT' }
    ]
  },
  ELECTRICIAN: {
    code: 'ELECTRICIAN',
    category: 'SKILLED_TRADE',
    nameEn: 'Electrician',
    nameHi: 'इलेक्ट्रीशियन',
    descriptionEn: 'House wiring, switches, MCB installation, fans, inverter, appliance repair',
    descriptionHi: 'हाउस वायरिंग, स्विच बोर्ड, एमसीबी, पंखे, इन्वर्टर, उपकरण फिटिंग',
    icon: 'Zap',
    isProvider: true,
    isHiring: false,
    defaultRateUnit: 'PER_DAY',
    suggestedMinRate: 750,
    suggestedMaxRate: 1000,
    typicalSkills: [
      { id: 'conduit_piping', nameEn: 'Wall Conduit & Piping', nameHi: 'दीवार में झिरी व पाइप', defaultUnit: 'PER_RUNNING_FT' },
      { id: 'complete_wiring', nameEn: 'House Wiring & Board Fitting', nameHi: 'हाउस वायरिंग व बोर्ड फिटिंग', defaultUnit: 'PER_ROOM' },
      { id: 'mcb_installation', nameEn: 'MCB Box & Earthing', nameHi: 'एमसीबी व अर्थिंग फिटिंग', defaultUnit: 'PER_PIECE' },
      { id: 'light_fixture', nameEn: 'Light & Fan Fixtures', nameHi: 'लाइट व पंखा फिटिंग', defaultUnit: 'PER_PIECE' }
    ]
  },
  PLUMBER: {
    code: 'PLUMBER',
    category: 'SKILLED_TRADE',
    nameEn: 'Plumber',
    nameHi: 'प्लंबर / नलसाज',
    descriptionEn: 'Water pipelines, CPVC/PVC fitting, bathroom sanitaryware, water tanks',
    descriptionHi: 'पानी की पाइपलाइन, बाथरूम सेनेटरी फिटिंग, मोटर, पानी की टंकी',
    icon: 'Droplets',
    isProvider: true,
    isHiring: false,
    defaultRateUnit: 'PER_DAY',
    suggestedMinRate: 750,
    suggestedMaxRate: 1000,
    typicalSkills: [
      { id: 'pipe_fitting', nameEn: 'Concealed CPVC/PVC Piping', nameHi: 'अंडरग्राउंड पाइप फिटिंग', defaultUnit: 'PER_RUNNING_FT' },
      { id: 'bathroom_sanitary', nameEn: 'Bathroom Sanitaryware (Seat/Basin)', nameHi: 'बाथरूम सेनेटरी फिटिंग', defaultUnit: 'PER_ROOM' },
      { id: 'water_tank_install', nameEn: 'Overhead Tank Installation', nameHi: 'पानी की टंकी फिटिंग', defaultUnit: 'PER_PIECE' },
      { id: 'motor_pump', nameEn: 'Motor Pump & Submersible', nameHi: 'पानी की मोटर व सबमर्सिबल', defaultUnit: 'PER_VISIT' }
    ]
  },
  PAINTER: {
    code: 'PAINTER',
    category: 'SKILLED_TRADE',
    nameEn: 'Painter / Putty Worker',
    nameHi: 'पेंटर / पुट्टी वाला',
    descriptionEn: 'Wall putty, primer, interior/exterior emulsion, enamel and texture paint',
    descriptionHi: 'दीवार पुट्टी, प्राइमर, अंदरूनी/बाहरी पेंट, डिस्टेंपर, टेक्सचर पेंट',
    icon: 'Paintbrush',
    isProvider: true,
    isHiring: false,
    defaultRateUnit: 'PER_SQ_FT',
    suggestedMinRate: 10,
    suggestedMaxRate: 25,
    typicalSkills: [
      { id: 'wall_putty', nameEn: 'Wall Putty (2 Coats)', nameHi: 'दीवार पुट्टी (२ कोट)', defaultUnit: 'PER_SQ_FT' },
      { id: 'interior_painting', nameEn: 'Interior Emulsion Painting', nameHi: 'अंदरूनी दीवार पेंट', defaultUnit: 'PER_SQ_FT' },
      { id: 'exterior_painting', nameEn: 'Exterior Apex/Weathercoat', nameHi: 'बाहरी दीवार वेदरकोट पेंट', defaultUnit: 'PER_SQ_FT' },
      { id: 'texture_stencil', nameEn: 'Texture & Designer Wall Art', nameHi: 'टेक्सचर व डिज़ाइनर दीवार', defaultUnit: 'PER_SQ_FT' }
    ]
  },
  WELDER: {
    code: 'WELDER',
    category: 'SKILLED_TRADE',
    nameEn: 'Welder / Fabricator',
    nameHi: 'वेल्डर / फैब्रिकेटर',
    descriptionEn: 'Iron gates, grills, stair railing, tin shed, stainless steel fabrication',
    descriptionHi: 'लोहे के गेट, ग्रिल, सीढ़ी रेलिंग, टिन शेड, स्टील फैब्रिकेशन',
    icon: 'Flame',
    isProvider: true,
    isHiring: false,
    defaultRateUnit: 'PER_DAY',
    suggestedMinRate: 800,
    suggestedMaxRate: 1100,
    typicalSkills: [
      { id: 'main_gate_fabrication', nameEn: 'Main Gate & Grill Fabrication', nameHi: 'मुख्य गेट व ग्रिल निर्माण', defaultUnit: 'PER_SQ_FT' },
      { id: 'stair_railing', nameEn: 'SS / Iron Staircase Railing', nameHi: 'स्टील / लोहे की सीढ़ी रेलिंग', defaultUnit: 'PER_RUNNING_FT' },
      { id: 'tin_shed', nameEn: 'Roof Tin Shed & Truss', nameHi: 'छत पर टिन शेड स्ट्रक्चर', defaultUnit: 'PER_SQ_FT' }
    ]
  },
  TILE_MARBLE: {
    code: 'TILE_MARBLE',
    category: 'SKILLED_TRADE',
    nameEn: 'Tile & Marble Worker',
    nameHi: 'टाइल व मार्बल कारीगर',
    descriptionEn: 'Vitrified tiles, marble floor fitting, kitchen granite slab, bathroom tiles',
    descriptionHi: 'विट्रीफाइड टाइल, मार्बल पत्थर, किचन ग्रेनाइट स्लैब, बाथरूम टाइल्स',
    icon: 'Layers',
    isProvider: true,
    isHiring: false,
    defaultRateUnit: 'PER_SQ_FT',
    suggestedMinRate: 25,
    suggestedMaxRate: 45,
    typicalSkills: [
      { id: 'floor_tile_fitting', nameEn: 'Floor Tile Laying', nameHi: 'फर्श की टाइल लगाना', defaultUnit: 'PER_SQ_FT' },
      { id: 'wall_tile_fitting', nameEn: 'Wall Tile Cladding', nameHi: 'दीवार की टाइल लगाना', defaultUnit: 'PER_SQ_FT' },
      { id: 'granite_counter', nameEn: 'Kitchen Granite Platform', nameHi: 'किचन ग्रेनाइट काउंटर स्लैब', defaultUnit: 'PER_RUNNING_FT' },
      { id: 'marble_polishing', nameEn: 'Marble Diamond Polish', nameHi: 'मार्बल घिसाई व पॉलिश', defaultUnit: 'PER_SQ_FT' }
    ]
  },
  FLOORING: {
    code: 'FLOORING',
    category: 'SKILLED_TRADE',
    nameEn: 'Flooring Worker',
    nameHi: 'फ्लोरिंग कारीगर',
    descriptionEn: 'Kota stone, wooden flooring, PVC vinyl flooring, terrazzo and epoxy floors',
    descriptionHi: 'कोटा स्टोन, वुडन फ्लोरिंग, पीवीसी विनाइल फ्लोरिंग, एपॉक्सी फर्श',
    icon: 'Grid',
    isProvider: true,
    isHiring: false,
    defaultRateUnit: 'PER_SQ_FT',
    suggestedMinRate: 20,
    suggestedMaxRate: 50,
    typicalSkills: [
      { id: 'kota_stone_fitting', nameEn: 'Kota Stone Laying', nameHi: 'कोटा स्टोन फर्श लगाना', defaultUnit: 'PER_SQ_FT' },
      { id: 'wooden_laminate', nameEn: 'Laminate Wooden Flooring', nameHi: 'लकड़ी की फ्लोरिंग', defaultUnit: 'PER_SQ_FT' },
      { id: 'vinyl_pvc_sheet', nameEn: 'Vinyl & PVC Flooring', nameHi: 'विनाइल पीवीसी शीट लगाना', defaultUnit: 'PER_SQ_FT' },
      { id: 'epoxy_coating', nameEn: 'Epoxy Industrial Coating', nameHi: 'एपॉक्सी फ्लोर कोटिंग', defaultUnit: 'PER_SQ_FT' }
    ]
  },
  POP_WORKER: {
    code: 'POP_WORKER',
    category: 'SKILLED_TRADE',
    nameEn: 'POP Worker',
    nameHi: 'पीओपी कारीगर',
    descriptionEn: 'Plaster of Paris wall punning, decorative ceiling designs, moulding borders',
    descriptionHi: 'पीओपी वॉल पुताई, छत के सुंदर डिजाइन, मोल्डिंग बॉर्डर व कॉर्निस',
    icon: 'Feather',
    isProvider: true,
    isHiring: false,
    defaultRateUnit: 'PER_SQ_FT',
    suggestedMinRate: 15,
    suggestedMaxRate: 35,
    typicalSkills: [
      { id: 'pop_punning', nameEn: 'Wall POP Punning', nameHi: 'दीवार पीओपी पुताई', defaultUnit: 'PER_SQ_FT' },
      { id: 'ceiling_pop_design', nameEn: 'Designer Ceiling POP', nameHi: 'छत पर पीओपी डिजाइन', defaultUnit: 'PER_SQ_FT' },
      { id: 'moulding_cornice', nameEn: 'Border Cornice & Moulding', nameHi: 'बॉर्डर मोल्डिंग व कॉर्निस', defaultUnit: 'PER_RUNNING_FT' }
    ]
  },
  FALSE_CEILING: {
    code: 'FALSE_CEILING',
    category: 'SKILLED_TRADE',
    nameEn: 'False Ceiling Worker',
    nameHi: 'फॉल्स सीलिंग कारीगर',
    descriptionEn: 'Gypsum board ceiling, grid ceiling, PVC ceiling panel, cove lighting frame',
    descriptionHi: 'जिप्सम बोर्ड सीलिंग, ग्रिड सीलिंग, पीवीसी पैनल सीलिंग, कोव लाइट फ्रेम',
    icon: 'Maximize',
    isProvider: true,
    isHiring: false,
    defaultRateUnit: 'PER_SQ_FT',
    suggestedMinRate: 75,
    suggestedMaxRate: 130,
    typicalSkills: [
      { id: 'gypsum_ceiling', nameEn: 'Gypsum Board Ceiling', nameHi: 'जिप्सम बोर्ड फॉल्स सीलिंग', defaultUnit: 'PER_SQ_FT' },
      { id: 'pvc_ceiling_panels', nameEn: 'PVC Wall & Ceiling Panels', nameHi: 'पीवीसी पैनल सीलिंग', defaultUnit: 'PER_SQ_FT' },
      { id: 'grid_tile_ceiling', nameEn: 'Commercial Grid Tile Ceiling', nameHi: 'कमर्शियल ग्रिड टाइल सीलिंग', defaultUnit: 'PER_SQ_FT' }
    ]
  },
  AC_TECHNICIAN: {
    code: 'AC_TECHNICIAN',
    category: 'SKILLED_TRADE',
    nameEn: 'AC Technician',
    nameHi: 'एसी मैकेनिक',
    descriptionEn: 'Split and window AC installation, gas filling, copper piping, servicing',
    descriptionHi: 'स्प्लिट व विंडो एसी इंस्टालेशन, गैस चार्जिंग, कॉपर पाइपिंग, सर्विसिंग',
    icon: 'Wind',
    isProvider: true,
    isHiring: false,
    defaultRateUnit: 'PER_VISIT',
    suggestedMinRate: 400,
    suggestedMaxRate: 1500,
    typicalSkills: [
      { id: 'ac_installation', nameEn: 'Split AC Installation', nameHi: 'स्प्लिट एसी इंस्टालेशन', defaultUnit: 'PER_PIECE' },
      { id: 'ac_servicing', nameEn: 'Jet Foam AC Service', nameHi: 'जेट फोम एसी सर्विस', defaultUnit: 'PER_PIECE' },
      { id: 'copper_piping', nameEn: 'Copper Pipe Laying', nameHi: 'कॉपर पाइप बिछाना', defaultUnit: 'PER_RUNNING_FT' },
      { id: 'gas_recharge', nameEn: 'AC Gas Refill', nameHi: 'एसी गैस रीफिल', defaultUnit: 'PER_PIECE' }
    ]
  },
  CIVIL_ENGINEER: {
    code: 'CIVIL_ENGINEER',
    category: 'ENGINEERING_ARCHITECTURE',
    nameEn: 'Civil Engineer',
    nameHi: 'सिविल इंजीनियर',
    descriptionEn: 'Site inspection, quality control, estimation, structural supervision',
    descriptionHi: 'साइट निरीक्षण, निर्माण गुणवत्ता जांच, प्रोजेक्ट प्राक्कलन, सुपरविजन',
    icon: 'Briefcase',
    isProvider: true,
    isHiring: true,
    defaultRateUnit: 'PER_VISIT',
    suggestedMinRate: 1500,
    suggestedMaxRate: 5000,
    typicalSkills: [
      { id: 'site_quality_inspection', nameEn: 'Structural Site Audit', nameHi: 'साइट गुणवत्ता व ढांचा निरीक्षण', defaultUnit: 'PER_VISIT' },
      { id: 'estimation_boq_prep', nameEn: 'BOQ & Detailed Estimation', nameHi: 'बीओक्यू व विस्तृत प्राक्कलन', defaultUnit: 'PER_PROJECT' },
      { id: 'project_supervision', nameEn: 'Monthly Construction Supervision', nameHi: 'मासिक निर्माण सुपरविजन', defaultUnit: 'PER_PROJECT' }
    ]
  },
  ARCHITECT: {
    code: 'ARCHITECT',
    category: 'ENGINEERING_ARCHITECTURE',
    nameEn: 'Architect',
    nameHi: 'वास्तुकार / आर्किटेक्ट',
    descriptionEn: 'House maps, 2D floor plans, 3D front elevation, municipal approval drawings',
    descriptionHi: 'मकान का नक्शा, 2D फ्लोर प्लान, 3D फ्रंट एलिवेशन, नगर निगम नक्शा पास',
    icon: 'Compass',
    isProvider: true,
    isHiring: true,
    defaultRateUnit: 'PER_SQ_FT',
    suggestedMinRate: 15,
    suggestedMaxRate: 60,
    typicalSkills: [
      { id: 'floor_plan_2d', nameEn: '2D Floor Plan Layout', nameHi: '2D फ्लोर प्लान नक्शा', defaultUnit: 'PER_SQ_FT' },
      { id: 'front_elevation_3d', nameEn: '3D Front Elevation Render', nameHi: '3D बाहरी मकान एलिवेशन', defaultUnit: 'PER_PIECE' },
      { id: 'municipal_approval_map', nameEn: 'Sanction Drawing / Municipal Map', nameHi: 'नगर निगम अप्रूवल नक्शा', defaultUnit: 'PER_PROJECT' }
    ]
  },
  INTERIOR_DESIGNER: {
    code: 'INTERIOR_DESIGNER',
    category: 'ENGINEERING_ARCHITECTURE',
    nameEn: 'Interior Designer',
    nameHi: 'इंटीरियर डिजाइनर',
    descriptionEn: 'Complete interior concepts, modular kitchen design, 3D visual walkthrough',
    descriptionHi: 'घर का संपूर्ण इंटीरियर, मॉड्युलर किचन डिजाइन, 3D वॉकथ्रू प्लानिंग',
    icon: 'Home',
    isProvider: true,
    isHiring: true,
    defaultRateUnit: 'PER_SQ_FT',
    suggestedMinRate: 25,
    suggestedMaxRate: 90,
    typicalSkills: [
      { id: 'complete_home_interior', nameEn: 'Turnkey Interior Layout', nameHi: 'संपूर्ण घर का इंटीरियर डिजाइन', defaultUnit: 'PER_SQ_FT' },
      { id: 'lighting_concept', nameEn: 'Lighting & False Ceiling Plan', nameHi: 'लाइटिंग व सीलिंग प्लान', defaultUnit: 'PER_ROOM' },
      { id: '3d_room_render', nameEn: 'Photo-Realistic 3D Renders', nameHi: '3D फोटो-रियलिस्टिक रेंडर', defaultUnit: 'PER_ROOM' }
    ]
  },
  STRUCTURAL_ENG: {
    code: 'STRUCTURAL_ENG',
    category: 'ENGINEERING_ARCHITECTURE',
    nameEn: 'Structural Engineer',
    nameHi: 'स्ट्रक्चरल इंजीनियर',
    descriptionEn: 'RCC beam, column, footing load calculation, earthquake resistance design',
    descriptionHi: 'आरसीसी बीम, कॉलम व नींव लोड गणना, भूकंप रोधी स्ट्रक्चरल डिजाइन',
    icon: 'Cpu',
    isProvider: true,
    isHiring: false,
    defaultRateUnit: 'PER_PROJECT',
    suggestedMinRate: 8000,
    suggestedMaxRate: 35000,
    typicalSkills: [
      { id: 'rcc_drawing', nameEn: 'RCC Structural Drawing', nameHi: 'आरसीसी स्ट्रक्चरल ड्राइंग', defaultUnit: 'PER_PROJECT' },
      { id: 'soil_bearing_review', nameEn: 'Foundation Design & Soil Review', nameHi: 'नींव डिजाइन व मिट्टी भार गणना', defaultUnit: 'PER_PROJECT' }
    ]
  },
  SITE_SUPERVISOR: {
    code: 'SITE_SUPERVISOR',
    category: 'ENGINEERING_ARCHITECTURE',
    nameEn: 'Site Supervisor',
    nameHi: 'साइट सुपरवाइजर',
    descriptionEn: 'Day-to-day site management, labour attendance, raw material tracking',
    descriptionHi: 'दैनिक साइट प्रबंधन, मजदूरों की हाजिरी, सामग्री निगरानी व कार्य प्रगति',
    icon: 'Eye',
    isProvider: true,
    isHiring: false,
    defaultRateUnit: 'PER_DAY',
    suggestedMinRate: 700,
    suggestedMaxRate: 1200,
    typicalSkills: [
      { id: 'daily_site_management', nameEn: 'Daily Labour & Material Supervision', nameHi: 'दैनिक मजदूर व सामग्री निगरानी', defaultUnit: 'PER_DAY' },
      { id: 'measurement_book_mb', nameEn: 'Contractor Measurement Verification', nameHi: 'नाप-जोख व बिल सत्यापन', defaultUnit: 'PER_DAY' }
    ]
  },
  CONTRACTOR: {
    code: 'CONTRACTOR',
    category: 'CONTRACTING',
    nameEn: 'Contractor / Thekedar',
    nameHi: 'ठेकेदार / कांट्रेक्टर',
    descriptionEn: 'Turnkey construction contractor, labour contracts, renovation contracts',
    descriptionHi: 'मकान निर्माण ठेकेदार, लेबर रेट ठेका, सामग्री सहित संपूर्ण निर्माण ठेका',
    icon: 'ShieldCheck',
    isProvider: true,
    isHiring: true,
    defaultRateUnit: 'PER_SQ_FT',
    suggestedMinRate: 180,
    suggestedMaxRate: 1800,
    typicalSkills: [
      { id: 'labour_contract_construction', nameEn: 'Labour Rate House Construction', nameHi: 'विद लेबर मकान निर्माण ठेका', defaultUnit: 'PER_SQ_FT' },
      { id: 'material_with_labour', nameEn: 'Turnkey Material + Labour Construction', nameHi: 'सामग्री सहित संपूर्ण निर्माण ठेका', defaultUnit: 'PER_SQ_FT' },
      { id: 'renovation_contract', nameEn: 'Complete Home Renovation Contract', nameHi: 'घर नवीनीकरण (रेनोवेशन) ठेका', defaultUnit: 'PER_PROJECT' }
    ]
  },
  CONSTRUCTION_CO: {
    code: 'CONSTRUCTION_CO',
    category: 'CONTRACTING',
    nameEn: 'Construction Company',
    nameHi: 'निर्माण कंपनी',
    descriptionEn: 'Commercial buildings, luxury villas, industrial sheds, large projects',
    descriptionHi: 'कमर्शियल इमारतें, लग्जरी विला, औद्योगिक शेड व बड़े प्रोजेक्ट्स',
    icon: 'Building2',
    isProvider: true,
    isHiring: true,
    defaultRateUnit: 'PER_PROJECT',
    suggestedMinRate: 500000,
    suggestedMaxRate: 50000000,
    typicalSkills: [
      { id: 'residential_complex', nameEn: 'Multi-Story Residential Complex', nameHi: 'बहुमंजिला आवासीय निर्माण', defaultUnit: 'PER_PROJECT' },
      { id: 'commercial_complex', nameEn: 'Commercial Mall & Office Building', nameHi: 'व्यावसायिक परिसर निर्माण', defaultUnit: 'PER_PROJECT' }
    ]
  },
  MATERIAL_SUPPLIER: {
    code: 'MATERIAL_SUPPLIER',
    category: 'MATERIAL_SUPPLY',
    nameEn: 'Material Supplier',
    nameHi: 'सामग्री सप्लायर',
    descriptionEn: 'Cement, sand/badarpur, aggregate/rori, bricks, TMT steel, tiles, paint',
    descriptionHi: 'सीमेंट, बदरपुर/रेत, रोड़ी, ईंटें, टीएमटी सरिया, टाइल, पेंट व हार्डवेयर',
    icon: 'Truck',
    isProvider: true,
    isHiring: false,
    defaultRateUnit: 'PER_PIECE',
    suggestedMinRate: 1,
    suggestedMaxRate: 100000,
    typicalSkills: [
      { id: 'building_raw_materials', nameEn: 'Cement, Sand, Aggregate & Bricks', nameHi: 'सीमेंट, बदरपुर, रोड़ी व ईंट', defaultUnit: 'PER_PIECE' },
      { id: 'steel_hardware_supply', nameEn: 'TMT Rebar & Structural Steel', nameHi: 'टीएमटी सरिया व स्ट्रक्चरल स्टील', defaultUnit: 'PER_PIECE' },
      { id: 'tiles_sanitary_store', nameEn: 'Tiles, Marbles & Sanitary Showroom', nameHi: 'टाइल्स, मार्बल व सेनेटरी स्टोर', defaultUnit: 'PER_PIECE' }
    ]
  },
  CUSTOMER: {
    code: 'CUSTOMER',
    category: 'CONSUMER_SERVICES',
    nameEn: 'Customer / Homeowner',
    nameHi: 'ग्राहक / मकान मालिक',
    descriptionEn: 'Looking to build, renovate, or hire skilled tradespersons and labourers',
    descriptionHi: 'घर बनवाने, मरम्मत कराने या कारीगर व मजदूर किराए पर लेने हेतु',
    icon: 'UserCheck',
    isProvider: false,
    isHiring: true,
    typicalSkills: []
  },
  OTHER_PRO: {
    code: 'OTHER_PRO',
    category: 'ENGINEERING_ARCHITECTURE',
    nameEn: 'Other Professionals',
    nameHi: 'अन्य पेशेवर',
    descriptionEn: 'Vastu experts, land surveyors, soil test engineers, waterproofing specialists',
    descriptionHi: 'वास्तु विशेषज्ञ, भूमि सर्वेयर, मिट्टी जांच इंजीनियर, वॉटरप्रूफिंग विशेषज्ञ',
    icon: 'HelpCircle',
    isProvider: true,
    isHiring: false,
    defaultRateUnit: 'PER_VISIT',
    suggestedMinRate: 1000,
    suggestedMaxRate: 10000,
    typicalSkills: [
      { id: 'vastu_consultation', nameEn: 'Vastu Shastra Consultation', nameHi: 'वास्तु परामर्श', defaultUnit: 'PER_VISIT' },
      { id: 'soil_testing_lab', nameEn: 'Geotechnical Soil Testing', nameHi: 'जमीन की मिट्टी जांच', defaultUnit: 'PER_PROJECT' },
      { id: 'waterproofing_pro', nameEn: 'Roof & Basement Waterproofing', nameHi: 'छत व बेसमेंट वॉटरप्रूफिंग', defaultUnit: 'PER_SQ_FT' }
    ]
  },
  ADMIN: {
    code: 'ADMIN',
    category: 'CONSUMER_SERVICES',
    nameEn: 'Super Admin / Platform Owner',
    nameHi: 'सुपर एडमिन / प्लेटफॉर्म ओनर',
    descriptionEn: 'Platform administrator with full control over verification, disputes, and settings',
    descriptionHi: 'सत्यापन, विवाद समाधान व सेटिंग्स पर पूर्ण नियंत्रण वाला मुख्य एडमिनिस्ट्रेटर',
    icon: 'ShieldCheck',
    isProvider: false,
    isHiring: false,
    typicalSkills: []
  }
};

export const ROLE_LIST = Object.values(MASTER_ROLES);
export const PROVIDER_ROLES = ROLE_LIST.filter(r => r.isProvider);
export const HIRING_ROLES = ROLE_LIST.filter(r => r.isHiring);
