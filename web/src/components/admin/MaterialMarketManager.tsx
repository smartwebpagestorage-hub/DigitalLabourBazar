import React, { useState, useEffect, useRef } from 'react';
import { 
  Package, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Search, 
  Save, 
  Building2, 
  Truck, 
  CheckCircle2, 
  AlertCircle,
  Camera,
  Image as ImageIcon,
  Upload,
  Phone,
  MessageCircle,
  MapPin,
  Store,
  RotateCcw,
  Star,
  Layers
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { materialMarketplaceService } from '../../services/materialMarketplaceService';
import { MaterialProduct, MaterialSupplier, MaterialCategory } from '../../../../shared/types/boq';

const MATERIAL_CATEGORIES: { id: MaterialCategory; labelEn: string; labelHi: string }[] = [
  { id: 'CEMENT', labelEn: 'Cement', labelHi: 'सीमेंट' },
  { id: 'STEEL', labelEn: 'Steel / TMT', labelHi: 'सरिया / टीएमटी' },
  { id: 'BRICKS_BLOCKS', labelEn: 'Bricks & Blocks', labelHi: 'ईंट व ब्लॉक' },
  { id: 'SAND_AGGREGATE', labelEn: 'Sand & Badarpur', labelHi: 'रेत व बदरपुर' },
  { id: 'TILES_MARBLE', labelEn: 'Tiles & Marble', labelHi: 'टाइल्स व मार्बल' },
  { id: 'PAINTS_PUTTY', labelEn: 'Paints & Wall Putty', labelHi: 'पेंट व पुट्टी' },
  { id: 'ADHESIVES_CHEMICALS', labelEn: 'Waterproofing & Adhesives', labelHi: 'वाटरप्रूफिंग व केमिकल' },
  { id: 'PLUMBING', labelEn: 'Plumbing & Pipes', labelHi: 'प्लंबिंग व पाइप' },
  { id: 'ELECTRICAL', labelEn: 'Electrical & Wires', labelHi: 'इलेक्ट्रिकल व तार' },
  { id: 'HARDWARE_WOOD', labelEn: 'Hardware & Wood', labelHi: 'हार्डवेयर व लकड़ी' }
];

export const MaterialMarketManager: React.FC = () => {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [activeTab, setActiveTab] = useState<'products' | 'suppliers'>('products');
  const [products, setProducts] = useState<MaterialProduct[]>(materialMarketplaceService.getAllProducts());
  const [suppliers, setSuppliers] = useState<MaterialSupplier[]>(materialMarketplaceService.getAllSuppliers());
  
  const [selectedCat, setSelectedCat] = useState<string>('ALL');
  const [searchQ, setSearchQ] = useState('');
  const [notification, setNotification] = useState<string | null>(null);

  // File Input Refs
  const prodFileInputRef = useRef<HTMLInputElement>(null);
  const editProdFileInputRef = useRef<HTMLInputElement>(null);
  const supFileInputRef = useRef<HTMLInputElement>(null);
  const editSupFileInputRef = useRef<HTMLInputElement>(null);

  // New Product Modal State
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [nameEn, setNameEn] = useState('');
  const [nameHi, setNameHi] = useState('');
  const [category, setCategory] = useState<MaterialCategory>('CEMENT');
  const [brand, setBrand] = useState('');
  const [spec, setSpec] = useState('');
  const [pricePerUnit, setPricePerUnit] = useState<number>(385);
  const [unit, setUnit] = useState('Per Bag (50 kg)');
  const [minOrder, setMinOrder] = useState<number>(25);
  const [deliveryDays, setDeliveryDays] = useState<number>(1);
  const [supplierId, setSupplierId] = useState<string>('');
  const [customSupplierName, setCustomSupplierName] = useState('');
  const [prodImageUrl, setProdImageUrl] = useState<string>('');

  // Edit Product Modal State
  const [editingProduct, setEditingProduct] = useState<MaterialProduct | null>(null);

  // New Supplier Modal State
  const [isAddingSupplier, setIsAddingSupplier] = useState(false);
  const [supBusinessName, setSupBusinessName] = useState('');
  const [supOwnerName, setSupOwnerName] = useState('');
  const [supPhone, setSupPhone] = useState('');
  const [supWhatsapp, setSupWhatsapp] = useState('');
  const [supCity, setSupCity] = useState('Faridabad');
  const [supSector, setSupSector] = useState('Sector 24');
  const [supAddress, setSupAddress] = useState('');
  const [supDeliveryRadius, setSupDeliveryRadius] = useState<number>(20);
  const [supMinOrderValue, setSupMinOrderValue] = useState<number>(5000);
  const [supDeliveryCharges, setSupDeliveryCharges] = useState<number>(500);
  const [supCategories, setSupCategories] = useState<MaterialCategory[]>(['CEMENT', 'STEEL']);
  const [supSignboardUrl, setSupSignboardUrl] = useState<string>('');

  // Edit Supplier Modal State
  const [editingSupplier, setEditingSupplier] = useState<MaterialSupplier | null>(null);

  // Inline Price Editing
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState<number>(0);

  useEffect(() => {
    const unsub = materialMarketplaceService.subscribe(() => {
      setProducts(materialMarketplaceService.getAllProducts());
      setSuppliers(materialMarketplaceService.getAllSuppliers());
    });
    return unsub;
  }, []);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  // Convert uploaded image file to Data URL
  const handleFileUpload = (file: File, setter: (url: string) => void) => {
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      notify(isHi ? 'फ़ोटो का साइज़ 3MB से कम होना चाहिए' : 'Photo size must be under 3MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result) {
        setter(e.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // Create Product
  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim()) {
      notify(isHi ? 'सामग्री का नाम दर्ज करें' : 'Please enter product name');
      return;
    }

    const matchedSupplier = suppliers.find((s) => s.id === supplierId);
    const selectedSupplierName = matchedSupplier?.businessName || customSupplierName.trim() || 'Faridabad Central Mandi Supplier';
    const selectedSupplierPhone = matchedSupplier?.phone || '+919811223344';
    const selectedSupplierWhatsapp = matchedSupplier?.whatsapp || '919811223344';

    const newProd: MaterialProduct = {
      id: `prod_${Date.now()}`,
      supplierId: supplierId || (suppliers[0]?.id || 'sup_general_01'),
      supplierName: selectedSupplierName,
      supplierPhone: selectedSupplierPhone,
      supplierWhatsapp: selectedSupplierWhatsapp,
      name: nameEn.trim(),
      nameHi: nameHi.trim() || nameEn.trim(),
      category,
      brand: brand.trim() || 'Standard Mandi Grade',
      specification: spec.trim() || 'Verified standard construction quality',
      pricePerUnit,
      unit,
      minOrderQuantity: minOrder,
      inStock: true,
      deliveryTimeDays: deliveryDays,
      imageUrl: prodImageUrl || undefined
    };

    await materialMarketplaceService.addProduct(newProd);
    setIsAddingProduct(false);
    resetProductForm();
    notify(isHi ? 'सामग्री उत्पाद फोटो सहित सफलतापूर्वक जोड़ा गया!' : 'Material product with photo added successfully!');
  };

  // Save Edited Product
  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    await materialMarketplaceService.updateProduct(editingProduct.id, {
      name: editingProduct.name,
      nameHi: editingProduct.nameHi,
      category: editingProduct.category,
      brand: editingProduct.brand,
      specification: editingProduct.specification,
      pricePerUnit: editingProduct.pricePerUnit,
      unit: editingProduct.unit,
      minOrderQuantity: editingProduct.minOrderQuantity,
      deliveryTimeDays: editingProduct.deliveryTimeDays,
      imageUrl: editingProduct.imageUrl
    });

    setEditingProduct(null);
    notify(isHi ? 'सामग्री की जानकारी व फोटो सफलतापूर्वक अपडेट हुई!' : 'Material details and photo updated successfully!');
  };

  // Create Supplier
  const handleCreateSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supBusinessName.trim()) {
      notify(isHi ? 'दुकान या व्यापार का नाम दर्ज करें' : 'Please enter shop/business name');
      return;
    }

    const newSup: MaterialSupplier = {
      id: `sup_${Date.now()}`,
      businessName: supBusinessName.trim(),
      ownerName: supOwnerName.trim() || 'Shop Owner',
      phone: supPhone.trim() || '+919811000000',
      whatsapp: supWhatsapp.trim() || supPhone.trim().replace(/\D/g, '') || '919811000000',
      city: supCity.trim() || 'Faridabad',
      sector: supSector.trim() || 'Sector 24',
      address: supAddress.trim() || 'Faridabad Mandi, Haryana',
      rating: 5.0,
      verified: true,
      deliveryRadiusKm: supDeliveryRadius,
      minOrderValue: supMinOrderValue,
      deliveryCharges: supDeliveryCharges,
      categoriesSupplied: supCategories.length > 0 ? supCategories : ['CEMENT'],
      signboardUrl: supSignboardUrl || undefined
    };

    await materialMarketplaceService.addSupplier(newSup);
    setIsAddingSupplier(false);
    resetSupplierForm();
    notify(isHi ? 'नया सप्लायर साइनबोर्ड फोटो सहित दर्ज हुआ!' : 'New supplier added with signboard photo!');
  };

  // Save Edited Supplier
  const handleUpdateSupplier = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSupplier) return;

    await materialMarketplaceService.updateSupplier(editingSupplier.id, {
      businessName: editingSupplier.businessName,
      ownerName: editingSupplier.ownerName,
      phone: editingSupplier.phone,
      whatsapp: editingSupplier.whatsapp,
      city: editingSupplier.city,
      sector: editingSupplier.sector,
      address: editingSupplier.address,
      deliveryRadiusKm: editingSupplier.deliveryRadiusKm,
      minOrderValue: editingSupplier.minOrderValue,
      deliveryCharges: editingSupplier.deliveryCharges,
      categoriesSupplied: editingSupplier.categoriesSupplied,
      signboardUrl: editingSupplier.signboardUrl
    });

    setEditingSupplier(null);
    notify(isHi ? 'सप्लायर व साइनबोर्ड फोटो सफलतापूर्वक अपडेट हुआ!' : 'Supplier details and signboard photo updated!');
  };

  const resetProductForm = () => {
    setNameEn('');
    setNameHi('');
    setBrand('');
    setSpec('');
    setPricePerUnit(385);
    setUnit('Per Bag (50 kg)');
    setMinOrder(25);
    setDeliveryDays(1);
    setProdImageUrl('');
    setSupplierId('');
    setCustomSupplierName('');
  };

  const resetSupplierForm = () => {
    setSupBusinessName('');
    setSupOwnerName('');
    setSupPhone('');
    setSupWhatsapp('');
    setSupCity('Faridabad');
    setSupSector('Sector 24');
    setSupAddress('');
    setSupDeliveryRadius(20);
    setSupMinOrderValue(5000);
    setSupDeliveryCharges(500);
    setSupCategories(['CEMENT', 'STEEL']);
    setSupSignboardUrl('');
  };

  const handleSavePrice = async (p: MaterialProduct) => {
    if (tempPrice <= 0) return;
    await materialMarketplaceService.updateProduct(p.id, { pricePerUnit: tempPrice });
    setEditingPriceId(null);
    notify(isHi ? `दर ₹${tempPrice} अपडेट कर दी गई` : `Price updated to ₹${tempPrice}`);
  };

  const handleToggleStock = async (p: MaterialProduct) => {
    await materialMarketplaceService.updateProduct(p.id, { inStock: !p.inStock });
    notify(
      isHi 
        ? `${p.name} का स्टॉक अब ${!p.inStock ? 'उपलब्ध (In Stock)' : 'समाप्त (Out of Stock)'} है` 
        : `${p.name} stock status updated`
    );
  };

  const handleDeleteProduct = async (p: MaterialProduct) => {
    if (window.confirm(isHi ? `क्या आप "${p.name}" को हटाना चाहते हैं?` : `Delete product "${p.name}"?`)) {
      await materialMarketplaceService.deleteProduct(p.id);
      notify(isHi ? 'उत्पाद हटा दिया गया' : 'Product deleted');
    }
  };

  const handleDeleteSupplier = async (s: MaterialSupplier) => {
    if (window.confirm(isHi ? `क्या आप सप्लायर "${s.businessName}" को हटाना चाहते हैं?` : `Delete supplier "${s.businessName}"?`)) {
      await materialMarketplaceService.deleteSupplier(s.id);
      notify(isHi ? 'सप्लायर हटा दिया गया' : 'Supplier deleted');
    }
  };

  const handleClearAllMock = async () => {
    if (window.confirm(
      isHi 
        ? 'क्या आप सभी डिफ़ॉल्ट सामग्री व सप्लायर (जैसे UltraTech, Tata, विकास अग्रवाल, आदि) को पूरी तरह साफ़ करके खाली (Empty) करना चाहते हैं?'
        : 'Are you sure you want to clean all demo materials and suppliers to start 100% fresh?'
    )) {
      await materialMarketplaceService.clearAllMockData();
      notify(isHi ? 'सभी डेमो सप्लायर व सामग्री साफ़ हो गई! अब सिस्टम पूरी तरह खाली है।' : 'All demo materials and suppliers purged successfully!');
    }
  };

  const handleSeedDemo = async () => {
    await materialMarketplaceService.seedDemoData();
    notify(isHi ? 'परीक्षण हेतु नमूना सामग्री व सप्लायर लोड किए गए!' : 'Sample demo materials and suppliers loaded!');
  };

  // Filter products
  const filteredProducts = products.filter((p) => {
    if (selectedCat !== 'ALL' && p.category !== selectedCat) return false;
    if (searchQ) {
      const q = searchQ.toLowerCase();
      const match = p.name.toLowerCase().includes(q) || (p.nameHi && p.nameHi.includes(q)) || p.brand.toLowerCase().includes(q) || p.supplierName.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  // Filter suppliers
  const filteredSuppliers = suppliers.filter((s) => {
    if (searchQ) {
      const q = searchQ.toLowerCase();
      return (
        s.businessName.toLowerCase().includes(q) ||
        s.ownerName.toLowerCase().includes(q) ||
        s.sector.toLowerCase().includes(q) ||
        s.phone.includes(q)
      );
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-amber-950 text-white p-5 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4 border border-amber-500/20">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">
            <Package className="w-4 h-4" />
            <span>{isHi ? 'निर्माण सामग्री बाज़ार व सप्लायर प्रबंधन' : 'Materials Market & Suppliers CMS'}</span>
            <span className="text-slate-400">•</span>
            <span className="text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30 text-[10px]">
              {products.length} {isHi ? 'सामग्रियां' : 'Products'} • {suppliers.length} {isHi ? 'सप्लायर्स' : 'Suppliers'}
            </span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black">
            {isHi ? 'थोक सामग्री, दरें व दुकान साइनबोर्ड' : 'Materials, Live Rates & Store Signboards'}
          </h2>
          <p className="text-xs text-amber-200 mt-0.5 max-w-xl">
            {isHi 
              ? 'सामग्री का फोटो, दुकान का साइनबोर्ड अपलोड करें, रेट बदलें या फ्रेश स्टार्ट के लिए सभी टेस्ट डेटा साफ़ करें।'
              : 'Upload material photos, shop signboards, adjust live Mandi rates, or clear demo entries for fresh start.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {products.length === 0 && suppliers.length === 0 ? (
            <button
              onClick={handleSeedDemo}
              className="flex items-center space-x-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-amber-300 font-bold rounded-xl text-xs border border-amber-500/30 transition cursor-pointer"
              title="Load demo data for testing"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{isHi ? 'डेमो डेटा लोड करें' : 'Load Demo Data'}</span>
            </button>
          ) : (
            <button
              onClick={handleClearAllMock}
              className="flex items-center space-x-1.5 px-3 py-2 bg-rose-950/80 hover:bg-rose-900 text-rose-200 font-bold rounded-xl text-xs border border-rose-500/40 transition cursor-pointer"
              title="Wipe demo materials and suppliers"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{isHi ? 'सभी डेमो साफ़ करें' : 'Clear All Demo Data'}</span>
            </button>
          )}

          {activeTab === 'products' ? (
            <button
              onClick={() => setIsAddingProduct(true)}
              className="flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{isHi ? '+ नई सामग्री जोड़ें' : '+ Add Material'}</span>
            </button>
          ) : (
            <button
              onClick={() => setIsAddingSupplier(true)}
              className="flex items-center space-x-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md transition cursor-pointer"
            >
              <Store className="w-4 h-4" />
              <span>{isHi ? '+ नया सप्लायर जोड़ें' : '+ Add Supplier'}</span>
            </button>
          )}
        </div>
      </div>

      {notification && (
        <div className="bg-emerald-50 border-2 border-emerald-400 text-emerald-900 p-3.5 rounded-2xl text-xs font-bold flex items-center space-x-2 shadow-sm animate-in fade-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Main Tabs Navigation */}
      <div className="flex items-center space-x-2 border-b border-slate-200 pb-1 text-xs font-bold">
        <button
          onClick={() => setActiveTab('products')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center space-x-2 cursor-pointer ${
            activeTab === 'products'
              ? 'bg-amber-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Package className="w-4 h-4" />
          <span>{isHi ? 'सामग्री उत्पाद व दरें (Materials Catalog)' : 'Material Products'}</span>
          <span className="bg-white/20 px-2 py-0.5 rounded-full text-[10px]">{products.length}</span>
        </button>

        <button
          onClick={() => setActiveTab('suppliers')}
          className={`px-4 py-2.5 rounded-xl transition flex items-center space-x-2 cursor-pointer ${
            activeTab === 'suppliers'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>{isHi ? 'दुकानें व सप्लायर्स (Shops & Signboards)' : 'Suppliers & Shops'}</span>
          <span className="bg-white/20 px-2 py-0.5 rounded-full text-[10px]">{suppliers.length}</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        {activeTab === 'products' ? (
          <div className="flex items-center space-x-2 w-full sm:w-auto">
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              className="border border-slate-300 rounded-xl p-2 text-xs font-bold bg-white"
            >
              <option value="ALL">{isHi ? 'सभी श्रेणियां (All Categories)' : 'All Categories'}</option>
              {MATERIAL_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {isHi ? c.labelHi : c.labelEn}
                </option>
              ))}
            </select>
          </div>
        ) : (
          <div className="text-xs text-slate-500 font-semibold">
            {isHi ? 'सत्यापित सामग्री डीलर व स्थानीय मंडियां' : 'Verified Building Material Distributors'}
          </div>
        )}

        <div className="relative w-full sm:w-80">
          <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder={
              activeTab === 'products'
                ? (isHi ? 'सामग्री, ब्रांड या सप्लायर खोजें...' : 'Search material, brand, supplier...')
                : (isHi ? 'दुकान, मालिक या सेक्टर खोजें...' : 'Search shop, owner, sector...')
            }
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            className="w-full border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs bg-white"
          />
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: MATERIAL PRODUCTS TABLE                                            */}
      {/* ========================================================================= */}
      {activeTab === 'products' && (
        <div className="space-y-4">
          {filteredProducts.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
              <Package className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="font-bold text-slate-700 text-sm">
                {isHi ? 'सामग्री बाज़ार पूरी तरह खाली है' : 'No Material Products Found'}
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                {isHi 
                  ? 'शुरुआत करने के लिए ऊपर "+ नई सामग्री जोड़ें" बटन दबाकर वास्तविक सामग्री और उसकी फोटो जोड़ें।'
                  : 'Click "+ Add Material" above to list real construction materials with photos and Mandi rates.'}
              </p>
              <button
                onClick={() => setIsAddingProduct(true)}
                className="mt-4 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition"
              >
                {isHi ? '+ पहली सामग्री जोड़ें' : '+ Add First Material'}
              </button>
            </div>
          ) : (
            <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden text-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
                      <th className="p-3 w-16 text-center">{isHi ? 'फोटो' : 'Photo'}</th>
                      <th className="p-3">{isHi ? 'उत्पाद व ब्रांड' : 'Product & Brand'}</th>
                      <th className="p-3">{isHi ? 'श्रेणी' : 'Category'}</th>
                      <th className="p-3">{isHi ? 'थोक दर (₹)' : 'Rate / Unit'}</th>
                      <th className="p-3">{isHi ? 'न्यूनतम ऑर्डर' : 'Min Order'}</th>
                      <th className="p-3">{isHi ? 'स्टॉक' : 'Stock'}</th>
                      <th className="p-3 text-right">{isHi ? 'नियंत्रण' : 'Actions'}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredProducts.map((prod) => (
                      <tr key={prod.id} className="hover:bg-amber-50/40 transition">
                        <td className="p-3 text-center">
                          {prod.imageUrl ? (
                            <img 
                              src={prod.imageUrl} 
                              alt={prod.name} 
                              className="w-12 h-12 object-cover rounded-xl border border-slate-200 mx-auto shadow-xs" 
                            />
                          ) : (
                            <div className="w-12 h-12 rounded-xl bg-slate-100 text-slate-400 flex items-center justify-center mx-auto border border-slate-200">
                              <ImageIcon className="w-5 h-5" />
                            </div>
                          )}
                        </td>
                        <td className="p-3">
                          <div className="font-bold text-slate-900 text-sm">{prod.name}</div>
                          <div className="text-[11px] text-amber-900 font-semibold">{prod.nameHi}</div>
                          <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                            Brand: <span className="font-bold">{prod.brand}</span> • Supplier: {prod.supplierName}
                          </div>
                        </td>
                        <td className="p-3">
                          <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] font-bold border border-slate-200">
                            {prod.category}
                          </span>
                        </td>
                        <td className="p-3">
                          {editingPriceId === prod.id ? (
                            <div className="flex items-center space-x-1">
                              <input
                                type="number"
                                step="any"
                                value={tempPrice}
                                onChange={(e) => setTempPrice(Number(e.target.value))}
                                className="w-20 border border-amber-400 rounded p-1 font-mono font-bold text-xs"
                              />
                              <button
                                onClick={() => handleSavePrice(prod)}
                                className="p-1 bg-emerald-600 text-white rounded hover:bg-emerald-700"
                              >
                                <Check className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => setEditingPriceId(null)}
                                className="p-1 bg-slate-300 text-slate-700 rounded hover:bg-slate-400"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ) : (
                            <div 
                              className="flex items-center space-x-1.5 group cursor-pointer" 
                              onClick={() => { setEditingPriceId(prod.id); setTempPrice(prod.pricePerUnit); }}
                            >
                              <span className="font-black text-amber-900 text-sm">₹{prod.pricePerUnit}</span>
                              <span className="text-[10px] text-slate-500">/{prod.unit}</span>
                              <Edit3 className="w-3 h-3 text-slate-400 group-hover:text-blue-600" />
                            </div>
                          )}
                        </td>
                        <td className="p-3 font-mono text-[11px]">
                          {prod.minOrderQuantity} {prod.unit.split(' ')[0]}
                        </td>
                        <td className="p-3">
                          <button
                            onClick={() => handleToggleStock(prod)}
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border cursor-pointer ${
                              prod.inStock
                                ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                                : 'bg-rose-100 text-rose-800 border-rose-300 hover:bg-rose-200'
                            }`}
                          >
                            {prod.inStock ? (isHi ? 'उपलब्ध' : 'In Stock') : (isHi ? 'स्टॉक समाप्त' : 'Out of Stock')}
                          </button>
                        </td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end space-x-1">
                            <button
                              onClick={() => setEditingProduct({ ...prod })}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition cursor-pointer"
                              title={isHi ? 'एडिट करें (Edit details & photo)' : 'Edit product & photo'}
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteProduct(prod)}
                              className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                              title={isHi ? 'हटाएं' : 'Delete'}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: SUPPLIERS & SHOP SIGNBOARDS VIEW                                  */}
      {/* ========================================================================= */}
      {activeTab === 'suppliers' && (
        <div className="space-y-4">
          {filteredSuppliers.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-3xl border-2 border-dashed border-slate-200">
              <Store className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <h3 className="font-bold text-slate-700 text-sm">
                {isHi ? 'कोई सप्लायर या दुकान पंजीकृत नहीं है' : 'No Suppliers Found'}
              </h3>
              <p className="text-xs text-slate-400 mt-1 max-w-sm mx-auto">
                {isHi 
                  ? 'शुरुआत करने के लिए ऊपर "+ नया सप्लायर जोड़ें" दबाएं और दुकान के साइनबोर्ड की फोटो व संपर्क विवरण जोड़ें।'
                  : 'Click "+ Add Supplier" above to add local material dealers with shop signboard photos.'}
              </p>
              <button
                onClick={() => setIsAddingSupplier(true)}
                className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition"
              >
                {isHi ? '+ पहला सप्लायर जोड़ें' : '+ Add First Supplier'}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredSuppliers.map((sup) => (
                <div 
                  key={sup.id}
                  className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden flex flex-col justify-between hover:border-blue-400 transition"
                >
                  {/* Shop Signboard Image Preview */}
                  <div className="h-40 bg-slate-900 relative overflow-hidden group">
                    {sup.signboardUrl ? (
                      <img 
                        src={sup.signboardUrl} 
                        alt={sup.businessName} 
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-800 to-slate-900 text-slate-400">
                        <Store className="w-10 h-10 text-slate-500 mb-1" />
                        <span className="text-[11px] text-slate-400">{isHi ? 'साइनबोर्ड फोटो उपलब्ध नहीं है' : 'No Signboard Photo'}</span>
                      </div>
                    )}
                    <div className="absolute top-2.5 right-2.5 flex items-center space-x-1 bg-amber-500 text-slate-950 font-black px-2 py-0.5 rounded-full text-[10px] shadow">
                      <Star className="w-3 h-3 fill-slate-950" />
                      <span>{sup.rating}</span>
                    </div>
                    {sup.verified && (
                      <div className="absolute top-2.5 left-2.5 bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-full text-[10px] shadow flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{isHi ? 'सत्यापित डीलर' : 'Verified'}</span>
                      </div>
                    )}
                  </div>

                  {/* Supplier Info Details */}
                  <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-extrabold text-slate-900 text-base leading-tight">
                        {sup.businessName}
                      </h3>
                      <div className="text-xs text-slate-600 font-medium mt-0.5 flex items-center space-x-1">
                        <span>Owner:</span>
                        <span className="font-bold text-slate-800">{sup.ownerName}</span>
                      </div>

                      <div className="text-[11px] text-slate-500 mt-2 flex items-start space-x-1.5">
                        <MapPin className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                        <span className="line-clamp-2">{sup.address}, {sup.sector}, {sup.city}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 mt-3 p-2 bg-slate-50 rounded-xl border border-slate-100 text-[11px]">
                        <div>
                          <span className="text-slate-400 block text-[10px]">डिलीवरी दायरा</span>
                          <span className="font-bold text-slate-800">{sup.deliveryRadiusKm} Km</span>
                        </div>
                        <div>
                          <span className="text-slate-400 block text-[10px]">न्यूनतम ऑर्डर</span>
                          <span className="font-bold text-slate-800">₹{sup.minOrderValue}</span>
                        </div>
                      </div>

                      {/* Categories Supplied Badges */}
                      <div className="flex flex-wrap gap-1 mt-3">
                        {sup.categoriesSupplied.map((cat, cIdx) => (
                          <span key={cIdx} className="bg-blue-50 text-blue-700 text-[9px] font-bold px-1.5 py-0.5 rounded border border-blue-200">
                            {cat}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Bottom Actions */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <div className="flex items-center space-x-2">
                        <a 
                          href={`tel:${sup.phone}`} 
                          className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition"
                          title="Call Supplier"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </a>
                        <a 
                          href={`https://wa.me/${sup.whatsapp}`} 
                          target="_blank" 
                          rel="noreferrer"
                          className="p-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 rounded-xl transition"
                          title="WhatsApp Supplier"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                      </div>

                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => setEditingSupplier({ ...sup })}
                          className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold rounded-xl text-xs transition flex items-center space-x-1 cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>{isHi ? 'एडिट' : 'Edit'}</span>
                        </button>
                        <button
                          onClick={() => handleDeleteSupplier(sup)}
                          className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-xl transition cursor-pointer"
                          title="Delete Supplier"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: ADD NEW MATERIAL PRODUCT (WITH PHOTO UPLOAD)                     */}
      {/* ========================================================================= */}
      {isAddingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 text-xs text-slate-800 space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                  <Package className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm sm:text-base">
                    {isHi ? 'नई निर्माण सामग्री जोड़ें (Add Material Product)' : 'Add New Material Product'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {isHi ? 'उत्पाद विवरण, फ़ोटो व थोक मंडी दर भरें' : 'Product specifications, photo & rate'}
                  </p>
                </div>
              </div>
              <button onClick={() => setIsAddingProduct(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'सामग्री का नाम (English): *' : 'Name (En): *'}</label>
                  <input
                    type="text"
                    required
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    placeholder="e.g. UltraTech Weather Plus Cement"
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'सामग्री का नाम (हिंदी):' : 'Name (Hi):'}</label>
                  <input
                    type="text"
                    value={nameHi}
                    onChange={(e) => setNameHi(e.target.value)}
                    placeholder="e.g. अल्ट्राटेक वेदर प्लस सीमेंट"
                    className="w-full border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'श्रेणी (Category):' : 'Category:'}</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as MaterialCategory)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-bold"
                  >
                    {MATERIAL_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>{isHi ? c.labelHi : c.labelEn}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'ब्रांड (Brand):' : 'Brand:'}</label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="e.g. UltraTech, Tata, Kajaria"
                    className="w-full border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'सप्लायर चुनें:' : 'Assign Supplier:'}</label>
                  <select
                    value={supplierId}
                    onChange={(e) => setSupplierId(e.target.value)}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-semibold"
                  >
                    <option value="">{isHi ? '-- सप्लायर चुनें --' : '-- Select Supplier --'}</option>
                    {suppliers.map((s) => (
                      <option key={s.id} value={s.id}>{s.businessName} ({s.sector})</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'सीधा मंडी रेट (₹): *' : 'Rate (₹): *'}</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={pricePerUnit}
                    onChange={(e) => setPricePerUnit(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'इकाई (Unit): *' : 'Unit: *'}</label>
                  <input
                    type="text"
                    required
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    placeholder="e.g. Per Bag (50 kg), Per Sq Ft, Per Ton"
                    className="w-full border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'न्यूनतम ऑर्डर:' : 'Min Order Qty:'}</label>
                  <input
                    type="number"
                    value={minOrder}
                    onChange={(e) => setMinOrder(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'स्पेसिफिकेशन / ग्रेड:' : 'Specification:'}</label>
                <input
                  type="text"
                  value={spec}
                  onChange={(e) => setSpec(e.target.value)}
                  placeholder="e.g. IS: 269 Certified, 53 Grade, Water repellent silanes"
                  className="w-full border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              {/* Material Photo Upload Section */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <label className="block font-bold text-slate-800 flex items-center space-x-1.5">
                  <Camera className="w-4 h-4 text-amber-600" />
                  <span>{isHi ? 'सामग्री की फोटो अपलोड करें (Upload Material Photo):' : 'Material Image:'}</span>
                </label>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <input
                    type="file"
                    ref={prodFileInputRef}
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file, setProdImageUrl);
                    }}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => prodFileInputRef.current?.click()}
                    className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl text-xs flex items-center space-x-1.5 transition cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isHi ? 'डिवाइस से फोटो चुनें' : 'Choose File from Device'}</span>
                  </button>

                  <span className="text-slate-400 text-[11px]">{isHi ? 'या' : 'or'}</span>

                  <input
                    type="text"
                    value={prodImageUrl}
                    onChange={(e) => setProdImageUrl(e.target.value)}
                    placeholder="https://example.com/material-image.jpg"
                    className="flex-1 border border-slate-300 rounded-xl p-2 text-xs bg-white"
                  />
                </div>

                {prodImageUrl && (
                  <div className="relative inline-block mt-2">
                    <img 
                      src={prodImageUrl} 
                      alt="Preview" 
                      className="w-24 h-24 object-cover rounded-xl border border-slate-300 shadow-sm" 
                    />
                    <button
                      type="button"
                      onClick={() => setProdImageUrl('')}
                      className="absolute -top-1.5 -right-1.5 p-1 bg-rose-600 text-white rounded-full hover:bg-rose-700 shadow"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddingProduct(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow flex items-center space-x-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{isHi ? 'सामग्री सुरक्षित करें' : 'Save Material'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: EDIT MATERIAL PRODUCT (EDIT DETAILS & PHOTO)                     */}
      {/* ========================================================================= */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 text-xs text-slate-800 space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm sm:text-base">
                    {isHi ? 'सामग्री संपादित करें (Edit Material Product)' : 'Edit Material Product'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    ID: {editingProduct.id}
                  </p>
                </div>
              </div>
              <button onClick={() => setEditingProduct(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateProduct} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'सामग्री का नाम (English):' : 'Name (En):'}</label>
                  <input
                    type="text"
                    required
                    value={editingProduct.name}
                    onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'सामग्री का नाम (हिंदी):' : 'Name (Hi):'}</label>
                  <input
                    type="text"
                    value={editingProduct.nameHi || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, nameHi: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'श्रेणी:' : 'Category:'}</label>
                  <select
                    value={editingProduct.category}
                    onChange={(e) => setEditingProduct({ ...editingProduct, category: e.target.value as MaterialCategory })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-bold"
                  >
                    {MATERIAL_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>{isHi ? c.labelHi : c.labelEn}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'ब्रांड:' : 'Brand:'}</label>
                  <input
                    type="text"
                    value={editingProduct.brand}
                    onChange={(e) => setEditingProduct({ ...editingProduct, brand: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'सीधा मंडी रेट (₹):' : 'Rate (₹):'}</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={editingProduct.pricePerUnit}
                    onChange={(e) => setEditingProduct({ ...editingProduct, pricePerUnit: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'इकाई (Unit):' : 'Unit:'}</label>
                  <input
                    type="text"
                    value={editingProduct.unit}
                    onChange={(e) => setEditingProduct({ ...editingProduct, unit: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'न्यूनतम ऑर्डर:' : 'Min Order Qty:'}</label>
                  <input
                    type="number"
                    value={editingProduct.minOrderQuantity}
                    onChange={(e) => setEditingProduct({ ...editingProduct, minOrderQuantity: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'स्पेसिफिकेशन:' : 'Specification:'}</label>
                <input
                  type="text"
                  value={editingProduct.specification}
                  onChange={(e) => setEditingProduct({ ...editingProduct, specification: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              {/* Edit Photo */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <label className="block font-bold text-slate-800 flex items-center space-x-1.5">
                  <Camera className="w-4 h-4 text-blue-600" />
                  <span>{isHi ? 'सामग्री फोटो बदलें (Change Photo):' : 'Change Product Photo:'}</span>
                </label>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <input
                    type="file"
                    ref={editProdFileInputRef}
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleFileUpload(file, (url) => setEditingProduct({ ...editingProduct, imageUrl: url }));
                      }
                    }}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => editProdFileInputRef.current?.click()}
                    className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl text-xs flex items-center space-x-1.5 transition cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isHi ? 'नया फोटो चुनें' : 'Choose New Photo'}</span>
                  </button>

                  <input
                    type="text"
                    value={editingProduct.imageUrl || ''}
                    onChange={(e) => setEditingProduct({ ...editingProduct, imageUrl: e.target.value })}
                    placeholder="https://example.com/photo.jpg"
                    className="flex-1 border border-slate-300 rounded-xl p-2 text-xs bg-white"
                  />
                </div>

                {editingProduct.imageUrl && (
                  <div className="relative inline-block mt-2">
                    <img 
                      src={editingProduct.imageUrl} 
                      alt="Preview" 
                      className="w-24 h-24 object-cover rounded-xl border border-slate-300 shadow-sm" 
                    />
                    <button
                      type="button"
                      onClick={() => setEditingProduct({ ...editingProduct, imageUrl: undefined })}
                      className="absolute -top-1.5 -right-1.5 p-1 bg-rose-600 text-white rounded-full hover:bg-rose-700 shadow"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow flex items-center space-x-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{isHi ? 'बदलाव सुरक्षित करें' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: ADD NEW SUPPLIER (WITH SHOP SIGNBOARD PHOTO UPLOAD)              */}
      {/* ========================================================================= */}
      {isAddingSupplier && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 text-xs text-slate-800 space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center">
                  <Store className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm sm:text-base">
                    {isHi ? 'नया सामग्री सप्लायर व दुकान जोड़ें' : 'Register New Material Supplier'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    {isHi ? 'दुकान का नाम, पता, साइनबोर्ड फोटो व डिलीवरी दायरा' : 'Shop details, signboard photo & delivery setup'}
                  </p>
                </div>
              </div>
              <button onClick={() => setIsAddingSupplier(false)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSupplier} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'दुकान / फर्म का नाम: *' : 'Shop / Business Name: *'}</label>
                  <input
                    type="text"
                    required
                    value={supBusinessName}
                    onChange={(e) => setSupBusinessName(e.target.value)}
                    placeholder="e.g. Faridabad Building Material & Steel"
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'संचालक / मालिक का नाम: *' : 'Owner Name: *'}</label>
                  <input
                    type="text"
                    required
                    value={supOwnerName}
                    onChange={(e) => setSupOwnerName(e.target.value)}
                    placeholder="e.g. Vikas Aggarwal"
                    className="w-full border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'मोबाइल फोन नंबर: *' : 'Phone: *'}</label>
                  <input
                    type="text"
                    required
                    value={supPhone}
                    onChange={(e) => setSupPhone(e.target.value)}
                    placeholder="+919811223344"
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'व्हाट्सएप नंबर:' : 'WhatsApp:'}</label>
                  <input
                    type="text"
                    value={supWhatsapp}
                    onChange={(e) => setSupWhatsapp(e.target.value)}
                    placeholder="919811223344"
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'शहर (City):' : 'City:'}</label>
                  <input
                    type="text"
                    value={supCity}
                    onChange={(e) => setSupCity(e.target.value)}
                    placeholder="Faridabad"
                    className="w-full border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'सेक्टर / इलाका:' : 'Sector / Area:'}</label>
                  <input
                    type="text"
                    value={supSector}
                    onChange={(e) => setSupSector(e.target.value)}
                    placeholder="e.g. Sector 24, Ballabgarh, NIT 1"
                    className="w-full border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'दुकान का पूरा पता:' : 'Full Shop Address:'}</label>
                <input
                  type="text"
                  value={supAddress}
                  onChange={(e) => setSupAddress(e.target.value)}
                  placeholder="Plot 14, Main Industrial Area, Near Bata Flyover"
                  className="w-full border border-slate-300 rounded-xl p-2.5"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'डिलीवरी दायरा (Km):' : 'Delivery Radius (Km):'}</label>
                  <input
                    type="number"
                    value={supDeliveryRadius}
                    onChange={(e) => setSupDeliveryRadius(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'न्यूनतम ऑर्डर मूल्य (₹):' : 'Min Order (₹):'}</label>
                  <input
                    type="number"
                    value={supMinOrderValue}
                    onChange={(e) => setSupMinOrderValue(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'डिलीवरी चार्ज (₹):' : 'Delivery Fee (₹):'}</label>
                  <input
                    type="number"
                    value={supDeliveryCharges}
                    onChange={(e) => setSupDeliveryCharges(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
              </div>

              {/* Shop Signboard Image Upload Section */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <label className="block font-bold text-slate-800 flex items-center space-x-1.5">
                  <Camera className="w-4 h-4 text-blue-600" />
                  <span>{isHi ? 'दुकान के साइनबोर्ड / शोरूम की फोटो अपलोड करें:' : 'Upload Shop Signboard / Storefront Photo:'}</span>
                </label>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <input
                    type="file"
                    ref={supFileInputRef}
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleFileUpload(file, setSupSignboardUrl);
                    }}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => supFileInputRef.current?.click()}
                    className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl text-xs flex items-center space-x-1.5 transition cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isHi ? 'साइनबोर्ड फोटो चुनें' : 'Choose Signboard Image'}</span>
                  </button>

                  <span className="text-slate-400 text-[11px]">{isHi ? 'या' : 'or'}</span>

                  <input
                    type="text"
                    value={supSignboardUrl}
                    onChange={(e) => setSupSignboardUrl(e.target.value)}
                    placeholder="https://example.com/signboard.jpg"
                    className="flex-1 border border-slate-300 rounded-xl p-2 text-xs bg-white"
                  />
                </div>

                {supSignboardUrl && (
                  <div className="relative inline-block mt-2">
                    <img 
                      src={supSignboardUrl} 
                      alt="Signboard Preview" 
                      className="w-36 h-20 object-cover rounded-xl border border-slate-300 shadow-sm" 
                    />
                    <button
                      type="button"
                      onClick={() => setSupSignboardUrl('')}
                      className="absolute -top-1.5 -right-1.5 p-1 bg-rose-600 text-white rounded-full hover:bg-rose-700 shadow"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddingSupplier(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow flex items-center space-x-1.5 cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>{isHi ? 'सप्लायर सुरक्षित करें' : 'Save Supplier'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: EDIT SUPPLIER (EDIT DETAILS & SIGNBOARD PHOTO)                   */}
      {/* ========================================================================= */}
      {editingSupplier && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl border border-slate-200 text-xs text-slate-800 space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-800 flex items-center justify-center">
                  <Edit3 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm sm:text-base">
                    {isHi ? 'सप्लायर व साइनबोर्ड संपादित करें' : 'Edit Supplier & Signboard'}
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    ID: {editingSupplier.id}
                  </p>
                </div>
              </div>
              <button onClick={() => setEditingSupplier(null)} className="p-1 text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateSupplier} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'दुकान का नाम:' : 'Business Name:'}</label>
                  <input
                    type="text"
                    required
                    value={editingSupplier.businessName}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, businessName: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'मालिक का नाम:' : 'Owner Name:'}</label>
                  <input
                    type="text"
                    required
                    value={editingSupplier.ownerName}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, ownerName: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'फोन नंबर:' : 'Phone:'}</label>
                  <input
                    type="text"
                    required
                    value={editingSupplier.phone}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, phone: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'व्हाट्सएप:' : 'WhatsApp:'}</label>
                  <input
                    type="text"
                    value={editingSupplier.whatsapp}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, whatsapp: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'सेक्टर / इलाका:' : 'Sector:'}</label>
                  <input
                    type="text"
                    value={editingSupplier.sector}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, sector: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'पूरा पता:' : 'Full Address:'}</label>
                  <input
                    type="text"
                    value={editingSupplier.address}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, address: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl p-2.5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'दायरा (Km):' : 'Radius (Km):'}</label>
                  <input
                    type="number"
                    value={editingSupplier.deliveryRadiusKm}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, deliveryRadiusKm: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'न्यूनतम ऑर्डर (₹):' : 'Min Order (₹):'}</label>
                  <input
                    type="number"
                    value={editingSupplier.minOrderValue}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, minOrderValue: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'डिलीवरी चार्ज (₹):' : 'Delivery (₹):'}</label>
                  <input
                    type="number"
                    value={editingSupplier.deliveryCharges}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, deliveryCharges: Number(e.target.value) })}
                    className="w-full border border-slate-300 rounded-xl p-2.5 font-mono"
                  />
                </div>
              </div>

              {/* Edit Signboard Photo */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-2">
                <label className="block font-bold text-slate-800 flex items-center space-x-1.5">
                  <Camera className="w-4 h-4 text-blue-600" />
                  <span>{isHi ? 'साइनबोर्ड फोटो बदलें (Change Signboard Image):' : 'Change Signboard Image:'}</span>
                </label>

                <div className="flex flex-col sm:flex-row items-center gap-3">
                  <input
                    type="file"
                    ref={editSupFileInputRef}
                    accept="image/*"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        handleFileUpload(file, (url) => setEditingSupplier({ ...editingSupplier, signboardUrl: url }));
                      }
                    }}
                    className="hidden"
                  />

                  <button
                    type="button"
                    onClick={() => editSupFileInputRef.current?.click()}
                    className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold rounded-xl text-xs flex items-center space-x-1.5 transition cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isHi ? 'नया साइनबोर्ड फोटो चुनें' : 'Choose New Signboard'}</span>
                  </button>

                  <input
                    type="text"
                    value={editingSupplier.signboardUrl || ''}
                    onChange={(e) => setEditingSupplier({ ...editingSupplier, signboardUrl: e.target.value })}
                    placeholder="https://example.com/signboard.jpg"
                    className="flex-1 border border-slate-300 rounded-xl p-2 text-xs bg-white"
                  />
                </div>

                {editingSupplier.signboardUrl && (
                  <div className="relative inline-block mt-2">
                    <img 
                      src={editingSupplier.signboardUrl} 
                      alt="Signboard Preview" 
                      className="w-36 h-20 object-cover rounded-xl border border-slate-300 shadow-sm" 
                    />
                    <button
                      type="button"
                      onClick={() => setEditingSupplier({ ...editingSupplier, signboardUrl: undefined })}
                      className="absolute -top-1.5 -right-1.5 p-1 bg-rose-600 text-white rounded-full hover:bg-rose-700 shadow"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingSupplier(null)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-xs"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow flex items-center space-x-1.5 cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>{isHi ? 'बदलाव सुरक्षित करें' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
