import React, { useState, useEffect } from 'react';
import { 
  ShoppingBag, 
  Search, 
  MapPin, 
  Phone, 
  MessageCircle, 
  ShieldCheck, 
  Truck, 
  Tag, 
  CheckCircle2, 
  Star, 
  ExternalLink,
  Layers,
  Filter,
  DollarSign
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { materialMarketplaceService } from '../../services/materialMarketplaceService';
import { MaterialProduct, MaterialCategory } from '../../../../shared/types/boq';
import { LAUNCH_CITY } from '../../../../shared/constants/locations';

export const MaterialMarketplace: React.FC = () => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();

  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [selectedSector, setSelectedSector] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [, setTick] = useState<number>(0);

  useEffect(() => {
    const unsub = materialMarketplaceService.subscribe(() => {
      setTick((t) => t + 1);
    });
    return unsub;
  }, []);

  // Bulk enquiry modal state
  const [selectedProductForEnquiry, setSelectedProductForEnquiry] = useState<MaterialProduct | null>(null);
  const [enquiryQty, setEnquiryQty] = useState<number>(50);
  const [deliverySector, setDeliverySector] = useState<string>(LAUNCH_CITY.sectors[10] || 'Sector 15');
  const [enquiryNotes, setEnquiryNotes] = useState<string>('');

  const products = materialMarketplaceService.searchProducts(
    searchQuery,
    selectedCategory,
    selectedSector
  );

  const categoriesList: { id: string; labelEn: string; labelHi: string }[] = [
    { id: 'ALL', labelEn: 'All Building Materials', labelHi: 'सभी निर्माण सामग्रियां' },
    { id: 'CEMENT', labelEn: 'Cement', labelHi: 'सीमेंट (Cement)' },
    { id: 'STEEL', labelEn: 'TMT Steel Rebars', labelHi: 'सरिया / टीएमटी स्टील' },
    { id: 'BRICKS_BLOCKS', labelEn: 'Bricks & AAC Blocks', labelHi: 'ईंटें व ब्लॉक' },
    { id: 'SAND_AGGREGATE', labelEn: 'Sand & Rori (Aggregate)', labelHi: 'रेत, बदरपुर व रोड़ी' },
    { id: 'TILES_MARBLE', labelEn: 'Tiles & Marble', labelHi: 'टाइल्स व मार्बल' },
    { id: 'PAINTS_PUTTY', labelEn: 'Paints & Wall Putty', labelHi: 'पेंट व पुट्टी' },
    { id: 'ADHESIVES_CHEMICALS', labelEn: 'Waterproofing & Adhesives', labelHi: 'वाटरप्रूफिंग व केमिकल' }
  ];

  const handleOpenWhatsApp = (product: MaterialProduct, qty?: number) => {
    const url = materialMarketplaceService.generateWhatsAppEnquiryUrl({
      supplierId: product.supplierId,
      customerName: currentUser?.fullName || 'Labour Bazar Customer',
      customerPhone: currentUser?.mobileNumber || '+9198XXXXXXXX',
      deliverySector: deliverySector,
      productName: product.name,
      quantity: qty || product.minOrderQuantity,
      unit: product.unit,
      notes: enquiryNotes || 'Need delivery within 2 days in Faridabad.'
    });

    window.open(url, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-amber-950 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-slate-700/80">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <ShoppingBag className="w-4 h-4" />
              <span>{language === 'hi' ? 'लेबर बाज़ार – निर्माण सामग्री बाजार' : 'Labour Bazar – Material Marketplace'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {language === 'hi' ? 'फरीदाबाद निर्माण सामग्री बाजार (Mandi Rates)' : 'Faridabad Construction Materials Marketplace'}
            </h1>
            <p className="mt-1 text-sm text-slate-300 max-w-2xl">
              {language === 'hi'
                ? 'सीमेंट, सरिया (TMT), ईंट, बदरपुर, टाइल्स व पेंट सीधे स्थानीय सप्लायरों व डीलरों से मंगाएं। सीधा भुगतान, शून्य बिचौलिया शुल्क।'
                : 'Direct bulk pricing for Cement, TMT Steel, Bricks, Sand, Aggregate, Tiles & Paints from verified Faridabad distributors. Zero platform markup.'}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="bg-slate-800/80 border border-slate-700 rounded-xl p-3 text-xs">
              <span className="text-slate-400 block">{language === 'hi' ? 'सक्रिय वितरण क्षेत्र:' : 'Active Delivery Zone:'}</span>
              <span className="font-bold text-amber-400">Faridabad &amp; Greater Faridabad Hub</span>
            </div>
          </div>
        </div>

        {/* Trust Badges */}
        <div className="mt-5 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-3">
          <div className="flex items-center space-x-2 text-emerald-400">
            <ShieldCheck className="w-4 h-4" />
            <span>{language === 'hi' ? '100% सीधा भुगतान: डिलीवरी पर सप्लायर को नकद या यूपीआई' : '100% Direct Settlement with Supplier (COD/UPI)'}</span>
          </div>
          <div className="flex items-center space-x-2 text-amber-400">
            <Truck className="w-4 h-4" />
            <span>{language === 'hi' ? 'डोरस्टेप साइट डिलीवरी (1 से 2 दिन)' : 'Site Delivery within 24-48 Hours'}</span>
          </div>
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-thin">
        {categoriesList.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition border ${
              selectedCategory === cat.id
                ? 'bg-amber-500 text-slate-950 border-amber-600 shadow'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
            }`}
          >
            {language === 'hi' ? cat.labelHi : cat.labelEn}
          </button>
        ))}
      </div>

      {/* Filters Toolbar */}
      <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        {/* Search */}
        <div className="relative sm:col-span-2">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={language === 'hi' ? 'सामग्री, ब्रांड (उदा. UltraTech, Tata Tiscon, Kajaria, Asian Paints) खोजें...' : 'Search brand, grade, specification (e.g. UltraTech, Tata Tiscon, Bricks)...'}
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
          />
        </div>

        {/* Sector Filter */}
        <div>
          <select
            value={selectedSector}
            onChange={(e) => setSelectedSector(e.target.value)}
            className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none text-slate-700"
          >
            <option value="ALL">
              {language === 'hi' ? 'सभी फरीदाबाद सेक्टर (All Sectors)' : 'All Faridabad Sectors'}
            </option>
            {LAUNCH_CITY.sectors.map((sec) => (
              <option key={sec} value={sec}>{sec}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Product Catalog Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between text-xs text-slate-600 px-1">
          <span>
            {language === 'hi' 
              ? `कुल उपलब्ध उत्पाद: ${products.length}` 
              : `Total Available Products: ${products.length}`}
          </span>
          <span className="text-slate-400">
            {language === 'hi' ? 'थोक व खुदरा मंडी दरें' : 'Direct Mandi & Distributor Rates'}
          </span>
        </div>

        {products.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
            <ShoppingBag className="w-12 h-12 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-700">
              {language === 'hi' ? 'कोई सामग्री उत्पाद नहीं मिला' : 'No Material Products Found'}
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              {language === 'hi'
                ? 'कृपया खोज शब्द बदलें या सभी श्रेणियां चुनें।'
                : 'Please try another search keyword or select all categories.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {products.map((product) => {
              const supplier = materialMarketplaceService.getSupplierById(product.supplierId);
              return (
              <div
                key={product.id}
                className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200 hover:border-amber-400 transition flex flex-col justify-between"
              >
                <div>
                  {/* Product Image Thumbnail */}
                  {product.imageUrl && (
                    <div className="mb-3 rounded-xl overflow-hidden h-40 bg-slate-100 border border-slate-200">
                      <img 
                        src={product.imageUrl} 
                        alt={product.name} 
                        className="w-full h-full object-cover hover:scale-105 transition duration-300"
                      />
                    </div>
                  )}

                  {/* Category and Stock Badge */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 px-2 py-0.5 rounded">
                      {product.brand}
                    </span>
                    {product.inStock ? (
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center space-x-1">
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{language === 'hi' ? 'स्टॉक उपलब्ध' : 'In Stock'}</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded-full">
                        {language === 'hi' ? 'स्टॉक समाप्त' : 'Out of Stock'}
                      </span>
                    )}
                  </div>

                  {/* Product Title */}
                  <h3 className="text-base font-bold text-slate-900 line-clamp-1">
                    {language === 'hi' ? product.nameHi : product.name}
                  </h3>

                  {/* Specification */}
                  <p className="text-xs text-slate-500 mt-1 line-clamp-2">
                    {product.specification}
                  </p>

                  {/* Price Box */}
                  <div className="mt-3 p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-baseline justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 uppercase font-semibold block">
                        {language === 'hi' ? 'सीधी डीलर दर' : 'Direct Rate'}
                      </span>
                      <span className="text-xl font-extrabold text-amber-700">
                        ₹{product.pricePerUnit.toLocaleString('en-IN')}
                      </span>
                      <span className="text-xs text-slate-500 font-medium ml-1">
                        / {product.unit}
                      </span>
                    </div>

                    <div className="text-right text-[11px] text-slate-500">
                      <span>{language === 'hi' ? 'न्यूनतम ऑर्डर:' : 'Min Order:'}</span>
                      <span className="font-bold text-slate-700 ml-1">
                        {product.minOrderQuantity}
                      </span>
                    </div>
                  </div>

                  {/* Supplier info */}
                  <div className="mt-3 pt-3 border-t border-slate-100 text-xs">
                    <div className="flex items-center space-x-2 text-slate-700 font-semibold truncate">
                      {supplier?.signboardUrl ? (
                        <img 
                          src={supplier.signboardUrl} 
                          alt={supplier.businessName} 
                          className="w-5 h-5 rounded-md object-cover border border-slate-300 shrink-0" 
                        />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                      )}
                      <span className="truncate">{product.supplierName}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] text-slate-400 mt-0.5">
                      <span className="flex items-center space-x-1">
                        <Truck className="w-3 h-3" />
                        <span>{product.deliveryTimeDays} {language === 'hi' ? 'दिन में डिलीवरी' : 'Day Delivery'}</span>
                      </span>
                      <span>Faridabad Mandi</span>
                    </div>
                  </div>
                </div>

                {/* Direct Action Buttons: Call & WhatsApp */}
                <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
                  <a
                    href={`tel:${product.supplierPhone}`}
                    className="py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition flex items-center justify-center space-x-1.5"
                  >
                    <Phone className="w-3.5 h-3.5 text-slate-600" />
                    <span>{language === 'hi' ? 'कॉल करें' : 'Call Dealer'}</span>
                  </a>

                  <button
                    onClick={() => {
                      setSelectedProductForEnquiry(product);
                      setEnquiryQty(product.minOrderQuantity);
                    }}
                    className="py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm flex items-center justify-center space-x-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>{language === 'hi' ? 'व्हाट्सएप पूछताछ' : 'WhatsApp'}</span>
                  </button>
                </div>
              </div>
              );
            })}
          </div>
        )}
      </div>

      {/* WhatsApp Bulk Enquiry Dialog */}
      {selectedProductForEnquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-xs">
            <div className="flex items-center justify-between border-b pb-3 mb-4">
              <div>
                <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">
                  {language === 'hi' ? 'सीधी सामग्री पूछताछ (Direct Enquiry)' : 'Direct WhatsApp RFQ'}
                </span>
                <h3 className="text-sm font-bold text-slate-900 mt-0.5">
                  {selectedProductForEnquiry.name}
                </h3>
              </div>
              <button
                onClick={() => setSelectedProductForEnquiry(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3">
              <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                <div className="flex justify-between font-semibold text-slate-700">
                  <span>{language === 'hi' ? 'डीलर दर:' : 'Dealer Rate:'}</span>
                  <span className="text-amber-800 font-bold">
                    ₹{selectedProductForEnquiry.pricePerUnit} / {selectedProductForEnquiry.unit}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Supplier: {selectedProductForEnquiry.supplierName}
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? `मात्रा दर्ज करें (${selectedProductForEnquiry.unit})` : `Quantity Needed (${selectedProductForEnquiry.unit})`}
                </label>
                <input
                  type="number"
                  min={selectedProductForEnquiry.minOrderQuantity}
                  value={enquiryQty}
                  onChange={(e) => setEnquiryQty(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
                <span className="text-[10px] text-slate-400 mt-0.5 block">
                  {language === 'hi' ? `न्यूनतम ऑर्डर मात्रा: ${selectedProductForEnquiry.minOrderQuantity}` : `Minimum order quantity: ${selectedProductForEnquiry.minOrderQuantity}`}
                </span>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'डिलीवरी स्थान (फरीदाबाद सेक्टर)' : 'Delivery Sector in Faridabad'}
                </label>
                <select
                  value={deliverySector}
                  onChange={(e) => setDeliverySector(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none text-slate-800"
                >
                  {LAUNCH_CITY.sectors.map((sec) => (
                    <option key={sec} value={sec}>{sec}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'विशेष टिप्पणी (वैकल्पिक)' : 'Notes / Site Unloading Details'}
                </label>
                <textarea
                  rows={2}
                  value={enquiryNotes}
                  onChange={(e) => setEnquiryNotes(e.target.value)}
                  placeholder={language === 'hi' ? 'डिलीवरी का समय, अनलोडिंग व्यवस्था आदि...' : 'Delivery timeline, site road access, etc.'}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                />
              </div>

              <div className="pt-2 flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={() => setSelectedProductForEnquiry(null)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-100"
                >
                  {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    handleOpenWhatsApp(selectedProductForEnquiry, enquiryQty);
                    setSelectedProductForEnquiry(null);
                  }}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg shadow flex items-center space-x-1.5"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>{language === 'hi' ? 'व्हाट्सएप भेजें' : 'Send on WhatsApp'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

