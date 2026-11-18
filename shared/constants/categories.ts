/**
 * SMART KAAM - Initial Master Dynamic Categories & Standard Rate Units
 */

import { DynamicCategory, RateUnitDefinition } from '../types/skills';

export const MASTER_RATE_UNITS: RateUnitDefinition[] = [
  {
    code: 'PER_DAY',
    labelEn: 'Per Day (Daily Wage)',
    labelHi: 'प्रति दिन (दहाड़ी)',
    symbol: '₹/day',
    descriptionEn: 'Standard 8-hour daily wage rate',
    descriptionHi: 'मानक ८ घंटे का दैनिक मजदूरी दर'
  },
  {
    code: 'PER_HOUR',
    labelEn: 'Per Hour',
    labelHi: 'प्रति घंटा',
    symbol: '₹/hr',
    descriptionEn: 'Hourly wage rate for flexible tasks',
    descriptionHi: 'लचीले कार्यों के लिए प्रति घंटा दर'
  },
  {
    code: 'PER_SQ_FT',
    labelEn: 'Per Square Foot',
    labelHi: 'प्रति वर्ग फुट (Sq Ft)',
    symbol: '₹/sq ft',
    descriptionEn: 'Surface area rate for plaster, paint, tiles, flooring',
    descriptionHi: 'प्लास्टर, पेंट, टाइल्स, फर्श हेतु क्षेत्रफल दर'
  },
  {
    code: 'PER_SQ_MTR',
    labelEn: 'Per Square Meter',
    labelHi: 'प्रति वर्ग मीटर (Sq Mtr)',
    symbol: '₹/sq m',
    descriptionEn: 'Metric surface measurement rate',
    descriptionHi: 'मीट्रिक क्षेत्रफल नाप दर'
  },
  {
    code: 'PER_RUNNING_FT',
    labelEn: 'Per Running Foot',
    labelHi: 'प्रति रनिंग फुट',
    symbol: '₹/Rft',
    descriptionEn: 'Linear length rate for pipes, railings, boundary walls',
    descriptionHi: 'पाइप, रेलिंग, दीवार की लंबाई हेतु दर'
  },
  {
    code: 'PER_PIECE',
    labelEn: 'Per Piece / Item',
    labelHi: 'प्रति नग / पीस',
    symbol: '₹/pc',
    descriptionEn: 'Unit rate for door fitting, sanitary item, switchboard',
    descriptionHi: 'दरवाजा, स्विच बोर्ड, नल आदि प्रति नग दर'
  },
  {
    code: 'PER_ROOM',
    labelEn: 'Per Room',
    labelHi: 'प्रति कमरा',
    symbol: '₹/room',
    descriptionEn: 'Fixed rate per individual room',
    descriptionHi: 'प्रत्येक कमरे के अनुसार तय दर'
  },
  {
    code: 'PER_VISIT',
    labelEn: 'Per Visit / Inspection',
    labelHi: 'प्रति विजिट / निरीक्षण',
    symbol: '₹/visit',
    descriptionEn: 'Call-out or site inspection visit fee',
    descriptionHi: 'साइट विजिट या समस्या जांच शुल्क'
  },
  {
    code: 'PER_PROJECT',
    labelEn: 'Per Project (Contract)',
    labelHi: 'प्रति प्रोजेक्ट (ठेका)',
    symbol: '₹/project',
    descriptionEn: 'Turnkey contract or complete milestone amount',
    descriptionHi: 'संपूर्ण कार्य का एकमुश्त ठेका दर'
  },
  {
    code: 'CUSTOM_UNIT',
    labelEn: 'Custom Unit',
    labelHi: 'अन्य कस्टम इकाई',
    symbol: '₹/unit',
    descriptionEn: 'Custom measured unit agreed mutually',
    descriptionHi: 'आपसी सहमति से तय अन्य इकाई'
  }
];

