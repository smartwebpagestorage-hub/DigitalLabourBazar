import React, { useState } from 'react';
import { 
  ROLE_LIST, 
  RoleDefinition 
} from '../../../../shared/constants/roles';
import { MASTER_NATIONAL_CATEGORIES } from '../../../../shared/constants/nationalCategories';
import { categoriesService } from '../../services/categoriesService';
import { nationalCategoriesService } from '../../services/nationalCategoriesService';
import { useLanguage } from '../../context/LanguageContext';
import { RoleCategory, RoleCode } from '../../../../shared/types/user';
import { 
  HardHat, 
  Hammer, 
  Wrench, 
  Zap, 
  Droplets, 
  Paintbrush, 
  Flame, 
  Layers, 
  Grid, 
  Feather, 
  Maximize, 
  Wind, 
  Briefcase, 
  Compass, 
  Home, 
  Cpu, 
  Eye, 
  ShieldCheck, 
  Building2, 
  Truck, 
  UserCheck, 
  HelpCircle,
  Search,
  CheckCircle2,
  Wheat,
  Trees,
  Factory,
  Mountain,
  Anchor,
  Fish,
  Shield,
  Code,
  Stethoscope,
  Scissors,
  Package
} from 'lucide-react';

const ICON_MAP: Record<string, React.ReactNode> = {
  HardHat: <HardHat className="w-5 h-5" />,
  Hammer: <Hammer className="w-5 h-5" />,
  Wrench: <Wrench className="w-5 h-5" />,
  Zap: <Zap className="w-5 h-5" />,
  Droplets: <Droplets className="w-5 h-5" />,
  Paintbrush: <Paintbrush className="w-5 h-5" />,
  Flame: <Flame className="w-5 h-5" />,
  Layers: <Layers className="w-5 h-5" />,
  Grid: <Grid className="w-5 h-5" />,
  Feather: <Feather className="w-5 h-5" />,
  Maximize: <Maximize className="w-5 h-5" />,
  Wind: <Wind className="w-5 h-5" />,
  Briefcase: <Briefcase className="w-5 h-5" />,
  Compass: <Compass className="w-5 h-5" />,
  Home: <Home className="w-5 h-5" />,
  Cpu: <Cpu className="w-5 h-5" />,
  Eye: <Eye className="w-5 h-5" />,
  ShieldCheck: <ShieldCheck className="w-5 h-5" />,
  Building2: <Building2 className="w-5 h-5" />,
  Truck: <Truck className="w-5 h-5" />,
  UserCheck: <UserCheck className="w-5 h-5" />,
  HelpCircle: <HelpCircle className="w-5 h-5" />,
  Wheat: <Wheat className="w-5 h-5" />,
  Trees: <Trees className="w-5 h-5" />,
  Factory: <Factory className="w-5 h-5" />,
  Mountain: <Mountain className="w-5 h-5" />,
  Anchor: <Anchor className="w-5 h-5" />,
  Fish: <Fish className="w-5 h-5" />,
  Shield: <Shield className="w-5 h-5" />,
  Code: <Code className="w-5 h-5" />,
  Stethoscope: <Stethoscope className="w-5 h-5" />,
  Scissors: <Scissors className="w-5 h-5" />,
  Package: <Package className="w-5 h-5" />
};

interface RoleGridProps {
  onSelectRoleForRegistration?: (role: RoleCode) => void;
}

