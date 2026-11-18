/**
 * SMART KAAM - BOQ & Construction Estimation Engine (Section 8)
 */

import { 
  BOQProjectType, 
  MeasurementInput, 
  MeasurementUnit, 
  BOQItem, 
  MaterialEstimationItem, 
  CompleteProjectEstimate 
} from '../types/boq';

export const SQ_FT_PER_SQ_MTR = 10.7639;
export const CU_FT_PER_CU_MTR = 35.3147;
export const FT_PER_MTR = 3.28084;

export const BOQ_NON_BINDING_DISCLAIMER =
  "Estimate is indicative and actual quantities and costs may vary after site inspection. Not a certified structural or engineering calculation.";

export const BOQ_NON_BINDING_DISCLAIMER_HI =
  "यह प्राक्कलन केवल सांकेतिक है। साइट के भौतिक निरीक्षण के बाद वास्तविक सामग्री, माप व लागत में अंतर हो सकता है। यह प्रमाणित स्ट्रक्चरल या इंजीनियरिंग गणना नहीं है।";

/**
 * Multi-Unit Measurement Conversions
 */
export function convertFeetToMeters(feet: number): number {
  return Number((feet / FT_PER_MTR).toFixed(3));
}

export function convertMetersToFeet(meters: number): number {
  return Number((meters * FT_PER_MTR).toFixed(3));
}

export function convertSqFtToSqMtr(sqFt: number): number {
  return Number((sqFt / SQ_FT_PER_SQ_MTR).toFixed(2));
}

export function convertSqMtrToSqFt(sqMtr: number): number {
  return Number((sqMtr * SQ_FT_PER_SQ_MTR).toFixed(2));
}

export function convertCuFtToCuMtr(cuFt: number): number {
  return Number((cuFt / CU_FT_PER_CU_MTR).toFixed(3));
}

export function convertCuMtrToCuFt(cuMtr: number): number {
  return Number((cuMtr * CU_FT_PER_CU_MTR).toFixed(3));
}

/**
 * Computes Area, Volume, and Perimeter from basic dimension inputs
 */
export function computeMeasurements(
  lengthInput: number,
  widthInput: number,
  heightInput: number,
  unit: MeasurementUnit = 'FEET',
  roomsCount: number = 1,
  floorsCount: number = 1
): MeasurementInput {
  const lFt = unit === 'FEET' ? lengthInput : convertMetersToFeet(lengthInput);
  const wFt = unit === 'FEET' ? widthInput : convertMetersToFeet(widthInput);
  const hFt = unit === 'FEET' ? heightInput : convertMetersToFeet(heightInput);

  const cleanRooms = Math.max(1, roomsCount);
  const cleanFloors = Math.max(1, floorsCount);

  // Single floor plot footprint
  const footprintSqFt = lFt * wFt;
  const builtUpAreaSqFt = footprintSqFt * cleanFloors;
  const builtUpAreaSqMtr = convertSqFtToSqMtr(builtUpAreaSqFt);

  // Perimeter running feet
  const perimeterRunningFt = 2 * (lFt + wFt);

  // Gross wall area (4 walls × height × floors), minus ~15% door/window openings
  const grossWallAreaSqFt = perimeterRunningFt * hFt * cleanFloors;
  const netWallAreaSqFt = Math.round(grossWallAreaSqFt * 0.85);

  // Ceiling area
  const ceilingAreaSqFt = builtUpAreaSqFt;

  // Volume
  const volumeCuFt = builtUpAreaSqFt * hFt;
  const volumeCuMtr = convertCuFtToCuMtr(volumeCuFt);

  return {
    length: lengthInput,
    width: widthInput,
    height: heightInput,
    unit,
    roomsCount: cleanRooms,
    floorsCount: cleanFloors,
    builtUpAreaSqFt: Math.round(builtUpAreaSqFt),
    builtUpAreaSqMtr,
    wallAreaSqFt: netWallAreaSqFt,
    ceilingAreaSqFt: Math.round(ceilingAreaSqFt),
    volumeCuFt: Math.round(volumeCuFt),
    volumeCuMtr,
    perimeterRunningFt: Math.round(perimeterRunningFt)
  };
}

/**
 * Material Estimation with Editable Wastage Percentages
 * Based on Indian CPWD / standard residential construction thumb-rules.
 */
