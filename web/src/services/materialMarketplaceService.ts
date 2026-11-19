import { 
  collection, 
  doc, 
  setDoc, 
  updateDoc, 
  deleteDoc, 
  getDocs,
  onSnapshot, 
  writeBatch 
} from 'firebase/firestore';
import { db, auth } from './firebase';
import { MaterialProduct, MaterialSupplier, MaterialCategory, MaterialEnquiry } from '../../../shared/types/boq';

const COLLECTION_PRODUCTS = 'marketplace_products';
const COLLECTION_SUPPLIERS = 'marketplace_suppliers';
const LOCAL_STORAGE_PRODUCTS = 'labour_bazar_marketplace_products';
const LOCAL_STORAGE_SUPPLIERS = 'labour_bazar_marketplace_suppliers';
const STORAGE_KEY_MATERIALS_CLEANED = 'smart_kaam_materials_cleaned';

export const INITIAL_SUPPLIERS: MaterialSupplier[] = [
  {
    id: 'sup_faridabad_01',
    businessName: 'Faridabad Building Material & Steel Corporation',
    ownerName: 'Vikas Aggarwal',
    phone: '+919811223344',
    whatsapp: '919811223344',
    city: 'Faridabad',
    sector: 'Sector 24',
    address: 'Plot 14, Main Industrial Area, Near Bata Flyover, Sector 24',
    rating: 4.9,
    verified: true,
    deliveryRadiusKm: 25,
    minOrderValue: 5000,
    deliveryCharges: 600,
    categoriesSupplied: ['CEMENT', 'STEEL', 'BRICKS_BLOCKS', 'SAND_AGGREGATE']
  },
  {
    id: 'sup_faridabad_02',
    businessName: 'Shree Ram Tile & Marble World',
    ownerName: 'Ramesh Sharma',
    phone: '+919877665544',
    whatsapp: '919877665544',
    city: 'Faridabad',
    sector: 'NIT 1',
    address: 'Shop 18, Marble Market, Near Railway Crossing, NIT 1',
    rating: 4.8,
    verified: true,
    deliveryRadiusKm: 20,
    minOrderValue: 8000,
    deliveryCharges: 500,
    categoriesSupplied: ['TILES_MARBLE', 'ADHESIVES_CHEMICALS']
  },
  {
    id: 'sup_faridabad_03',
    businessName: 'Gupta Paints & Hardware Store',
    ownerName: 'Sunil Gupta',
    phone: '+919822334455',
    whatsapp: '919822334455',
    city: 'Faridabad',
    sector: 'Old Faridabad',
    address: 'Main Chowk Market, Near Old Faridabad Metro Station',
    rating: 4.7,
    verified: true,
    deliveryRadiusKm: 15,
    minOrderValue: 3000,
    deliveryCharges: 300,
    categoriesSupplied: ['PAINTS_PUTTY', 'ADHESIVES_CHEMICALS', 'HARDWARE_WOOD']
  },
  {
    id: 'sup_faridabad_04',
    businessName: 'Ballabgarh Sand & Bricks Suppliers',
    ownerName: 'Sanjay Rawat',
    phone: '+919833445566',
    whatsapp: '919833445566',
    city: 'Faridabad',
    sector: 'Ballabgarh',
    address: 'Sohna Road By-Pass, Ballabgarh Mandi',
    rating: 4.9,
    verified: true,
    deliveryRadiusKm: 30,
    minOrderValue: 10000,
    deliveryCharges: 800,
    categoriesSupplied: ['BRICKS_BLOCKS', 'SAND_AGGREGATE', 'CEMENT']
  },
  {
    id: 'sup_faridabad_05',
    businessName: 'Neharpar Sanitary & Electrical Hub',
    ownerName: 'Deepak Yadav',
    phone: '+919844556677',
    whatsapp: '919844556677',
    city: 'Faridabad',
    sector: 'Sector 82',
    address: 'Puri High Street Market, Greater Faridabad',
    rating: 4.8,
    verified: true,
    deliveryRadiusKm: 15,
    minOrderValue: 2000,
    deliveryCharges: 250,
    categoriesSupplied: ['PLUMBING', 'ELECTRICAL']
  }
];

