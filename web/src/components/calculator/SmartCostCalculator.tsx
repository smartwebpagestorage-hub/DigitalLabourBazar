import React, { useState } from 'react';
import { 
  Calculator, 
  Plus, 
  Trash2, 
  ArrowRight, 
  CheckCircle2, 
  AlertCircle, 
  ShieldAlert, 
  Send, 
  Tag, 
  Clock, 
  Users, 
  Layers, 
  FileText 
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { EstimateItem, CostEstimate } from '../../../../shared/types/jobs';
import { categoriesService } from '../../services/categoriesService';
import { jobsService } from '../../services/jobsService';
import { 
  calculateDailyWage, 
  calculateHourlyCost, 
  calculateAreaCost, 
  calculatePieceCost, 
  calculateCombinedEstimate,
  ESTIMATE_NON_BINDING_DISCLAIMER,
  ESTIMATE_NON_BINDING_DISCLAIMER_HI
} from '../../../../shared/utils/calculator';
import { MASTER_RATE_UNITS } from '../../../../shared/constants/categories';

interface SmartCostCalculatorProps {
  onJobCreated?: (jobId: string) => void;
}

export const SmartCostCalculator: React.FC<SmartCostCalculatorProps> = ({ onJobCreated }) => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();

  const [projectTitle, setProjectTitle] = useState<string>('3-BHK House Renovation & Plaster Work');
  const [items, setItems] = useState<EstimateItem[]>([
    {
      id: 'item_1',
      category: 'masonry',
      skillNameEn: 'Brick Wall Construction',
      skillNameHi: 'ईंट चुनाई कार्य',
      calculationType: 'DAILY',
      unit: 'PER_DAY',
      rate: 900,
      workersCount: 2,
      durationOrQuantity: 6,
      subtotal: 10800 // 900 * 2 * 6
    },
    {
      id: 'item_2',
      category: 'labour',
      skillNameEn: 'General Construction Helper',
      skillNameHi: 'सामान्य निर्माण हेल्पर',
      calculationType: 'DAILY',
      unit: 'PER_DAY',
      rate: 650,
      workersCount: 2,
      durationOrQuantity: 6,
      subtotal: 7800 // 650 * 2 * 6
    },
    {
      id: 'item_3',
      category: 'tiling_marble',
      skillNameEn: 'Floor Tile Fitting',
      skillNameHi: 'फर्श टाइल लगाना',
      calculationType: 'SQFT',
      unit: 'PER_SQ_FT',
      rate: 35,
      workersCount: 1,
      durationOrQuantity: 300,
      subtotal: 10500 // 35 * 300
    }
  ]);

  // Form state for adding an item
  const activeSkills = categoriesService.getAllActiveSkills();
  const [selectedSkillId, setSelectedSkillId] = useState<string>(activeSkills[0]?.id || 'brick_work');
  const [calcType, setCalcType] = useState<'DAILY' | 'HOURLY' | 'SQFT' | 'PIECE' | 'FIXED'>('DAILY');
  const [rate, setRate] = useState<number>(900);
  const [workersCount, setWorkersCount] = useState<number>(1);
  const [durationOrQuantity, setDurationOrQuantity] = useState<number>(5);
  const [isSuccessMessage, setIsSuccessMessage] = useState<string>('');

  const handleSkillChange = (skillId: string) => {
    setSelectedSkillId(skillId);
    const skill = activeSkills.find((s) => s.id === skillId);
    if (skill) {
      setRate(skill.suggestedRateMin || 850);
      if (skill.defaultUnit === 'PER_DAY') setCalcType('DAILY');
      else if (skill.defaultUnit === 'PER_HOUR') setCalcType('HOURLY');
      else if (skill.defaultUnit === 'PER_SQ_FT' || skill.defaultUnit === 'PER_SQ_MTR') setCalcType('SQFT');
      else if (skill.defaultUnit === 'PER_PIECE') setCalcType('PIECE');
      else setCalcType('FIXED');
    }
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const skill = activeSkills.find((s) => s.id === selectedSkillId);
    if (!skill) return;

    let subtotal = 0;
    if (calcType === 'DAILY') {
      subtotal = calculateDailyWage(rate, workersCount, durationOrQuantity).subtotal;
    } else if (calcType === 'HOURLY') {
      subtotal = calculateHourlyCost(rate, workersCount, durationOrQuantity).subtotal;
    } else if (calcType === 'SQFT') {
      subtotal = calculateAreaCost(rate, durationOrQuantity).subtotal;
    } else if (calcType === 'PIECE') {
      subtotal = calculatePieceCost(rate, durationOrQuantity).subtotal;
    } else {
      subtotal = rate;
    }

    const newItem: EstimateItem = {
      id: `item_${Date.now()}`,
      category: skill.categoryId,
      skillNameEn: skill.nameEn,
      skillNameHi: skill.nameHi,
      calculationType: calcType,
      unit: skill.defaultUnit,
      rate,
      workersCount,
      durationOrQuantity,
      subtotal
    };

    setItems([...items, newItem]);
  };

  const handleRemoveItem = (id: string) => {
    setItems(items.filter((i) => i.id !== id));
  };

  const currentEstimate = calculateCombinedEstimate(
    projectTitle,
    currentUser?.id || 'guest_user',
    items,
    language
  );

  const handleConvertToJob = () => {
    if (!currentUser) {
      alert(language === 'hi' ? 'कृपया काम पोस्ट करने के लिए लॉग इन करें' : 'Please log in to post a job requirement');
      return;
    }

    const createdJob = jobsService.convertEstimateToJob(
      currentEstimate,
      currentUser.location,
      currentUser.fullName
    );

    setIsSuccessMessage(
      language === 'hi'
        ? `बधाई! आपका प्राक्कलन तुरंत लाइव जॉब में बदल गया है (जॉब आईडी: ${createdJob.id})। आसपास के कारीगर अब इस पर बोली लगा सकेंगे।`
        : `Estimate successfully converted to live Job Posting (#${createdJob.id})!`
    );

    if (onJobCreated) onJobCreated(createdJob.id);
  };

  return (
    <div className="w-full mx-auto py-4 px-1 sm:px-3">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-850 to-slate-900 text-white rounded-3xl p-6 sm:p-8 mb-6 shadow-xl border border-slate-800">
        <div className="inline-flex items-center space-x-2 bg-amber-500/20 text-amber-300 border border-amber-500/40 px-3 py-1 rounded-full text-xs font-semibold mb-3">
          <Calculator className="w-3.5 h-3.5 text-amber-400" />
          <span>{language === 'hi' ? 'लेबर बाज़ार – निर्माण व मजदूरी लागत कैलकुलेटर' : 'Labour Bazar – Labour Cost Calculator'}</span>
        </div>
        <h1 className="text-2xl sm:text-4xl font-black">
          {language === 'hi' ? 'काम शुरू करने से पहले सटीक लेबर खर्च जानें' : 'Estimate Construction & Labour Costs'}
        </h1>
        <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
          {language === 'hi'
            ? 'दहाड़ी, वर्ग फुट, या पीस दर के आधार पर अपने पूरे प्रोजेक्ट का लेबर खर्च जोड़ें और एक क्लिक में लाइव काम पोस्ट करें।'
            : 'Calculate labour costs across daily wages, square feet, or fixed rates and convert directly into live jobs.'}
        </p>
      </div>

      {isSuccessMessage && (
        <div className="mb-6 p-4 bg-emerald-50 border border-emerald-300 text-emerald-900 rounded-2xl flex items-start space-x-3 text-xs sm:text-sm">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold block mb-1">{language === 'hi' ? 'काम सफलतापूर्वक पोस्ट हुआ!' : 'Job Created!'}</span>
            <span>{isSuccessMessage}</span>
          </div>
        </div>
      )}

      {/* Main Grid: Left Add Item Form, Right Live Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Add Work Item Form */}
        <div className="lg:col-span-1 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h3 className="font-bold text-slate-900 text-sm mb-4 flex items-center space-x-1.5 pb-3 border-b border-slate-100">
            <Plus className="w-4 h-4 text-amber-600" />
            <span>{language === 'hi' ? 'नया काम / कारीगर जोड़ें' : 'Add Work / Trade Item'}</span>
          </h3>

          <form onSubmit={handleAddItem} className="space-y-3.5 text-xs sm:text-sm">
            {/* Skill Selector */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'hi' ? 'कार्य / कौशल चुनें' : 'Select Trade / Skill'}
              </label>
              <select
                value={selectedSkillId}
                onChange={(e) => handleSkillChange(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs"
              >
                {activeSkills.map((sk) => (
                  <option key={sk.id} value={sk.id}>
                    {language === 'hi' ? sk.nameHi : sk.nameEn} (₹{sk.suggestedRateMin})
                  </option>
                ))}
              </select>
            </div>

            {/* Calculation Model */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'hi' ? 'गणना का प्रकार' : 'Calculation Model'}
              </label>
              <select
                value={calcType}
                onChange={(e) => setCalcType(e.target.value as any)}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl bg-white text-xs"
              >
                <option value="DAILY">{language === 'hi' ? 'दहाड़ी दर (Daily Wage: Rate × Workers × Days)' : 'Daily Wage (Rate × Workers × Days)'}</option>
                <option value="SQFT">{language === 'hi' ? 'क्षेत्रफल दर (Square Foot: Rate × Area)' : 'Square Foot (Rate × Area)'}</option>
                <option value="HOURLY">{language === 'hi' ? 'प्रति घंटा दर (Hourly: Rate × Workers × Hours)' : 'Hourly (Rate × Workers × Hours)'}</option>
                <option value="PIECE">{language === 'hi' ? 'प्रति नग दर (Per Piece: Rate × Pieces)' : 'Per Piece (Rate × Items)'}</option>
                <option value="FIXED">{language === 'hi' ? 'एकमुश्त ठेका (Fixed Project Rate)' : 'Fixed Project Contract'}</option>
              </select>
            </div>

            {/* Rate */}
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'hi' ? 'तय दर (₹)' : 'Rate (₹)'}
              </label>
              <input
                type="number"
                min={1}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono font-bold text-slate-900 text-xs"
              />
            </div>

            {/* Quantity / Duration depending on calc type */}
            {calcType === 'DAILY' && (
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'hi' ? 'मजदूरों की संख्या' : 'No. of Workers'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={workersCount}
                    onChange={(e) => setWorkersCount(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    {language === 'hi' ? 'दिनों की संख्या' : 'No. of Days'}
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={durationOrQuantity}
                    onChange={(e) => setDurationOrQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs"
                  />
                </div>
              </div>
            )}

            {calcType === 'SQFT' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'कुल क्षेत्रफल (वर्ग फुट)' : 'Total Area (Sq Ft)'}
                </label>
                <input
                  type="number"
                  min={1}
                  value={durationOrQuantity}
                  onChange={(e) => setDurationOrQuantity(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs"
                />
              </div>
            )}

            {calcType === 'PIECE' && (
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'कुल नग / पीस' : 'Total Number of Pieces'}
                </label>
                <input
                  type="number"
                  min={1}
                  value={durationOrQuantity}
                  onChange={(e) => setDurationOrQuantity(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-xl font-mono text-xs"
                />
              </div>
            )}

            <button
              type="submit"
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition flex items-center justify-center space-x-1"
            >
              <Plus className="w-4 h-4" />
              <span>{language === 'hi' ? 'प्राक्कलन में जोड़ें' : 'Add to Estimate'}</span>
            </button>
          </form>
        </div>

        {/* Right: Live Project Breakdown & Conversion */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <input
                  type="text"
                  value={projectTitle}
                  onChange={(e) => setProjectTitle(e.target.value)}
                  className="font-bold text-slate-900 text-base border-b border-dashed border-slate-300 focus:outline-none focus:border-amber-500 w-full"
                />
                <p className="text-xs text-slate-500 mt-1">
                  {items.length} {language === 'hi' ? 'कार्य मद शामिल' : 'Work Items Calculated'}
                </p>
              </div>

              {/* Total Cost Display */}
              <div className="text-right bg-amber-50 p-3 rounded-xl border border-amber-200 shrink-0">
                <span className="text-[11px] text-amber-900 font-semibold block">
                  {language === 'hi' ? 'कुल अनुमानित लेबर खर्च:' : 'Total Estimated Labour:'}
                </span>
                <span className="text-xl sm:text-2xl font-black text-amber-900">
                  ₹{currentEstimate.totalLabourCost.toLocaleString('en-IN')}
                </span>
              </div>
            </div>

            {/* List of Estimate Items */}
            <div className="divide-y divide-slate-100 my-4">
              {items.map((item) => (
                <div key={item.id} className="py-3 flex items-center justify-between gap-3 text-xs sm:text-sm">
                  <div>
                    <span className="font-bold text-slate-800 block">
                      {language === 'hi' ? item.skillNameHi : item.skillNameEn}
                    </span>
                    <span className="text-[11px] text-slate-500">
                      {item.calculationType === 'DAILY' && `₹${item.rate}/day × ${item.workersCount} workers × ${item.durationOrQuantity} days`}
                      {item.calculationType === 'SQFT' && `₹${item.rate}/sq ft × ${item.durationOrQuantity} Sq Ft`}
                      {item.calculationType === 'HOURLY' && `₹${item.rate}/hr × ${item.workersCount} workers × ${item.durationOrQuantity} hrs`}
                      {item.calculationType === 'PIECE' && `₹${item.rate}/pc × ${item.durationOrQuantity} items`}
                      {item.calculationType === 'FIXED' && `Fixed agreed contract amount`}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3">
                    <span className="font-bold text-slate-900 font-mono text-sm">
                      ₹{item.subtotal.toLocaleString('en-IN')}
                    </span>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="p-1 text-slate-400 hover:text-rose-600 rounded"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Non-Binding Legal Disclaimer */}
            <div className="bg-amber-50/80 border border-amber-200/90 rounded-xl p-3 flex items-start space-x-2 text-xs text-amber-900 mb-5">
              <ShieldAlert className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <span className="italic leading-relaxed">
                {currentEstimate.disclaimer}
              </span>
            </div>

            {/* Action Buttons: Convert to Job Posting */}
            <div className="flex flex-col sm:flex-row items-center gap-3">
              <button
                onClick={handleConvertToJob}
                className="w-full sm:flex-1 py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold rounded-xl text-xs sm:text-sm shadow-md transition flex items-center justify-center space-x-1.5"
              >
                <Send className="w-4 h-4" />
                <span>{language === 'hi' ? 'इस प्राक्कलन को लाइव काम (Job) में बदलें' : 'Convert Estimate to Live Job Posting'}</span>
              </button>

              <button
                onClick={() => window.print()}
                className="w-full sm:w-auto py-3 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-xl text-xs transition flex items-center justify-center space-x-1"
              >
                <FileText className="w-4 h-4" />
                <span>{language === 'hi' ? 'प्रिंट / सेव PDF' : 'Print / Save'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