export function estimateMaterialsForProject(
  projectType: BOQProjectType,
  measurements: MeasurementInput,
  wastageOverrides?: Partial<Record<string, number>>
): MaterialEstimationItem[] {
  const area = measurements.builtUpAreaSqFt;
  const wallArea = measurements.wallAreaSqFt;
  const items: MaterialEstimationItem[] = [];

  // 1. New House Construction (Full RCC + Masonry)
  if (projectType === 'NEW_HOUSE' || projectType === 'HOUSE_RENOVATION') {
    // Cement: ~0.42 bags per sq ft built-up
    const cementWastage = wastageOverrides?.cement ?? 3;
    const baseCementBags = Math.round(area * 0.42);
    const totalCementBags = Math.round(baseCementBags * (1 + cementWastage / 100));
    items.push({
      id: 'mat_cement',
      materialNameEn: 'OPC / PPC 53 Grade Cement',
      materialNameHi: 'सीमेंट (53 ग्रेड ओपीसी / पीपीसी)',
      category: 'CEMENT',
      estimatedQuantity: totalCementBags,
      unit: 'Bags (50 kg)',
      unitRate: 380, // Faridabad retail avg
      totalCost: totalCementBags * 380,
      wastagePercentage: cementWastage
    });

    // Steel TMT Fe 550D: ~3.8 kg per sq ft
    const steelWastage = wastageOverrides?.steel ?? 4;
    const baseSteelKg = Math.round(area * 3.8);
    const totalSteelKg = Math.round(baseSteelKg * (1 + steelWastage / 100));
    items.push({
      id: 'mat_steel',
      materialNameEn: 'TMT Steel Bars (Fe 550D)',
      materialNameHi: 'सरिया / टीएमटी स्टील (Fe 550D)',
      category: 'STEEL',
      estimatedQuantity: totalSteelKg,
      unit: 'Kg',
      unitRate: 68,
      totalCost: totalSteelKg * 68,
      wastagePercentage: steelWastage
    });

    // Coarse River / M-Sand: ~2.0 cu ft per sq ft
    const sandWastage = wastageOverrides?.sand ?? 5;
    const baseSandCft = Math.round(area * 2.0);
    const totalSandCft = Math.round(baseSandCft * (1 + sandWastage / 100));
    items.push({
      id: 'mat_sand',
      materialNameEn: 'Coarse Sand / Badarpur',
      materialNameHi: 'रेत / बदरपुर',
      category: 'SAND_AGGREGATE',
      estimatedQuantity: totalSandCft,
      unit: 'Cu Ft (CFT)',
      unitRate: 45,
      totalCost: totalSandCft * 45,
      wastagePercentage: sandWastage
    });

    // Crushed Stone Aggregate 10mm/20mm (Rori): ~1.4 cu ft per sq ft
    const aggWastage = wastageOverrides?.aggregate ?? 5;
    const baseAggCft = Math.round(area * 1.4);
    const totalAggCft = Math.round(baseAggCft * (1 + aggWastage / 100));
    items.push({
      id: 'mat_aggregate',
      materialNameEn: 'Stone Aggregate / Rori (10mm/20mm)',
      materialNameHi: 'पत्थर रोड़ी / एग्रीगेट',
      category: 'SAND_AGGREGATE',
      estimatedQuantity: totalAggCft,
      unit: 'Cu Ft (CFT)',
      unitRate: 40,
      totalCost: totalAggCft * 40,
      wastagePercentage: aggWastage
    });

    // Red Clay Bricks (No. 1 quality): ~20 bricks per sq ft built-up
    const brickWastage = wastageOverrides?.bricks ?? 6;
    const baseBricks = Math.round(area * 20);
    const totalBricks = Math.round(baseBricks * (1 + brickWastage / 100));
    items.push({
      id: 'mat_bricks',
      materialNameEn: 'Red Clay Bricks (Class 1 Kiln)',
      materialNameHi: 'लाल ईंट (क्लास 1 अव्वल)',
      category: 'BRICKS_BLOCKS',
      estimatedQuantity: totalBricks,
      unit: 'Pieces',
      unitRate: 8,
      totalCost: totalBricks * 8,
      wastagePercentage: brickWastage
    });
  }

  // 2. Flooring / Tiling
  if (['NEW_HOUSE', 'HOUSE_RENOVATION', 'FLOORING', 'BATHROOM_RENOVATION'].includes(projectType)) {
    const tileWastage = wastageOverrides?.tiles ?? 8;
    const baseTileSqFt = Math.round(area * 0.9); // floor area
    const totalTileSqFt = Math.round(baseTileSqFt * (1 + tileWastage / 100));
    items.push({
      id: 'mat_tiles',
      materialNameEn: 'Vitrified Floor Tiles (2x2 / 2x4)',
      materialNameHi: 'विट्रिफाइड फर्श टाइल्स',
      category: 'TILES_MARBLE',
      estimatedQuantity: totalTileSqFt,
      unit: 'Sq Ft',
      unitRate: 55,
      totalCost: totalTileSqFt * 55,
      wastagePercentage: tileWastage
    });

    const adhesiveWastage = 3;
    const totalAdhesiveKg = Math.round(baseTileSqFt * 1.2);
    items.push({
      id: 'mat_tile_adhesive',
      materialNameEn: 'Tile Adhesive / Cement Compound',
      materialNameHi: 'टाइल एडहेसिव केमिकल',
      category: 'ADHESIVES_CHEMICALS',
      estimatedQuantity: totalAdhesiveKg,
      unit: 'Kg',
      unitRate: 22,
      totalCost: totalAdhesiveKg * 22,
      wastagePercentage: adhesiveWastage
    });
  }

  // 3. Painting & Wall Care
  if (['NEW_HOUSE', 'HOUSE_RENOVATION', 'PAINTING', 'ROOM_RENOVATION'].includes(projectType)) {
    const paintWastage = wastageOverrides?.paint ?? 5;
    // Wall Putty: ~1 kg per 11 sq ft
    const totalPuttyKg = Math.round((wallArea / 11) * (1 + paintWastage / 100));
    items.push({
      id: 'mat_putty',
      materialNameEn: 'White Wall Care Putty (2 Coats)',
      materialNameHi: 'व्हाइट वॉल पुट्टी (2 कोट)',
      category: 'PAINTS_PUTTY',
      estimatedQuantity: totalPuttyKg,
      unit: 'Kg',
      unitRate: 26,
      totalCost: totalPuttyKg * 26,
      wastagePercentage: paintWastage
    });

    // Primer: ~1 litre per 130 sq ft
    const totalPrimerLtr = Math.round((wallArea / 130) * (1 + paintWastage / 100));
    items.push({
      id: 'mat_primer',
      materialNameEn: 'Acrylic Wall Primer',
      materialNameHi: 'एक्रिलिक वॉल प्राइमर',
      category: 'PAINTS_PUTTY',
      estimatedQuantity: totalPrimerLtr,
      unit: 'Litres',
      unitRate: 140,
      totalCost: totalPrimerLtr * 140,
      wastagePercentage: paintWastage
    });

    // Emulsion Paint: ~1 litre per 70 sq ft (2 coats)
    const totalPaintLtr = Math.round((wallArea / 70) * (1 + paintWastage / 100));
    items.push({
      id: 'mat_paint',
      materialNameEn: 'Interior / Exterior Acrylic Emulsion',
      materialNameHi: 'पेंट / इमल्शन (2 कोट)',
      category: 'PAINTS_PUTTY',
      estimatedQuantity: totalPaintLtr,
      unit: 'Litres',
      unitRate: 320,
      totalCost: totalPaintLtr * 320,
      wastagePercentage: paintWastage
    });
  }

  // 4. Boundary Wall Construction
  if (projectType === 'BOUNDARY_WALL') {
    const runningFt = measurements.perimeterRunningFt;
    const heightFt = measurements.height || 6;
    const wallSqFt = runningFt * heightFt;

    // 9" thick brickwork volume = wallSqFt * 0.75 cu ft
    const volumeCuFt = wallSqFt * 0.75;
    const brickCount = Math.round(volumeCuFt * 13.5 * 1.05); // 13.5 bricks/cft + 5% wastage
    const cementBags = Math.round((volumeCuFt / 100) * 1.3);
    const sandCft = Math.round((volumeCuFt / 100) * 8.0);

    items.push({
      id: 'mat_bw_bricks',
      materialNameEn: 'Red Clay Bricks (9" Masonry)',
      materialNameHi: 'लाल ईंट (बाउंड्री वॉल)',
      category: 'BRICKS_BLOCKS',
      estimatedQuantity: brickCount,
      unit: 'Pieces',
      unitRate: 8,
      totalCost: brickCount * 8,
      wastagePercentage: 5
    });

    items.push({
      id: 'mat_bw_cement',
      materialNameEn: 'Cement for Masonry & Coping',
      materialNameHi: 'सीमेंट (चुनाई व प्लास्टर)',
      category: 'CEMENT',
      estimatedQuantity: Math.max(10, cementBags),
      unit: 'Bags (50 kg)',
      unitRate: 380,
      totalCost: Math.max(10, cementBags) * 380,
      wastagePercentage: 3
    });

    items.push({
      id: 'mat_bw_sand',
      materialNameEn: 'Mortar Sand',
      materialNameHi: 'रेत (मोर्टार)',
      category: 'SAND_AGGREGATE',
      estimatedQuantity: Math.max(50, sandCft),
      unit: 'Cu Ft (CFT)',
      unitRate: 45,
      totalCost: Math.max(50, sandCft) * 45,
      wastagePercentage: 5
    });
  }

  return items;
}

