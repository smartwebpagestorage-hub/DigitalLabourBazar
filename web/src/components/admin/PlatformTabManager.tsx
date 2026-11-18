import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Eye, 
  EyeOff, 
  ArrowUp, 
  ArrowDown, 
  Check, 
  X, 
  Layers, 
  Globe, 
  ShieldCheck, 
  Save, 
  RefreshCw,
  ShoppingBag,
  Wrench,
  Truck,
  Building2,
  Calendar,
  CreditCard,
  Sparkles,
  DollarSign,
  Briefcase
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { platformTabService } from '../../services/platformTabService';
import { PlatformTab, TabGroup } from '../../../../shared/types/platformTab';

const AVAILABLE_ICONS = [
  'Home', 'Users', 'Briefcase', 'FileSpreadsheet', 'ShoppingBag', 
  'Calculator', 'Scale', 'Wrench', 'Layers', 'MessageSquare', 
  'FileCheck2', 'Activity', 'Calendar', 'CreditCard', 'Sparkles', 
  'DollarSign', 'ShieldCheck', 'Truck', 'Store', 'Building2'
];

export const PlatformTabManager: React.FC = () => {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [tabs, setTabs] = useState<PlatformTab[]>(platformTabService.getTabs());
  const [selectedGroup, setSelectedGroup] = useState<'ALL' | TabGroup>('ALL');
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [editingTabId, setEditingTabId] = useState<string | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  // New Tab form state
  const [newTabId, setNewTabId] = useState('');
  const [newLabelEn, setNewLabelEn] = useState('');
  const [newLabelHi, setNewLabelHi] = useState('');
  const [newGroup, setNewGroup] = useState<TabGroup>('MARKET');
  const [newIcon, setNewIcon] = useState('Layers');
  const [newViewKey, setNewViewKey] = useState('home');
  const [newDescriptionEn, setNewDescriptionEn] = useState('');
  const [newDescriptionHi, setNewDescriptionHi] = useState('');

  useEffect(() => {
    const unsub = platformTabService.subscribe((updatedTabs) => {
      setTabs(updatedTabs);
    });
    return unsub;
  }, []);

  const showNotificationMsg = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  const handleCreateTab = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTabId.trim() || !newLabelEn.trim() || !newLabelHi.trim()) {
      showNotificationMsg(isHi ? 'कृपया सभी आवश्यक फ़ील्ड भरें' : 'Please fill all required fields');
      return;
    }

    const cleanId = newTabId.toLowerCase().replace(/[^a-z0-9_]/g, '_');
    const existing = tabs.find((t) => t.id === cleanId);
    if (existing) {
      showNotificationMsg(isHi ? 'इस ID का टैब पहले से मौजूद है' : 'A tab with this ID already exists');
      return;
    }

    const maxOrder = tabs.reduce((max, t) => Math.max(max, t.orderIndex), 0);

    await platformTabService.addCustomTab({
      id: cleanId,
      labelEn: newLabelEn.trim(),
      labelHi: newLabelHi.trim(),
      group: newGroup,
      icon: newIcon,
      viewKey: newViewKey.trim() || cleanId,
      orderIndex: maxOrder + 1,
      isActive: true,
      isDefault: false,
      descriptionEn: newDescriptionEn.trim(),
      descriptionHi: newDescriptionHi.trim()
    });

    setIsAddingNew(false);
    setNewTabId('');
    setNewLabelEn('');
    setNewLabelHi('');
    setNewDescriptionEn('');
    setNewDescriptionHi('');
    showNotificationMsg(isHi ? 'नया टैब सफलतापूर्वक Firestore में जोड़ा गया!' : 'New dynamic tab added to Firestore!');
  };

  const handleToggleActive = async (tab: PlatformTab) => {
    const nextState = !tab.isActive;
    await platformTabService.toggleTabActive(tab.id, nextState);
    showNotificationMsg(
      isHi 
        ? `टैब "${tab.labelHi}" अब ${nextState ? 'सक्रिय' : 'निष्क्रिय'} है` 
        : `Tab "${tab.labelEn}" is now ${nextState ? 'Active' : 'Hidden'}`
    );
  };

  const handleDelete = async (tab: PlatformTab) => {
    if (tab.isDefault) {
      showNotificationMsg(isHi ? 'सिस्टम डिफ़ॉल्ट टैब को हटाया नहीं जा सकता (केवल छिपाया जा सकता है)' : 'Cannot delete core default tab. You can deactivate it instead.');
      return;
    }

    if (window.confirm(isHi ? `क्या आप निश्चित रूप से टैब "${tab.labelHi}" को हटाना चाहते हैं?` : `Are you sure you want to delete tab "${tab.labelEn}"?`)) {
      await platformTabService.deleteTab(tab.id);
      showNotificationMsg(isHi ? 'टैब सफलतापूर्वक हटाया गया' : 'Tab deleted from Firestore');
    }
  };

  const handleMoveOrder = async (tab: PlatformTab, direction: 'UP' | 'DOWN') => {
    const sorted = [...tabs].sort((a, b) => a.orderIndex - b.orderIndex);
    const index = sorted.findIndex((t) => t.id === tab.id);

    if (direction === 'UP' && index > 0) {
      const prev = sorted[index - 1];
      const prevOrder = prev.orderIndex;
      prev.orderIndex = tab.orderIndex;
      tab.orderIndex = prevOrder;

      await platformTabService.reorderTabs([
        { id: tab.id, orderIndex: tab.orderIndex },
        { id: prev.id, orderIndex: prev.orderIndex }
      ]);
    } else if (direction === 'DOWN' && index < sorted.length - 1) {
      const next = sorted[index + 1];
      const nextOrder = next.orderIndex;
      next.orderIndex = tab.orderIndex;
      tab.orderIndex = nextOrder;

      await platformTabService.reorderTabs([
        { id: tab.id, orderIndex: tab.orderIndex },
        { id: next.id, orderIndex: next.orderIndex }
      ]);
    }
  };

  const filteredTabs = tabs.filter((t) => {
    if (selectedGroup === 'ALL') return true;
    return t.group === selectedGroup;
  });

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-sky-900 text-white p-5 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-sky-300 uppercase tracking-wider mb-1">
            <Layers className="w-4 h-4" />
            <span>{isHi ? 'लाइव नेविगेशन व टैब प्रबंधन' : 'Dynamic Navigation & Tabs CMS'}</span>
            <span className="text-slate-400">•</span>
            <span className="text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30 text-[10px]">
              Firestore: platform_tabs
            </span>
          </div>
          <h2 className="text-xl font-black">
            {isHi ? 'प्लेटफ़ॉर्म टैब एवं मॉड्यूल नियंत्रण' : 'Platform Navigation Tabs & Dynamic Modules'}
          </h2>
          <p className="text-xs text-sky-200 mt-0.5">
            {isHi 
              ? 'यहाँ से एडमिन नया टैब जोड़ सकता है, किसी भी टैब को तुरंत छिपा/दिखा सकता है और क्रम बदल सकता है। यह तुरंत सभी उपयोगकर्ताओं के स्क्रीन पर अपडेट होता है।'
              : 'Add new dynamic marketplace/manage tabs, toggle visibility instantly, and reorder navigation. Changes sync live across India.'}
          </p>
        </div>

        <button
          onClick={() => setIsAddingNew(true)}
          className="flex items-center space-x-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs shadow-md shrink-0 transition"
        >
          <Plus className="w-4 h-4" />
          <span>{isHi ? '+ नया टैब जोड़ें' : '+ Add New Tab'}</span>
        </button>
      </div>

      {notification && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs font-semibold flex items-center space-x-2 shadow-xs">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Filter Tabs by Group */}
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center space-x-2 bg-slate-100 p-1 rounded-xl text-xs font-bold">
          <button
            onClick={() => setSelectedGroup('ALL')}
            className={`px-3 py-1.5 rounded-lg transition ${
              selectedGroup === 'ALL' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {isHi ? `सभी टैब (${tabs.length})` : `All Tabs (${tabs.length})`}
          </button>
          <button
            onClick={() => setSelectedGroup('MARKET')}
            className={`px-3 py-1.5 rounded-lg transition ${
              selectedGroup === 'MARKET' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {isHi ? `मार्केट टैब (${tabs.filter((t) => t.group === 'MARKET').length})` : `Market Tabs (${tabs.filter((t) => t.group === 'MARKET').length})`}
          </button>
          <button
            onClick={() => setSelectedGroup('MANAGE')}
            className={`px-3 py-1.5 rounded-lg transition ${
              selectedGroup === 'MANAGE' ? 'bg-blue-600 text-white shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {isHi ? `प्रबंधन टैब (${tabs.filter((t) => t.group === 'MANAGE').length})` : `Manage Tabs (${tabs.filter((t) => t.group === 'MANAGE').length})`}
          </button>
        </div>

        <button
          onClick={() => platformTabService.seedDefaultTabs()}
          className="flex items-center space-x-1 text-xs text-blue-700 hover:text-blue-900 font-bold px-2.5 py-1 bg-sky-50 rounded-lg border border-sky-200"
          title="Reset to verified standard layout if needed"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{isHi ? 'डिफ़ॉल्ट टैब री-सिंक' : 'Reset / Resync Defaults'}</span>
        </button>
      </div>

      {/* Modal / Form: Add New Dynamic Tab */}
      {isAddingNew && (
        <form onSubmit={handleCreateTab} className="bg-sky-50/70 border-2 border-sky-300 rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-sky-200">
            <h3 className="font-bold text-sm text-blue-950 flex items-center space-x-2">
              <Plus className="w-4 h-4 text-blue-700" />
              <span>{isHi ? 'नया डायनामिक नेविगेशन टैब जोड़ें' : 'Add New Dynamic Platform Tab'}</span>
            </h3>
            <button
              type="button"
              onClick={() => setIsAddingNew(false)}
              className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'अद्वितीय आईडी (Slug):' : 'Unique Tab ID:'}</label>
              <input
                type="text"
                value={newTabId}
                onChange={(e) => setNewTabId(e.target.value)}
                placeholder="e.g. crane_rental, solar_installer"
                className="w-full border border-slate-300 rounded-xl p-2 font-mono bg-white"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'अंग्रेजी नाम (English Label):' : 'English Label:'}</label>
              <input
                type="text"
                value={newLabelEn}
                onChange={(e) => setNewLabelEn(e.target.value)}
                placeholder="e.g. Crane & JCB Rental"
                className="w-full border border-slate-300 rounded-xl p-2 bg-white"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'हिंदी नाम (Hindi Label):' : 'Hindi Label:'}</label>
              <input
                type="text"
                value={newLabelHi}
                onChange={(e) => setNewLabelHi(e.target.value)}
                placeholder="e.g. क्रेन व जेसीबी किराया"
                className="w-full border border-slate-300 rounded-xl p-2 bg-white"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'टैब समूह (Patti Group):' : 'Tab Group:'}</label>
              <select
                value={newGroup}
                onChange={(e) => setNewGroup(e.target.value as TabGroup)}
                className="w-full border border-slate-300 rounded-xl p-2 bg-white font-bold"
              >
                <option value="MARKET">{isHi ? 'MARKET (ऊपरी पट्टी)' : 'MARKET (Top Row)'}</option>
                <option value="MANAGE">{isHi ? 'MANAGE (निचली पट्टी)' : 'MANAGE (Bottom Row)'}</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'आइकन (Lucide Icon):' : 'Icon:'}</label>
              <select
                value={newIcon}
                onChange={(e) => setNewIcon(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-2 bg-white font-mono"
              >
                {AVAILABLE_ICONS.map((ic) => (
                  <option key={ic} value={ic}>{ic}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'व्यू कुंजी (View Key):' : 'View Target Key:'}</label>
              <input
                type="text"
                value={newViewKey}
                onChange={(e) => setNewViewKey(e.target.value)}
                placeholder="e.g. search, materials, jobs or custom"
                className="w-full border border-slate-300 rounded-xl p-2 bg-white font-mono"
              />
            </div>
          </div>

          <div className="flex items-center justify-end space-x-2 pt-2">
            <button
              type="button"
              onClick={() => setIsAddingNew(false)}
              className="px-3.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold rounded-xl text-xs"
            >
              {isHi ? 'रद्द करें' : 'Cancel'}
            </button>
            <button
              type="submit"
              className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md flex items-center space-x-1"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isHi ? 'Firestore में सहेजें' : 'Save Tab to Firestore'}</span>
            </button>
          </div>
        </form>
      )}

      {/* Tabs Table List */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-xs overflow-hidden text-xs">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-bold">
              <th className="p-3 w-12 text-center">{isHi ? 'क्रम' : 'Order'}</th>
              <th className="p-3">{isHi ? 'टैब नाम (English / हिंदी)' : 'Tab Name (En / Hi)'}</th>
              <th className="p-3">{isHi ? 'समूह' : 'Group'}</th>
              <th className="p-3">{isHi ? 'आइकन' : 'Icon'}</th>
              <th className="p-3">{isHi ? 'स्थिति' : 'Status'}</th>
              <th className="p-3 text-right">{isHi ? 'नियंत्रण' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredTabs.map((tab, idx) => (
              <tr key={tab.id} className={`hover:bg-sky-50/50 transition ${!tab.isActive ? 'bg-slate-50/70 opacity-60' : ''}`}>
                {/* Order Controls */}
                <td className="p-3 text-center">
                  <div className="flex items-center justify-center space-x-1 font-mono font-bold text-slate-500">
                    <span>{tab.orderIndex}</span>
                    <div className="flex flex-col">
                      <button
                        onClick={() => handleMoveOrder(tab, 'UP')}
                        disabled={idx === 0}
                        className="text-slate-400 hover:text-blue-600 disabled:opacity-20"
                        title="Move Up"
                      >
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleMoveOrder(tab, 'DOWN')}
                        disabled={idx === filteredTabs.length - 1}
                        className="text-slate-400 hover:text-blue-600 disabled:opacity-20"
                        title="Move Down"
                      >
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                </td>

                {/* Name */}
                <td className="p-3">
                  <div className="font-bold text-slate-900 flex items-center space-x-2">
                    <span>{tab.labelEn}</span>
                    <span className="text-slate-400">•</span>
                    <span className="text-blue-700">{tab.labelHi}</span>
                    {tab.isDefault && (
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-1.5 py-0.2 rounded border border-amber-300">
                        Core
                      </span>
                    )}
                  </div>
                  <span className="font-mono text-[10px] text-slate-400">ID: {tab.id} • view: {tab.viewKey}</span>
                </td>

                {/* Group */}
                <td className="p-3">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                    tab.group === 'MARKET'
                      ? 'bg-sky-100 text-sky-900 border-sky-300'
                      : 'bg-indigo-100 text-indigo-900 border-indigo-300'
                  }`}>
                    {tab.group}
                  </span>
                </td>

                {/* Icon */}
                <td className="p-3 font-mono text-[11px] text-slate-600">
                  {tab.icon}
                </td>

                {/* Status Toggle */}
                <td className="p-3">
                  <button
                    onClick={() => handleToggleActive(tab)}
                    className={`flex items-center space-x-1 px-2.5 py-1 rounded-full text-[10px] font-bold transition border ${
                      tab.isActive
                        ? 'bg-emerald-100 text-emerald-800 border-emerald-300 hover:bg-emerald-200'
                        : 'bg-slate-200 text-slate-600 border-slate-300 hover:bg-slate-300'
                    }`}
                  >
                    {tab.isActive ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                    <span>{tab.isActive ? (isHi ? 'सक्रिय (Visible)' : 'Active') : (isHi ? 'छिपा हुआ (Hidden)' : 'Hidden')}</span>
                  </button>
                </td>

                {/* Actions */}
                <td className="p-3 text-right">
                  {!tab.isDefault && (
                    <button
                      onClick={() => handleDelete(tab)}
                      className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition"
                      title={isHi ? 'टैब हटाएं' : 'Delete Tab'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