export const RoleGrid: React.FC<RoleGridProps> = ({ onSelectRoleForRegistration }) => {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [activeCatalogView, setActiveCatalogView] = useState<'16_NATIONAL' | '22_CONSTRUCTION'>('16_NATIONAL');
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Real-time categories from services
  const [nationalCats, setNationalCats] = useState(nationalCategoriesService.getAllCategories(true));
  const [dynamicCategories, setDynamicCategories] = useState(categoriesService.getAllCategories());

  React.useEffect(() => {
    const unsubNat = nationalCategoriesService.subscribe((cats) => setNationalCats(cats));
    const unsubDyn = categoriesService.subscribe((cats) => setDynamicCategories(cats));
    return () => {
      unsubNat();
      unsubDyn();
    };
  }, []);

  const tradeCategories = [
    { id: 'ALL', labelEn: 'All Professions', labelHi: 'सभी 22 कार्य व पेशा श्रेणियां' },
    { id: 'SKILLED_TRADE', labelEn: 'Skilled Trades', labelHi: 'कुशल कारीगर (मिस्त्री व शिल्पकार)' },
    { id: 'UNSKILLED', labelEn: 'Labour & Helpers', labelHi: 'मजदूर व सहायक' },
    { id: 'ENGINEERING_ARCHITECTURE', labelEn: 'Engineers & Architects', labelHi: 'इंजीनियर व आर्किटेक्ट' },
    { id: 'CONTRACTING', labelEn: 'Contractors', labelHi: 'ठेकेदार व बिल्डर्स' },
    { id: 'MATERIAL_SUPPLY', labelEn: 'Material Suppliers', labelHi: 'सामग्री सप्लायर्स' },
    { id: 'CONSUMER_SERVICES', labelEn: 'Customer / Homeowner', labelHi: 'ग्राहक / मकान मालिक' }
  ];

  const customOnly = dynamicCategories.filter(
    (c) => !ROLE_LIST.some((r) => r.code.toLowerCase() === c.id.toLowerCase())
  );

  const allDisplayRoles = [
    ...ROLE_LIST.map((r) => {
      const dynamicMatch = dynamicCategories.find((c) => c.id.toLowerCase() === r.code.toLowerCase());
      if (dynamicMatch) {
        return {
          ...r,
          nameEn: dynamicMatch.nameEn || r.nameEn,
          nameHi: dynamicMatch.nameHi || r.nameHi,
          descriptionEn: dynamicMatch.descriptionEn || r.descriptionEn,
          descriptionHi: dynamicMatch.descriptionHi || r.descriptionHi
        };
      }
      return r;
    }),
    ...customOnly.map((c) => ({
      code: (c.id.toUpperCase() as RoleCode),
      category: 'SKILLED_TRADE' as any,
      nameEn: c.nameEn,
      nameHi: c.nameHi,
      descriptionEn: c.descriptionEn,
      descriptionHi: c.descriptionHi,
      isProvider: true,
      defaultRateUnit: c.skills[0]?.defaultUnit || 'PER_DAY',
      suggestedMinRate: c.skills[0]?.suggestedRateMin || 500,
      suggestedMaxRate: c.skills[0]?.suggestedRateMax || 900,
      icon: c.icon || 'Hammer',
      iconName: c.icon || 'Hammer',
      typicalSkills: c.skills.map((s) => ({ id: s.id, nameEn: s.nameEn, nameHi: s.nameHi }))
    }))
  ];

  const filteredRoles = allDisplayRoles.filter(role => {
    const matchesCategory = selectedCategory === 'ALL' || role.category === selectedCategory;
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch = !query || 
      role.nameEn.toLowerCase().includes(query) ||
      role.nameHi.toLowerCase().includes(query) ||
      role.descriptionEn.toLowerCase().includes(query) ||
      role.descriptionHi.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  const filteredNationalCats = nationalCats.filter(cat => {
    const query = searchQuery.toLowerCase().trim();
    if (!query) return true;
    return (
      cat.nameHi.toLowerCase().includes(query) ||
      cat.nameEn.toLowerCase().includes(query) ||
      cat.descriptionHi.toLowerCase().includes(query) ||
      cat.descriptionEn.toLowerCase().includes(query) ||
      cat.subTasks.some(t => t.nameHi.toLowerCase().includes(query) || t.nameEn.toLowerCase().includes(query))
    );
  });

  return (
    <div className="py-6">
      {/* Catalog Selector Switcher: 16 National Categories vs 22 Construction Trades */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center space-x-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              {activeCatalogView === '16_NATIONAL' 
                ? (isHi ? '16 राष्ट्रीय श्रम व रोजगार श्रेणियां' : '16 Master National Employment Categories')
                : (isHi ? '22 निर्माण व तकनीकी पेशा श्रेणियां' : '22 Construction & Trade Roles')}
            </h2>
            <span className="text-xs bg-blue-100 text-blue-900 px-2.5 py-0.5 rounded-full font-bold">
              {activeCatalogView === '16_NATIONAL' ? nationalCats.length : filteredRoles.length} {isHi ? 'श्रेणियां' : 'Categories'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            {isHi 
              ? 'कृषि, घरेलू, वानिकी, उद्योग, निर्माण, सुरक्षा, सॉफ्टवेयर, मैकेनिक व समस्त रोजगार एक मंच पर।' 
              : 'Agriculture, Domestic, Industrial, Construction, Medical, Driver and all national vocations.'}
          </p>
        </div>

        {/* View Switcher Buttons */}
        <div className="flex items-center space-x-2 bg-slate-200/80 p-1 rounded-xl shrink-0">
          <button
            onClick={() => setActiveCatalogView('16_NATIONAL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeCatalogView === '16_NATIONAL'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {isHi ? '16 राष्ट्रीय श्रेणियां' : '16 National Categories'}
          </button>
          <button
            onClick={() => setActiveCatalogView('22_CONSTRUCTION')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeCatalogView === '22_CONSTRUCTION'
                ? 'bg-blue-600 text-white shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            {isHi ? '22 निर्माण पेशा' : '22 Trade Roles'}
          </button>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="relative w-full max-w-md mb-6">
        <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={isHi ? 'श्रेणी, काम या कौशल खोजें (उदा. ट्रैक्टर, कृषि, रसोइया, राजमिस्त्री)...' : 'Search category or task (e.g. Tractor, Farming, Driver)...'}
          className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-2xs"
        />
      </div>

      {/* VIEW 1: 16 NATIONAL MASTER CATEGORIES */}
      {activeCatalogView === '16_NATIONAL' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredNationalCats.map((cat) => (
            <div
              key={cat.id}
              className="bg-white rounded-2xl border border-slate-200/90 p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between group hover:border-blue-400"
            >
              <div>
                <div className="flex items-start justify-between mb-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition shadow-2xs">
                    {ICON_MAP[cat.icon] || <Layers className="w-5 h-5" />}
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">
                    #{cat.orderIndex}
                  </span>
                </div>

                <h3 className="font-bold text-sm text-slate-900 group-hover:text-blue-600 transition">
                  {isHi ? cat.nameHi : cat.nameEn}
                </h3>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                  {isHi ? cat.descriptionHi : cat.descriptionEn}
                </p>

                {/* Subtask preview pill tags */}
                <div className="mt-3 pt-3 border-t border-slate-100">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1.5">
                    {isHi ? 'प्रमुख कार्य व सेवाएं:' : 'Key Tasks:'} ({cat.subTasks.length})
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {cat.subTasks.slice(0, 3).map((task) => (
                      <span
                        key={task.id}
                        className="text-[10px] bg-slate-100 text-slate-700 px-2 py-0.5 rounded font-medium truncate max-w-[200px]"
                      >
                        {isHi ? task.nameHi : task.nameEn}
                      </span>
                    ))}
                    {cat.subTasks.length > 3 && (
                      <span className="text-[10px] text-blue-600 font-bold px-1 self-center">
                        +{cat.subTasks.length - 3} {isHi ? 'अन्य' : 'more'}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-[11px] font-bold text-emerald-700 font-mono">
                  ₹{cat.subTasks[0]?.suggestedRateDailyMin || 500} - ₹{cat.subTasks[0]?.suggestedRateDailyMax || 1000}/दिन
                </span>
                <button
                  onClick={() => {
                    if (onSelectRoleForRegistration) {
                      onSelectRoleForRegistration('LABOUR');
                    }
                  }}
                  className="text-xs font-bold text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded-lg transition"
                >
                  {isHi ? 'काम चुनें' : 'Select'}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* VIEW 2: 22 CONSTRUCTION TRADES */
        <div>
          {/* Category Filter Pills for Trade Roles */}
          <div className="flex items-center space-x-2 overflow-x-auto pb-3 mb-6 scrollbar-none">
            {tradeCategories.map(cat => (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`whitespace-nowrap px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${
                  selectedCategory === cat.id
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white text-slate-700 border border-slate-200 hover:bg-sky-50 hover:text-blue-900'
                }`}
              >
                {isHi ? cat.labelHi : cat.labelEn}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredRoles.map(role => (
              <div
                key={role.code}
                className="bg-white rounded-xl border border-slate-200/80 p-4 shadow-sm hover:shadow-md transition flex flex-col justify-between group hover:border-blue-400"
              >
                <div>
                  <div className="flex items-start justify-between mb-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-50 text-blue-700 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition">
                      {ICON_MAP[role.icon] || <Hammer className="w-5 h-5" />}
                    </div>
                    {role.suggestedMinRate && (
                      <span className="text-[11px] font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded border border-slate-200 font-mono">
                        ₹{role.suggestedMinRate} - ₹{role.suggestedMaxRate}{' '}
                        <span className="text-[10px] text-slate-500 lowercase">
                          /{role.defaultRateUnit?.replace('PER_', '')}
                        </span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition">
                    {isHi ? role.nameHi : role.nameEn}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-1 line-clamp-2 leading-relaxed">
                    {isHi ? role.descriptionHi : role.descriptionEn}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-medium">
                    {role.isProvider ? (isHi ? 'कामगार / प्रदाता' : 'Service Provider') : (isHi ? 'काम करवाने वाला' : 'Employer')}
                  </span>
                  <button
                    onClick={() => {
                      if (onSelectRoleForRegistration) {
                        onSelectRoleForRegistration(role.code);
                      }
                    }}
                    className="text-xs font-bold text-blue-700 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-1 rounded-lg transition"
                  >
                    {isHi ? 'पंजीकरण' : 'Join'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