export const INITIAL_PRODUCTS: MaterialProduct[] = [
  // Cement
  {
    id: 'prod_001',
    supplierId: 'sup_faridabad_01',
    supplierName: 'Faridabad Building Material & Steel Corporation',
    supplierPhone: '+919811223344',
    supplierWhatsapp: '919811223344',
    name: 'UltraTech Cement OPC 53 Grade',
    nameHi: 'अल्ट्राटेक 53 ग्रेड ओपीसी सीमेंट',
    category: 'CEMENT',
    brand: 'UltraTech',
    specification: '53 Grade Ordinary Portland Cement (IS: 269), High initial strength',
    pricePerUnit: 385,
    unit: 'Per Bag (50 kg)',
    minOrderQuantity: 25,
    inStock: true,
    deliveryTimeDays: 1
  },
  {
    id: 'prod_002',
    supplierId: 'sup_faridabad_01',
    supplierName: 'Faridabad Building Material & Steel Corporation',
    supplierPhone: '+919811223344',
    supplierWhatsapp: '919811223344',
    name: 'Ambuja Kawach Waterproof Cement',
    nameHi: 'अंबुजा कवच वाटरप्रूफ सीमेंट',
    category: 'CEMENT',
    brand: 'Ambuja',
    specification: 'Water repellent active silanes formula, for roof slab and foundations',
    pricePerUnit: 410,
    unit: 'Per Bag (50 kg)',
    minOrderQuantity: 20,
    inStock: true,
    deliveryTimeDays: 1
  },

  // Steel
  {
    id: 'prod_003',
    supplierId: 'sup_faridabad_01',
    supplierName: 'Faridabad Building Material & Steel Corporation',
    supplierPhone: '+919811223344',
    supplierWhatsapp: '919811223344',
    name: 'Tata Tiscon 550D TMT Steel Rebars (10mm / 12mm / 16mm)',
    nameHi: 'टाटा टिस्कॉन 550D सरिया (टीएमटी)',
    category: 'STEEL',
    brand: 'Tata Tiscon',
    specification: 'Fe 550D Super Ductile Earthquake Resistant Ribbed Bars (IS 1786)',
    pricePerUnit: 72,
    unit: 'Per Kg',
    minOrderQuantity: 500,
    inStock: true,
    deliveryTimeDays: 1
  },
  {
    id: 'prod_004',
    supplierId: 'sup_faridabad_01',
    supplierName: 'Faridabad Building Material & Steel Corporation',
    supplierPhone: '+919811223344',
    supplierWhatsapp: '919811223344',
    name: 'Kamdhenu Nxt Fe 550D TMT Bar',
    nameHi: 'कामधेनु नेक्सट 550D सरिया',
    category: 'STEEL',
    brand: 'Kamdhenu',
    specification: 'Double rib design, excellent concrete grip for columns & slabs',
    pricePerUnit: 67,
    unit: 'Per Kg',
    minOrderQuantity: 300,
    inStock: true,
    deliveryTimeDays: 1
  },

  // Bricks & Blocks
  {
    id: 'prod_005',
    supplierId: 'sup_faridabad_04',
    supplierName: 'Ballabgarh Sand & Bricks Suppliers',
    supplierPhone: '+919833445566',
    supplierWhatsapp: '919833445566',
    name: 'Red Clay Kiln Bricks (अव्वल ईंट - First Class)',
    nameHi: 'लाल पक्की अव्वल ईंट (फर्स्ट क्लास)',
    category: 'BRICKS_BLOCKS',
    brand: 'Local Kiln (Bhatta)',
    specification: 'Standard size 9"x4.25"x2.75", Uniform red color, High compressive strength',
    pricePerUnit: 7800,
    unit: 'Per 1000 Bricks (Trolley)',
    minOrderQuantity: 1000,
    inStock: true,
    deliveryTimeDays: 1
  },
  {
    id: 'prod_006',
    supplierId: 'sup_faridabad_04',
    supplierName: 'Ballabgarh Sand & Bricks Suppliers',
    supplierPhone: '+919833445566',
    supplierWhatsapp: '919833445566',
    name: 'Autoclaved Aerated Concrete (AAC) Lightweight Blocks (4" / 6" / 8")',
    nameHi: 'एएसी लाइटवेट कंक्रीट ब्लॉक',
    category: 'BRICKS_BLOCKS',
    brand: 'Magicrete',
    specification: 'Thermal insulating, earthquake resistant blocks for partition & external walls',
    pricePerUnit: 58,
    unit: 'Per Block',
    minOrderQuantity: 200,
    inStock: true,
    deliveryTimeDays: 2
  },

  // Sand & Aggregates
  {
    id: 'prod_007',
    supplierId: 'sup_faridabad_04',
    supplierName: 'Ballabgarh Sand & Bricks Suppliers',
    supplierPhone: '+919833445566',
    supplierWhatsapp: '919833445566',
    name: 'Coarse River Sand / Yamuna Badarpur (रेत बदरपुर)',
    nameHi: 'यमुना बदरपुर / मोटी रेत',
    category: 'SAND_AGGREGATE',
    brand: 'Yamuna River Sand',
    specification: 'Zone II coarse sand, screened and washed, ideal for RCC lintels and masonry plaster',
    pricePerUnit: 46,
    unit: 'Per Cu Ft (CFT)',
    minOrderQuantity: 300,
    inStock: true,
    deliveryTimeDays: 1
  },

  // Tiles & Flooring
  {
    id: 'prod_008',
    supplierId: 'sup_faridabad_02',
    supplierName: 'Shree Ram Tile & Marble World',
    supplierPhone: '+919877665544',
    supplierWhatsapp: '919877665544',
    name: 'Kajaria 2x2 Glazed Vitrified Floor Tiles (GVT)',
    nameHi: 'कजारिया 2x2 विट्रिफाइड फर्श टाइल्स',
    category: 'TILES_MARBLE',
    brand: 'Kajaria',
    specification: '600x600 mm, Stain resistant, Nano polished marble pattern',
    pricePerUnit: 54,
    unit: 'Per Sq Ft',
    minOrderQuantity: 200,
    inStock: true,
    deliveryTimeDays: 2
  },

  // Paints & Wall Care
  {
    id: 'prod_009',
    supplierId: 'sup_faridabad_03',
    supplierName: 'Gupta Paints & Hardware Store',
    supplierPhone: '+919822334455',
    supplierWhatsapp: '919822334455',
    name: 'Birla White Wall Care Putty (50 kg Bag)',
    nameHi: 'बिरला व्हाइट वॉल केयर पुट्टी (50 किलो)',
    category: 'PAINTS_PUTTY',
    brand: 'Birla White',
    specification: 'White cement based polymer modified putty for silky smooth finish',
    pricePerUnit: 980,
    unit: 'Per 50 kg Bag',
    minOrderQuantity: 2,
    inStock: true,
    deliveryTimeDays: 1
  },
  {
    id: 'prod_010',
    supplierId: 'sup_faridabad_03',
    supplierName: 'Gupta Paints & Hardware Store',
    supplierPhone: '+919822334455',
    supplierWhatsapp: '919822334455',
    name: 'Asian Paints Apex Weatherproof Exterior Emulsion (20L)',
    nameHi: 'एशियन पेंट्स एपेक्स एक्सटीरियर इमल्शन (20 लीटर)',
    category: 'PAINTS_PUTTY',
    brand: 'Asian Paints',
    specification: '100% acrylic exterior paint with anti-algal protection, 5-year performance warranty',
    pricePerUnit: 5850,
    unit: 'Per 20 Litre Bucket',
    minOrderQuantity: 1,
    inStock: true,
    deliveryTimeDays: 1
  },

  // Chemicals & Waterproofing
  {
    id: 'prod_011',
    supplierId: 'sup_faridabad_03',
    supplierName: 'Gupta Paints & Hardware Store',
    supplierPhone: '+919822334455',
    supplierWhatsapp: '919822334455',
    name: 'Dr. Fixit 101 LW+ Integral Waterproofing Liquid (20L)',
    nameHi: 'डॉक्टर फिक्सिट 101 वाटरप्रूफिंग केमिकल (20 लीटर)',
    category: 'ADHESIVES_CHEMICALS',
    brand: 'Dr. Fixit',
    specification: 'Concrete & plaster waterproofing additive, prevents dampness and efflorescence',
    pricePerUnit: 2450,
    unit: 'Per 20 Litre Can',
    minOrderQuantity: 1,
    inStock: true,
    deliveryTimeDays: 1
  }
];

