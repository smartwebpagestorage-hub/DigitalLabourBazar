import React, { useState, useEffect } from 'react';
import { 
  Store, 
  MapPin, 
  PlusCircle, 
  Package, 
  DollarSign, 
  CheckCircle, 
  Share2, 
  Camera, 
  TrendingUp, 
  FileSpreadsheet,
  Trash2,
  Edit2,
  Users,
  Layers,
  Calendar,
  Download
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { shopkeeperService } from '../../services/shopkeeperService';
import { systemSettingsService } from '../../services/systemSettingsService';
import { 
  ShopkeeperInventoryItem, 
  ShopkeeperDailySalesRecord, 
  ShopkeeperLoginCommissionRecord 
} from '../../../../shared/types/shopkeeper';

export const ShopkeeperDashboard: React.FC = () => {
  const { currentUser } = useAuth();
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [activeTab, setActiveTab] = useState<'overview' | 'inventory' | 'sales_register' | 'commissions'>('overview');
  const [inventory, setInventory] = useState<ShopkeeperInventoryItem[]>([]);
  const [salesRecords, setSalesRecords] = useState<ShopkeeperDailySalesRecord[]>([]);
  const [commissions, setCommissions] = useState<ShopkeeperLoginCommissionRecord[]>([]);
  const [pricingSettings, setPricingSettings] = useState(systemSettingsService.getSettings());

  // Inventory Item Modal State
  const [showAddItem, setShowAddItem] = useState<boolean>(false);
  const [editingItem, setEditingItem] = useState<ShopkeeperInventoryItem | null>(null);
  const [itemName, setItemName] = useState<string>('');
  const [inStock, setInStock] = useState<number>(50);
  const [salesToday, setSalesToday] = useState<number>(0);
  const [unitPrice, setUnitPrice] = useState<number>(100);
  const [unit, setUnit] = useState<string>('pcs');
  const [remarks, setRemarks] = useState<string>('');
  const [itemPhotoUrl, setItemPhotoUrl] = useState<string>('');

  // Daily Sale Record Modal
  const [showRecordSale, setShowRecordSale] = useState<boolean>(false);
  const [selectedItemId, setSelectedItemId] = useState<string>('');
  const [saleQuantity, setSaleQuantity] = useState<number>(1);
  const [customerName, setCustomerName] = useState<string>('');

  const shopkeeperId = currentUser?.id || 'DEMO_SHOPKEEPER';
  const referralCode = currentUser?.referralCode || `SHP-${currentUser?.mobileNumber?.slice(-4) || '9988'}`;

  useEffect(() => {
    shopkeeperService.setActiveShopkeeper(shopkeeperId);

    const loadData = () => {
      let inv = shopkeeperService.getInventory(shopkeeperId);
      if (inv.length === 0) {
        // Seed initial items for first view
        shopkeeperService.addInventoryItem({
          shopkeeperId,
          itemName: 'सीमेंट बैग (OPC 53 Grade Cement)',
          inStock: 120,
          salesToday: 15,
          unitPrice: 380,
          unit: 'bag',
          remarks: 'UltraTech / Ambuja fresh batch'
        });
        shopkeeperService.addInventoryItem({
          shopkeeperId,
          itemName: 'लाल ईंट अव्वल (Red Clay Bricks Class 1)',
          inStock: 5000,
          salesToday: 800,
          unitPrice: 8,
          unit: 'pcs',
          remarks: 'Faridabad Bhatta supply'
        });
        shopkeeperService.addInventoryItem({
          shopkeeperId,
          itemName: 'सुरक्षा हेलमेट (Safety Helmet ISI)',
          inStock: 45,
          salesToday: 5,
          unitPrice: 220,
          unit: 'pcs',
          remarks: 'Yellow & White certified'
        });
        inv = shopkeeperService.getInventory(shopkeeperId);
      }
      setInventory(inv);
      setSalesRecords(shopkeeperService.getSalesRecords(shopkeeperId));
      setCommissions(shopkeeperService.getCommissions(shopkeeperId));
    };

    loadData();
    const unsubShop = shopkeeperService.subscribe(loadData);
    const unsubPrice = systemSettingsService.subscribe((s) => setPricingSettings(s));

    return () => {
      unsubShop();
      unsubPrice();
    };
  }, [shopkeeperId]);

  const handleSaveItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim()) return;

    if (editingItem) {
      await shopkeeperService.updateInventoryItem(editingItem.id, {
        itemName,
        inStock,
        salesToday,
        unitPrice,
        unit,
        remarks,
        itemPhotoUrl
      });
    } else {
      await shopkeeperService.addInventoryItem({
        shopkeeperId,
        itemName,
        inStock,
        salesToday,
        unitPrice,
        unit,
        remarks,
        itemPhotoUrl
      });
    }

    setShowAddItem(false);
    setEditingItem(null);
    setItemName('');
    setRemarks('');
  };

  const handleRecordSale = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedItemId || saleQuantity <= 0) return;

    const item = inventory.find((i) => i.id === selectedItemId);
    if (!item) return;

    await shopkeeperService.recordSale(
      shopkeeperId,
      selectedItemId,
      saleQuantity,
      item.unitPrice || 100,
      customerName
    );

    setShowRecordSale(false);
    setSelectedItemId('');
    setSaleQuantity(1);
    setCustomerName('');
  };

  const handleDeleteItem = async (itemId: string) => {
    if (confirm(isHi ? 'क्या आप इस आइटम को इन्वेंट्री से हटाना चाहते हैं?' : 'Delete this SKU?')) {
      await shopkeeperService.deleteInventoryItem(shopkeeperId, itemId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Shopkeeper Banner */}
      <div className="bg-gradient-to-r from-emerald-800 via-teal-900 to-slate-900 rounded-2xl p-6 text-white shadow-lg">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border-2 border-emerald-400/40 flex items-center justify-center text-2xl font-black text-emerald-300">
              <Store className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl md:text-2xl font-black">
                  {currentUser?.shopName || 'लेबर बाजार शॉपकीपर (दुकानदार)'}
                </h1>
                <span className="bg-emerald-400 text-emerald-950 text-xs font-bold px-2 py-0.5 rounded-full">
                  {isHi ? 'अधिकृत मर्चेंट' : 'Authorized Merchant'}
                </span>
              </div>
              <p className="text-emerald-200 text-xs md:text-sm mt-0.5">
                {currentUser?.shopVariety || 'हार्डवेयर, सेनेटरी व निर्माण सामग्री स्टोर'} • 500 SKU {isHi ? 'इन्वेंट्री क्षमता' : 'Capacity'}
              </p>
              <div className="flex flex-wrap items-center gap-3 mt-2 text-xs text-emerald-100">
                <span className="flex items-center space-x-1">
                  <MapPin className="w-3.5 h-3.5 text-amber-300" />
                  <span>{currentUser?.location?.sector || 'फरीदाबाद मेन मार्केट'}</span>
                </span>
                <span>•</span>
                <span className="bg-emerald-950/60 px-2 py-0.5 rounded text-[11px] font-mono flex items-center space-x-1">
                  <Share2 className="w-3 h-3 text-amber-300" />
                  <span>रेफरल कोड: {referralCode}</span>
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              onClick={() => {
                setEditingItem(null);
                setItemName('');
                setInStock(50);
                setSalesToday(0);
                setShowAddItem(true);
              }}
              className="bg-emerald-500 hover:bg-emerald-400 text-emerald-950 font-black text-xs px-3.5 py-2.5 rounded-xl shadow-md transition flex items-center space-x-1.5"
            >
              <PlusCircle className="w-4 h-4" />
              <span>{isHi ? 'नया SKU जोड़ें' : 'Add Item'}</span>
            </button>
            <button
              onClick={() => setShowRecordSale(true)}
              className="bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs px-3.5 py-2.5 rounded-xl shadow-md transition flex items-center space-x-1.5"
            >
              <TrendingUp className="w-4 h-4" />
              <span>{isHi ? 'दैनिक बिक्री दर्ज करें' : 'Record Sale'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-200 space-x-2 overflow-x-auto text-xs font-bold">
        {[
          { id: 'overview', labelHi: 'दुकान ओवरव्यू', labelEn: 'Overview', icon: <Layers className="w-4 h-4" /> },
          { id: 'inventory', labelHi: `इन्वेंट्री रजिस्टर (${inventory.length}/500)`, labelEn: `Inventory (${inventory.length}/500)`, icon: <Package className="w-4 h-4" /> },
          { id: 'sales_register', labelHi: 'दैनिक बिक्री बही (Daily Sales)', labelEn: 'Daily Sales', icon: <FileSpreadsheet className="w-4 h-4" /> },
          { id: 'commissions', labelHi: 'कामगार लॉगिन कमीशन (₹2)', labelEn: 'Login Commission (₹2)', icon: <DollarSign className="w-4 h-4" /> }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center space-x-1.5 px-4 py-2.5 border-b-2 transition whitespace-nowrap ${
              activeTab === tab.id
                ? 'border-emerald-600 text-emerald-800 bg-emerald-50/50'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.icon}
            <span>{isHi ? tab.labelHi : tab.labelEn}</span>
          </button>
        ))}
      </div>

      {/* TAB 1: OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'सक्रिय इन्वेंट्री आइटम्स' : 'Active SKUs'}</p>
              <p className="text-2xl font-black text-emerald-900 mt-1">{inventory.length} / 500</p>
              <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'अधिकतम 500 आइटम सीमा' : 'Max 500 SKUs limit'}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'आज की कुल बिक्री' : "Today's Sales"}</p>
              <p className="text-2xl font-black text-blue-900 mt-1">
                ₹{inventory.reduce((acc, i) => acc + (i.salesToday || 0) * (i.unitPrice || 0), 0).toLocaleString()}
              </p>
              <p className="text-[11px] text-emerald-600 mt-1">{isHi ? 'दुकानदार बहीखाता' : 'Live daily register'}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'रेफर किए गए कामगार' : 'Referred Workers'}</p>
              <p className="text-2xl font-black text-indigo-700 mt-1">28</p>
              <p className="text-[11px] text-slate-500 mt-1">{isHi ? 'रेफरल कोड द्वारा जुड़े' : 'Joined via ref code'}</p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs">
              <p className="text-xs text-slate-500 font-semibold">{isHi ? 'लॉगिन कमीशन अर्जित' : 'Login Commissions'}</p>
              <p className="text-2xl font-black text-emerald-600 mt-1">
                ₹{pricingSettings.shopkeeper.loginCommissionPayable ? 28 * pricingSettings.shopkeeper.loginCommissionPayable : 56}
              </p>
              <p className="text-[11px] text-slate-500 mt-1">
                ₹{pricingSettings.shopkeeper.loginCommissionPayable || 2} {isHi ? 'प्रति कामगार लॉगिन' : 'per worker login'}
              </p>
            </div>
          </div>

          {/* Pricing rules info */}
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 text-xs text-emerald-950">
            <h3 className="font-bold text-sm mb-1 text-emerald-900">
              {isHi ? 'दुकानदार नियम एवं कमीशन संरचना (Labour Bazar)' : 'Shopkeeper Rules & Commission Structure (Labour Bazar)'}
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-2">
              <div className="bg-white p-2 rounded border border-emerald-200">
                <span className="text-slate-500 block">{isHi ? 'वार्षिक पंजीकरण शुल्क:' : 'Annual Reg Fee:'}</span>
                <strong className="text-emerald-900 font-bold">₹{pricingSettings.shopkeeper.registrationFee} / {isHi ? '1 वर्ष' : '1 year'}</strong>
              </div>
              <div className="bg-white p-2 rounded border border-emerald-200">
                <span className="text-slate-500 block">{isHi ? 'इन्वेंट्री प्रबंधन सीमा:' : 'Inventory Limit:'}</span>
                <strong>500 {isHi ? 'आइटम्स (SKU)' : 'Items'}</strong>
              </div>
              <div className="bg-white p-2 rounded border border-emerald-200">
                <span className="text-slate-500 block">{isHi ? 'कामगार लॉगिन कमीशन:' : 'Worker Login Comm:'}</span>
                <strong className="text-emerald-700 font-black">₹{pricingSettings.shopkeeper.loginCommissionPayable || 2} / {isHi ? 'कामगार लॉगिन' : 'login'}</strong>
              </div>
              <div className="bg-white p-2 rounded border border-emerald-200">
                <span className="text-slate-500 block">{isHi ? 'ओटीपी शुल्क:' : 'OTP Charge:'}</span>
                <strong>₹{pricingSettings.shopkeeper.otpCharge}</strong>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INVENTORY REGISTER (500 ITEMS) */}
      {activeTab === 'inventory' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-sm text-slate-900">
                {isHi ? 'इन्वेंट्री प्रबंधन रजिस्टर (अधिकतम 500 सामग्री)' : 'Shop Inventory Register (Max 500 SKUs)'}
              </h3>
              <p className="text-xs text-slate-500">
                {isHi ? 'आइटम नाम, फोटो, स्टॉक में, आज की बिक्री, शेष बैलेंस एवं टिप्पणी' : 'Items name, photo, stock, sales today, balance, remarks'}
              </p>
            </div>
            <button
              onClick={() => {
                setEditingItem(null);
                setItemName('');
                setInStock(50);
                setSalesToday(0);
                setShowAddItem(true);
              }}
              disabled={inventory.length >= 500}
              className="bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg flex items-center space-x-1"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              <span>{isHi ? 'नया आइटम जोड़ें' : 'Add Item'}</span>
            </button>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                <tr>
                  <th className="p-3">#</th>
                  <th className="p-3">सामग्री नाम (Items Name)</th>
                  <th className="p-3">फोटो (Photo)</th>
                  <th className="p-3 text-right">स्टॉक में (In Stock)</th>
                  <th className="p-3 text-right">आज की बिक्री (Sales Today)</th>
                  <th className="p-3 text-right">शेष (Balance)</th>
                  <th className="p-3">दर / इकाई (Rate/Unit)</th>
                  <th className="p-3">टिप्पणी (Remarks)</th>
                  <th className="p-3 text-center">कार्रवाई (Action)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inventory.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/80">
                    <td className="p-3 font-semibold text-slate-400">{idx + 1}</td>
                    <td className="p-3 font-bold text-slate-900">{item.itemName}</td>
                    <td className="p-3">
                      {item.itemPhotoUrl ? (
                        <img src={item.itemPhotoUrl} alt={item.itemName} className="w-8 h-8 rounded object-cover border" />
                      ) : (
                        <div className="w-8 h-8 rounded bg-slate-100 flex items-center justify-center text-slate-400">
                          <Package className="w-4 h-4" />
                        </div>
                      )}
                    </td>
                    <td className="p-3 text-right font-mono font-bold text-blue-900">{item.inStock}</td>
                    <td className="p-3 text-right font-mono font-bold text-emerald-700">{item.salesToday || 0}</td>
                    <td className="p-3 text-right font-mono font-black text-indigo-950">{item.balance}</td>
                    <td className="p-3 font-mono font-semibold">₹{item.unitPrice}/{item.unit || 'pc'}</td>
                    <td className="p-3 text-slate-500 max-w-xs truncate">{item.remarks || '-'}</td>
                    <td className="p-3 text-center">
                      <div className="flex items-center justify-center space-x-1">
                        <button
                          onClick={() => {
                            setEditingItem(item);
                            setItemName(item.itemName);
                            setInStock(item.inStock);
                            setSalesToday(item.salesToday || 0);
                            setUnitPrice(item.unitPrice || 100);
                            setUnit(item.unit || 'pcs');
                            setRemarks(item.remarks || '');
                            setShowAddItem(true);
                          }}
                          className="p-1 hover:bg-slate-200 rounded text-blue-600"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-1 hover:bg-slate-200 rounded text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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

      {/* TAB 3: DAILY SALES REGISTER */}
      {activeTab === 'sales_register' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-900">
              {isHi ? 'दैनिक बिक्री रजिस्टर (Daily Sales Log)' : 'Daily Sales Register'}
            </h3>
            <button
              onClick={() => setShowRecordSale(true)}
              className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs px-3.5 py-1.5 rounded-lg flex items-center space-x-1"
            >
              <TrendingUp className="w-3.5 h-3.5" />
              <span>{isHi ? 'बिक्री दर्ज करें' : 'Record Sale'}</span>
            </button>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-50 text-slate-600 font-bold">
                <tr>
                  <th className="p-2.5">दिनांक (Date)</th>
                  <th className="p-2.5">सामग्री (Item)</th>
                  <th className="p-2.5 text-right">मात्रा (Qty)</th>
                  <th className="p-2.5 text-right">दर (Price)</th>
                  <th className="p-2.5 text-right">कुल राशि (Total)</th>
                  <th className="p-2.5">ग्राहक (Customer)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {salesRecords.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-4 text-center text-slate-500">
                      {isHi ? 'आज अभी तक कोई बिक्री दर्ज नहीं हुई है।' : 'No sales recorded yet today.'}
                    </td>
                  </tr>
                ) : (
                  salesRecords.map((s) => (
                    <tr key={s.id}>
                      <td className="p-2.5 font-medium">{s.date}</td>
                      <td className="p-2.5 font-bold text-slate-900">{s.itemName}</td>
                      <td className="p-2.5 text-right font-mono font-bold">{s.quantitySold}</td>
                      <td className="p-2.5 text-right font-mono">₹{s.unitPrice}</td>
                      <td className="p-2.5 text-right font-mono font-black text-emerald-700">₹{s.totalSaleAmount}</td>
                      <td className="p-2.5 text-slate-600">{s.customerName || '-'}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: LOGIN COMMISSIONS (₹2 PER WORKER) */}
      {activeTab === 'commissions' && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between">
            <div>
              <p className="text-xs text-emerald-900 font-bold">
                {isHi ? 'कुल अर्जित कामगार लॉगिन कमीशन (देय राशि):' : 'Total Worker Login Commission (Payable):'}
              </p>
              <p className="text-2xl font-black text-emerald-800">
                ₹{commissions.length * (pricingSettings.shopkeeper.loginCommissionPayable || 2)}
              </p>
              <p className="text-[11px] text-emerald-700">
                दर: ₹{pricingSettings.shopkeeper.loginCommissionPayable || 2} प्रति कामगार लॉगिन
              </p>
            </div>
            <button className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-lg">
              {isHi ? 'बैंक खाते में भुगतान अनुरोध' : 'Request Payout'}
            </button>
          </div>

          <h4 className="font-bold text-xs text-slate-700">
            {isHi ? 'सत्यापित कामगार लॉगिन इतिहास:' : 'Verified Worker Login Log:'}
          </h4>
          <div className="divide-y divide-slate-100 text-xs">
            {commissions.map((c) => (
              <div key={c.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <p className="font-bold text-slate-900">{c.workerName} ({c.workerMobile})</p>
                  <p className="text-[11px] text-slate-500">लॉगिन दिनांक: {c.loginDate}</p>
                </div>
                <span className="font-black text-emerald-700">+₹{c.commissionAmount}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ADD/EDIT INVENTORY ITEM MODAL */}
      {showAddItem && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl text-xs space-y-4">
            <h3 className="font-bold text-base text-slate-900">
              {editingItem 
                ? (isHi ? 'इन्वेंट्री आइटम संपादित करें' : 'Edit Inventory Item')
                : (isHi ? 'नया इन्वेंट्री आइटम जोड़ें (500 में से)' : 'Add Inventory SKU (up to 500)')}
            </h3>
            <form onSubmit={handleSaveItem} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'आइटम का नाम:' : 'Item Name:'}</label>
                <input
                  type="text"
                  placeholder={isHi ? 'उदा. अल्ट्राटेक सीमेंट बैग / लाल ईंट' : 'e.g. Cement Bag'}
                  value={itemName}
                  onChange={(e) => setItemName(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'स्टॉक में संख्या (In Stock):' : 'In Stock:'}</label>
                  <input
                    type="number"
                    min={0}
                    value={inStock}
                    onChange={(e) => setInStock(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                    required
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'आज की बिक्री (Sales Today):' : 'Sales Today:'}</label>
                  <input
                    type="number"
                    min={0}
                    value={salesToday}
                    onChange={(e) => setSalesToday(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'इकाई दर (₹):' : 'Unit Price (₹):'}</label>
                  <input
                    type="number"
                    min={0}
                    value={unitPrice}
                    onChange={(e) => setUnitPrice(Number(e.target.value))}
                    className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">{isHi ? 'इकाई (Unit):' : 'Unit:'}</label>
                  <input
                    type="text"
                    placeholder="pcs / kg / bag"
                    value={unit}
                    onChange={(e) => setUnit(e.target.value)}
                    className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'टिप्पणी (Remarks):' : 'Remarks:'}</label>
                <input
                  type="text"
                  placeholder={isHi ? 'गुणवत्ता / बैच / ब्रांड' : 'Quality / Brand details'}
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddItem(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg"
                >
                  {isHi ? 'सुरक्षित करें' : 'Save Item'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* RECORD SALE MODAL */}
      {showRecordSale && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl text-xs space-y-4">
            <h3 className="font-bold text-base text-slate-900">
              {isHi ? 'दैनिक बिक्री प्रविष्टि दर्ज करें' : 'Record Daily Sale Entry'}
            </h3>
            <form onSubmit={handleRecordSale} className="space-y-3">
              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'बिक्री सामग्री चुनें:' : 'Select Item:'}</label>
                <select
                  value={selectedItemId}
                  onChange={(e) => setSelectedItemId(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  required
                >
                  <option value="">-- {isHi ? 'सामग्री चुनें' : 'Choose Item'} --</option>
                  {inventory.map((i) => (
                    <option key={i.id} value={i.id}>
                      {i.itemName} (उपलब्ध: {i.inStock}) - ₹{i.unitPrice}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'बिक्री मात्रा:' : 'Quantity Sold:'}</label>
                <input
                  type="number"
                  min={1}
                  value={saleQuantity}
                  onChange={(e) => setSaleQuantity(Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                  required
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">{isHi ? 'ग्राहक नाम (वैकल्पिक):' : 'Customer Name:'}</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full border border-slate-300 rounded-lg p-2 font-medium"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRecordSale(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 font-bold rounded-lg"
                >
                  {isHi ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-bold rounded-lg"
                >
                  {isHi ? 'बिक्री दर्ज करें' : 'Record Sale'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