/**
 * Standard Itemized Bill of Quantities (BOQ) Generator
 */
export function generateStandardBOQItems(
  projectType: BOQProjectType,
  measurements: MeasurementInput
): BOQItem[] {
  const items: BOQItem[] = [];
  const area = measurements.builtUpAreaSqFt;
  const wallArea = measurements.wallAreaSqFt;

  if (projectType === 'NEW_HOUSE' || projectType === 'HOUSE_RENOVATION') {
    // 1. Excavation & Earthwork
    items.push({
      itemNo: 1,
      description: 'Earthwork excavation in foundation trenches and backfilling with compaction',
      category: 'Excavation',
      quantity: Math.round(area * 0.35),
      unit: 'Cu Mtr',
      materialRate: 0,
      labourRate: 220,
      materialTotal: 0,
      labourTotal: Math.round(area * 0.35 * 220),
      otherCharges: 2500,
      itemTotal: Math.round(area * 0.35 * 220) + 2500
    });

    // 2. Plain & Reinforced Cement Concrete (RCC M20)
    const rccVolume = Math.round(area * 0.22);
    items.push({
      itemNo: 2,
      description: 'RCC M20 (1:1.5:3) for footings, plinth beam, columns, lintels & roof slab with shuttering',
      category: 'RCC Structure',
      quantity: rccVolume,
      unit: 'Cu Mtr',
      materialRate: 4800,
      labourRate: 1600,
      materialTotal: rccVolume * 4800,
      labourTotal: rccVolume * 1600,
      otherCharges: 10000,
      itemTotal: rccVolume * (4800 + 1600) + 10000
    });

    // 3. Brickwork (1:6 cement mortar)
    const brickworkCft = Math.round(wallArea * 0.75);
    items.push({
      itemNo: 3,
      description: 'Brickwork in cement mortar (1:6) for 9" and 4.5" partition walls',
      category: 'Masonry',
      quantity: brickworkCft,
      unit: 'Cu Ft',
      materialRate: 110,
      labourRate: 40,
      materialTotal: brickworkCft * 110,
      labourTotal: brickworkCft * 40,
      otherCharges: 4000,
      itemTotal: brickworkCft * (110 + 40) + 4000
    });

    // 4. Cement Plaster (12mm-15mm)
    items.push({
      itemNo: 4,
      description: 'Internal & external cement plaster with neat sponge finish',
      category: 'Plaster',
      quantity: wallArea,
      unit: 'Sq Ft',
      materialRate: 18,
      labourRate: 22,
      materialTotal: wallArea * 18,
      labourTotal: wallArea * 22,
      otherCharges: 2000,
      itemTotal: wallArea * (18 + 22) + 2000
    });

    // 5. Flooring & Tiling
    items.push({
      itemNo: 5,
      description: 'Vitrified floor tiles (2x2 / 2x4) and skirting laying with neat cement grout',
      category: 'Flooring',
      quantity: Math.round(area * 0.9),
      unit: 'Sq Ft',
      materialRate: 65,
      labourRate: 35,
      materialTotal: Math.round(area * 0.9 * 65),
      labourTotal: Math.round(area * 0.9 * 35),
      otherCharges: 1500,
      itemTotal: Math.round(area * 0.9 * (65 + 35)) + 1500
    });

    // 6. Painting & Finishing
    items.push({
      itemNo: 6,
      description: '2 coats acrylic emulsion over 2 coats Birla putty and 1 coat primer',
      category: 'Painting',
      quantity: wallArea,
      unit: 'Sq Ft',
      materialRate: 16,
      labourRate: 14,
      materialTotal: wallArea * 16,
      labourTotal: wallArea * 14,
      otherCharges: 1000,
      itemTotal: wallArea * (16 + 14) + 1000
    });
  } else if (projectType === 'FLOORING') {
    items.push({
      itemNo: 1,
      description: 'Floor tile dismantling, debris disposal, sub-base levelling and tile fixing',
      category: 'Flooring',
      quantity: area,
      unit: 'Sq Ft',
      materialRate: 60,
      labourRate: 40,
      materialTotal: area * 60,
      labourTotal: area * 40,
      otherCharges: 2000,
      itemTotal: area * 100 + 2000
    });
  } else if (projectType === 'PAINTING') {
    items.push({
      itemNo: 1,
      description: 'Surface preparation, crack filling, 2 coats putty, 1 coat primer and 2 coats premium emulsion',
      category: 'Painting',
      quantity: wallArea,
      unit: 'Sq Ft',
      materialRate: 18,
      labourRate: 15,
      materialTotal: wallArea * 18,
      labourTotal: wallArea * 15,
      otherCharges: 1200,
      itemTotal: wallArea * 33 + 1200
    });
  } else if (projectType === 'BOUNDARY_WALL') {
    const runningFt = measurements.perimeterRunningFt;
    items.push({
      itemNo: 1,
      description: 'Excavation, brick masonry 9" thick, RCC tie coping beam and 2 coats cement plaster',
      category: 'Boundary Wall',
      quantity: runningFt,
      unit: 'Running Ft',
      materialRate: 750,
      labourRate: 350,
      materialTotal: runningFt * 750,
      labourTotal: runningFt * 350,
      otherCharges: 3500,
      itemTotal: runningFt * 1100 + 3500
    });
  } else {
    // Generic renovation item
    items.push({
      itemNo: 1,
      description: `${projectType.replace('_', ' ')} Work according to site specifications`,
      category: 'Renovation',
      quantity: area,
      unit: 'Sq Ft',
      materialRate: 120,
      labourRate: 80,
      materialTotal: area * 120,
      labourTotal: area * 80,
      otherCharges: 2500,
      itemTotal: area * 200 + 2500
    });
  }

  return items;
}