class MaterialMarketplaceService {
  private suppliers: MaterialSupplier[] = [...INITIAL_SUPPLIERS];
  private products: MaterialProduct[] = [...INITIAL_PRODUCTS];
  private listeners: (() => void)[] = [];

  constructor() {
    this.init();
  }

  private safeSetLocal(key: string, val: string) {
    if (typeof window !== 'undefined' && window.localStorage) {
      try {
        localStorage.setItem(key, val);
      } catch (e) {}
    }
  }

  private init() {
    // 1. Read cached local items
    if (typeof window !== 'undefined' && window.localStorage) {
      const isCleaned = localStorage.getItem(STORAGE_KEY_MATERIALS_CLEANED);
      if (isCleaned === 'true') {
        this.products = [];
        this.suppliers = [];
        this.startFirestoreSync();
        return;
      }

      const cachedProds = localStorage.getItem(LOCAL_STORAGE_PRODUCTS);
      const cachedSups = localStorage.getItem(LOCAL_STORAGE_SUPPLIERS);

      if (cachedProds) {
        try {
          this.products = JSON.parse(cachedProds);
        } catch (e) {
          this.products = [...INITIAL_PRODUCTS];
        }
      }
      if (cachedSups) {
        try {
          this.suppliers = JSON.parse(cachedSups);
        } catch (e) {
          this.suppliers = [...INITIAL_SUPPLIERS];
        }
      }
    }

    // 2. Start real-time Firestore listeners
    this.startFirestoreSync();
  }

