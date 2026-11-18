/**
 * SMART KAAM 2.0 - Master 16 National Employment & Labour Categories Seed Data
 * Rural Labour Bazar LLP
 * Initial launch: Faridabad, Haryana (Expanding Pan-India)
 */

import { NationalCategory } from '../types/nationalCategories';

export const MASTER_NATIONAL_CATEGORIES: NationalCategory[] = [
  {
    id: 'agriculture',
    code: 'AGRI',
    orderIndex: 1,
    nameHi: 'कृषि एवं फार्मिंग कार्य',
    nameEn: 'Agriculture & Farming',
    descriptionHi: 'खेत जुताई, कटाई, बुआई, सिंचाई, कीटनाशक छिड़काव, डेयरी व पशुपालन कार्य',
    descriptionEn: 'Field ploughing, harvesting, sowing, irrigation, pesticide spraying, dairy & livestock',
    icon: 'Wheat',
    colorScheme: 'from-amber-500 to-green-600',
    isActive: true,
    subTasks: [
      { id: 'agri_plough_tractor', nameHi: 'खेत की जुताई करना (ट्रैक्टर के साथ)', nameEn: 'Field Ploughing with Tractor', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_HOUR'], suggestedRateDailyMin: 800, suggestedRateDailyMax: 1500, isPopular: true },
      { id: 'agri_harvest_harvester', nameHi: 'फसल कटाई (हार्वेस्टर द्वारा)', nameEn: 'Crop Harvesting by Harvester', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_HOUR'], suggestedRateDailyMin: 1200, suggestedRateDailyMax: 2000 },
      { id: 'agri_harvest_manual', nameHi: 'फसल कटाई (हाथों से/मजदूरों द्वारा)', nameEn: 'Crop Harvesting (Manual Labour)', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 700, isPopular: true },
      { id: 'agri_sowing_manual', nameHi: 'फसल बुआई करना (हाथों से)', nameEn: 'Manual Crop Sowing', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 700 },
      { id: 'agri_sowing_machine', nameHi: 'फसल बुआई करना (मशीन द्वारा)', nameEn: 'Machine Crop Sowing', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_HOUR'], suggestedRateDailyMin: 900, suggestedRateDailyMax: 1400 },
      { id: 'agri_sugarcane_plant_cut', nameHi: 'गन्ने की फसल लगाना / काटना', nameEn: 'Sugarcane Planting / Cutting', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 750 },
      { id: 'agri_sugarcane_crush', nameHi: 'गन्ने की पिराई करना (कोल्हू/क्रशर)', nameEn: 'Sugarcane Crushing', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 850 },
      { id: 'agri_thresher_worker', nameHi: 'थ्रेसर पर काम करना', nameEn: 'Thresher Operation & Labour', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 800 },
      { id: 'agri_rice_mill_worker', nameHi: 'राइस मिल में काम करना', nameEn: 'Rice Mill Work & Processing', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 750 },
      { id: 'agri_pesticide_manual', nameHi: 'कीटनाशक का छिड़काव करना (हाथों से)', nameEn: 'Pesticide Spraying (Manual Pump)', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 850 },
      { id: 'agri_pesticide_drone', nameHi: 'कीटनाशक का छिड़काव करना (ड्रोन द्वारा)', nameEn: 'Drone-Assisted Pesticide Spraying', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_HOUR'], suggestedRateDailyMin: 1200, suggestedRateDailyMax: 2200 },
      { id: 'agri_soil_testing', nameHi: 'मिट्टी की गुणवत्ता जांचना व रिपोर्ट', nameEn: 'Soil Testing & Sampling', defaultUnit: 'PER_PIECE', allowedUnits: ['PER_PIECE', 'PER_VISIT'], suggestedRateDailyMin: 700, suggestedRateDailyMax: 1200 },
      { id: 'agri_irrigation_pump', nameHi: 'सिंचाई करना (मोटर पंप / नलकूप से)', nameEn: 'Irrigation via Motor Pump / Tube-well', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 750 },
      { id: 'agri_small_tractor', nameHi: 'छोटा ट्रैक्टर चलाना', nameEn: 'Small Tractor Driving', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 700, suggestedRateDailyMax: 950 },
      { id: 'agri_big_tractor', nameHi: 'बड़ा ट्रैक्टर चलाना', nameEn: 'Heavy Tractor Driving', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 800, suggestedRateDailyMax: 1200 },
      { id: 'agri_cattle_feed', nameHi: 'मवेशियों को चारा व देखभाल देना', nameEn: 'Cattle Feeding & Livestock Care', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 700 },
      { id: 'agri_farmhouse_cleaning', nameHi: 'फार्म हाउस की सफाई व रखरखाव', nameEn: 'Farm House Upkeep & Cleaning', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 650 },
      { id: 'agri_milking', nameHi: 'मवेशियों से दूध निकालना (ग्वाला)', nameEn: 'Cattle Milking & Dairy Care', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 900, isPopular: true }
    ]
  },
  {
    id: 'domestic',
    code: 'DOM',
    orderIndex: 2,
    nameHi: 'घरेलू कार्य एवं सेवाएं',
    nameEn: 'Domestic & Household Services',
    descriptionHi: 'झाड़ू-पोछा, बर्तन, कपड़े इस्त्री, रसोइया, नैनी, बुजुर्ग सहायता, बागवानी व सुरक्षा',
    descriptionEn: 'House cleaning, cooking, laundry, elder/child care, home gardening and domestic helpers',
    icon: 'Home',
    colorScheme: 'from-blue-500 to-indigo-600',
    isActive: true,
    subTasks: [
      { id: 'dom_cleaning_sweeping', nameHi: 'घर की झाड़ू-पोछा और सफाई करना', nameEn: 'House Sweeping, Mopping & Deep Cleaning', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_VISIT'], suggestedRateDailyMin: 450, suggestedRateDailyMax: 650, isPopular: true },
      { id: 'dom_dishwashing', nameHi: 'बर्तन धोना व किचन सफाई', nameEn: 'Utensil Washing & Kitchen Cleaning', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_VISIT'], suggestedRateDailyMin: 400, suggestedRateDailyMax: 600 },
      { id: 'dom_laundry_ironing', nameHi: 'कपड़े धोना और इस्त्री (प्रेस) करना', nameEn: 'Laundry Washing & Ironing', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_PIECE'], suggestedRateDailyMin: 450, suggestedRateDailyMax: 650 },
      { id: 'dom_cooking_cook', nameHi: 'घर का खाना बनाना (रसोइया / कुक)', nameEn: 'Home Cooking (Chef / Cook)', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_VISIT'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 950, isPopular: true },
      { id: 'dom_childcare_nanny', nameHi: 'बच्चों की देखभाल करना (नर्सरी मेड / नैनी)', nameEn: 'Child Care (Nanny / Babysitter)', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 900 },
      { id: 'dom_elderly_care', nameHi: 'बुजुर्गों की देखभाल और सहायता करना', nameEn: 'Elderly Care & Senior Assistance', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 650, suggestedRateDailyMax: 1000, isPopular: true },
      { id: 'dom_gardening', nameHi: 'घर के बगीचे की देखभाल और पौधों में पानी देना', nameEn: 'Home Gardening & Plant Maintenance', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_VISIT'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 750 },
      { id: 'dom_pet_walking', nameHi: 'पालतू कुत्तों/जानवरों को टहलाना और देखभाल', nameEn: 'Pet Walking & Animal Care', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_VISIT'], suggestedRateDailyMin: 400, suggestedRateDailyMax: 650 },
      { id: 'dom_home_security', nameHi: 'घर की सुरक्षा और चौकीदारी करना', nameEn: 'Home Security Guard / Watchman', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 800 },
      { id: 'dom_errands_shopping', nameHi: 'घर के छोटे-मोटे सामान की खरीदारी (बाजार सहायक)', nameEn: 'Grocery Errand & Market Helper', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_VISIT'], suggestedRateDailyMin: 450, suggestedRateDailyMax: 650 }
    ]
  },
  {
    id: 'forestry',
    code: 'FOREST',
    orderIndex: 3,
    nameHi: 'वानिकी एवं वन संरक्षण',
    nameEn: 'Forestry & Environmental Services',
    descriptionHi: 'पौधरोपण, पेड़ों की छंटाई, नर्सरी देखभाल, जंगल आग सुरक्षा, गश्त व ट्रेल्स सफाई',
    descriptionEn: 'Tree plantation, pruning, forest nursery, fire control, wildlife census & trail maintenance',
    icon: 'Trees',
    colorScheme: 'from-emerald-600 to-teal-700',
    isActive: true,
    subTasks: [
      { id: 'for_plantation', nameHi: 'नए पौधे लगाना और पौधरोपण करना', nameEn: 'Sapling Plantation & Afforestation', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_PIECE'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 700, isPopular: true },
      { id: 'for_tree_pruning', nameHi: 'जंगलों और रास्तों में पेड़ों की छंटाई करना', nameEn: 'Tree Pruning & Trimming', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 850 },
      { id: 'for_felled_wood', nameHi: 'सूखे या गिरे हुए पेड़ों की कटाई और लकड़ी संग्रह', nameEn: 'Felled/Dry Wood Cutting & Stacking', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 800 },
      { id: 'for_nursery_upkeep', nameHi: 'वन क्षेत्र में नर्सरी की देखभाल करना और पानी देना', nameEn: 'Forest Nursery Care & Watering', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 700 },
      { id: 'for_fire_prevention', nameHi: 'जंगल की आग से बचाव के लिए सुरक्षा कार्य', nameEn: 'Forest Fire Prevention & Line Clearance', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 900 },
      { id: 'for_wildlife_census', nameHi: 'जंगली जानवरों और पक्षियों की गणना में सहयोग', nameEn: 'Wildlife & Bird Census Assistance', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 650, suggestedRateDailyMax: 950 },
      { id: 'for_patrolling', nameHi: 'अवैध कटाई और शिकार रोकने हेतु गश्त (पेट्रोलिंग)', nameEn: 'Anti-Poaching & Forestry Patrolling', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 700, suggestedRateDailyMax: 1000 },
      { id: 'for_trail_cleaning', nameHi: 'वन विभाग के रास्तों और ट्रेल्स की सफाई करना', nameEn: 'Forest Trails & Path Maintenance', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 700 }
    ]
  },
  {
    id: 'industrial',
    code: 'IND',
    orderIndex: 4,
    nameHi: 'औद्योगिक एवं विनिर्माण कार्य',
    nameEn: 'Industrial & Manufacturing',
    descriptionHi: 'फैक्ट्री मशीन ऑपरेटर, लोडिंग/अनलोडिंग, असेंबली लाइन, वेल्डिंग, गोदाम इन्वेंट्री',
    descriptionEn: 'Machine operation, plant loading/unloading, assembly line, welding, warehouse handling',
    icon: 'Factory',
    colorScheme: 'from-orange-500 to-red-600',
    isActive: true,
    subTasks: [
      { id: 'ind_machine_operator', nameHi: 'कारखाने में मशीनें चलाना (मशीन ऑपरेटर)', nameEn: 'Factory Machine Operator', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_HOUR'], suggestedRateDailyMin: 700, suggestedRateDailyMax: 1100, isPopular: true },
      { id: 'ind_maintenance', nameHi: 'मशीनों की दैनिक देखरेख और रख-रखाव (मेंटेनेंस)', nameEn: 'Daily Machinery Maintenance', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 750, suggestedRateDailyMax: 1200 },
      { id: 'ind_loading_unloading', nameHi: 'कारखाने में कच्चे माल की लोडिंग और अनलोडिंग', nameEn: 'Raw Material Loading & Unloading', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 800, isPopular: true },
      { id: 'ind_assembly_line', nameHi: 'असेंबली लाइन पर सामान तैयार करना और पैक करना', nameEn: 'Assembly Line Production & Packaging', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 800 },
      { id: 'ind_quality_check', nameHi: 'उत्पाद की गुणवत्ता की जांच करना (क्वालिटी चेक)', nameEn: 'Quality Checking (QA/QC Helper)', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 650, suggestedRateDailyMax: 950 },
      { id: 'ind_warehouse_record', nameHi: 'गोदाम (वेयरहाउस) में सामान रिकॉर्ड व इन्वेंट्री', nameEn: 'Warehouse Inventory & Record Keeping', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 650, suggestedRateDailyMax: 950 },
      { id: 'ind_welding_fitting', nameHi: 'वेल्डिंग और फिटर का काम करना', nameEn: 'Industrial Welding & Fitting Work', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 800, suggestedRateDailyMax: 1200, isPopular: true },
      { id: 'ind_housekeeping', nameHi: 'कारखाने और गोदाम की साफ-सफाई करना', nameEn: 'Factory & Warehouse Industrial Cleaning', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 700 }
    ]
  },
  {
    id: 'office',
    code: 'OFFICE',
    orderIndex: 5,
    nameHi: 'कार्यालय कार्य एवं स्टाफ',
    nameEn: 'Office & Commercial Staff',
    descriptionHi: 'ऑफिस सफाई, फाइल मूवमेंट, पैंट्री, प्रिंटर/स्कैनर, बैंक काम, डेटा एंट्री, रिसेप्शन',
    descriptionEn: 'Office upkeep, file movement, pantry services, printing, bank errands, data entry, reception',
    icon: 'Briefcase',
    colorScheme: 'from-cyan-600 to-blue-700',
    isActive: true,
    subTasks: [
      { id: 'off_dusting_cleaning', nameHi: 'कार्यालय की साफ-सफाई और डस्टिंग करना', nameEn: 'Office Cleaning & Daily Dusting', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 700 },
      { id: 'off_boy_messenger', nameHi: 'फाइलें व दस्तावेज पहुंचाना (ऑफिस बॉय / मैसेंजर)', nameEn: 'Office Boy / Internal Messenger', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 750, isPopular: true },
      { id: 'off_pantry_service', nameHi: 'कर्मचारियों और मेहमानों को चाय/कॉफी/पानी सर्व करना', nameEn: 'Office Pantry & Beverage Attendant', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 700 },
      { id: 'off_print_scan', nameHi: 'फोटोकॉपी, प्रिंटर और स्कैनर चलाना', nameEn: 'Photocopy, Printing & Scanning Operator', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 800 },
      { id: 'off_bank_post_errands', nameHi: 'बैंक या पोस्ट ऑफिस से जुड़े जरूरी काम निपटाना', nameEn: 'Bank & Postal Official Errands', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 800 },
      { id: 'off_data_entry', nameHi: 'डेटा एंट्री और कंप्यूटर कार्यालयीन कार्य', nameEn: 'Computer Data Entry & Back Office', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 650, suggestedRateDailyMax: 1000, isPopular: true },
      { id: 'off_reception_visitor', nameHi: 'रिसेप्शन पर आगंतुकों का स्वागत व एंट्री रजिस्टर', nameEn: 'Front Desk Reception & Visitor Logging', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 700, suggestedRateDailyMax: 1100 },
      { id: 'off_equip_maintenance', nameHi: 'कार्यालय के उपकरणों (AC, कंप्यूटर, लाइट) की देखरेख', nameEn: 'Office Equipment Maintenance & Facility', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 700, suggestedRateDailyMax: 1050 }
    ]
  },
  {
    id: 'hilly_area',
    code: 'HILL',
    orderIndex: 6,
    nameHi: 'पर्वतीय एवं पहाड़ी क्षेत्र कार्य',
    nameEn: 'Hilly Area & Mountain Operations',
    descriptionHi: 'पहाड़ी रास्तों की मरम्मत, पोर्टर सामान ढुलाई, भूस्खलन मलबा हटाना, बर्फबारी सफाई, सेब बागान तुड़ाई',
    descriptionEn: 'Mountain trail upkeep, porter services, landslide clearance, snow removal, apple orchard work',
    icon: 'Mountain',
    colorScheme: 'from-teal-600 to-green-700',
    isActive: true,
    subTasks: [
      { id: 'hill_trail_repair', nameHi: 'पर्वतीय रास्तों और ट्रेकिंग ट्रेल्स की मरम्मत व सफाई', nameEn: 'Mountain Trail Repair & Pathway Cleaning', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 900 },
      { id: 'hill_porter_carrier', nameHi: 'भारी सामान या पर्यटकों का सामान पीठ/खच्चर से ढोना (पोर्टर)', nameEn: 'Mountain Porter & Load Carrying', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 700, suggestedRateDailyMax: 1200, isPopular: true },
      { id: 'hill_landslide_debris', nameHi: 'भूस्खलन (Landslide) के बाद रास्ते से मलबा हटाना', nameEn: 'Landslide Debris & Rock Clearance', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 650, suggestedRateDailyMax: 950 },
      { id: 'hill_snow_clearing', nameHi: 'ठंड के मौसम में बर्फबारी के दौरान रास्ते साफ करना', nameEn: 'Snow Clearing & Path Shovelling', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 700, suggestedRateDailyMax: 1100 },
      { id: 'hill_orchard_picking', nameHi: 'सेब या अन्य पहाड़ी फलों के बागानों में तुड़ाई व पैकिंग', nameEn: 'Orchard Fruit Harvesting & Wooden Box Packing', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 900, isPopular: true },
      { id: 'hill_campsite_tent', nameHi: 'पर्वतीय पर्यटन शिविरों (Campsites) में टेंट व व्यवस्था', nameEn: 'Camping Site Tent Pitching & Hospitality', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 950 },
      { id: 'hill_stream_water', nameHi: 'पहाड़ी नालों और झरनों के पास जल स्रोतों की मरम्मत', nameEn: 'Natural Stream & Spring Channel Upkeep', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 850 }
    ]
  },
  {
    id: 'ocean_marine',
    code: 'OCEAN',
    orderIndex: 7,
    nameHi: 'समुद्री एवं तटीय क्षेत्र कार्य',
    nameEn: 'Ocean Area & Marine Operations',
    descriptionHi: 'बंदरगाह माल अनलोडिंग, जहाज सफाई/पेंट, नौका नाविक सहायक, समुद्र तट सफाई, गोताखोर सहायक',
    descriptionEn: 'Port cargo handling, ship cleaning, deck helper, coastal beach cleaning, diver assistant',
    icon: 'Anchor',
    colorScheme: 'from-blue-600 to-indigo-800',
    isActive: true,
    subTasks: [
      { id: 'mar_port_cargo', nameHi: 'बंदरगाह (Port) पर जहाजों से माल लोडिंग व अनलोडिंग', nameEn: 'Port Cargo & Container Handling', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 700, suggestedRateDailyMax: 1100, isPopular: true },
      { id: 'mar_ship_painting', nameHi: 'समुद्री जहाजों व नौकाओं की साफ-सफाई और पेंटिंग', nameEn: 'Marine Vessel Cleaning & Anti-Corrosion Painting', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 750, suggestedRateDailyMax: 1200 },
      { id: 'mar_boat_assistant', nameHi: 'नाव या स्टीमर चलाने में नाविक की सहायता करना', nameEn: 'Boat / Steamer Deck Assistant', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 900 },
      { id: 'mar_ocean_netting', nameHi: 'मछली पकड़ने वाली नौकाओं पर जाल बिछाना और खींचना', nameEn: 'Marine Deep-Sea Net Casting & Pulling', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 650, suggestedRateDailyMax: 1000 },
      { id: 'mar_beach_cleaning', nameHi: 'समुद्री तटों (Beaches) की नियमित सफाई व स्वच्छता', nameEn: 'Coastal Beach Cleaning & Sanitization', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 700 },
      { id: 'mar_diver_assistant', nameHi: 'गोताखोर (Diver) की सहायता या समुद्री उपकरणों की देखरेख', nameEn: 'Diving Assistant & Marine Gear Handler', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 800, suggestedRateDailyMax: 1300 },
      { id: 'mar_warehouse_cargo', nameHi: 'बंदरगाह के गोदामों में कार्गो का रख-रखाव व टैगिंग', nameEn: 'Port Warehouse Cargo Storage & Logistics', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 650, suggestedRateDailyMax: 950 }
    ]
  },
  {
    id: 'fisheries',
    code: 'FISH',
    orderIndex: 8,
    nameHi: 'मत्स्य पालन एवं जलीय कृषि',
    nameEn: 'Fisheries & Aquaculture',
    descriptionHi: 'तालाबों में जाल डालना, चारा डालना, तालाब सफाई, मछली छंटाई/पैकिंग, झींगा पालन व नाव मरम्मत',
    descriptionEn: 'Pond netting, fish feeding, pond cleaning, sorting & ice packing, prawn culture, boat repair',
    icon: 'Fish',
    colorScheme: 'from-sky-500 to-blue-600',
    isActive: true,
    subTasks: [
      { id: 'fish_netting_harvest', nameHi: 'मछली पकड़ने के लिए तालाबों में जाल डालना व खींचना', nameEn: 'Fish Netting, Dragging & Pond Harvesting', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 850, isPopular: true },
      { id: 'fish_feeding', nameHi: 'मछलियों को नियमित रूप से दाना और चारा डालना', nameEn: 'Fish Feed Distribution & Monitoring', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 700 },
      { id: 'fish_pond_cleaning', nameHi: 'मछली पालन तालाबों की सफाई और जल स्तर निगरानी', nameEn: 'Fishery Pond Silt Removal & Water Level Upkeep', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 750 },
      { id: 'fish_sorting_ice_pack', nameHi: 'पकड़ी गई मछलियों की छंटाई, धुलाई और बर्फ में पैकिंग', nameEn: 'Fish Grading, Washing & Ice-Box Packing', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 800, isPopular: true },
      { id: 'fish_market_transit', nameHi: 'मछली बाजारों तक माल की ढुलाई और परिवहन सहायता', nameEn: 'Fish Market Loading & Transport Transit', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 850 },
      { id: 'fish_prawn_culture', nameHi: 'झींगा (Prawn) पालन या अन्य जलीय कृषि केंद्रों पर देखरेख', nameEn: 'Prawn & Shrimp Aquaculture Farm Management', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 650, suggestedRateDailyMax: 950 },
      { id: 'fish_net_boat_repair', nameHi: 'मछली पकड़ने वाली नौकाओं और जालों की सिलाई/मरम्मत', nameEn: 'Fishing Boat Woodwork & Net Mending', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 900 }
    ]
  },
  {
    id: 'construction',
    code: 'CONST',
    orderIndex: 9,
    nameHi: 'निर्माण कार्य एवं कुशल कारीगर',
    nameEn: 'Construction & Civil Trades',
    descriptionHi: 'ईंट/सीमेंट ढलाई, राजमिस्त्री, सरिया बाइंडिंग, शटरिंग, कंक्रीट मिक्सर, प्लास्टर, पुट्टी, पेंट, सुरक्षा',
    descriptionEn: 'Masonry, bar bending, shuttering, concrete pouring, plaster, paint, electrical, plumbing, carpentry',
    icon: 'HardHat',
    colorScheme: 'from-amber-600 to-yellow-500',
    isActive: true,
    subTasks: [
      { id: 'con_beldar_labour', nameHi: 'भवन निर्माण में ईंट, सीमेंट और मसाला ढोना (बेलदार/मजदूर)', nameEn: 'Construction Helper & Mortar Carrier (Beldar)', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 750, isPopular: true },
      { id: 'con_mason_helper', nameHi: 'राजमिस्त्री (Mason) के सहायक के रूप में काम करना', nameEn: 'Mason Assistant & Trowel Helper', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 800 },
      { id: 'con_raj_mistri', nameHi: 'दीवार या फर्श पर पक्का राजमिस्त्री का काम करना', nameEn: 'Skilled Mason (Raj Mistri) Brickwork & Plinth', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 850, suggestedRateDailyMax: 1150, isPopular: true },
      { id: 'con_bar_bending_shuttering', nameHi: 'सरिया बांधना (Bar Bending) और शटरिंग का काम', nameEn: 'Bar Bending & Shuttering Carpentry', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_SQ_FT'], suggestedRateDailyMin: 800, suggestedRateDailyMax: 1100, isPopular: true },
      { id: 'con_concrete_mixer', nameHi: 'कंक्रीट मिक्सर मशीन चलाना और छत ढलाई करना', nameEn: 'Concrete Mixer Operation & Slab Casting', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 700, suggestedRateDailyMax: 1000 },
      { id: 'con_plaster_putty', nameHi: 'प्लास्टर और पुट्टी का काम करना', nameEn: 'Wall Cement Plastering & Putty Finishing', defaultUnit: 'PER_SQ_FT', allowedUnits: ['PER_SQ_FT', 'PER_DAY'], suggestedRateDailyMin: 800, suggestedRateDailyMax: 1100, isPopular: true },
      { id: 'con_painting_decor', nameHi: 'दीवारों और दरवाजों-खिड़कियों पर पेंट करना', nameEn: 'Wall, Wood & Metal Painting', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_SQ_FT'], suggestedRateDailyMin: 750, suggestedRateDailyMax: 1050, isPopular: true },
      { id: 'con_site_safety_clean', nameHi: 'निर्माण स्थल (Site) पर सुरक्षा और साफ-सफाई देखरेख', nameEn: 'Construction Site Housekeeping & Safety Care', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 750 },
      { id: 'con_plumber_trade', nameHi: 'प्लंबिंग एवं पाइपलाइन कार्य', nameEn: 'Plumbing & Water Pipeline Fitting', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_VISIT'], suggestedRateDailyMin: 800, suggestedRateDailyMax: 1100, isPopular: true },
      { id: 'con_electrician_trade', nameHi: 'बिजली वायरिंग एवं फिटिंग', nameEn: 'Electrical House Wiring & Concealed Conduit', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_PIECE'], suggestedRateDailyMin: 800, suggestedRateDailyMax: 1100, isPopular: true },
      { id: 'con_tile_marble', nameHi: 'टाइल्स, मार्बल एवं ग्रेनाइट फिटिंग', nameEn: 'Tile, Marble & Granite Laying', defaultUnit: 'PER_SQ_FT', allowedUnits: ['PER_SQ_FT', 'PER_DAY'], suggestedRateDailyMin: 850, suggestedRateDailyMax: 1200 }
    ]
  },
  {
    id: 'security',
    code: 'SEC',
    orderIndex: 10,
    nameHi: 'सुरक्षा एवं गार्ड सेवाएं',
    nameEn: 'Security & Guard Services',
    descriptionHi: 'सोसाइटी गेट चौकीदारी, फैक्ट्री/मॉल सुरक्षा गार्ड, आगंतुक रजिस्टर, सीसीटीवी निगरानी, नाइट गश्त',
    descriptionEn: 'Gatekeeping, commercial/industrial guards, visitor register, CCTV surveillance, night patrolling',
    icon: 'Shield',
    colorScheme: 'from-slate-700 to-zinc-900',
    isActive: true,
    subTasks: [
      { id: 'sec_society_gate', nameHi: 'आवासीय सोसाइटी या अपार्टमेंट गेट पर चौकीदारी करना', nameEn: 'Residential Society Gatekeeper', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 800, isPopular: true },
      { id: 'sec_guard_commercial', nameHi: 'कारखानों, मॉल और कार्यालयों में सुरक्षा गार्ड ड्यूटी', nameEn: 'Factory, Mall & Corporate Security Guard', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 650, suggestedRateDailyMax: 900, isPopular: true },
      { id: 'sec_visitor_entry', nameHi: 'आगंतुकों (Visitors) के आने-जाने का रजिस्टर में रिकॉर्ड', nameEn: 'Visitor Log Register & Gate Entry Attendant', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 750 },
      { id: 'sec_cctv_monitoring', nameHi: 'सीसीटीवी कैमरों की लगातार निगरानी करना', nameEn: 'CCTV Control Room & Surveillance Monitoring', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 700, suggestedRateDailyMax: 1000, isPopular: true },
      { id: 'sec_night_patrol', nameHi: 'नाइट गश्त (रात की निगरानी) करना', nameEn: 'Night Patrolling Guard', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 650, suggestedRateDailyMax: 950 },
      { id: 'sec_parking_traffic', nameHi: 'वाहनों की पार्किंग और ट्रैफिक को नियंत्रित करना', nameEn: 'Parking Management & Traffic Marshaling', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 800 }
    ]
  },
  {
    id: 'software',
    code: 'IT',
    orderIndex: 11,
    nameHi: 'सॉफ्टवेयर, आईटी एवं कंप्यूटर',
    nameEn: 'Software, IT & Digital Services',
    descriptionHi: 'कोडिंग/प्रोग्रामिंग, टेस्टिंग/QA, डेटाबेस मैनेजमेंट, टेक सपोर्ट, यूआई/यूएक्स वेब डिजाइन, डेवऑप्स',
    descriptionEn: 'Coding/programming, software testing, database administration, tech support, UI/UX design, cloud/IT',
    icon: 'Code',
    colorScheme: 'from-violet-600 to-purple-700',
    isActive: true,
    subTasks: [
      { id: 'it_software_dev', nameHi: 'सॉफ्टवेयर कोडिंग और प्रोग्रामिंग करना (डेवलपर)', nameEn: 'Software Coding & Web App Development', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_HOUR'], suggestedRateDailyMin: 1500, suggestedRateDailyMax: 3500, isPopular: true },
      { id: 'it_qa_testing', nameHi: 'सॉफ्टवेयर में आने वाले बग्स को ढूंढना और ठीक करना (QA/Testing)', nameEn: 'Software QA, Bug Tracking & Testing', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 1200, suggestedRateDailyMax: 2500 },
      { id: 'it_database_admin', nameHi: 'डेटाबेस का प्रबंधन और बैकअप लेना (DBA)', nameEn: 'Database Administration & Cloud Backup', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 1400, suggestedRateDailyMax: 3000 },
      { id: 'it_tech_support', nameHi: 'तकनीकी सहायता और ग्राहकों की समस्याओं का समाधान (Tech Support)', nameEn: 'IT Tech Support & Hardware Trouble-shooting', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 800, suggestedRateDailyMax: 1500, isPopular: true },
      { id: 'it_uiux_web', nameHi: 'यूआई/यूएक्स डिजाइन (UI/UX) और वेबसाइट डिजाइनिंग', nameEn: 'UI/UX Design & Front-End Web Page Design', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 1200, suggestedRateDailyMax: 2500 },
      { id: 'it_devops_sysadmin', nameHi: 'क्लाउड सर्वर और आईटी इंफ्रास्ट्रक्चर देखरेख (Sys Admin)', nameEn: 'Cloud DevOps & System Administration', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 1600, suggestedRateDailyMax: 3500 }
    ]
  },
  {
    id: 'mechanic',
    code: 'MECH',
    orderIndex: 12,
    nameHi: 'मैकेनिक एवं उपकरण मरम्मत',
    nameEn: 'Mechanic & Appliance Repair',
    descriptionHi: 'बाइक/स्कूटर, कार/जीप, भारी ट्रक/बस, पंचर, एसी/फ्रिज/वाशिंग मशीन, मोटर/जनरेटर, डेंटिंग पेंटिंग',
    descriptionEn: 'Two-wheeler, four-wheeler, heavy truck mechanic, puncture, AC/fridge, motor/generator, denting & painting',
    icon: 'Wrench',
    colorScheme: 'from-red-600 to-amber-600',
    isActive: true,
    subTasks: [
      { id: 'mech_two_wheeler', nameHi: 'दोपहिया वाहन (मोटरसाइकिल/स्कूटर) मरम्मत व सर्विसिंग', nameEn: 'Two-Wheeler Motorcycle / Scooter Mechanic', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_VISIT'], suggestedRateDailyMin: 700, suggestedRateDailyMax: 1000, isPopular: true },
      { id: 'mech_four_wheeler', nameHi: 'चौपहिया वाहन (कार/जीप) इंजन और पार्ट्स ठीक करना', nameEn: 'Four-Wheeler Car & SUV Engine Mechanic', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_VISIT'], suggestedRateDailyMin: 900, suggestedRateDailyMax: 1400, isPopular: true },
      { id: 'mech_heavy_vehicle', nameHi: 'भारी वाहनों (ट्रक/बस/ट्रैक्टर) की मरम्मत करना', nameEn: 'Heavy Vehicle Commercial Truck & Bus Mechanic', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 1000, suggestedRateDailyMax: 1600 },
      { id: 'mech_puncture_tyre', nameHi: 'पंचर बनाना और ट्यूबलेस टायर ठीक करना', nameEn: 'Puncture & Tubeless Tyre Repair', defaultUnit: 'PER_PIECE', allowedUnits: ['PER_PIECE', 'PER_DAY'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 800 },
      { id: 'mech_appliances_ac_fridge', nameHi: 'एसी, फ्रिज और वाशिंग मशीन जैसे घरेलू उपकरणों की मरम्मत', nameEn: 'AC, Refrigerator & Washing Machine Technician', defaultUnit: 'PER_VISIT', allowedUnits: ['PER_VISIT', 'PER_DAY'], suggestedRateDailyMin: 800, suggestedRateDailyMax: 1200, isPopular: true },
      { id: 'mech_motor_generator', nameHi: 'बिजली के मोटर, जनरेटर और इनवर्टर की मरम्मत करना', nameEn: 'Electric Motor, Inverter & Generator Repair', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_VISIT'], suggestedRateDailyMin: 800, suggestedRateDailyMax: 1200 },
      { id: 'mech_denting_painting', nameHi: 'वाहनों की डेंटिंग और पेंटिंग का काम करना', nameEn: 'Automotive Denting & Spray Painting', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 850, suggestedRateDailyMax: 1300 }
    ]
  },
  {
    id: 'medical',
    code: 'MED',
    orderIndex: 13,
    nameHi: 'चिकित्सा एवं स्वास्थ्य सेवा',
    nameEn: 'Medical & Healthcare Support',
    descriptionHi: 'मरीज देखभाल, बीपी/शुगर जांच, मेडिकल स्टोर डिस्पेंसिंग, पैथोलॉजी सैंपल, अस्पताल सैनिटाइजेशन',
    descriptionEn: 'Patient care, vital check, pharmacy dispensing, pathology sample collection, clinic sanitization',
    icon: 'Stethoscope',
    colorScheme: 'from-rose-500 to-red-600',
    isActive: true,
    subTasks: [
      { id: 'med_patient_care', nameHi: 'अस्पताल या क्लीनिक में मरीजों की देखभाल (नर्सिंग अटेंडेंट)', nameEn: 'Patient Care & Nursing Attendant', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 700, suggestedRateDailyMax: 1100, isPopular: true },
      { id: 'med_vitals_check', nameHi: 'मरीजों के ब्लड प्रेशर, तापमान और शुगर की जांच करना', nameEn: 'Vital Signs, BP & Glucose Check Assistant', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_VISIT'], suggestedRateDailyMin: 650, suggestedRateDailyMax: 950 },
      { id: 'med_pharmacy_dispensing', nameHi: 'दवाइयों की दुकान (Medical Store) पर दवाइयां देना', nameEn: 'Pharmacy Store Counter & Medicine Dispenser', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 700, suggestedRateDailyMax: 1000 },
      { id: 'med_pathology_collector', nameHi: 'पैथोलॉजी लैब में खून और पेशाब के सैंपल एकत्र करना', nameEn: 'Pathology Lab Phlebotomist & Sample Collector', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_VISIT'], suggestedRateDailyMin: 750, suggestedRateDailyMax: 1100 },
      { id: 'med_sanitization_sterilize', nameHi: 'अस्पताल, एम्बुलेंस और उपकरणों की साफ-सफाई व सैनिटाइजेशन', nameEn: 'Hospital, Ambulance & Clinical Sanitization', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 800 },
      { id: 'med_emergency_stretcher', nameHi: 'आपातकालीन स्थिति (Emergency) में मरीजों को स्ट्रेचर सहायता', nameEn: 'Emergency Ward Boy & Stretcher Assistant', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 900 }
    ]
  },
  {
    id: 'driver_operator',
    code: 'DRV',
    orderIndex: 14,
    nameHi: 'चालक एवं मशीनरी ऑपरेटर',
    nameEn: 'Driver & Heavy Machinery Operator',
    descriptionHi: 'कार/टैक्सी, बस/वैन, ट्रक/डम्पर/ट्रेलर, जेसीबी/पोकलैंड/क्रेन, ऑटो/ई-रिक्शा, एम्बुलेंस चालक',
    descriptionEn: 'Car/taxi, school bus/van, heavy truck/tipper, JCB/crane operator, auto/e-rickshaw, ambulance driver',
    icon: 'Truck',
    colorScheme: 'from-blue-700 to-indigo-800',
    isActive: true,
    subTasks: [
      { id: 'drv_car_taxi', nameHi: 'कार, टैक्सी या कैब चलाना (पर्सनल / कमर्शियल)', nameEn: 'Car, Taxi & Cab Chauffeur', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 650, suggestedRateDailyMax: 950, isPopular: true },
      { id: 'drv_bus_school_van', nameHi: 'बस या स्कूल वैन चलाना (कमर्शियल ड्राइविंग)', nameEn: 'Bus & School Van Commercial Driver', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 750, suggestedRateDailyMax: 1100, isPopular: true },
      { id: 'drv_heavy_truck_tipper', nameHi: 'भारी वाहन जैसे ट्रक, डम्पर और ट्रेलर चलाना', nameEn: 'Heavy Commercial Truck, Dumper & Trailer Driver', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 900, suggestedRateDailyMax: 1400, isPopular: true },
      { id: 'drv_jcb_crane_operator', nameHi: 'जेसीबी (JCB), पोकलैंड और क्रेन मशीन चलाना', nameEn: 'JCB, Pocland & Heavy Crane Operator', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_HOUR'], suggestedRateDailyMin: 1000, suggestedRateDailyMax: 1600, isPopular: true },
      { id: 'drv_auto_erickshaw', nameHi: 'ऑटो-रिक्शा या ई-रिक्शा चलाना', nameEn: 'Auto-Rickshaw & E-Rickshaw Driver', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 800 },
      { id: 'drv_ambulance_emergency', nameHi: 'एम्बुलेंस या फायर ब्रिगेड वाहन चलाना', nameEn: 'Ambulance & Emergency Response Vehicle Driver', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 800, suggestedRateDailyMax: 1200 }
    ]
  },
  {
    id: 'artisan',
    code: 'ART',
    orderIndex: 15,
    nameHi: 'कारीगर, दस्तकार एवं हस्तशिल्प',
    nameEn: 'Artisan, Craft & Handmade Trades',
    descriptionHi: 'हस्तशिल्प/कालीन बुनाई, मिट्टी के बर्तन/मूर्तियां, आभूषण/नक्काशी, दर्जी/कढ़ाई, चमड़े का काम, खिलौने',
    descriptionEn: 'Handicraft, carpet weaving, pottery, jewellery carving, tailoring & embroidery, leathercraft',
    icon: 'Scissors',
    colorScheme: 'from-fuchsia-600 to-pink-700',
    isActive: true,
    subTasks: [
      { id: 'art_carpet_weaving', nameHi: 'हस्तशिल्प और कालीन बुनाई (Handicraft & Weaving)', nameEn: 'Handicraft & Carpet Hand Weaving', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_SQ_FT'], suggestedRateDailyMin: 650, suggestedRateDailyMax: 1000, isPopular: true },
      { id: 'art_pottery_sculpture', nameHi: 'मिट्टी के बर्तन और मूर्तियां बनाना (कुम्हार/मूर्तिकार)', nameEn: 'Pottery, Clay Modeling & Sculpture', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_PIECE'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 950 },
      { id: 'art_jewellery_carving', nameHi: 'आभूषण निर्माण, मीनाकारी और धातु नक्काशी', nameEn: 'Jewellery Making, Enameling & Metal Carving', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 850, suggestedRateDailyMax: 1400, isPopular: true },
      { id: 'art_tailoring_embroidery', nameHi: 'दर्जी, सिलाई और जरी/कढ़ाई का काम', nameEn: 'Tailoring, Garment Stitching & Zari Embroidery', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY', 'PER_PIECE'], suggestedRateDailyMin: 650, suggestedRateDailyMax: 1050, isPopular: true },
      { id: 'art_leather_shoe', nameHi: 'चमड़े का काम और जूते/चप्पल निर्माण व मरम्मत', nameEn: 'Leather Goods, Footwear Crafting & Repair', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 600, suggestedRateDailyMax: 900 },
      { id: 'art_wood_carving_toys', nameHi: 'लकड़ी की नक्काशी और पारंपरिक खिलौने बनाना', nameEn: 'Traditional Wood Carving & Wooden Toy Making', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 700, suggestedRateDailyMax: 1100 }
    ]
  },
  {
    id: 'others',
    code: 'MISC',
    orderIndex: 16,
    nameHi: 'अन्य विविध सेवाएं एवं सामान्य सहायक',
    nameEn: 'Other Miscellaneous & General Services',
    descriptionHi: 'इवेंट/कैटरिंग सहायक, डिलीवरी व कूरियर, सफाई व कचरा प्रबंधन, पैकेजिंग व लेबलिंग, टूरिस्ट गाइड',
    descriptionEn: 'Event/catering helper, delivery courier, sanitation & recycling, packaging, local guide & logistics',
    icon: 'Package',
    colorScheme: 'from-gray-600 to-slate-700',
    isActive: true,
    subTasks: [
      { id: 'misc_event_catering', nameHi: 'इवेंट, शादी और खानपान सहायक (कैटरिंग बॉय)', nameEn: 'Event Catering, Banquet & Tent Helper', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 850, isPopular: true },
      { id: 'misc_delivery_courier', nameHi: 'डिलीवरी बॉय और स्थानीय कूरियर सेवाएं', nameEn: 'Delivery Executive & Local Courier Helper', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 550, suggestedRateDailyMax: 800, isPopular: true },
      { id: 'misc_waste_sanitation', nameHi: 'सफाई और कचरा प्रबंधन (पर्यावरण स्वच्छता मित्र)', nameEn: 'Sanitation, Waste Segregation & Recycling', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 700 },
      { id: 'misc_packaging_labeling', nameHi: 'पैकेजिंग और लेबलिंग कार्य', nameEn: 'Product Packaging, Box Sealing & Labeling', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 700 },
      { id: 'misc_tourist_guide', nameHi: 'स्थानीय गाइड और पर्यटन सहायक', nameEn: 'Local City & Heritage Tourism Guide Helper', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 700, suggestedRateDailyMax: 1200 },
      { id: 'misc_general_helper', nameHi: 'सामान्य दैनिक सहायक / विविध कार्य', nameEn: 'General Daily Helper / Multi-Task Helper', defaultUnit: 'PER_DAY', allowedUnits: ['PER_DAY'], suggestedRateDailyMin: 500, suggestedRateDailyMax: 700, isPopular: true }
    ]
  }
];