/**
 * Complete Project Estimate Rollup
 */
export function generateFullProjectEstimate(
  customerId: string,
  customerName: string,
  title: string,
  projectType: BOQProjectType,
  measurements: MeasurementInput,
  contingencyPercent: number = 5,
  taxPercent: number = 0, // Optional GST
  language: 'en' | 'hi' = 'en'
): CompleteProjectEstimate {
  const boqItems = generateStandardBOQItems(projectType, measurements);
  const materialEstimates = estimateMaterialsForProject(projectType, measurements);

  const materialCost = boqItems.reduce((sum, item) => sum + item.materialTotal, 0);
  const labourCost = boqItems.reduce((sum, item) => sum + item.labourTotal, 0);
  const equipmentAndOther = boqItems.reduce((sum, item) => sum + item.otherCharges, 0);

  // Transportation thumb rule ~3% of material
  const transportCost = Math.round(materialCost * 0.03);

  // Wastage cost accounted in material estimates
  const wastageCost = Math.round(materialCost * 0.05);

  const baseSubtotal = materialCost + labourCost + equipmentAndOther + transportCost;
  const contingencyCost = Math.round(baseSubtotal * (contingencyPercent / 100));
  const taxCost = Math.round((baseSubtotal + contingencyCost) * (taxPercent / 100));
  const grandTotal = baseSubtotal + contingencyCost + taxCost;

  return {
    id: `boq_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    customerId,
    customerName,
    projectTitle: title,
    projectType,
    measurements,
    boqItems,
    materialEstimates,
    summary: {
      materialCost,
      labourCost,
      equipmentCost: equipmentAndOther,
      transportCost,
      wastageCost,
      contingencyCost,
      taxCost,
      grandTotal
    },
    isNonBinding: true,
    disclaimer: language === 'hi' ? BOQ_NON_BINDING_DISCLAIMER_HI : BOQ_NON_BINDING_DISCLAIMER,
    createdAt: new Date().toISOString()
  };
}