  private startFirestoreSync() {
    if (typeof window === 'undefined') {
      return;
    }

    try {
      const prodRef = collection(db, COLLECTION_PRODUCTS);
      onSnapshot(
        prodRef,
        (snapshot) => {
          if (!snapshot.empty) {
            const list: MaterialProduct[] = [];
            snapshot.forEach((snap) => list.push(snap.data() as MaterialProduct));
            this.products = list;
            this.safeSetLocal(LOCAL_STORAGE_PRODUCTS, JSON.stringify(list));
            this.notify();
          } else if (auth.currentUser && (!window.localStorage || localStorage.getItem(STORAGE_KEY_MATERIALS_CLEANED) !== 'true')) {
            this.seedFirestoreProducts().catch(() => {});
          }
        },
        () => {}
      );

      const supRef = collection(db, COLLECTION_SUPPLIERS);
      onSnapshot(
        supRef,
        (snapshot) => {
          if (!snapshot.empty) {
            const list: MaterialSupplier[] = [];
            snapshot.forEach((snap) => list.push(snap.data() as MaterialSupplier));
            this.suppliers = list;
            this.safeSetLocal(LOCAL_STORAGE_SUPPLIERS, JSON.stringify(list));
            this.notify();
          } else if (auth.currentUser && (!window.localStorage || localStorage.getItem(STORAGE_KEY_MATERIALS_CLEANED) !== 'true')) {
            this.seedFirestoreSuppliers().catch(() => {});
          }
        },
        () => {}
      );
    } catch (e) {
      // Graceful fallback
    }
  }

  private async seedFirestoreProducts() {
    try {
      const batch = writeBatch(db);
      INITIAL_PRODUCTS.forEach((p) => {
        const ref = doc(db, COLLECTION_PRODUCTS, p.id);
        batch.set(ref, p);
      });
      await batch.commit();
      console.log('[MaterialMarketplace] Seeded default products into Firestore');
    } catch {
      // Graceful offline fallback to local product catalog without console error spam
    }
  }

  private async seedFirestoreSuppliers() {
    try {
      const batch = writeBatch(db);
      INITIAL_SUPPLIERS.forEach((s) => {
        const ref = doc(db, COLLECTION_SUPPLIERS, s.id);
        batch.set(ref, s);
      });
      await batch.commit();
      console.log('[MaterialMarketplace] Seeded default suppliers into Firestore');
    } catch {
      // Graceful offline fallback to local supplier catalog without console error spam
    }
  }

