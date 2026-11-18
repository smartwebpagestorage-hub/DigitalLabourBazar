import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  Save, 
  Check, 
  RefreshCw, 
  DollarSign, 
  Sliders, 
  Layers 
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { boqRatesService } from '../../services/boqRatesService';
import { BOQBenchmarkRates, DEFAULT_BOQ_BENCHMARK_RATES } from '../../../../shared/types/boqRates';

export const BOQBenchmarkRatesManager: React.FC = () => {
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const [rates, setRates] = useState<BOQBenchmarkRates>(boqRatesService.getRates());
  const [notification, setNotification] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const unsub = boqRatesService.subscribe((r) => setRates(r));
    return unsub;
  }, []);

  const handleChange = (field: keyof BOQBenchmarkRates, val: number) => {
    setRates((prev) => ({
      ...prev,
      [field]: val
    }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    await boqRatesService.updateRates(rates);
    setIsSaving(false);
    setNotification(isHi ? 'बीओक्यू मंडी दरें सफलतापूर्वक Firestore में अपडेट हुईं!' : 'BOQ Mandi benchmark rates updated in Firestore!');
    setTimeout(() => setNotification(null), 4000);
  };

  const handleReset = async () => {
    if (window.confirm(isHi ? 'क्या आप मानक दरों पर रीसेट करना चाहते हैं?' : 'Reset to default Faridabad benchmarks?')) {
      await boqRatesService.updateRates(DEFAULT_BOQ_BENCHMARK_RATES);
      setNotification(isHi ? 'दरें डिफ़ॉल्ट पर रीसेट कर दी गईं' : 'Reset to default benchmarks');
      setTimeout(() => setNotification(null), 4000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="bg-slate-900 text-white p-5 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3 border border-slate-800">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold text-amber-400 uppercase tracking-wider mb-1">
            <Building2 className="w-4 h-4" />
            <span>{isHi ? 'मकान बीओक्यू दर कार्ड' : 'House BOQ Live Rate Benchmarks'}</span>
            <span className="text-slate-400">•</span>
            <span className="text-emerald-400 bg-emerald-950/80 px-2 py-0.5 rounded border border-emerald-500/30 text-[10px]">
              Firestore: systemSettings/boq_rates
            </span>
          </div>
          <h2 className="text-xl font-black">
            {isHi ? 'दैनिक निर्माण सामग्री व श्रम दरें' : 'Daily Construction Material & Labour Benchmark Rates'}
          </h2>
          <p className="text-xs text-slate-300 mt-0.5">
            {isHi 
              ? 'यहाँ दर्ज की गई मंडी दरें सीधे "House BOQ" और "Cost Calculator" में उपयोग होती हैं। जब एडमिन यहाँ दर बदलता है, तो सभी ग्राहकों का बीओक्यू प्राक्कलन नई दरों पर होता है।'
              : 'Rates configured here directly drive the House BOQ & Cost Estimator engines across the platform.'}
          </p>
        </div>

        <button
          onClick={handleReset}
          className="flex items-center space-x-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl text-xs border border-slate-700 shrink-0 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{isHi ? 'मानक दरों पर रीसेट' : 'Reset Defaults'}</span>
        </button>
      </div>

      {notification && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 p-3 rounded-xl text-xs font-semibold flex items-center space-x-2 shadow-xs">
          <Check className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Benchmark Editor Form */}
      <form onSubmit={handleSave} className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-6 text-xs">
        {/* Section 1: Core Structural Materials */}
        <div>
          <h3 className="font-bold text-sm text-slate-900 pb-2 border-b border-slate-100 flex items-center space-x-2 mb-4">
            <Building2 className="w-4 h-4 text-blue-600" />
            <span>{isHi ? '1. मुख्य निर्माण सामग्री (Structural Materials)' : '1. Core Structural Materials'}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'सीमेंट (प्रति 50 किलो बैग):' : 'Cement (Per 50 kg Bag):'}</label>
              <div className="flex items-center space-x-1">
                <span className="font-bold text-slate-500">₹</span>
                <input
                  type="number"
                  step="any"
                  value={rates.cementPerBag}
                  onChange={(e) => handleChange('cementPerBag', Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2 font-mono font-bold text-sm bg-white"
                  required
                />
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'सरिया / टीएमटी (प्रति किलो):' : 'Steel / TMT (Per Kg):'}</label>
              <div className="flex items-center space-x-1">
                <span className="font-bold text-slate-500">₹</span>
                <input
                  type="number"
                  step="any"
                  value={rates.steelPerKg}
                  onChange={(e) => handleChange('steelPerKg', Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2 font-mono font-bold text-sm bg-white"
                  required
                />
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'रेत / बदरपुर (प्रति घन फुट - CFT):' : 'Sand / Badarpur (Per CFT):'}</label>
              <div className="flex items-center space-x-1">
                <span className="font-bold text-slate-500">₹</span>
                <input
                  type="number"
                  step="any"
                  value={rates.sandPerCft}
                  onChange={(e) => handleChange('sandPerCft', Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2 font-mono font-bold text-sm bg-white"
                  required
                />
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'पत्थर रोड़ी / एग्रीगेट (प्रति CFT):' : 'Aggregate / Rori (Per CFT):'}</label>
              <div className="flex items-center space-x-1">
                <span className="font-bold text-slate-500">₹</span>
                <input
                  type="number"
                  step="any"
                  value={rates.aggregatePerCft}
                  onChange={(e) => handleChange('aggregatePerCft', Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2 font-mono font-bold text-sm bg-white"
                  required
                />
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'पक्की लाल ईंट (प्रति नग / पीस):' : 'Red Clay Bricks (Per Piece):'}</label>
              <div className="flex items-center space-x-1">
                <span className="font-bold text-slate-500">₹</span>
                <input
                  type="number"
                  step="any"
                  value={rates.bricksPerPiece}
                  onChange={(e) => handleChange('bricksPerPiece', Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2 font-mono font-bold text-sm bg-white"
                  required
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 2: Finishing Materials */}
        <div>
          <h3 className="font-bold text-sm text-slate-900 pb-2 border-b border-slate-100 flex items-center space-x-2 mb-4">
            <Sliders className="w-4 h-4 text-emerald-600" />
            <span>{isHi ? '2. फिनिशिंग व सज्जा सामग्री (Finishing Materials)' : '2. Finishing Materials'}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'टाइल्स व फर्श (प्रति वर्ग फुट):' : 'Floor Tiles (Per Sq Ft):'}</label>
              <div className="flex items-center space-x-1">
                <span className="font-bold text-slate-500">₹</span>
                <input
                  type="number"
                  step="any"
                  value={rates.tilesPerSqFt}
                  onChange={(e) => handleChange('tilesPerSqFt', Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2 font-mono font-bold text-sm bg-white"
                  required
                />
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'पेंट व इमल्शन (प्रति लीटर):' : 'Paint (Per Litre):'}</label>
              <div className="flex items-center space-x-1">
                <span className="font-bold text-slate-500">₹</span>
                <input
                  type="number"
                  step="any"
                  value={rates.paintPerLitre}
                  onChange={(e) => handleChange('paintPerLitre', Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2 font-mono font-bold text-sm bg-white"
                  required
                />
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'पुट्टी (प्रति किलो):' : 'Wall Putty (Per Kg):'}</label>
              <div className="flex items-center space-x-1">
                <span className="font-bold text-slate-500">₹</span>
                <input
                  type="number"
                  step="any"
                  value={rates.puttyPerKg}
                  onChange={(e) => handleChange('puttyPerKg', Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2 font-mono font-bold text-sm bg-white"
                  required
                />
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Labour Daily Wages */}
        <div>
          <h3 className="font-bold text-sm text-slate-900 pb-2 border-b border-slate-100 flex items-center space-x-2 mb-4">
            <DollarSign className="w-4 h-4 text-amber-600" />
            <span>{isHi ? '3. मानक दैनिक मजदूरी दरें (Labour Benchmark Wages)' : '3. Labour Benchmark Wages'}</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'कुशल राजमिस्त्री (प्रति दिन दर):' : 'Skilled Mason (Per Day Rate):'}</label>
              <div className="flex items-center space-x-1">
                <span className="font-bold text-slate-500">₹</span>
                <input
                  type="number"
                  value={rates.masonPerDay}
                  onChange={(e) => handleChange('masonPerDay', Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2 font-mono font-bold text-sm bg-white"
                  required
                />
              </div>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              <label className="block font-bold text-slate-700 mb-1">{isHi ? 'हेल्पर / मजदूर (प्रति दिन दर):' : 'Helper / Labour (Per Day Rate):'}</label>
              <div className="flex items-center space-x-1">
                <span className="font-bold text-slate-500">₹</span>
                <input
                  type="number"
                  value={rates.helperPerDay}
                  onChange={(e) => handleChange('helperPerDay', Number(e.target.value))}
                  className="w-full border border-slate-300 rounded-lg p-2 font-mono font-bold text-sm bg-white"
                  required
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-4 border-t border-slate-200">
          <span className="text-[11px] text-slate-500">
            {isHi ? 'अंतिम अपडेट:' : 'Last Updated:'} {new Date(rates.updatedAt).toLocaleString()}
          </span>

          <button
            type="submit"
            disabled={isSaving}
            className="flex items-center space-x-1.5 px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shadow-md transition disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{isSaving ? (isHi ? 'सहेज रहे हैं...' : 'Saving...') : (isHi ? 'Firestore में सुरक्षित करें' : 'Save Rates to Firestore')}</span>
          </button>
        </div>
      </form>
    </div>
  );
};

