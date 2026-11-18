import React, { useState, useEffect } from 'react';
import { 
  Package, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  Search, 
  Save, 
  DollarSign, 
  Building2, 
  Truck, 
  CheckCircle2, 
  AlertCircle 
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { materialMarketplaceService } from '../../services/materialMarketplaceService';
import { MaterialProduct, MaterialCategory } from '../../../../shared/types/boq';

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

  const [products, setProducts] = useState<MaterialProduct[]>(materialMarketplaceService.getAllProducts());
  const [selectedCat, setSelectedCat] = useState<string>('ALL');
  const [searchQ, setSearchQ] = useState('');
  const [notification, setNotification] = useState<string | null>(null);

  // New product form
  const [isAdding, setIsAdding] = useState(false);
  const [nameEn, setNameEn] = useState('');
  const [nameHi, setNameHi] = useState('');
  const [category, setCategory] = useState<MaterialCategory>('CEMENT');
  const [brand, setBrand] = useState('');
  const [spec, setSpec] = useState('');
  const [pricePerUnit, setPricePerUnit] = useState<number>(385);
  const [unit, setUnit] = useState('Per Bag (50 kg)');
  const [minOrder, setMinOrder] = useState<number>(25);
  const [deliveryDays, setDeliveryDays] = useState<number>(1);
  const [supplierName, setSupplierName] = useState('Faridabad Building Material & Steel Corporation');

  // Inline editing of price
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [tempPrice, setTempPrice] = useState<number>(0);

  useEffect(() => {
    const unsub = materialMarketplaceService.subscribe(() => {
      setProducts(materialMarketplaceService.getAllProducts());
    });
    return unsub;
  }, []);

  const notify = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  const handleCreateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameEn.trim()) {
      notify(isHi ? 'कृपया सामग्री का नाम दर्ज करें' : 'Please enter product name');
      return;
    }

    const newProd: MaterialProduct = {
      id: `prod_${Date.now()}`,
      supplierId: 'sup_faridabad_01',
      supplierName: supplierName.trim() || 'Faridabad Central Mandi Supplier',
      supplierPhone: '+919811223344',
      supplierWhatsapp: '919811223344',
      name: nameEn.trim(),
      nameHi: nameHi.trim() || nameEn.trim(),
      category,
      brand: brand.trim() || 'Standard Mandi Grade',
      specification: spec.trim() || 'Verified standard construction quality',
      pricePerUnit,
      unit,
      minOrderQuantity: minOrder,
      inStock: true,
      deliveryTimeDays: deliveryDays
    };

    await materialMarketplaceService.addProduct(newProd);
    setIsAdding(false);
    setNameEn('');
    setNameHi('');
    setBrand('');
    setSpec('');
    notify(isHi ? 'सामग्री सफलतापूर्वक Firestore में जोड़ी गई!' : 'Material product added to Firestore!');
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

  const handleDelete = async (p: MaterialProduct) => {
    if (window.confirm(isHi ? `क्या आप "${p.name}" को हटाना चाहते हैं?` : `Delete product "${p.name}" from Firestore?`)) {
      await materialMarketplaceService.deleteProduct(p.id);
      notify(isHi ? 'उत्पाद हटा दिया गया' : 'Product deleted from Firestore');
    }
  };

  const filtered = products.filter((p) => {
    if (selectedCat !== 'ALL' && p.category !== selectedCat) return false;
    if (searchQ) {
      const q = searchQ.toLowerCase();
      const match = p.name.toLowerCase().includes(q) || (p.nameHi && p.nameHi.includes(q)) || p.brand.toLowerCase().includes(q);
      if (!match) return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-950 via-slate-900 to-amber-950 text-white p-5 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3 border border-amber-500/20">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">
            <Package className="w-4 h-4" />
            <span>{isHi ? 'निर्माण सामग्री बाजार प्रबंधन' : 'Materials Market CMS'}</span>
            <span className="text-slate-400">•</span>
            <span className="text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30 text-[10px]">
              Firestore: marketplace_products
            </span>
          </div>
          <h2 className="text-xl font-black">
            {isHi ? 'थोक निर्माण सामग्री व मंडी दरें' : 'Construction Material Products & Mandi Rates'}
          </h2>
          <p className="text-xs text-amber-200 mt-0.5">
            {isHi 
              ? 'यहाँ से एडमिन नया उत्पाद जोड़ सकता है, थोक मंडी रेट तुरंत बदल सकता है और स्टॉक की स्थिति नियंत्रित कर सकता है।'
              : 'Add materials, update live Mandi rates, and manage supplier listings in Firestore.'}
          </p>
        </div>

        <button
          onClick={() => setIsAdding(true)}
          className="flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md shrink-0 transition"
        >
          <Plus className="w-4 h-4" />
          <span>{isHi ? '+ नया उत्पाद जोड़ें' : '+ Add New Material'}</span>
        </button>
      </div>

      {notification && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs font-semibold flex items-center space-x-2 shadow-xs">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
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

        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder={isHi ? 'ब्रांड, नाम या ग्रेड खोजें...' : 'Search brand, grade...'}
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            className="w-full border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs bg-white"
          />
        </div>
      </div>

      {/* Add Product Modal Form */}
      {isAdding && (
        <form onSubmit={handleCreateProduct} className="bg-amber-50/70 border-2 border-amber-300 rounded-2xl p-5 space-y-4 text-xs">
          <div className="flex items-center justify-between pb-2 border-b border-amber-200">
            <h3 className="font-bold text-sm text-amber-950 flex items-center space-x-2">
              <Plus className="w-4 h-4 text-amber-700" />
              <span>{isHi ? 'नया निर्माण सामग्री उत्पाद जोड़ें (Firestore)' : 'Add New Material to Firestore'}</span>
            </h3>
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'सामग्री का नाम (English):' : 'Material Name (En):'}</label>
              <input
                type="text"
                value={nameEn}
                onChange={(e) => setNameEn(e.target.value)}
                placeholder="e.g. UltraTech Weather Plus Cement"
                className="w-full border border-slate-300 rounded-xl p-2 bg-white"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'सामग्री का नाम (हिंदी):' : 'Material Name (Hi):'}</label>
              <input
                type="text"
                value={nameHi}
                onChange={(e) => setNameHi(e.target.value)}
                placeholder="e.g. अल्ट्राटेक वेदर प्लस सीमेंट"
                className="w-full border border-slate-300 rounded-xl p-2 bg-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'श्रेणी (Category):' : 'Category:'}</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MaterialCategory)}
                className="w-full border border-slate-300 rounded-xl p-2 bg-white font-bold"
              >
                {MATERIAL_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>{isHi ? c.labelHi : c.labelEn}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'ब्रांड (Brand):' : 'Brand:'}</label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. UltraTech, Tata, Kajaria"
                className="w-full border border-slate-300 rounded-xl p-2 bg-white"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'सीधा मंडी रेट (₹):' : 'Direct Rate (₹):'}</label>
              <input
                type="number"
                step="any"
                value={pricePerUnit}
                onChange={(e) => setPricePerUnit(Number(e.target.value))}
                className="w-full border border-slate-300 rounded-xl p-2 bg-white font-mono font-bold"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'इकाई (Unit):' : 'Unit:'}</label>
              <input
                type="text"
                value={unit}
                onChange={(e) => setUnit(e.target.value)}
                placeholder="e.g. Per Bag (50 kg), Per Sq Ft, Per Ton"
                className="w-full border border-slate-300 rounded-xl p-2 bg-white"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'न्यूनतम ऑर्डर (Min Order):' : 'Min Order Qty:'}</label>
              <input
                type="number"
                value={minOrder}
                onChange={(e) => setMinOrder(Number(e.target.value))}
                className="w-full border border-slate-300 rounded-xl p-2 bg-white font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">{isHi ? 'तकनीकी विवरण / स्पेसिफिकेशन:' : 'Specification & Grade:'}</label>
            <input
              type="text"
              value={spec}
              onChange={(e) => setSpec(e.target.value)}
              placeholder="e.g. IS: 269 Certified, Water repellent active silanes, 53 Grade"
              className="w-full border border-slate-300 rounded-xl p-2 bg-white"
            />
          </div>

          <div className="flex items-center justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAdding(false)}
              className="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl text-xs"
            >
              {isHi ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md flex items-center space-x-1"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isHi ? 'Firestore में सुरक्षित करें' : 'Save Product to Firestore'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Products Table */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden text-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
              <th className="p-3">{isHi ? 'उत्पाद व ब्रांड' : 'Product & Brand'}</th>
              <th className="p-3">{isHi ? 'श्रेणी' : 'Category'}</th>
              <th className="p-3">{isHi ? 'थोक मंडी दर (₹)' : 'Rate / Unit'}</th>
              <th className="p-3">{isHi ? 'न्यूनतम ऑर्डर' : 'Min Order'}</th>
              <th className="p-3">{isHi ? 'स्टॉक स्थिति' : 'Stock'}</th>
              <th className="p-3 text-right">{isHi ? 'नियंत्रण' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filtered.map((prod) => (
              <tr key={prod.id} className="hover:bg-amber-50/40 transition">
                <td className="p-3">
                  <div className="font-bold text-slate-900">{prod.name}</div>
                  <div className="text-[11px] text-amber-900 font-semibold">{prod.nameHi}</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                    Brand: {prod.brand} • Supplier: {prod.supplierName}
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
                    <div className="flex items-center space-x-1.5 group cursor-pointer" onClick={() => { setEditingPriceId(prod.id); setTempPrice(prod.pricePerUnit); }}>
                      <span className="font-black text-amber-900 text-sm">₹{prod.pricePerUnit}</span>
                      <span className="text-[10px] text-slate-500">/{prod.unit}</span>
                      <Edit3 className="w-3 h-3 text-slate-400 group-hover:text-blue-600" />
                    </div>
                  )}
                </td>
                <td className="p-3 font-mono text-[11px]">
                  {prod.minOrderQuantity}
                </td>
                <td className="p-3">
                  <button
                    onClick={() => handleToggleStock(prod)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                      prod.inStock
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                        : 'bg-rose-100 text-rose-800 border-rose-300 hover:bg-rose-200'
                    }`}
                  >
                    {prod.inStock ? (isHi ? 'उपलब्ध' : 'In Stock') : (isHi ? 'स्टॉक समाप्त' : 'Out of Stock')}
                  </button>
                </td>
                <td className="p-3 text-right">
                  <button
                    onClick={() => handleDelete(prod)}
                    className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition"
                    title={isHi ? 'हटाएं' : 'Delete'}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