  public subscribe(cb: () => void): () => void {
    this.listeners.push(cb);
    return () => {
      this.listeners = this.listeners.filter((l) => l !== cb);
    };
  }

  private notify() {
    this.listeners.forEach((cb) => cb());
  }

  public getAllSuppliers(): MaterialSupplier[] {
    return [...this.suppliers];
  }

  public getSupplierById(id: string): MaterialSupplier | undefined {
    return this.suppliers.find((s) => s.id === id);
  }

  public getAllProducts(): MaterialProduct[] {
    return [...this.products];
  }

  public getProductsByCategory(category: MaterialCategory): MaterialProduct[] {
    return this.products.filter((p) => p.category === category);
  }

  public searchProducts(query: string, category?: string, sector?: string): MaterialProduct[] {
    const q = query.toLowerCase().trim();

    return this.products.filter((product) => {
      if (category && category !== 'ALL' && product.category !== category) {
        return false;
      }

      if (sector && sector !== 'ALL') {
        const supplier = this.getSupplierById(product.supplierId);
        if (supplier && supplier.sector !== sector) {
          return false;
        }
      }

      if (q) {
        const matchName = product.name.toLowerCase().includes(q) || (product.nameHi && product.nameHi.includes(q));
        const matchBrand = product.brand.toLowerCase().includes(q);
        const matchSpec = product.specification.toLowerCase().includes(q);
        const matchSupplier = product.supplierName.toLowerCase().includes(q);
        if (!matchName && !matchBrand && !matchSpec && !matchSupplier) {
          return false;
        }
      }

      return true;
    });
  }

  /**
   * Super Admin CRUD for Products in Firestore
   */
  public async addProduct(product: MaterialProduct): Promise<void> {
    this.products.unshift(product);
    this.safeSetLocal(LOCAL_STORAGE_PRODUCTS, JSON.stringify(this.products));
    this.notify();

    if (typeof window !== 'undefined' && auth.currentUser) {
      try {
        const ref = doc(db, COLLECTION_PRODUCTS, product.id);
        await setDoc(ref, product);
      } catch (err) {
        console.error('[MaterialMarketplace] Error adding product to Firestore:', err);
      }
    }
  }

  public async updateProduct(id: string, updates: Partial<MaterialProduct>): Promise<void> {
    const idx = this.products.findIndex((p) => p.id === id);
    if (idx !== -1) {
      this.products[idx] = { ...this.products[idx], ...updates };
      this.safeSetLocal(LOCAL_STORAGE_PRODUCTS, JSON.stringify(this.products));
      this.notify();
    }

    if (typeof window !== 'undefined' && auth.currentUser) {
      try {
        const ref = doc(db, COLLECTION_PRODUCTS, id);
        await updateDoc(ref, updates);
      } catch (err) {
        console.error('[MaterialMarketplace] Error updating product in Firestore:', err);
      }
    }
  }

  public async deleteProduct(id: string): Promise<void> {
    this.products = this.products.filter((p) => p.id !== id);
    this.safeSetLocal(LOCAL_STORAGE_PRODUCTS, JSON.stringify(this.products));
    this.notify();

    if (typeof window !== 'undefined' && auth.currentUser) {
      try {
        const ref = doc(db, COLLECTION_PRODUCTS, id);
        await deleteDoc(ref);
      } catch (err) {
        console.error('[MaterialMarketplace] Error deleting product in Firestore:', err);
      }
    }
  }

  public async addSupplier(supplier: MaterialSupplier): Promise<void> {
    this.suppliers.push(supplier);
    this.safeSetLocal(LOCAL_STORAGE_SUPPLIERS, JSON.stringify(this.suppliers));
    this.notify();

    if (typeof window !== 'undefined' && auth.currentUser) {
      try {
        const ref = doc(db, COLLECTION_SUPPLIERS, supplier.id);
        await setDoc(ref, supplier);
      } catch (err) {
        console.error('[MaterialMarketplace] Error adding supplier to Firestore:', err);
      }
    }
  }

