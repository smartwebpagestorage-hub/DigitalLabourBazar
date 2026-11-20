import React, { useState, useEffect } from 'react';
import { 
  FolderPlus, 
  Plus, 
  Trash2, 
  Edit3, 
  Check, 
  X, 
  AlertCircle, 
  CheckCircle2, 
  Layers, 
  Hammer, 
  Tag, 
  Settings, 
  RefreshCw,
  Database,
  ShieldCheck
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { DynamicCategory, DynamicSkill, RateUnitCode } from '../../../../shared/types/skills';
import { MASTER_RATE_UNITS } from '../../../../shared/constants/categories';
import { categoriesService } from '../../services/categoriesService';

export const DynamicCategoryManager: React.FC = () => {
  const { language } = useLanguage();
  const [categories, setCategories] = useState<DynamicCategory[]>([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('masonry');
  
  // New Category Modal
  const [showAddCategoryModal, setShowAddCategoryModal] = useState<boolean>(false);
  const [newCatId, setNewCatId] = useState<string>('');
  const [newCatNameEn, setNewCatNameEn] = useState<string>('');
  const [newCatNameHi, setNewCatNameHi] = useState<string>('');
  const [newCatDescEn, setNewCatDescEn] = useState<string>('');
  const [newCatDescHi, setNewCatDescHi] = useState<string>('');
  const [newCatIcon, setNewCatIcon] = useState<string>('🌾');
  const [newCatImageUrl, setNewCatImageUrl] = useState<string>('');
  const [newCatColorScheme, setNewCatColorScheme] = useState<string>('bg-emerald-600');
  const [newCatDailyRate, setNewCatDailyRate] = useState<number>(850);
  const [newCatHourlyRate, setNewCatHourlyRate] = useState<number>(120);

  // Edit Category Modal
  const [showEditCategoryModal, setShowEditCategoryModal] = useState<boolean>(false);
  const [editCatNameEn, setEditCatNameEn] = useState<string>('');
  const [editCatNameHi, setEditCatNameHi] = useState<string>('');
  const [editCatDescEn, setEditCatDescEn] = useState<string>('');
  const [editCatDescHi, setEditCatDescHi] = useState<string>('');
  const [editCatIcon, setEditCatIcon] = useState<string>('🌾');
  const [editCatImageUrl, setEditCatImageUrl] = useState<string>('');
  const [editCatColorScheme, setEditCatColorScheme] = useState<string>('bg-emerald-600');
  const [editCatDailyRate, setEditCatDailyRate] = useState<number>(850);
  const [editCatHourlyRate, setEditCatHourlyRate] = useState<number>(120);

  // New Skill Modal
  const [showAddSkillModal, setShowAddSkillModal] = useState<boolean>(false);
  const [newSkillId, setNewSkillId] = useState<string>('');
  const [newSkillNameEn, setNewSkillNameEn] = useState<string>('');
  const [newSkillNameHi, setNewSkillNameHi] = useState<string>('');
  const [newSkillDefaultUnit, setNewSkillDefaultUnit] = useState<RateUnitCode>('PER_SQ_FT');
  const [newSkillMinRate, setNewSkillMinRate] = useState<number>(30);
  const [newSkillMaxRate, setNewSkillMaxRate] = useState<number>(50);

  // Edit Skill Modal
  const [showEditSkillModal, setShowEditSkillModal] = useState<boolean>(false);
  const [editingSkill, setEditingSkill] = useState<DynamicSkill | null>(null);
  const [editSkillNameEn, setEditSkillNameEn] = useState<string>('');
  const [editSkillNameHi, setEditSkillNameHi] = useState<string>('');
  const [editSkillDefaultUnit, setEditSkillDefaultUnit] = useState<RateUnitCode>('PER_SQ_FT');
  const [editSkillMinRate, setEditSkillMinRate] = useState<number>(30);
  const [editSkillMaxRate, setEditSkillMaxRate] = useState<number>(50);

  // Status & Feedback
  const [message, setMessage] = useState<string>('');
  const [deletingCatId, setDeletingCatId] = useState<string | null>(null);
  
  // Preset Emojis & Colors for Category Logos
  const EMOJI_PRESETS = [
    '🌾', '🧱', '🌿', '🚜', '🚚', '⚡', '🔧', '🛡️', 
    '🏥', '🐾', '⚒️', '⚙️', '🎨', '✂️', '🪚', '🍳', 
    '🪠', '🧹', '🔨', '🪵', '📦', '🏗️', '🧑‍🌾', '👷', 
    '💈', '🧵', '🚗', '🏊'
  ];

  const COLOR_PRESETS = [
    { id: 'bg-emerald-600', label: 'हरा (Emerald Green)' },
    { id: 'bg-orange-600', label: 'नारंगी (Orange / Brick)' },
    { id: 'bg-lime-600', label: 'हल्का हरा (Lime Green)' },
    { id: 'bg-amber-500', label: 'पीला (Amber / Yellow)' },
    { id: 'bg-sky-500', label: 'आसमानी (Sky Blue)' },
    { id: 'bg-purple-600', label: 'बैंगनी (Purple)' },
    { id: 'bg-teal-600', label: 'टील (Teal)' },
    { id: 'bg-red-600', label: 'लाल (Red)' },
    { id: 'bg-slate-700', label: 'डार्क ग्रे (Slate Gray)' },
    { id: 'bg-pink-800', label: 'गुलाबी (Pink / Magenta)' },
    { id: 'bg-indigo-700', label: 'इंडिगो (Indigo Navy)' }
  ];

  const handleNewCatImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setNewCatImageUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleEditCatImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setEditCatImageUrl(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    const unsubscribe = categoriesService.subscribe((updated) => {
      setCategories(updated);
      if (updated.length > 0 && (!selectedCategoryId || !updated.some(c => c.id === selectedCategoryId))) {
        setSelectedCategoryId(updated[0].id);
      }
    });
    return () => unsubscribe();
  }, [selectedCategoryId]);

  const selectedCategory = categories.find((c) => c.id === selectedCategoryId) || categories[0];

  const handleCreateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatNameEn || !newCatNameHi) return;

    const id = newCatId || newCatNameEn.toLowerCase().replace(/[^a-z0-9_]/g, '_');
    await categoriesService.addCategory({
      id,
      nameEn: newCatNameEn,
      nameHi: newCatNameHi,
      descriptionEn: newCatDescEn || newCatNameEn,
      descriptionHi: newCatDescHi || newCatNameHi,
      icon: newCatIcon || '🌾',
      imageUrl: newCatImageUrl,
      colorScheme: newCatColorScheme,
      dailyBaseRate: Number(newCatDailyRate) || 850,
      hourlyRate: Number(newCatHourlyRate) || 120
    });

    setShowAddCategoryModal(false);
    setSelectedCategoryId(id);
    setNewCatId('');
    setNewCatNameEn('');
    setNewCatNameHi('');
    setNewCatDescEn('');
    setNewCatDescHi('');
    setNewCatImageUrl('');
    setMessage(
      language === 'hi' 
        ? 'नया पेशा / श्रेणी Firebase Firestore में सफलता से जोड़ दी गई!' 
        : 'New Profession / Category created & saved to Cloud Firestore!'
    );
    setTimeout(() => setMessage(''), 3500);
  };

  const openEditCategory = (cat: DynamicCategory) => {
    setSelectedCategoryId(cat.id);
    setEditCatNameEn(cat.nameEn);
    setEditCatNameHi(cat.nameHi);
    setEditCatDescEn(cat.descriptionEn || '');
    setEditCatDescHi(cat.descriptionHi || '');
    setEditCatIcon(cat.icon || '🌾');
    setEditCatImageUrl(cat.imageUrl || '');
    setEditCatColorScheme(cat.colorScheme || 'bg-emerald-600');
    setEditCatDailyRate(cat.dailyBaseRate || 850);
    setEditCatHourlyRate(cat.hourlyRate || 120);
    setShowEditCategoryModal(true);
  };

  const handleUpdateCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory || !editCatNameEn || !editCatNameHi) return;

    await categoriesService.updateCategory(selectedCategory.id, {
      nameEn: editCatNameEn,
      nameHi: editCatNameHi,
      descriptionEn: editCatDescEn,
      descriptionHi: editCatDescHi,
      icon: editCatIcon,
      imageUrl: editCatImageUrl,
      colorScheme: editCatColorScheme,
      dailyBaseRate: Number(editCatDailyRate) || 850,
      hourlyRate: Number(editCatHourlyRate) || 120
    });

    setShowEditCategoryModal(false);
    setMessage(
      language === 'hi'
        ? `'${editCatNameHi}' पेशा सफलतापूर्वक अपडेट किया गया और Firestore में सहेज लिया गया!`
        : `Category '${editCatNameEn}' updated & saved to Cloud Firestore!`
    );
    setTimeout(() => setMessage(''), 3500);
  };

  const handleUpdateSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCategory || !editingSkill || !editSkillNameEn || !editSkillNameHi) return;

    await categoriesService.updateSkill(selectedCategory.id, editingSkill.id, {
      nameEn: editSkillNameEn,
      nameHi: editSkillNameHi,
      defaultUnit: editSkillDefaultUnit,
      suggestedRateMin: Number(editSkillMinRate),
      suggestedRateMax: Number(editSkillMaxRate)
    });

    setShowEditSkillModal(false);
    setEditingSkill(null);
    setMessage(
      language === 'hi'
        ? `कौशल '${editSkillNameHi}' सफलतापूर्वक अपडेट किया गया!`
        : `Skill '${editSkillNameEn}' successfully updated in Firestore!`
    );
    setTimeout(() => setMessage(''), 3500);
  };

  const handleDeleteCategory = async (catId: string, catName: string) => {
    const confirmed = window.confirm(
      language === 'hi'
        ? `क्या आप सचमुच '${catName}' श्रेणी को हटाना चाहते हैं? यह डेटाबेस (Firestore) से भी हटा दिया जाएगा।`
        : `Are you sure you want to permanently delete category '${catName}' from Firestore?`
    );
    if (!confirmed) return;

    await categoriesService.deleteCategory(catId);
    setDeletingCatId(null);
    setMessage(
      language === 'hi'
        ? `'${catName}' श्रेणी डेटाबेस से स्थायी रूप से हटा दी गई।`
        : `Category '${catName}' permanently deleted from Firestore database.`
    );
    setTimeout(() => setMessage(''), 3500);
  };

  const handleCreateSkill = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSkillNameEn || !newSkillNameHi || !selectedCategory) return;

    const id = newSkillId || newSkillNameEn.toLowerCase().replace(/[^a-z0-9_]/g, '_');
    await categoriesService.addSkillToCategory(selectedCategory.id, {
      id,
      nameEn: newSkillNameEn,
      nameHi: newSkillNameHi,
      defaultUnit: newSkillDefaultUnit,
      allowedUnits: [newSkillDefaultUnit, 'PER_DAY'],
      suggestedRateMin: Number(newSkillMinRate),
      suggestedRateMax: Number(newSkillMaxRate),
      isPopular: true
    });

    setShowAddSkillModal(false);
    setNewSkillId('');
    setNewSkillNameEn('');
    setNewSkillNameHi('');
    setMessage(
      language === 'hi' 
        ? 'नया कौशल श्रेणी में जोड़ा गया और Firestore में अपडेट हो गया!' 
        : 'New skill added & saved to Firestore!'
    );
    setTimeout(() => setMessage(''), 3500);
  };

  const handleDeleteSkill = async (catId: string, skillId: string, skillName: string) => {
    const confirmed = window.confirm(
      language === 'hi'
        ? `क्या आप कौशल '${skillName}' को हटाना चाहते हैं?`
        : `Delete skill '${skillName}' from this category?`
    );
    if (!confirmed) return;

    await categoriesService.deleteSkillFromCategory(catId, skillId);
    setMessage(language === 'hi' ? 'कौशल हटाया गया।' : 'Skill deleted from Firestore.');
    setTimeout(() => setMessage(''), 3000);
  };

  const handleToggleSkill = async (skillId: string, currentStatus: boolean) => {
    if (!selectedCategory) return;
    await categoriesService.toggleSkillActive(selectedCategory.id, skillId, !currentStatus);
  };

  const handleToggleCategory = async (catId: string, currentStatus: boolean) => {
    await categoriesService.toggleCategoryActive(catId, !currentStatus);
  };

  return (
    <div className="bg-white rounded-2xl border border-sky-200 p-4 sm:p-6 shadow-sm w-full mx-auto my-4">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-sky-100">
        <div>
          <div className="flex items-center space-x-2">
            <Settings className="w-5 h-5 text-blue-600" />
            <h2 className="text-xl font-bold text-slate-900">
              {language === 'hi' ? 'कार्य व पेशा श्रेणियां प्रबंधन (Firestore Database)' : 'Category & Trade Manager'}
            </h2>
            <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full uppercase">
              Admin Only
            </span>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full flex items-center space-x-1">
              <Database className="w-3 h-3 text-emerald-600" />
              <span>Cloud Firestore</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {language === 'hi'
              ? 'सभी 22 कार्य श्रेणियां और उनके कौशल सीधे Firebase Firestore (categories कलेक्शन) में स्टोर हैं। एडमिन नई श्रेणी जोड़ सकता है, संपादित कर सकता है या हटा सकता है।'
              : 'All 22 trade categories and skills are stored live in Cloud Firestore (categories collection). Admin can add, edit, or delete categories dynamically.'}
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setShowAddCategoryModal(true)}
            className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-xl text-xs transition shadow-sm"
          >
            <FolderPlus className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? '+ नई श्रेणी जोड़ें' : '+ Add Category'}</span>
          </button>
        </div>
      </div>

      {message && (
        <div className="mt-4 p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {/* Admin Quick Guide Banner */}
      <div className="mt-3.5 p-3 bg-sky-50 border border-sky-200 text-sky-900 rounded-xl text-xs flex items-center justify-between">
        <div className="flex items-center space-x-2 leading-relaxed">
          <Edit3 className="w-4 h-4 text-blue-600 shrink-0" />
          <span>
            {language === 'hi' 
              ? '💡 श्रेणी की फोटो, नाम या दरें बदलने के लिए: बायीं सूची में किसी भी श्रेणी के सामने दिए गए ✏️ (एडिट) बटन पर क्लिक करें या श्रेणी चुनकर दायीं तरफ "✏️ श्रेणी व फोटो बदलें" बटन दबाएं।'
              : '💡 To edit a category\'s photo, name, or rates: click the ✏️ Edit button next to any category on the left, or select it and click "✏️ Edit Category & Photo".'}
          </span>
        </div>
      </div>

      {/* Main Split Layout: Left Category Tabs, Right Skills List */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
        {/* Left: Category List Tabs */}
        <div className="space-y-2">
          <div className="flex items-center justify-between mb-2">
            <label className="text-xs font-bold text-slate-600 uppercase tracking-wider block">
              {language === 'hi' ? 'उपलब्ध श्रेणियां' : 'All Categories'} ({categories.length})
            </label>
            <span className="text-[11px] text-blue-700 font-semibold bg-blue-50 px-2 py-0.5 rounded">
              {language === 'hi' ? '22 श्रेणियां' : '22 Master Trades'}
            </span>
          </div>

          <div className="space-y-1.5 max-h-[560px] overflow-y-auto pr-1">
            {categories.map((cat) => (
              <div
                key={cat.id}
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`w-full p-2.5 rounded-xl border transition flex items-center justify-between text-xs cursor-pointer ${
                  selectedCategoryId === cat.id
                    ? 'border-blue-500 bg-sky-50 text-blue-950 font-bold shadow-sm ring-1 ring-blue-500/30'
                    : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                }`}
              >
                <div className="flex items-center space-x-2.5 flex-1 min-w-0 pr-2">
                  <div className={`w-8 h-8 rounded-lg ${cat.colorScheme || 'bg-blue-600'} text-white flex items-center justify-center text-sm font-bold shrink-0 overflow-hidden shadow-2xs`}>
                    {cat.imageUrl ? (
                      <img src={cat.imageUrl} alt={cat.nameEn} className="w-full h-full object-cover" />
                    ) : (
                      <span>{cat.icon || '🌾'}</span>
                    )}
                  </div>
                  <div className="truncate">
                    <div className="text-slate-900 font-bold truncate">
                      {language === 'hi' ? cat.nameHi : cat.nameEn}
                    </div>
                    <div className="text-[10px] text-slate-500 truncate">
                      {language === 'hi' ? cat.nameEn : cat.nameHi}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-1.5 shrink-0">
                  <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-bold">
                    {cat.skills.length}
                  </span>
                  {!cat.isActive && (
                    <span className="text-[9px] bg-rose-100 text-rose-700 px-1 py-0.2 rounded font-bold">
                      Off
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openEditCategory(cat);
                    }}
                    className="p-1.5 rounded-lg bg-sky-100 hover:bg-blue-600 text-blue-700 hover:text-white transition shadow-2xs border border-sky-200 cursor-pointer"
                    title={language === 'hi' ? `${cat.nameHi} की फोटो, नाम व विवरण संपादित करें` : `Edit ${cat.nameEn}`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Skills in Selected Category & Admin Controls */}
        <div className="md:col-span-2 bg-slate-50 border border-sky-200/80 rounded-2xl p-5">
          {selectedCategory ? (
            <div>
              {/* Category Header with Logo, Rates & Controls */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 mb-4">
                <div className="flex items-center space-x-3.5">
                  <div className={`w-14 h-14 rounded-2xl ${selectedCategory.colorScheme || 'bg-blue-600'} text-white flex items-center justify-center text-2xl font-bold overflow-hidden shadow-xs shrink-0 border border-black/10`}>
                    {selectedCategory.imageUrl ? (
                      <img src={selectedCategory.imageUrl} alt={selectedCategory.nameEn} className="w-full h-full object-cover" />
                    ) : (
                      <span>{selectedCategory.icon || '🌾'}</span>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <h3 className="font-bold text-slate-900 text-base">
                        {language === 'hi' ? selectedCategory.nameHi : selectedCategory.nameEn}
                      </h3>
                      <span className="font-mono text-xs bg-slate-200 text-slate-700 px-1.5 py-0.2 rounded font-bold">
                        {selectedCategory.id}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs font-bold text-emerald-800 mt-0.5">
                      <span>दैनिक दर: ₹{selectedCategory.dailyBaseRate || 850}/दिन</span>
                      <span>•</span>
                      <span>प्रति घंटा: ₹{selectedCategory.hourlyRate || 120}/घंटा</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {language === 'hi' ? selectedCategory.descriptionHi : selectedCategory.descriptionEn}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handleToggleCategory(selectedCategory.id, selectedCategory.isActive)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition border ${
                      selectedCategory.isActive
                        ? 'bg-emerald-50 text-emerald-800 border-emerald-300 hover:bg-emerald-100'
                        : 'bg-slate-200 text-slate-700 border-slate-300 hover:bg-slate-300'
                    }`}
                  >
                    {selectedCategory.isActive ? (language === 'hi' ? 'सक्रिय (Active)' : 'Active') : (language === 'hi' ? 'निष्क्रिय (Hidden)' : 'Inactive')}
                  </button>

                  <button
                    onClick={() => openEditCategory(selectedCategory)}
                    className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs transition shadow-xs cursor-pointer"
                    title={language === 'hi' ? 'श्रेणी विवरण, फोटो व दरें संपादित करें' : 'Edit Category Details & Logo'}
                  >
                    <Edit3 className="w-3.5 h-3.5 text-white" />
                    <span>{language === 'hi' ? '✏️ श्रेणी व फोटो बदलें' : '✏️ Edit Category & Photo'}</span>
                  </button>

                  <button
                    onClick={() => setShowAddSkillModal(true)}
                    className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold px-3 py-1.5 rounded-xl text-xs transition shadow-sm"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{language === 'hi' ? '+ कौशल जोड़ें' : '+ Add Skill'}</span>
                  </button>

                  {/* Super Admin Delete Category Button */}
                  <button
                    onClick={() => handleDeleteCategory(selectedCategory.id, language === 'hi' ? selectedCategory.nameHi : selectedCategory.nameEn)}
                    className="flex items-center space-x-1 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-300 font-bold px-3 py-1.5 rounded-xl text-xs transition shadow-2xs"
                    title={language === 'hi' ? 'श्रेणी को हमेशा के लिए हटाएं' : 'Delete category permanently'}
                  >
                    <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                    <span>{language === 'hi' ? 'हटाएं' : 'Delete'}</span>
                  </button>
                </div>
              </div>

              {/* Skills List Table */}
              <div className="space-y-2.5">
                {selectedCategory.skills.map((skill) => (
                  <div
                    key={skill.id}
                    className={`p-3 bg-white rounded-xl border transition flex items-center justify-between text-xs ${
                      skill.isActive ? 'border-slate-200' : 'border-slate-200 opacity-50 bg-slate-100'
                    }`}
                  >
                    <div>
                      <div className="font-bold text-slate-900">
                        {language === 'hi' ? skill.nameHi : skill.nameEn}
                        <span className="ml-2 font-mono text-[10px] text-slate-400">({skill.id})</span>
                      </div>
                      <div className="text-[11px] text-blue-900 font-medium">
                        {language === 'hi' ? skill.nameEn : skill.nameHi}
                      </div>
                    </div>

                    <div className="flex items-center space-x-3">
                      <div className="text-right">
                        <div className="font-bold text-slate-800">
                          ₹{skill.suggestedRateMin} - ₹{skill.suggestedRateMax}
                        </div>
                        <div className="text-[10px] text-slate-500 font-mono">
                          {skill.defaultUnit}
                        </div>
                      </div>

                      <button
                        onClick={() => handleToggleSkill(skill.id, skill.isActive)}
                        className={`px-2 py-1 rounded text-[10px] font-semibold transition ${
                          skill.isActive
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-200 text-slate-600'
                        }`}
                      >
                        {skill.isActive ? (language === 'hi' ? 'सक्रिय' : 'Active') : (language === 'hi' ? 'निष्क्रिय' : 'Disabled')}
                      </button>

                      <button
                        onClick={() => {
                          setEditingSkill(skill);
                          setEditSkillNameEn(skill.nameEn);
                          setEditSkillNameHi(skill.nameHi);
                          setEditSkillDefaultUnit(skill.defaultUnit);
                          setEditSkillMinRate(skill.suggestedRateMin);
                          setEditSkillMaxRate(skill.suggestedRateMax);
                          setShowEditSkillModal(true);
                        }}
                        className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition"
                        title={language === 'hi' ? 'कौशल संपादित करें' : 'Edit skill'}
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteSkill(selectedCategory.id, skill.id, language === 'hi' ? skill.nameHi : skill.nameEn)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition"
                        title={language === 'hi' ? 'कौशल हटाएं' : 'Delete skill'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}

                {selectedCategory.skills.length === 0 && (
                  <div className="p-8 text-center text-slate-400 border border-dashed border-slate-300 rounded-xl">
                    <Hammer className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs font-semibold">
                      {language === 'hi' ? 'इस श्रेणी में अभी कोई कौशल नहीं है।' : 'No skills in this category yet.'}
                    </p>
                    <p className="text-[11px] text-slate-400 mt-1">
                      {language === 'hi' ? 'ऊपर दिए गए "+ कौशल जोड़ें" बटन से नया कौशल दर्ज करें।' : 'Click "+ Add Skill" above to register custom skills and rates.'}
                    </p>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Select a category on the left</p>
          )}
        </div>
      </div>

      {/* Modal: Add Category */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm p-3 sm:p-4 flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md my-auto overflow-hidden border border-slate-200 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95">
            <div className="bg-sky-900 text-white px-5 py-3.5 flex items-center justify-between shrink-0">
              <h4 className="font-bold text-sm">
                {language === 'hi' ? 'नई कार्य श्रेणी जोड़ें (Save to Firestore)' : 'Create New Trade Category'}
              </h4>
              <button 
                type="button"
                onClick={() => setShowAddCategoryModal(false)} 
                className="text-slate-300 hover:text-white p-1 rounded-lg hover:bg-sky-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateCategory} className="p-5 space-y-3.5 text-xs sm:text-sm overflow-y-auto flex-1">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Category Name (English) *
                </label>
                <input
                  type="text"
                  required
                  value={newCatNameEn}
                  onChange={(e) => setNewCatNameEn(e.target.value)}
                  placeholder="e.g. Solar Technician / Barber / Carpenter"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  श्रेणी / पेशे का नाम (हिंदी में) *
                </label>
                <input
                  type="text"
                  required
                  value={newCatNameHi}
                  onChange={(e) => setNewCatNameHi(e.target.value)}
                  placeholder="उदा. सोलर तकनीशियन / नाई / बढ़ई"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              {/* Logo / Picture Upload & Live Preview */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                <label className="block font-bold text-slate-800 text-xs">
                  पेशे का लोगो / तस्वीर (Logo / Photo Picture)
                </label>
                
                <div className="flex items-center space-x-3">
                  <div className={`w-14 h-14 rounded-2xl ${newCatColorScheme} text-white flex items-center justify-center text-2xl font-bold overflow-hidden shadow-xs shrink-0 border border-slate-200`}>
                    {newCatImageUrl ? (
                      <img src={newCatImageUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <span>{newCatIcon}</span>
                    )}
                  </div>

                  <div className="flex-1 space-y-1.5">
                    <label className="inline-block bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shadow-2xs">
                      📁 कंप्यूटर / फोन से फोटो चुनें
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleNewCatImageUpload}
                      />
                    </label>
                    {newCatImageUrl && (
                      <button
                        type="button"
                        onClick={() => setNewCatImageUrl('')}
                        className="block text-[11px] text-rose-600 font-bold hover:underline"
                      >
                        फोटो हटाएं (Remove Photo)
                      </button>
                    )}
                    <p className="text-[10px] text-slate-500">
                      या नीचे दिए गए आइकन/इमोजी में से चुनें
                    </p>
                  </div>
                </div>

                {/* Emoji Palette Selector */}
                <div className="pt-1">
                  <span className="text-[10px] font-bold text-slate-600 block mb-1">त्वरित आइकन / इमोजी चुनें:</span>
                  <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto p-1 bg-white rounded-lg border border-slate-200">
                    {EMOJI_PRESETS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setNewCatIcon(em)}
                        className={`w-7 h-7 rounded flex items-center justify-center text-sm transition ${
                          newCatIcon === em ? 'bg-blue-100 ring-2 ring-blue-500 font-bold scale-110' : 'hover:bg-slate-100'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Rates: Daily & Hourly Benchmarks */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    दैनिक मानक दर (₹/दिन) *
                  </label>
                  <input
                    type="number"
                    min={100}
                    max={10000}
                    value={newCatDailyRate}
                    onChange={(e) => setNewCatDailyRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    प्रति घंटा दर (₹/घंटा) *
                  </label>
                  <input
                    type="number"
                    min={20}
                    max={2000}
                    value={newCatHourlyRate}
                    onChange={(e) => setNewCatHourlyRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              {/* Color Scheme Preset */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  होम पेज कार्ड रंग थीम (Color Theme)
                </label>
                <select
                  value={newCatColorScheme}
                  onChange={(e) => setNewCatColorScheme(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-900 bg-white"
                >
                  {COLOR_PRESETS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  श्रेणी कोड / Slug ID (वैकल्पिक)
                </label>
                <input
                  type="text"
                  value={newCatId}
                  onChange={(e) => setNewCatId(e.target.value)}
                  placeholder="उदा. solar_installation"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  विवरण (Description)
                </label>
                <textarea
                  rows={2}
                  value={newCatDescHi}
                  onChange={(e) => setNewCatDescHi(e.target.value)}
                  placeholder="इस श्रेणी में होने वाले कार्यों का संक्षिप्त विवरण"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="pt-3 pb-1 border-t border-slate-100 flex items-center justify-end space-x-2 shrink-0 bg-white sticky bottom-0">
                <button
                  type="button"
                  onClick={() => setShowAddCategoryModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  {language === 'hi' ? 'Firestore में सहेजें' : 'Save Category'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add Skill */}
      {showAddSkillModal && selectedCategory && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm p-3 sm:p-4 flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md my-auto overflow-hidden border border-slate-200 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95">
            <div className="bg-sky-900 text-white px-5 py-3.5 flex items-center justify-between shrink-0">
              <div>
                <h4 className="font-bold text-sm">
                  {language === 'hi' ? 'श्रेणी में नया कौशल जोड़ें' : 'Add Skill to Category'}
                </h4>
                <p className="text-[11px] text-sky-200">
                  {language === 'hi' ? selectedCategory.nameHi : selectedCategory.nameEn}
                </p>
              </div>
              <button 
                type="button"
                onClick={() => setShowAddSkillModal(false)} 
                className="text-slate-300 hover:text-white p-1 rounded-lg hover:bg-sky-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSkill} className="p-5 space-y-3 text-xs sm:text-sm overflow-y-auto flex-1">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Skill Name (English) *
                </label>
                <input
                  type="text"
                  required
                  value={newSkillNameEn}
                  onChange={(e) => setNewSkillNameEn(e.target.value)}
                  placeholder="e.g. Copper Pipe Fitting"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  कौशल नाम (हिंदी में) *
                </label>
                <input
                  type="text"
                  required
                  value={newSkillNameHi}
                  onChange={(e) => setNewSkillNameHi(e.target.value)}
                  placeholder="उदा. कॉपर पाइप फिटिंग"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  डिफ़ॉल्ट दर इकाई (Rate Unit)
                </label>
                <select
                  value={newSkillDefaultUnit}
                  onChange={(e) => setNewSkillDefaultUnit(e.target.value as RateUnitCode)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                >
                  {MASTER_RATE_UNITS.map((u) => (
                    <option key={u.code} value={u.code}>
                      {language === 'hi' ? u.labelHi : u.labelEn} ({u.symbol})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    न्यूनतम दर (₹ Min)
                  </label>
                  <input
                    type="number"
                    value={newSkillMinRate}
                    onChange={(e) => setNewSkillMinRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    अधिकतम दर (₹ Max)
                  </label>
                  <input
                    type="number"
                    value={newSkillMaxRate}
                    onChange={(e) => setNewSkillMaxRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="pt-3 pb-1 border-t border-slate-100 flex items-center justify-end space-x-2 shrink-0 bg-white sticky bottom-0">
                <button
                  type="button"
                  onClick={() => setShowAddSkillModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  {language === 'hi' ? 'कौशल जोड़ें' : 'Add Skill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Category */}
      {showEditCategoryModal && selectedCategory && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm p-3 sm:p-4 flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md my-auto overflow-hidden border border-slate-200 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95">
            <div className="bg-sky-950 text-white px-5 py-3.5 flex items-center justify-between shrink-0">
              <div>
                <h4 className="font-bold text-sm">
                  {language === 'hi' ? 'श्रेणी, फोटो व विवरण संपादित करें' : 'Edit Category Details & Photo'}
                </h4>
                <p className="text-[11px] text-sky-200">
                  ID: <span className="font-mono">{selectedCategory.id}</span>
                </p>
              </div>
              <button 
                type="button"
                onClick={() => setShowEditCategoryModal(false)} 
                className="text-slate-300 hover:text-white p-1 rounded-lg hover:bg-sky-900 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateCategory} className="p-5 space-y-3.5 text-xs sm:text-sm overflow-y-auto flex-1">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Category Name (English) *
                </label>
                <input
                  type="text"
                  required
                  value={editCatNameEn}
                  onChange={(e) => setEditCatNameEn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  श्रेणी / पेशे का नाम (हिंदी में) *
                </label>
                <input
                  type="text"
                  required
                  value={editCatNameHi}
                  onChange={(e) => setEditCatNameHi(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              {/* Logo / Picture Upload & Live Preview */}
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 space-y-2">
                <label className="block font-bold text-slate-800 text-xs">
                  पेशे का लोगो / तस्वीर (Logo / Photo Picture)
                </label>
                
                <div className="flex items-center space-x-3">
                  <div className={`w-14 h-14 rounded-2xl ${editCatColorScheme} text-white flex items-center justify-center text-2xl font-bold overflow-hidden shadow-xs shrink-0 border border-slate-200`}>
                    {editCatImageUrl ? (
                      <img src={editCatImageUrl} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <span>{editCatIcon}</span>
                    )}
                  </div>

                  <div className="flex-1 space-y-1.5">
                    <label className="inline-block bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer shadow-2xs">
                      📁 कंप्यूटर / फोन से नई फोटो चुनें
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleEditCatImageUpload}
                      />
                    </label>
                    {editCatImageUrl && (
                      <button
                        type="button"
                        onClick={() => setEditCatImageUrl('')}
                        className="block text-[11px] text-rose-600 font-bold hover:underline"
                      >
                        फोटो हटाएं (Remove Photo)
                      </button>
                    )}
                    <p className="text-[10px] text-slate-500">
                      या नीचे दिए गए आइकन/इमोजी में से चुनें
                    </p>
                  </div>
                </div>

                {/* Emoji Palette Selector */}
                <div className="pt-1">
                  <span className="text-[10px] font-bold text-slate-600 block mb-1">त्वरित आइकन / इमोजी चुनें:</span>
                  <div className="flex flex-wrap gap-1 max-h-24 overflow-y-auto p-1 bg-white rounded-lg border border-slate-200">
                    {EMOJI_PRESETS.map((em) => (
                      <button
                        key={em}
                        type="button"
                        onClick={() => setEditCatIcon(em)}
                        className={`w-7 h-7 rounded flex items-center justify-center text-sm transition ${
                          editCatIcon === em ? 'bg-blue-100 ring-2 ring-blue-500 font-bold scale-110' : 'hover:bg-slate-100'
                        }`}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Rates: Daily & Hourly Benchmarks */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    दैनिक मानक दर (₹/दिन) *
                  </label>
                  <input
                    type="number"
                    min={100}
                    max={10000}
                    value={editCatDailyRate}
                    onChange={(e) => setEditCatDailyRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-900"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    प्रति घंटा दर (₹/घंटा) *
                  </label>
                  <input
                    type="number"
                    min={20}
                    max={2000}
                    value={editCatHourlyRate}
                    onChange={(e) => setEditCatHourlyRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-900"
                  />
                </div>
              </div>

              {/* Color Scheme Preset */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  होम पेज कार्ड रंग थीम (Color Theme)
                </label>
                <select
                  value={editCatColorScheme}
                  onChange={(e) => setEditCatColorScheme(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-900 bg-white"
                >
                  {COLOR_PRESETS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Description (English)
                </label>
                <textarea
                  rows={2}
                  value={editCatDescEn}
                  onChange={(e) => setEditCatDescEn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  विवरण (हिंदी में)
                </label>
                <textarea
                  rows={2}
                  value={editCatDescHi}
                  onChange={(e) => setEditCatDescHi(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div className="pt-3 pb-1 border-t border-slate-100 flex items-center justify-end space-x-2 shrink-0 bg-white sticky bottom-0">
                <button
                  type="button"
                  onClick={() => setShowEditCategoryModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  {language === 'hi' ? 'परिवर्तन सहेजें (Update in Firestore)' : 'Update in Firestore'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Edit Skill */}
      {showEditSkillModal && editingSkill && (
        <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-sm p-3 sm:p-4 flex items-center justify-center">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md my-auto overflow-hidden border border-slate-200 max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95">
            <div className="bg-sky-900 text-white px-5 py-3.5 flex items-center justify-between shrink-0">
              <div>
                <h4 className="font-bold text-sm">
                  {language === 'hi' ? 'कौशल विवरण संपादित करें' : 'Edit Skill Details'}
                </h4>
                <p className="text-[11px] text-sky-200">
                  ID: <span className="font-mono">{editingSkill.id}</span>
                </p>
              </div>
              <button 
                type="button"
                onClick={() => setShowEditSkillModal(false)} 
                className="text-slate-300 hover:text-white p-1 rounded-lg hover:bg-sky-800 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleUpdateSkill} className="p-5 space-y-3 text-xs sm:text-sm overflow-y-auto flex-1">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  Skill Name (English) *
                </label>
                <input
                  type="text"
                  required
                  value={editSkillNameEn}
                  onChange={(e) => setEditSkillNameEn(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  कौशल नाम (हिंदी में) *
                </label>
                <input
                  type="text"
                  required
                  value={editSkillNameHi}
                  onChange={(e) => setEditSkillNameHi(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  डिफ़ॉल्ट दर इकाई (Rate Unit)
                </label>
                <select
                  value={editSkillDefaultUnit}
                  onChange={(e) => setEditSkillDefaultUnit(e.target.value as RateUnitCode)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                >
                  {MASTER_RATE_UNITS.map((u) => (
                    <option key={u.code} value={u.code}>
                      {language === 'hi' ? u.labelHi : u.labelEn} ({u.symbol})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    न्यूनतम दर (₹ Min)
                  </label>
                  <input
                    type="number"
                    value={editSkillMinRate}
                    onChange={(e) => setEditSkillMinRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    अधिकतम दर (₹ Max)
                  </label>
                  <input
                    type="number"
                    value={editSkillMaxRate}
                    onChange={(e) => setEditSkillMaxRate(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                  />
                </div>
              </div>

              <div className="pt-3 pb-1 border-t border-slate-100 flex items-center justify-end space-x-2 shrink-0 bg-white sticky bottom-0">
                <button
                  type="button"
                  onClick={() => setShowEditSkillModal(false)}
                  className="px-4 py-2 border border-slate-300 text-slate-700 rounded-lg text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold transition shadow-sm cursor-pointer"
                >
                  {language === 'hi' ? 'कौशल अपडेट करें' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