export const INITIAL_DYNAMIC_CATEGORIES: DynamicCategory[] = [
  {
    id: 'masonry',
    nameEn: 'Masonry & Construction',
    nameHi: 'राज मिस्त्री व निर्माण',
    descriptionEn: 'Brick walls, plastering, foundation, concrete casting, boundary walls',
    descriptionHi: 'ईंट की चुनाई, सीमेंट प्लास्टर, नींव, लेंटर ढलाई, चारदीवारी',
    icon: 'Hammer',
    displayOrder: 1,
    isActive: true,
    skills: [
      {
        id: 'brick_work',
        categoryId: 'masonry',
        nameEn: 'Brick Wall Construction',
        nameHi: 'ईंट चुनाई कार्य',
        defaultUnit: 'PER_DAY',
        allowedUnits: ['PER_DAY', 'PER_SQ_FT', 'PER_PIECE'],
        suggestedRateMin: 850,
        suggestedRateMax: 1100,
        isActive: true,
        isPopular: true
      },
      {
        id: 'plaster_work',
        categoryId: 'masonry',
        nameEn: 'Cement Plastering',
        nameHi: 'सीमेंट प्लास्टर',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT', 'PER_DAY'],
        suggestedRateMin: 20,
        suggestedRateMax: 35,
        isActive: true,
        isPopular: true
      },
      {
        id: 'slab_casting',
        categoryId: 'masonry',
        nameEn: 'RCC Slab Casting (Lanter)',
        nameHi: 'आरसीसी छत लेंटर ढलाई',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT', 'PER_DAY'],
        suggestedRateMin: 35,
        suggestedRateMax: 60,
        isActive: true
      },
      {
        id: 'boundary_wall',
        categoryId: 'masonry',
        nameEn: 'Boundary Wall Construction',
        nameHi: 'चारदीवारी निर्माण',
        defaultUnit: 'PER_RUNNING_FT',
        allowedUnits: ['PER_RUNNING_FT', 'PER_DAY'],
        suggestedRateMin: 90,
        suggestedRateMax: 160,
        isActive: true
      }
    ]
  },
  {
    id: 'labour',
    nameEn: 'Labour & Helpers',
    nameHi: 'मजदूर व निर्माण सहायक',
    descriptionEn: 'Daily wage helpers, loading/unloading, mortar mixing, earth excavation',
    descriptionHi: 'दैनिक मजदूर, सामान ढुलाई, मसाला मिलाना, खुदाई कार्य',
    icon: 'HardHat',
    displayOrder: 2,
    isActive: true,
    skills: [
      {
        id: 'general_helper',
        categoryId: 'labour',
        nameEn: 'General Construction Helper',
        nameHi: 'सामान्य निर्माण हेल्पर',
        defaultUnit: 'PER_DAY',
        allowedUnits: ['PER_DAY', 'PER_HOUR'],
        suggestedRateMin: 550,
        suggestedRateMax: 750,
        isActive: true,
        isPopular: true
      },
      {
        id: 'mortar_mixing',
        categoryId: 'labour',
        nameEn: 'Mortar & Concrete Mixing',
        nameHi: 'मसाला व कंक्रीट मिश्रण',
        defaultUnit: 'PER_DAY',
        allowedUnits: ['PER_DAY'],
        suggestedRateMin: 600,
        suggestedRateMax: 800,
        isActive: true
      },
      {
        id: 'loading_unloading',
        categoryId: 'labour',
        nameEn: 'Material Loading & Carrying',
        nameHi: 'सामग्री लोडिंग व ढुलाई',
        defaultUnit: 'PER_DAY',
        allowedUnits: ['PER_DAY', 'PER_PIECE'],
        suggestedRateMin: 600,
        suggestedRateMax: 800,
        isActive: true
      }
    ]
  },
  {
    id: 'tiling_marble',
    nameEn: 'Tiles & Marble Work',
    nameHi: 'टाइल व मार्बल कारीगर',
    descriptionEn: 'Floor tiles, kitchen granite counters, wall tiles, bathroom cladding',
    descriptionHi: 'फर्श की टाइलें, किचन ग्रेनाइट काउंटर, बाथरूम टाइल फिटिंग',
    icon: 'Layers',
    displayOrder: 3,
    isActive: true,
    skills: [
      {
        id: 'floor_tile_fitting',
        categoryId: 'tiling_marble',
        nameEn: 'Floor Tile Fitting',
        nameHi: 'फर्श टाइल लगाना',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT', 'PER_DAY'],
        suggestedRateMin: 28,
        suggestedRateMax: 45,
        isActive: true,
        isPopular: true
      },
      {
        id: 'granite_counter',
        categoryId: 'tiling_marble',
        nameEn: 'Kitchen Granite Slab Counter',
        nameHi: 'किचन ग्रेनाइट काउंटर स्लैब',
        defaultUnit: 'PER_RUNNING_FT',
        allowedUnits: ['PER_RUNNING_FT', 'PER_PIECE'],
        suggestedRateMin: 80,
        suggestedRateMax: 140,
        isActive: true,
        isPopular: true
      },
      {
        id: 'marble_polishing',
        categoryId: 'tiling_marble',
        nameEn: 'Marble Diamond Polish',
        nameHi: 'मार्बल डायमंड घिसाई व पॉलिश',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT', 'PER_DAY'],
        suggestedRateMin: 22,
        suggestedRateMax: 40,
        isActive: true
      }
    ]
  },
  {
    id: 'painting',
    nameEn: 'Painting & Putty',
    nameHi: 'पेंटर व पुट्टी कार्य',
    descriptionEn: 'Wall putty, primer, interior emulsion, exterior weathercoat, texture paint',
    descriptionHi: 'दीवार पुट्टी, प्राइमर, अंदरूनी पेंट, बाहरी वेदरकोट, टेक्सचर पेंट',
    icon: 'Paintbrush',
    displayOrder: 4,
    isActive: true,
    skills: [
      {
        id: 'wall_putty',
        categoryId: 'painting',
        nameEn: 'Wall Putty (Double Coat)',
        nameHi: 'दीवार पुट्टी (२ कोट)',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT', 'PER_DAY'],
        suggestedRateMin: 8,
        suggestedRateMax: 16,
        isActive: true,
        isPopular: true
      },
      {
        id: 'interior_painting',
        categoryId: 'painting',
        nameEn: 'Interior Emulsion Painting',
        nameHi: 'अंदरूनी दीवार पेंट',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT', 'PER_ROOM'],
        suggestedRateMin: 12,
        suggestedRateMax: 26,
        isActive: true,
        isPopular: true
      },
      {
        id: 'exterior_painting',
        categoryId: 'painting',
        nameEn: 'Exterior Weathercoat Painting',
        nameHi: 'बाहरी दीवार वेदरकोट पेंट',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT'],
        suggestedRateMin: 14,
        suggestedRateMax: 30,
        isActive: true
      }
    ]
  },
  {
    id: 'flooring',
    nameEn: 'Flooring (Wood, Vinyl, Epoxy)',
    nameHi: 'फ्लोरिंग (लकड़ी, विनाइल, एपॉक्सी)',
    descriptionEn: 'PVC flooring, wooden laminate, vinyl sheet, industrial epoxy coating',
    descriptionHi: 'पीवीसी फ्लोरिंग, वुडन लेमिनेट, विनाइल शीट, औद्योगिक एपॉक्सी',
    icon: 'Grid',
    displayOrder: 5,
    isActive: true,
    skills: [
      {
        id: 'pvc_flooring',
        categoryId: 'flooring',
        nameEn: 'PVC Flooring Installation',
        nameHi: 'पीवीसी फ्लोरिंग फिटिंग',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT', 'PER_ROOM'],
        suggestedRateMin: 18,
        suggestedRateMax: 35,
        isActive: true,
        isPopular: true
      },
      {
        id: 'wooden_flooring',
        categoryId: 'flooring',
        nameEn: 'Wooden Laminate Flooring',
        nameHi: 'वुडन लेमिनेट फ्लोरिंग',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT', 'PER_ROOM'],
        suggestedRateMin: 30,
        suggestedRateMax: 55,
        isActive: true,
        isPopular: true
      },
      {
        id: 'vinyl_flooring',
        categoryId: 'flooring',
        nameEn: 'Vinyl Sheet Flooring',
        nameHi: 'विनाइल शीट फ्लोरिंग',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT'],
        suggestedRateMin: 16,
        suggestedRateMax: 28,
        isActive: true
      },
      {
        id: 'epoxy_flooring',
        categoryId: 'flooring',
        nameEn: 'Epoxy Floor Coating',
        nameHi: 'एपॉक्सी फ्लोर कोटिंग',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT'],
        suggestedRateMin: 35,
        suggestedRateMax: 70,
        isActive: true
      }
    ]
  },
  {
    id: 'electrical',
    nameEn: 'Electrical Work',
    nameHi: 'इलेक्ट्रीशियन कार्य',
    descriptionEn: 'House wiring, conduit piping, MCB, inverter, lights & switchboards',
    descriptionHi: 'हाउस वायरिंग, झिरी व पाइप, एमसीबी, पंखे, इन्वर्टर, स्विच बोर्ड',
    icon: 'Zap',
    displayOrder: 6,
    isActive: true,
    skills: [
      {
        id: 'room_wiring',
        categoryId: 'electrical',
        nameEn: 'Complete Room Wiring',
        nameHi: 'पूरे कमरे की वायरिंग',
        defaultUnit: 'PER_ROOM',
        allowedUnits: ['PER_ROOM', 'PER_DAY'],
        suggestedRateMin: 1200,
        suggestedRateMax: 2200,
        isActive: true,
        isPopular: true
      },
      {
        id: 'conduit_piping',
        categoryId: 'electrical',
        nameEn: 'Wall Conduit & Piping',
        nameHi: 'दीवार में झिरी व पाइप बिछाना',
        defaultUnit: 'PER_RUNNING_FT',
        allowedUnits: ['PER_RUNNING_FT', 'PER_DAY'],
        suggestedRateMin: 15,
        suggestedRateMax: 28,
        isActive: true
      },
      {
        id: 'switchboard_fitting',
        categoryId: 'electrical',
        nameEn: 'Switchboard & Modular Switch Fitting',
        nameHi: 'मॉड्यूलर स्विच बोर्ड फिटिंग',
        defaultUnit: 'PER_PIECE',
        allowedUnits: ['PER_PIECE', 'PER_ROOM'],
        suggestedRateMin: 120,
        suggestedRateMax: 250,
        isActive: true
      }
    ]
  },
  {
    id: 'plumbing',
    nameEn: 'Plumbing & Sanitary',
    nameHi: 'प्लंबर व सेनेटरी कार्य',
    descriptionEn: 'Concealed CPVC/UPVC piping, bathroom sanitaryware, water tanks, motor pumps',
    descriptionHi: 'अंडरग्राउंड पाइप फिटिंग, बाथरूम सेनेटरी, पानी की टंकी, मोटर पंप',
    icon: 'Droplets',
    displayOrder: 7,
    isActive: true,
    skills: [
      {
        id: 'bathroom_plumbing',
        categoryId: 'plumbing',
        nameEn: 'Complete Bathroom Plumbing Fitting',
        nameHi: 'संपूर्ण बाथरूम प्लंबिंग फिटिंग',
        defaultUnit: 'PER_ROOM',
        allowedUnits: ['PER_ROOM', 'PER_DAY'],
        suggestedRateMin: 2500,
        suggestedRateMax: 4500,
        isActive: true,
        isPopular: true
      },
      {
        id: 'overhead_tank',
        categoryId: 'plumbing',
        nameEn: 'Overhead Water Tank Installation',
        nameHi: 'पानी की टंकी फिटिंग',
        defaultUnit: 'PER_PIECE',
        allowedUnits: ['PER_PIECE', 'PER_VISIT'],
        suggestedRateMin: 700,
        suggestedRateMax: 1500,
        isActive: true
      }
    ]
  },
  {
    id: 'false_ceiling_pop',
    nameEn: 'False Ceiling & POP',
    nameHi: 'फॉल्स सीलिंग व पीओपी',
    descriptionEn: 'Gypsum false ceiling, grid tiles, PVC ceiling, POP decorative punning',
    descriptionHi: 'जिप्सम फॉल्स सीलिंग, ग्रिड टाइल्स, पीवीसी पैनल, पीओपी डिजाइन पुताई',
    icon: 'Maximize',
    displayOrder: 8,
    isActive: true,
    skills: [
      {
        id: 'gypsum_ceiling',
        categoryId: 'false_ceiling_pop',
        nameEn: 'Gypsum Board False Ceiling',
        nameHi: 'जिप्सम बोर्ड फॉल्स सीलिंग',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT', 'PER_ROOM'],
        suggestedRateMin: 80,
        suggestedRateMax: 130,
        isActive: true,
        isPopular: true
      },
      {
        id: 'pop_punning',
        categoryId: 'false_ceiling_pop',
        nameEn: 'Wall POP Punning',
        nameHi: 'दीवार पीओपी पुताई',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT'],
        suggestedRateMin: 18,
        suggestedRateMax: 32,
        isActive: true
      }
    ]
  },
  {
    id: 'carpenter',
    nameEn: 'Carpenter & Woodwork',
    nameHi: 'बढ़ई व लकड़ी कार्य',
    descriptionEn: 'Doors, windows, modular kitchen, furniture, wooden partitions, locks',
    descriptionHi: 'दरवाजे, खिड़कियां, मॉड्युलर किचन, लकड़ी फर्नीचर व ताला फिटिंग',
    icon: 'Wrench',
    displayOrder: 9,
    isActive: true,
    skills: [
      {
        id: 'door_window_frame',
        categoryId: 'carpenter',
        nameEn: 'Door & Window Chaukhat Fitting',
        nameHi: 'दरवाजा व खिड़की चौखट फिटिंग',
        defaultUnit: 'PER_PIECE',
        allowedUnits: ['PER_PIECE', 'PER_DAY'],
        suggestedRateMin: 450,
        suggestedRateMax: 900,
        isActive: true,
        isPopular: true
      },
      {
        id: 'modular_kitchen',
        categoryId: 'carpenter',
        nameEn: 'Modular Kitchen Cabinet Installation',
        nameHi: 'मॉड्यूलर किचन कैबिनेट फिटिंग',
        defaultUnit: 'PER_RUNNING_FT',
        allowedUnits: ['PER_RUNNING_FT', 'PER_PROJECT'],
        suggestedRateMin: 1200,
        suggestedRateMax: 2200,
        isActive: true
      }
    ]
  },
  {
    id: 'welder_fabricator',
    nameEn: 'Welder & Fabrication',
    nameHi: 'वेल्डर व मेटल फैब्रिकेशन',
    descriptionEn: 'Iron gates, stainless steel railings, tin sheds, metal staircases',
    descriptionHi: 'लोहे के मुख्य गेट, एसएस रेलिंग, टिन शेड, खिड़की ग्रिल व वेल्डिंग',
    icon: 'Flame',
    displayOrder: 10,
    isActive: true,
    skills: [
      {
        id: 'gate_grill_welding',
        categoryId: 'welder_fabricator',
        nameEn: 'Main Gate & Window Grill Fabrication',
        nameHi: 'मुख्य गेट व ग्रिल वेल्डिंग कार्य',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT', 'PER_DAY'],
        suggestedRateMin: 140,
        suggestedRateMax: 280,
        isActive: true,
        isPopular: true
      },
      {
        id: 'ss_railing',
        categoryId: 'welder_fabricator',
        nameEn: 'SS 304 Staircase Railing',
        nameHi: 'एसएस 304 सीढ़ी रेलिंग',
        defaultUnit: 'PER_RUNNING_FT',
        allowedUnits: ['PER_RUNNING_FT'],
        suggestedRateMin: 350,
        suggestedRateMax: 650,
        isActive: true
      }
    ]
  },
  {
    id: 'ac_technician',
    nameEn: 'AC & Refrigeration',
    nameHi: 'एसी व रेफ्रिजरेशन',
    descriptionEn: 'Split/Window AC installation, copper piping, gas filling, repair',
    descriptionHi: 'स्प्लिट/विंडो एसी इंस्टॉलेशन, कॉपर पाइपिंग, गैस रीफिलिंग व सर्विस',
    icon: 'Wind',
    displayOrder: 11,
    isActive: true,
    skills: [
      {
        id: 'ac_installation',
        categoryId: 'ac_technician',
        nameEn: 'Split AC Installation & Core Cutting',
        nameHi: 'स्प्लिट एसी फिटिंग व दीवार कोर कटिंग',
        defaultUnit: 'PER_PIECE',
        allowedUnits: ['PER_PIECE', 'PER_VISIT'],
        suggestedRateMin: 1200,
        suggestedRateMax: 1800,
        isActive: true,
        isPopular: true
      },
      {
        id: 'ac_gas_filling',
        categoryId: 'ac_technician',
        nameEn: 'AC Refrigerant Gas Charging',
        nameHi: 'एसी गैस रीफिलिंग',
        defaultUnit: 'PER_PIECE',
        allowedUnits: ['PER_PIECE'],
        suggestedRateMin: 1800,
        suggestedRateMax: 2600,
        isActive: true
      }
    ]
  },
  {
    id: 'civil_engineer',
    nameEn: 'Civil Engineer',
    nameHi: 'सिविल इंजीनियर',
    descriptionEn: 'Site planning, quality check, structural supervision, BOQ estimation',
    descriptionHi: 'साइट प्लानिंग, निर्माण गुणवत्ता जांच, सुपरविजन व लागत आंकलन',
    icon: 'Compass',
    displayOrder: 12,
    isActive: true,
    skills: [
      {
        id: 'site_supervision_visit',
        categoryId: 'civil_engineer',
        nameEn: 'Site Inspection & Quality Audit Visit',
        nameHi: 'साइट निरीक्षण व गुणवत्ता जांच विजिट',
        defaultUnit: 'PER_VISIT',
        allowedUnits: ['PER_VISIT', 'PER_DAY'],
        suggestedRateMin: 1500,
        suggestedRateMax: 3500,
        isActive: true,
        isPopular: true
      },
      {
        id: 'boq_drawing_prep',
        categoryId: 'civil_engineer',
        nameEn: 'House BOQ & Estimation Preparation',
        nameHi: 'मकान BOQ व संपूर्ण लागत आंकलन',
        defaultUnit: 'PER_PROJECT',
        allowedUnits: ['PER_PROJECT', 'PER_SQ_FT'],
        suggestedRateMin: 5000,
        suggestedRateMax: 25000,
        isActive: true
      }
    ]
  },
  {
    id: 'architect',
    nameEn: 'Architect & 3D Plans',
    nameHi: 'आर्किटेक्ट व 3D नक्शा',
    descriptionEn: '2D Floor plans, 3D front elevation, municipal map approval, vastu layout',
    descriptionHi: 'मकान का 2D नक्शा, 3D फ्रंट एलिवेशन, नगर निगम नक्शा पास व वास्तु',
    icon: 'Layers',
    displayOrder: 13,
    isActive: true,
    skills: [
      {
        id: 'floor_plan_2d',
        categoryId: 'architect',
        nameEn: 'Complete 2D Architectural Floor Plan',
        nameHi: 'संपूर्ण 2D आर्किटेक्चरल फ्लोर प्लान',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT', 'PER_PROJECT'],
        suggestedRateMin: 15,
        suggestedRateMax: 35,
        isActive: true,
        isPopular: true
      },
      {
        id: 'elevation_3d',
        categoryId: 'architect',
        nameEn: 'Photorealistic 3D Front Elevation',
        nameHi: '3D आधुनिक फ्रंट एलिवेशन डिजाइन',
        defaultUnit: 'PER_PROJECT',
        allowedUnits: ['PER_PROJECT'],
        suggestedRateMin: 4000,
        suggestedRateMax: 12000,
        isActive: true
      }
    ]
  },
  {
    id: 'interior_designer',
    nameEn: 'Interior Designer',
    nameHi: 'इंटीरियर डिज़ाइनर',
    descriptionEn: 'Modern luxury home interiors, lighting design, 3D walkthrough, false ceiling design',
    descriptionHi: 'आधुनिक लक्जरी होम इंटीरियर, लाइटिंग डिजाइन व 3D वॉकथ्रू',
    icon: 'Sparkles',
    displayOrder: 14,
    isActive: true,
    skills: [
      {
        id: 'interior_concept_3d',
        categoryId: 'interior_designer',
        nameEn: '3D Room Interior Rendering & Moodboard',
        nameHi: '3D रूम इंटीरियर रेंडरिंग व डिजाइन',
        defaultUnit: 'PER_ROOM',
        allowedUnits: ['PER_ROOM', 'PER_SQ_FT'],
        suggestedRateMin: 3500,
        suggestedRateMax: 8000,
        isActive: true,
        isPopular: true
      }
    ]
  },
  {
    id: 'structural_eng',
    nameEn: 'Structural Engineer',
    nameHi: 'स्ट्रक्चरल इंजीनियर',
    descriptionEn: 'Earthquake-resistant design, column/beam reinforcement drawings, stability certificates',
    descriptionHi: 'भूकंपरोधी डिजाइन, कॉलम/बीम सरिया ड्राइंग व स्टेबिलिटी प्रमाणपत्र',
    icon: 'ShieldCheck',
    displayOrder: 15,
    isActive: true,
    skills: [
      {
        id: 'structural_drawing',
        categoryId: 'structural_eng',
        nameEn: 'RCC Foundation, Column & Beam Structural Drawings',
        nameHi: 'आरसीसी नींव, कॉलम व बीम स्ट्रक्चरल ड्राइंग',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT', 'PER_PROJECT'],
        suggestedRateMin: 8,
        suggestedRateMax: 20,
        isActive: true
      }
    ]
  },
  {
    id: 'site_supervisor',
    nameEn: 'Site Supervisor',
    nameHi: 'साइट सुपरवाइजर',
    descriptionEn: 'Full-time construction site supervisor, labour tracking, raw material management',
    descriptionHi: 'निर्माण साइट निगरानी, दैनिक मजदूर हाजिरी व सामग्री रखरखाव',
    icon: 'UserCheck',
    displayOrder: 16,
    isActive: true,
    skills: [
      {
        id: 'daily_site_supervision',
        categoryId: 'site_supervisor',
        nameEn: 'Monthly Construction Site Supervision',
        nameHi: 'मासिक निर्माण साइट सुपरविजन',
        defaultUnit: 'PER_DAY',
        allowedUnits: ['PER_DAY', 'PER_PROJECT'],
        suggestedRateMin: 900,
        suggestedRateMax: 1500,
        isActive: true,
        isPopular: true
      }
    ]
  },
  {
    id: 'contractor',
    nameEn: 'Building Contractor',
    nameHi: 'भवन निर्माण ठेकेदार',
    descriptionEn: 'With labour & with material house construction contractor, turnkey execution',
    descriptionHi: 'विद लेबर व विद मटेरियल मकान निर्माण ठेकेदार, संपूर्ण प्रोजेक्ट ठेका',
    icon: 'Building',
    displayOrder: 17,
    isActive: true,
    skills: [
      {
        id: 'labour_rate_construction',
        categoryId: 'contractor',
        nameEn: 'Labour Rate Residential Construction',
        nameHi: 'विद लेबर मकान निर्माण ठेका',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT', 'PER_PROJECT'],
        suggestedRateMin: 220,
        suggestedRateMax: 320,
        isActive: true,
        isPopular: true
      },
      {
        id: 'turnkey_with_material',
        categoryId: 'contractor',
        nameEn: 'Turnkey Material + Labour Construction',
        nameHi: 'मटेरियल सहित संपूर्ण निर्माण ठेका',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT', 'PER_PROJECT'],
        suggestedRateMin: 1600,
        suggestedRateMax: 2400,
        isActive: true
      }
    ]
  },
  {
    id: 'construction_co',
    nameEn: 'Construction Company',
    nameHi: 'निर्माण कंपनी',
    descriptionEn: 'Commercial complexes, multi-story buildings, industrial factory sheds',
    descriptionHi: 'कमर्शियल इमारतें, बहुमंजिला सोसाइटी व औद्योगिक शेड निर्माण',
    icon: 'Building2',
    displayOrder: 18,
    isActive: true,
    skills: [
      {
        id: 'commercial_turnkey',
        categoryId: 'construction_co',
        nameEn: 'Large Turnkey Project Execution',
        nameHi: 'बड़े कमर्शियल व बहुमंजिला प्रोजेक्ट',
        defaultUnit: 'PER_PROJECT',
        allowedUnits: ['PER_PROJECT'],
        suggestedRateMin: 500000,
        suggestedRateMax: 10000000,
        isActive: true
      }
    ]
  },
  {
    id: 'material_supplier',
    nameEn: 'Material Supplier',
    nameHi: 'सामग्री सप्लायर',
    descriptionEn: 'Cement, sand, aggregate, TMT steel rebar, red clay bricks, AAC blocks',
    descriptionHi: 'सीमेंट, बदरपुर, रोड़ी, टीएमटी सरिया, लाल ईंटें व एएसी ब्लॉक्स सप्लायर',
    icon: 'Truck',
    displayOrder: 19,
    isActive: true,
    skills: [
      {
        id: 'bulk_cement_sand',
        categoryId: 'material_supplier',
        nameEn: 'Cement, Sand & Rori Truck Delivery',
        nameHi: 'सीमेंट, बदरपुर व रोड़ी डंपर डिलीवरी',
        defaultUnit: 'PER_PIECE',
        allowedUnits: ['PER_PIECE', 'CUSTOM_UNIT'],
        suggestedRateMin: 350,
        suggestedRateMax: 15000,
        isActive: true,
        isPopular: true
      }
    ]
  },
  {
    id: 'other_pro',
    nameEn: 'Other Professionals',
    nameHi: 'अन्य पेशेवर (वास्तु व जांच)',
    descriptionEn: 'Vastu experts, land surveyors, soil testing laboratories, waterproofing specialists',
    descriptionHi: 'वास्तु विशेषज्ञ, भूमि सर्वेयर, मिट्टी जांच लैब व वाटरप्रूफिंग',
    icon: 'HelpCircle',
    displayOrder: 20,
    isActive: true,
    skills: [
      {
        id: 'vastu_site_audit',
        categoryId: 'other_pro',
        nameEn: 'Vastu Shastra Site Inspection',
        nameHi: 'वास्तु शास्त्र साइट निरीक्षण',
        defaultUnit: 'PER_VISIT',
        allowedUnits: ['PER_VISIT'],
        suggestedRateMin: 2100,
        suggestedRateMax: 5100,
        isActive: true
      },
      {
        id: 'roof_waterproofing',
        categoryId: 'other_pro',
        nameEn: 'Chemical Roof Waterproofing Coating',
        nameHi: 'छत केमिकल वाटरप्रूफिंग कोटिंग',
        defaultUnit: 'PER_SQ_FT',
        allowedUnits: ['PER_SQ_FT'],
        suggestedRateMin: 28,
        suggestedRateMax: 55,
        isActive: true,
        isPopular: true
      }
    ]
  },
  {
    id: 'jcb_crane',
    nameEn: 'JCB & Crane Operators',
    nameHi: 'जेसीबी व क्रेन ऑपरेटर',
    descriptionEn: 'Excavation, earth moving, basement digging, heavy material crane lifting',
    descriptionHi: 'नींव खुदाई, मिट्टी भराई, बेसमेंट डिगिंग व क्रेन द्वारा भारी लिफ्टिंग',
    icon: 'Truck',
    displayOrder: 21,
    isActive: true,
    skills: [
      {
        id: 'jcb_earthmoving',
        categoryId: 'jcb_crane',
        nameEn: 'JCB Excavator & Earth Moving Hire',
        nameHi: 'जेसीबी खुदाई व मिट्टी भराई कार्य',
        defaultUnit: 'PER_HOUR',
        allowedUnits: ['PER_HOUR', 'PER_DAY'],
        suggestedRateMin: 900,
        suggestedRateMax: 1400,
        isActive: true,
        isPopular: true
      }
    ]
  },
  {
    id: 'driver_transport',
    nameEn: 'Driver & Transporter',
    nameHi: 'ड्राइवर व ट्रांसपोर्टर',
    descriptionEn: 'Tipper truck, tractor trolley, tempo/pickup for construction material transit',
    descriptionHi: 'टिपर ट्रक, ट्रैक्टर-ट्रॉली, छोटा हाथी/पिकअप निर्माण सामग्री ढुलाई',
    icon: 'Truck',
    displayOrder: 22,
    isActive: true,
    skills: [
      {
        id: 'material_transport_trip',
        categoryId: 'driver_transport',
        nameEn: 'Pickup & Tractor Trolley Transit Trip',
        nameHi: 'पिकअप व ट्रैक्टर-ट्रॉली माल ढुलाई ट्रिप',
        defaultUnit: 'PER_VISIT',
        allowedUnits: ['PER_VISIT', 'PER_DAY'],
        suggestedRateMin: 600,
        suggestedRateMax: 2000,
        isActive: true,
        isPopular: true
      }
    ]
  }
];