  public async updateSupplier(id: string, updates: Partial<MaterialSupplier>): Promise<void> {
    const idx = this.suppliers.findIndex((s) => s.id === id);
    if (idx !== -1) {
      this.suppliers[idx] = { ...this.suppliers[idx], ...updates };
      this.safeSetLocal(LOCAL_STORAGE_SUPPLIERS, JSON.stringify(this.suppliers));
      this.notify();
    }

    if (typeof window !== 'undefined' && auth.currentUser) {
      try {
        const ref = doc(db, COLLECTION_SUPPLIERS, id);
        await updateDoc(ref, updates);
      } catch (err) {
        console.error('[MaterialMarketplace] Error updating supplier in Firestore:', err);
      }
    }
  }

  public async deleteSupplier(id: string): Promise<void> {
    this.suppliers = this.suppliers.filter((s) => s.id !== id);
    this.safeSetLocal(LOCAL_STORAGE_SUPPLIERS, JSON.stringify(this.suppliers));
    this.notify();

    if (typeof window !== 'undefined' && auth.currentUser) {
      try {
        const ref = doc(db, COLLECTION_SUPPLIERS, id);
        await deleteDoc(ref);
      } catch (err) {
        console.error('[MaterialMarketplace] Error deleting supplier in Firestore:', err);
      }
    }
  }

  /**
   * Purge all mock/demo material products and suppliers for a completely fresh start
   */
  public async clearAllMockData(): Promise<void> {
    this.products = [];
    this.suppliers = [];
    this.safeSetLocal(LOCAL_STORAGE_PRODUCTS, JSON.stringify([]));
    this.safeSetLocal(LOCAL_STORAGE_SUPPLIERS, JSON.stringify([]));
    this.safeSetLocal(STORAGE_KEY_MATERIALS_CLEANED, 'true');
    this.notify();

    if (typeof window !== 'undefined' && auth.currentUser) {
      try {
        const pSnap = await getDocs(collection(db, COLLECTION_PRODUCTS));
        for (const d of pSnap.docs) {
          await deleteDoc(doc(db, COLLECTION_PRODUCTS, d.id)).catch(() => {});
        }
        const sSnap = await getDocs(collection(db, COLLECTION_SUPPLIERS));
        for (const d of sSnap.docs) {
          await deleteDoc(doc(db, COLLECTION_SUPPLIERS, d.id)).catch(() => {});
        }
      } catch (e) {
        // offline fallback
      }
    }
  }

  /**
   * Restore default sample materials and suppliers for testing
   */
  public async seedDemoData(): Promise<void> {
    this.products = [...INITIAL_PRODUCTS];
    this.suppliers = [...INITIAL_SUPPLIERS];
    this.safeSetLocal(LOCAL_STORAGE_PRODUCTS, JSON.stringify(this.products));
    this.safeSetLocal(LOCAL_STORAGE_SUPPLIERS, JSON.stringify(this.suppliers));
    this.safeSetLocal(STORAGE_KEY_MATERIALS_CLEANED, 'false');
    this.notify();

    if (typeof window !== 'undefined' && auth.currentUser) {
      await this.seedFirestoreProducts();
      await this.seedFirestoreSuppliers();
    }
  }

  /**
   * Generates a pre-filled WhatsApp link with the customer requirement
   */
  public generateWhatsAppEnquiryUrl(enquiry: MaterialEnquiry): string {
    const supplier = this.getSupplierById(enquiry.supplierId);
    const phone = supplier?.whatsapp || '919811223344';

    const message = [
      `*Labour Bazar - Material Enquiry / सामग्री पूछताछ*`,
      `Product: ${enquiry.productName}`,
      `Quantity Required: ${enquiry.quantity} ${enquiry.unit}`,
      `Delivery Location: ${enquiry.deliverySector}, Faridabad`,
      `Customer Name: ${enquiry.customerName}`,
      `Customer Phone: ${enquiry.customerPhone}`,
      enquiry.notes ? `Notes: ${enquiry.notes}` : '',
      `Please provide best rate and delivery timeline. 100% Direct Settlement.`
    ].filter(Boolean).join('\n');

    return `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
  }
}

export const materialMarketplaceService = new MaterialMarketplaceService();
