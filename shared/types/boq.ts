/**
 * SMART KAAM - Bill of Quantities (BOQ), Construction Estimation & Material Marketplace Types
 */

export type BOQProjectType =
  | 'NEW_HOUSE'
  | 'HOUSE_RENOVATION'
  | 'ROOM_RENOVATION'
  | 'BATHROOM_RENOVATION'
  | 'KITCHEN_RENOVATION'
  | 'FLOORING'
  | 'PAINTING'
  | 'WATERPROOFING'
  | 'ELECTRICAL'
  | 'PLUMBING'
  | 'FALSE_CEILING'
  | 'BOUNDARY_WALL'
  | 'CUSTOM';

export type MeasurementUnit = 'FEET' | 'METERS';

export interface MeasurementInput {
  length: number;
  width: number;
  height: number;
  unit: MeasurementUnit;
  roomsCount: number;
  floorsCount: number;
  // Computed values
  builtUpAreaSqFt: number;
  builtUpAreaSqMtr: number;
  wallAreaSqFt: number;
  ceilingAreaSqFt: number;
  volumeCuFt: number;
  volumeCuMtr: number;
  perimeterRunningFt: number;
}

export interface BOQItem {
  itemNo: number;
  description: string;
  category: string;
  quantity: number;
  unit: string;
  materialRate: number;
  labourRate: number;
  materialTotal: number;
  labourTotal: number;
  otherCharges: number;
  itemTotal: number;
}

export interface MaterialEstimationItem {
  id: string;
  materialNameEn: string;
  materialNameHi: string;
  category: string;
  estimatedQuantity: number;
  unit: string;
  unitRate: number;
  totalCost: number;
  wastagePercentage: number;
}

export interface CompleteProjectEstimate {
  id: string;
  customerId: string;
  customerName: string;
  projectTitle: string;
  projectType: BOQProjectType;
  measurements: MeasurementInput;
  boqItems: BOQItem[];
  materialEstimates: MaterialEstimationItem[];
  summary: {
    materialCost: number;
    labourCost: number;
    equipmentCost: number;
    transportCost: number;
    wastageCost: number;
    contingencyCost: number;
    taxCost: number; // Optional GST
    grandTotal: number;
  };
  isNonBinding: boolean;
  disclaimer: string;
  createdAt: string;
}

// -------------------------------------------------------------
// Material Marketplace Types (Section 9)
// -------------------------------------------------------------

export type MaterialCategory =
  | 'CEMENT'
  | 'STEEL'
  | 'BRICKS_BLOCKS'
  | 'SAND_AGGREGATE'
  | 'TILES_MARBLE'
  | 'PAINTS_PUTTY'
  | 'ADHESIVES_CHEMICALS'
  | 'PLUMBING'
  | 'ELECTRICAL'
  | 'HARDWARE_WOOD';

export interface MaterialProduct {
  id: string;
  supplierId: string;
  supplierName: string;
  supplierPhone: string;
  supplierWhatsapp: string;
  name: string;
  nameHi: string;
  category: MaterialCategory;
  brand: string;
  specification: string;
  pricePerUnit: number;
  unit: string;            // e.g. "Per Bag (50kg)", "Per Metric Ton", "Per 1000 Pcs", "Per Sq Ft"
  minOrderQuantity: number;
  inStock: boolean;
  deliveryTimeDays: number;
  imageUrl?: string;
}

export interface MaterialSupplier {
  id: string;
  businessName: string;
  ownerName: string;
  phone: string;
  whatsapp: string;
  city: string;
  sector: string;
  address: string;
  rating: number;
  verified: boolean;
  deliveryRadiusKm: number;
  minOrderValue: number;
  deliveryCharges: number;
  categoriesSupplied: MaterialCategory[];
  signboardUrl?: string; // Shop sign board or storefront image
  shopPhotoUrl?: string; // Additional shop / store photo
}

export interface MaterialEnquiry {
  supplierId: string;
  customerName: string;
  customerPhone: string;
  deliverySector: string;
  productName: string;
  quantity: number;
  unit: string;
  notes?: string;
}

