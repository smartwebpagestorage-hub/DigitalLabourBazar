import React, { useState } from 'react';
import { 
  Plus, 
  Trash2, 
  Edit2, 
  Save, 
  X, 
  AlertCircle, 
  CheckCircle2, 
  Tag, 
  Layers, 
  Check, 
  Clock, 
  Hammer 
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { WorkerSkillRate, RateUnitCode } from '../../../../shared/types/skills';
import { MASTER_RATE_UNITS } from '../../../../shared/constants/categories';
import { categoriesService } from '../../services/categoriesService';
import { validateWorkerRate, formatSkillRateDisplay } from '../../../../shared/utils/rateCalculator';

interface WorkerSkillRateManagerProps {
  initialRates?: WorkerSkillRate[];
  onSaveRates?: (rates: WorkerSkillRate[]) => void;
}

export const WorkerSkillRateManager: React.FC<WorkerSkillRateManagerProps> = ({
  initialRates = [
    {
      id: 'brick_work',
      skillNameEn: 'Brick Wall Construction',
      skillNameHi: 'ईंट चुनाई कार्य',
      categoryId: 'masonry',
      rateUnit: 'PER_DAY',
      standardRate: 900,
      minimumRate: 850,
      isNegotiable: true,
      rateOnRequest: false,
      experienceYears: 15,
      isAvailable: true,
      updatedAt: '2026-03-01'
    },
    {
      id: 'plaster_work',
      skillNameEn: 'Cement Plastering',
      skillNameHi: 'सीमेंट प्लास्टर',
      categoryId: 'masonry',
      rateUnit: 'PER_SQ_FT',
      standardRate: 25,
      minimumRate: 22,
      isNegotiable: true,
      rateOnRequest: false,
      experienceYears: 12,
      isAvailable: true,
      updatedAt: '2026-03-01'
    },
    {
      id: 'floor_tile_fitting',
      skillNameEn: 'Floor Tile Laying',
      skillNameHi: 'फर्श टाइल लगाना',
      categoryId: 'tiling_marble',
      rateUnit: 'PER_SQ_FT',
      standardRate: 35,
      minimumRate: 30,
      isNegotiable: true,
      rateOnRequest: false,
      experienceYears: 8,
      isAvailable: true,
      updatedAt: '2026-03-01'
    }
  ],
  onSaveRates
}) => {
  const { language } = useLanguage();
  const [rates, setRates] = useState<WorkerSkillRate[]>(initialRates);
  const [showAddModal, setShowAddModal] = useState<boolean>(false);
  const [editingSkillId, setEditingSkillId] = useState<string | null>(null);

  // Form State for Adding / Editing
  const availableSkills = categoriesService.getAllActiveSkills();
  const [selectedSkillId, setSelectedSkillId] = useState<string>(availableSkills[0]?.id || 'brick_work');
  const [standardRate, setStandardRate] = useState<number>(900);
  const [minimumRate, setMinimumRate] = useState<number>(850);
  const [rateUnit, setRateUnit] = useState<RateUnitCode>('PER_DAY');
  const [isNegotiable, setIsNegotiable] = useState<boolean>(true);
  const [rateOnRequest, setRateOnRequest] = useState<boolean>(false);
  const [experienceYears, setExperienceYears] = useState<number>(5);
  const [formError, setFormError] = useState<string>('');

  const handleOpenAdd = () => {
    const firstUnused = availableSkills.find(s => !rates.some(r => r.id === s.id));
    const targetSkill = firstUnused || availableSkills[0];
    
    setSelectedSkillId(targetSkill.id);
    setStandardRate(targetSkill.suggestedRateMin || 800);
    setMinimumRate(Math.round((targetSkill.suggestedRateMin || 800) * 0.9));
    setRateUnit(targetSkill.defaultUnit || 'PER_DAY');
    setIsNegotiable(true);
    setRateOnRequest(false);
    setExperienceYears(5);
    setFormError('');
    setEditingSkillId(null);
    setShowAddModal(true);
  };

  const handleOpenEdit = (rate: WorkerSkillRate) => {
    setSelectedSkillId(rate.id);
    setStandardRate(rate.standardRate);
    setMinimumRate(rate.minimumRate);
    setRateUnit(rate.rateUnit);
    setIsNegotiable(rate.isNegotiable);
    setRateOnRequest(rate.rateOnRequest);
    setExperienceYears(rate.experienceYears);
    setFormError('');
    setEditingSkillId(rate.id);
    setShowAddModal(true);
  };

  const handleSaveSkillRate = () => {
    const skillDef = availableSkills.find(s => s.id === selectedSkillId);
    if (!skillDef) return;

    const newRateItem: WorkerSkillRate = {
      id: selectedSkillId,
      skillNameEn: skillDef.nameEn,
      skillNameHi: skillDef.nameHi,
      categoryId: skillDef.categoryId,
      rateUnit,
      standardRate: Number(standardRate),
      minimumRate: Number(minimumRate),
      isNegotiable,
      rateOnRequest,
      experienceYears: Number(experienceYears),
      isAvailable: true,
      updatedAt: new Date().toISOString()
    };

    const validation = validateWorkerRate(newRateItem);
    if (!validation.isValid) {
      setFormError(validation.errors[0]);
      return;
    }

    let updatedRates: WorkerSkillRate[];
    if (editingSkillId) {
      updatedRates = rates.map(r => r.id === editingSkillId ? newRateItem : r);
    } else {
      updatedRates = [...rates.filter(r => r.id !== selectedSkillId), newRateItem];
    }

    setRates(updatedRates);
    setShowAddModal(false);
    if (onSaveRates) onSaveRates(updatedRates);
  };

  const handleDeleteSkillRate = (skillId: string) => {
    const updated = rates.filter(r => r.id !== skillId);
    setRates(updated);
    if (onSaveRates) onSaveRates(updated);
  };

  const handleToggleAvailable = (skillId: string) => {
    const updated = rates.map(r => r.id === skillId ? { ...r, isAvailable: !r.isAvailable } : r);
    setRates(updated);
    if (onSaveRates) onSaveRates(updated);
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 pb-4 border-b border-slate-100">
        <div>
          <h3 className="text-base font-bold text-slate-900 flex items-center space-x-2">
            <Tag className="w-4 h-4 text-amber-600" />
            <span>{language === 'hi' ? 'मेरे कौशल व व्यक्तिगत दरें (Skill Rates)' : 'My Skills & Individual Rates'}</span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {language === 'hi'
              ? 'प्रत्येक काम के लिए अपनी अलग दर निर्धारित करें (प्रति दिन, प्रति वर्ग फुट, या प्रति नग)।'
              : 'Configure distinct rates per skill (e.g. Masonry ₹900/day, Tile Fitting ₹35/sq ft).'}
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center space-x-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-3.5 py-2 rounded-xl text-xs transition shadow-sm self-start sm:self-auto"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>{language === 'hi' ? 'नया कौशल दर जोड़ें' : 'Add Skill Rate'}</span>
        </button>
      </div>

      {/* List of Configured Skill Rates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {rates.map((rate) => {
          const unitDef = MASTER_RATE_UNITS.find(u => u.code === rate.rateUnit);

          return (
            <div
              key={rate.id}
              className={`p-4 rounded-xl border transition flex flex-col justify-between ${
                rate.isAvailable
                  ? 'border-slate-200 bg-slate-50/60 hover:border-amber-400'
                  : 'border-slate-200 bg-slate-100/50 opacity-60'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div>
                    <h4 className="font-bold text-slate-900 text-sm">
                      {language === 'hi' ? rate.skillNameHi : rate.skillNameEn}
                    </h4>
                    <p className="text-[11px] text-slate-500">
                      {language === 'hi' ? rate.skillNameEn : rate.skillNameHi}
                    </p>
                  </div>

                  <span className="text-xs font-bold text-amber-900 bg-amber-100 px-2.5 py-1 rounded-lg border border-amber-200 shrink-0">
                    {formatSkillRateDisplay(rate, language)}
                  </span>
                </div>

                {/* Details Pills */}
                <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-600 mb-3">
                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200">
                    {language === 'hi' ? unitDef?.labelHi : unitDef?.labelEn}
                  </span>

                  {!rate.rateOnRequest && (
                    <span className="bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-500">
                      {language === 'hi' ? `न्यूनतम: ₹${rate.minimumRate}` : `Min: ₹${rate.minimumRate}`}
                    </span>
                  )}

                  <span className="bg-white px-2 py-0.5 rounded border border-slate-200 text-slate-500">
                    {rate.experienceYears} {language === 'hi' ? 'वर्ष अनुभव' : 'Yrs Exp.'}
                  </span>
                </div>
              </div>

              {/* Actions Bottom Bar */}
              <div className="pt-2.5 border-t border-slate-200/70 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleToggleAvailable(rate.id)}
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded transition ${
                    rate.isAvailable
                      ? 'text-emerald-700 bg-emerald-50 hover:bg-emerald-100'
                      : 'text-slate-600 bg-slate-200'
                  }`}
                >
                  {rate.isAvailable
                    ? (language === 'hi' ? '✓ काम चालू है' : '✓ Active')
                    : (language === 'hi' ? 'रोक दिया गया' : 'Paused')}
                </button>

                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleOpenEdit(rate)}
                    className="p-1.5 text-slate-600 hover:text-amber-700 hover:bg-slate-200/60 rounded transition"
                    title="Edit Rate"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteSkillRate(rate.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition"
                    title="Delete Rate"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal for Adding or Editing Skill Rate */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden my-auto border border-slate-200">
            {/* Modal Header */}
            <div className="bg-slate-900 text-white px-5 py-4 flex items-center justify-between">
              <div>
                <h4 className="font-bold text-sm sm:text-base">
                  {editingSkillId 
                    ? (language === 'hi' ? 'कौशल दर संपादित करें' : 'Edit Skill Rate')
                    : (language === 'hi' ? 'नया कौशल व दर जोड़ें' : 'Configure New Skill Rate')}
                </h4>
                <p className="text-xs text-slate-400">
                  {language === 'hi' ? 'ग्राहक को यही दर दिखाई जाएगी' : 'This rate will be visible to hiring customers'}
                </p>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form */}
            <div className="p-5 space-y-4 text-xs sm:text-sm">
              {formError && (
                <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg flex items-center space-x-2 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Skill Selector */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'कौशल / काम चुनें' : 'Select Skill / Trade'} *
                </label>
                <select
                  disabled={!!editingSkillId}
                  value={selectedSkillId}
                  onChange={(e) => {
                    const skill = availableSkills.find(s => s.id === e.target.value);
                    if (skill) {
                      setSelectedSkillId(skill.id);
                      setRateUnit(skill.defaultUnit);
                      setStandardRate(skill.suggestedRateMin || 800);
                      setMinimumRate(Math.round((skill.suggestedRateMin || 800) * 0.9));
                    }
                  }}
                  className="w-full px-3 py-2 text-xs sm:text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                >
                  {availableSkills.map((skill) => (
                    <option key={skill.id} value={skill.id}>
                      {language === 'hi' ? skill.nameHi : skill.nameEn} ({skill.nameEn})
                    </option>
                  ))}
                </select>
              </div>

              {/* Rate On Request Toggle */}
              <div className="flex items-center space-x-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                <input
                  type="checkbox"
                  id="rateOnRequestCheck"
                  checked={rateOnRequest}
                  onChange={(e) => setRateOnRequest(e.target.checked)}
                  className="w-4 h-4 text-amber-600 rounded"
                />
                <label htmlFor="rateOnRequestCheck" className="text-xs text-slate-700 font-medium cursor-pointer">
                  {language === 'hi' ? 'पूछताछ पर दर (Rate on Request) - साइट देखकर तय करें' : 'Rate on Request (Quote after site inspection)'}
                </label>
              </div>

              {!rateOnRequest && (
                <>
                  {/* Standard & Minimum Rates */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        {language === 'hi' ? 'मानक दर (Standard Rate ₹)' : 'Standard Rate (₹)'} *
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={standardRate}
                        onChange={(e) => setStandardRate(Number(e.target.value))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono font-bold text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="block font-semibold text-slate-700 mb-1">
                        {language === 'hi' ? 'न्यूनतम दर (Min Rate ₹)' : 'Minimum Rate (₹)'} *
                      </label>
                      <input
                        type="number"
                        min={1}
                        value={minimumRate}
                        onChange={(e) => setMinimumRate(Number(e.target.value))}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 font-mono text-slate-700"
                      />
                    </div>
                  </div>

                  {/* Rate Unit */}
                  <div>
                    <label className="block font-semibold text-slate-700 mb-1">
                      {language === 'hi' ? 'दर की इकाई (Unit of Measurement)' : 'Measurement Unit'} *
                    </label>
                    <select
                      value={rateUnit}
                      onChange={(e) => setRateUnit(e.target.value as RateUnitCode)}
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                    >
                      {MASTER_RATE_UNITS.map((unit) => (
                        <option key={unit.code} value={unit.code}>
                          {language === 'hi' ? unit.labelHi : unit.labelEn} ({unit.symbol})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Negotiable Checkbox */}
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="negoCheck"
                      checked={isNegotiable}
                      onChange={(e) => setIsNegotiable(e.target.checked)}
                      className="w-4 h-4 text-amber-600 rounded"
                    />
                    <label htmlFor="negoCheck" className="text-xs text-slate-700 font-medium cursor-pointer">
                      {language === 'hi' ? 'दर बातचीत योग्य (Negotiable) है' : 'Rate is Negotiable with customer'}
                    </label>
                  </div>
                </>
              )}

              {/* Experience in this Skill */}
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'इस विशेष कार्य का अनुभव (वर्ष)' : 'Experience in this Specific Skill (Years)'}
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            </div>

            {/* Modal Actions */}
            <div className="bg-slate-50 px-5 py-3 border-t border-slate-200 flex items-center justify-end space-x-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
              >
                {language === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleSaveSkillRate}
                className="bg-slate-900 hover:bg-slate-800 text-white font-bold px-4 py-2 rounded-xl text-xs transition"
              >
                {language === 'hi' ? 'दर सुरक्षित करें' : 'Save Rate'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

