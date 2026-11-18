import React, { useState } from 'react';
import { 
  Building2, 
  Ruler, 
  Layers, 
  Boxes, 
  FileSpreadsheet, 
  Printer, 
  Send, 
  Info, 
  CheckCircle, 
  ArrowRight,
  ShieldCheck,
  TrendingUp,
  Percent,
  Plus
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { BOQProjectType, MeasurementUnit, MeasurementInput, CompleteProjectEstimate } from '../../../../shared/types/boq';
import { computeMeasurements, generateFullProjectEstimate, BOQ_NON_BINDING_DISCLAIMER, BOQ_NON_BINDING_DISCLAIMER_HI } from '../../../../shared/utils/boqCalculator';
import { boqService } from '../../services/boqService';
import { boqRatesService } from '../../services/boqRatesService';
import { BOQBenchmarkRates } from '../../../../shared/types/boqRates';
import { LAUNCH_CITY } from '../../../../shared/constants/locations';

interface BOQEstimatorProps {
  onJobPosted?: (jobId: string) => void;
}

export const BOQEstimator: React.FC<BOQEstimatorProps> = ({ onJobPosted }) => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();

  // Project configuration state
  const [projectTitle, setProjectTitle] = useState<string>('Faridabad 3-BHK G+1 Residential Construction');
  const [projectType, setProjectType] = useState<BOQProjectType>('NEW_HOUSE');
  const [unit, setUnit] = useState<MeasurementUnit>('FEET');
  const [length, setLength] = useState<number>(30);
  const [width, setWidth] = useState<number>(40);
  const [height, setHeight] = useState<number>(10);
  const [roomsCount, setRoomsCount] = useState<number>(3);
  const [floorsCount, setFloorsCount] = useState<number>(2); // G+1
  const [contingencyPercent, setContingencyPercent] = useState<number>(5);
  const [taxPercent, setTaxPercent] = useState<number>(0); // 0% or 18%
  const [selectedSector, setSelectedSector] = useState<string>('Sector 15');
  const [liveRates, setLiveRates] = useState<BOQBenchmarkRates>(boqRatesService.getRates());

  React.useEffect(() => {
    const unsub = boqRatesService.subscribe((r) => setLiveRates(r));
    return unsub;
  }, []);

  // Active view tab
  const [activeTab, setActiveTab] = useState<'materials' | 'boq' | 'summary'>('materials');
  const [isExportSuccess, setIsExportSuccess] = useState<boolean>(false);
  const [isJobConverted, setIsJobConverted] = useState<boolean>(false);

  // Compute live measurements
  const measurements: MeasurementInput = computeMeasurements(
    length,
    width,
    height,
    unit,
    roomsCount,
    floorsCount
  );

  // Compute live estimate
  const currentEstimate: CompleteProjectEstimate = generateFullProjectEstimate(
    currentUser?.id || 'usr_customer_amit',
    currentUser?.fullName || 'Amit Gupta',
    projectTitle,
    projectType,
    measurements,
    contingencyPercent,
    taxPercent,
    language
  );

  const handleExportCSV = () => {
    const csvData = boqService.generateBOQCSV(currentEstimate);
    const blob = new Blob([csvData], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `SmartKaam_BOQ_${projectType}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setIsExportSuccess(true);
    setTimeout(() => setIsExportSuccess(false), 3000);
  };

  const handleConvertToJob = () => {
    const newJob = boqService.convertBOQToJob(currentEstimate, selectedSector);
    setIsJobConverted(true);
    setTimeout(() => {
      setIsJobConverted(false);
      if (onJobPosted) {
        onJobPosted(newJob.id);
      }
    }, 2000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 sm:p-8 shadow-xl border border-slate-700/80">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">
              <Building2 className="w-4 h-4" />
              <span>{language === 'hi' ? 'लेबर बाज़ार – निर्माण व बीओक्यू प्राक्कलन' : 'Labour Bazar – BOQ & Construction Estimator'}</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {language === 'hi' ? 'मकान निर्माण व नवीनीकरण प्राक्कलन (BOQ)' : 'Home Construction & BOQ Estimator'}
            </h1>
            <p className="mt-1 text-sm text-slate-300 max-w-2xl">
              {language === 'hi'
                ? 'माप दर्ज करें, स्वचालित सामग्री व मजदूरी मात्रा प्राप्त करें और पूर्ण लागत विवरण (Bill of Quantities) तैयार करें। सीधे ठेकेदारों को काम सौंपें।'
                : 'Enter plot & floor dimensions to calculate exact material quantities, labour wages, and detailed Bill of Quantities (BOQ). Direct conversion to live job posting.'}
            </p>

            {/* Live Firestore Mandi Benchmark Rates Ticker */}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-emerald-300 bg-emerald-950/60 p-2 rounded-xl border border-emerald-500/30">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>{language === 'hi' ? 'लाइव मंडी दरें (Firestore):' : 'Live Mandi Benchmark Rates (Firestore):'}</span>
              <span className="bg-emerald-900/80 px-2 py-0.5 rounded text-white font-mono">सीमेंट: ₹{liveRates.cementPerBag}/बैग</span>
              <span className="bg-emerald-900/80 px-2 py-0.5 rounded text-white font-mono">सरिया: ₹{liveRates.steelPerKg}/kg</span>
              <span className="bg-emerald-900/80 px-2 py-0.5 rounded text-white font-mono">रेत: ₹{liveRates.sandPerCft}/cft</span>
              <span className="bg-emerald-900/80 px-2 py-0.5 rounded text-white font-mono">ईंट: ₹{liveRates.bricksPerPiece}/नग</span>
              <span className="bg-emerald-900/80 px-2 py-0.5 rounded text-white font-mono">राजमिस्त्री: ₹{liveRates.masonPerDay}/दिन</span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5">
            <button
              onClick={handleExportCSV}
              className="flex items-center space-x-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2.5 rounded-xl shadow-lg transition text-xs"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>{language === 'hi' ? 'एक्सेल / CSV डाउनलोड' : 'Export Excel / CSV'}</span>
            </button>
            <button
              onClick={() => window.print()}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2.5 rounded-xl border border-slate-600 transition text-xs font-semibold"
            >
              <Printer className="w-4 h-4" />
              <span>{language === 'hi' ? 'प्रिंट / PDF' : 'Print / PDF'}</span>
            </button>
          </div>
        </div>

        {isExportSuccess && (
          <div className="mt-3 p-2.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-lg text-xs flex items-center space-x-2">
            <CheckCircle className="w-4 h-4" />
            <span>{language === 'hi' ? 'BOQ एक्सेल फाइल सफलतापूर्वक डाउनलोड हो गई!' : 'BOQ Excel CSV exported successfully!'}</span>
          </div>
        )}
      </div>

      {/* Inputs Matrix: Dimensions, Type & Floors */}
      <div className="bg-white rounded-2xl p-5 sm:p-6 shadow-sm border border-slate-200">
        <h2 className="text-sm font-bold text-slate-800 uppercase tracking-wider flex items-center space-x-2 mb-4">
          <Ruler className="w-4 h-4 text-amber-600" />
          <span>{language === 'hi' ? 'परियोजना का प्रकार व माप विवरण' : 'Project Type & Site Dimensions'}</span>
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
          {/* Project Type */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {language === 'hi' ? 'परियोजना का प्रकार' : 'Project Type'}
            </label>
            <select
              value={projectType}
              onChange={(e) => setProjectType(e.target.value as BOQProjectType)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-medium text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
            >
              <option value="NEW_HOUSE">{language === 'hi' ? 'नया मकान निर्माण (New House)' : 'New House Construction'}</option>
              <option value="HOUSE_RENOVATION">{language === 'hi' ? 'संपूर्ण मकान नवीनीकरण (Full Renovation)' : 'Full House Renovation'}</option>
              <option value="FLOORING">{language === 'hi' ? 'फर्श टाइल्स / मार्बल (Flooring)' : 'Flooring & Tiling'}</option>
              <option value="PAINTING">{language === 'hi' ? 'पेंटिंग व पुट्टी कार्य (Painting)' : 'Painting & Putty'}</option>
              <option value="BOUNDARY_WALL">{language === 'hi' ? 'बाउंड्री वॉल निर्माण (Boundary Wall)' : 'Boundary Wall Construction'}</option>
              <option value="BATHROOM_RENOVATION">{language === 'hi' ? 'बाथरूम नवीनीकरण (Bathroom)' : 'Bathroom Renovation'}</option>
              <option value="KITCHEN_RENOVATION">{language === 'hi' ? 'किचन नवीनीकरण (Kitchen)' : 'Kitchen Renovation'}</option>
            </select>
          </div>

          {/* Unit Switcher */}
          <div>
            <label className="block font-semibold text-slate-700 mb-1">
              {language === 'hi' ? 'माप की इकाई (Measurement Unit)' : 'Measurement Unit'}
            </label>
            <div className="flex rounded-lg border border-slate-300 overflow-hidden">
              <button
                type="button"
                onClick={() => setUnit('FEET')}
                className={`flex-1 py-2 font-bold transition text-xs ${
                  unit === 'FEET' ? 'bg-amber-500 text-slate-950' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {language === 'hi' ? 'फुट (Feet)' : 'Feet (ft)'}
              </button>
              <button
                type="button"
                onClick={() => setUnit('METERS')}
                className={`flex-1 py-2 font-bold transition text-xs ${
                  unit === 'METERS' ? 'bg-amber-500 text-slate-950' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
                }`}
              >
                {language === 'hi' ? 'मीटर (Meters)' : 'Meters (m)'}
              </button>
            </div>
          </div>

          {/* Length & Width */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'hi' ? `लंबाई (${unit === 'FEET' ? 'ft' : 'm'})` : `Length (${unit === 'FEET' ? 'ft' : 'm'})`}
              </label>
              <input
                type="number"
                min="1"
                value={length}
                onChange={(e) => setLength(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'hi' ? `चौड़ाई (${unit === 'FEET' ? 'ft' : 'm'})` : `Width (${unit === 'FEET' ? 'ft' : 'm'})`}
              </label>
              <input
                type="number"
                min="1"
                value={width}
                onChange={(e) => setWidth(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* Floors & Height */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'hi' ? 'मंजिलों की संख्या' : 'Floors'}
              </label>
              <input
                type="number"
                min="1"
                max="5"
                value={floorsCount}
                onChange={(e) => setFloorsCount(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block font-semibold text-slate-700 mb-1">
                {language === 'hi' ? `ऊंचाई (${unit === 'FEET' ? 'ft' : 'm'})` : `Height (${unit === 'FEET' ? 'ft' : 'm'})`}
              </label>
              <input
                type="number"
                min="1"
                value={height}
                onChange={(e) => setHeight(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg font-bold text-slate-800 focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Calculated Real-Time Metrics Strip */}
        <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 font-semibold uppercase block">
              {language === 'hi' ? 'कुल निर्मित क्षेत्रफल (Built-up)' : 'Total Built-up Area'}
            </span>
            <span className="text-base font-extrabold text-slate-900 mt-0.5 block">
              {measurements.builtUpAreaSqFt.toLocaleString('en-IN')} <span className="text-xs font-normal text-slate-500">Sq Ft</span>
            </span>
            <span className="text-[11px] text-amber-700 font-medium">
              ({measurements.builtUpAreaSqMtr} Sq Mtr)
            </span>
          </div>

          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 font-semibold uppercase block">
              {language === 'hi' ? 'दीवार क्षेत्रफल (Wall Area)' : 'Net Wall Area'}
            </span>
            <span className="text-base font-extrabold text-slate-900 mt-0.5 block">
              {measurements.wallAreaSqFt.toLocaleString('en-IN')} <span className="text-xs font-normal text-slate-500">Sq Ft</span>
            </span>
            <span className="text-[11px] text-slate-500">
              {language === 'hi' ? 'खिड़की/दरवाजे कटौती सहित' : 'Minus 15% Openings'}
            </span>
          </div>

          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 font-semibold uppercase block">
              {language === 'hi' ? 'आयतन (Total Volume)' : 'Cubic Volume'}
            </span>
            <span className="text-base font-extrabold text-slate-900 mt-0.5 block">
              {measurements.volumeCuFt.toLocaleString('en-IN')} <span className="text-xs font-normal text-slate-500">CFT</span>
            </span>
            <span className="text-[11px] text-slate-500">
              ({measurements.volumeCuMtr} Cu Mtr)
            </span>
          </div>

          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200">
            <span className="text-[10px] text-slate-400 font-semibold uppercase block">
              {language === 'hi' ? 'परिधि (Perimeter)' : 'Running Perimeter'}
            </span>
            <span className="text-base font-extrabold text-slate-900 mt-0.5 block">
              {measurements.perimeterRunningFt.toLocaleString('en-IN')} <span className="text-xs font-normal text-slate-500">Rft</span>
            </span>
            <span className="text-[11px] text-slate-500">
              {language === 'hi' ? 'बाउंड्री / पेरीमीटर' : 'Outer Boundary'}
            </span>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="flex border-b border-slate-200 gap-4 text-xs font-bold">
        <button
          onClick={() => setActiveTab('materials')}
          className={`pb-3 px-1 border-b-2 flex items-center space-x-1.5 transition ${
            activeTab === 'materials'
              ? 'border-amber-500 text-amber-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Boxes className="w-4 h-4" />
          <span>{language === 'hi' ? 'सामग्री मात्रा प्राक्कलन (Material Estimation)' : 'Material Estimation Breakdown'}</span>
        </button>

        <button
          onClick={() => setActiveTab('boq')}
          className={`pb-3 px-1 border-b-2 flex items-center space-x-1.5 transition ${
            activeTab === 'boq'
              ? 'border-amber-500 text-amber-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>{language === 'hi' ? 'मदवार बीओक्यू तालिका (Itemized BOQ)' : 'Itemized BOQ Schedule'}</span>
        </button>

        <button
          onClick={() => setActiveTab('summary')}
          className={`pb-3 px-1 border-b-2 flex items-center space-x-1.5 transition ${
            activeTab === 'summary'
              ? 'border-amber-500 text-amber-700'
              : 'border-transparent text-slate-500 hover:text-slate-800'
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>{language === 'hi' ? 'कुल लागत विवरण (Financial Summary)' : 'Complete Cost Rollup'}</span>
        </button>
      </div>

      {/* Tab 1: Material Quantities */}
      {activeTab === 'materials' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-600 px-1">
            <span>
              {language === 'hi'
                ? 'मानक भारतीय निर्माण सूत्रों व बर्बादी (Wastage) मार्जिन पर आधारित अनुमान:'
                : 'Indicative quantities computed using standard Indian CPWD norms with editable wastage buffers:'}
            </span>
            <span className="text-amber-700 font-semibold">
              {currentEstimate.materialEstimates.length} {language === 'hi' ? 'प्रमुख सामग्रियां' : 'Key Materials'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {currentEstimate.materialEstimates.map((mat) => (
              <div
                key={mat.id}
                className="bg-white rounded-xl p-4 shadow-sm border border-slate-200 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-[10px] font-bold uppercase text-slate-400">
                    <span>{mat.category}</span>
                    <span className="bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded border border-amber-200">
                      +{mat.wastagePercentage}% {language === 'hi' ? 'बर्बादी' : 'Wastage'}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 mt-1">
                    {language === 'hi' ? mat.materialNameHi : mat.materialNameEn}
                  </h3>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-semibold uppercase block">
                      {language === 'hi' ? 'आवश्यक मात्रा' : 'Quantity'}
                    </span>
                    <span className="text-base font-extrabold text-slate-900">
                      {mat.estimatedQuantity.toLocaleString('en-IN')} <span className="text-xs font-normal text-slate-500">{mat.unit}</span>
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[10px] text-slate-400 font-semibold uppercase block">
                      {language === 'hi' ? 'अनुमानित लागत' : 'Est. Amount'}
                    </span>
                    <span className="text-sm font-bold text-amber-700">
                      ₹{mat.totalCost.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 2: Itemized BOQ Table */}
      {activeTab === 'boq' && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-slate-900 text-white font-semibold">
                <tr>
                  <th className="py-3 px-3 w-12 text-center">#</th>
                  <th className="py-3 px-3">{language === 'hi' ? 'कार्य विवरण (Description)' : 'Work Description'}</th>
                  <th className="py-3 px-3">{language === 'hi' ? 'श्रेणी' : 'Category'}</th>
                  <th className="py-3 px-3 text-right">{language === 'hi' ? 'मात्रा' : 'Qty'}</th>
                  <th className="py-3 px-3">{language === 'hi' ? 'इकाई' : 'Unit'}</th>
                  <th className="py-3 px-3 text-right">{language === 'hi' ? 'सामग्री दर' : 'Mat Rate'}</th>
                  <th className="py-3 px-3 text-right">{language === 'hi' ? 'मजदूरी दर' : 'Lab Rate'}</th>
                  <th className="py-3 px-3 text-right">{language === 'hi' ? 'सामग्री कुल' : 'Mat Total'}</th>
                  <th className="py-3 px-3 text-right">{language === 'hi' ? 'मजदूरी कुल' : 'Lab Total'}</th>
                  <th className="py-3 px-3 text-right">{language === 'hi' ? 'कुल योग' : 'Item Total'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {currentEstimate.boqItems.map((item) => (
                  <tr key={item.itemNo} className="hover:bg-slate-50 transition">
                    <td className="py-3 px-3 text-center font-bold text-slate-500">{item.itemNo}</td>
                    <td className="py-3 px-3 font-medium text-slate-900 max-w-xs">{item.description}</td>
                    <td className="py-3 px-3 text-slate-500">{item.category}</td>
                    <td className="py-3 px-3 text-right font-bold text-slate-800">{item.quantity.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-slate-500">{item.unit}</td>
                    <td className="py-3 px-3 text-right text-slate-600">₹{item.materialRate}</td>
                    <td className="py-3 px-3 text-right text-slate-600">₹{item.labourRate}</td>
                    <td className="py-3 px-3 text-right font-semibold text-slate-800">₹{item.materialTotal.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-right font-semibold text-slate-800">₹{item.labourTotal.toLocaleString('en-IN')}</td>
                    <td className="py-3 px-3 text-right font-bold text-amber-700">₹{item.itemTotal.toLocaleString('en-IN')}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot className="bg-slate-100 font-bold text-slate-900 border-t-2 border-slate-300">
                <tr>
                  <td colSpan={7} className="py-3 px-3 text-right">
                    {language === 'hi' ? 'कुल बीओक्यू योग (BOQ Subtotal):' : 'Total BOQ Base Cost:'}
                  </td>
                  <td className="py-3 px-3 text-right text-slate-800">
                    ₹{currentEstimate.summary.materialCost.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 text-right text-slate-800">
                    ₹{currentEstimate.summary.labourCost.toLocaleString('en-IN')}
                  </td>
                  <td className="py-3 px-3 text-right text-amber-800 text-sm">
                    ₹{(currentEstimate.summary.materialCost + currentEstimate.summary.labourCost + currentEstimate.summary.equipmentCost).toLocaleString('en-IN')}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Complete Financial Rollup */}
      {activeTab === 'summary' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Detailed Rollup breakdown */}
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4 text-xs">
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider mb-2">
              {language === 'hi' ? 'परियोजना कुल व्यय विवरण (Cost Rollup Breakdown)' : 'Project Cost Components Breakdown'}
            </h3>

            <div className="flex justify-between py-2 border-b border-slate-100 text-slate-700">
              <span>{language === 'hi' ? '1. सामग्री लागत (Material Base Cost):' : '1. Material Base Cost:'}</span>
              <span className="font-bold text-slate-900">₹{currentEstimate.summary.materialCost.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between py-2 border-b border-slate-100 text-slate-700">
              <span>{language === 'hi' ? '2. मजदूरी लागत (Total Labour Charges):' : '2. Total Labour Charges:'}</span>
              <span className="font-bold text-slate-900">₹{currentEstimate.summary.labourCost.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between py-2 border-b border-slate-100 text-slate-700">
              <span>{language === 'hi' ? '3. उपकरण व मचान शुल्क (Equipment & Scaffolding):' : '3. Equipment & Scaffolding Support:'}</span>
              <span className="font-bold text-slate-900">₹{currentEstimate.summary.equipmentCost.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between py-2 border-b border-slate-100 text-slate-700">
              <span>{language === 'hi' ? '4. परिवहन व ढुलाई (Transportation):' : '4. Transportation & Freight:'}</span>
              <span className="font-bold text-slate-900">₹{currentEstimate.summary.transportCost.toLocaleString('en-IN')}</span>
            </div>

            <div className="flex justify-between py-2 border-b border-slate-100 text-slate-700">
              <span>{language === 'hi' ? '5. आकस्मिकता बफर (Contingency Buffer 5%):' : '5. Contingency Buffer (5%):'}</span>
              <span className="font-bold text-slate-900">₹{currentEstimate.summary.contingencyCost.toLocaleString('en-IN')}</span>
            </div>

            <div className="pt-2 flex justify-between items-center text-sm font-extrabold text-amber-800">
              <span>{language === 'hi' ? 'कुल अनुमानित बजट (Total Estimated Cost):' : 'Grand Estimated Project Total:'}</span>
              <span className="text-xl font-black text-amber-700">₹{currentEstimate.summary.grandTotal.toLocaleString('en-IN')}</span>
            </div>
          </div>

          {/* Action sidebar: Convert to Job posting */}
          <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white rounded-2xl p-6 shadow-lg border border-slate-700 flex flex-col justify-between">
            <div>
              <div className="flex items-center space-x-1.5 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
                <Send className="w-3.5 h-3.5" />
                <span>{language === 'hi' ? 'कार्य बोर्ड पर पोस्ट करें' : 'Post Requirement'}</span>
              </div>
              <h4 className="text-base font-bold text-white mb-2">
                {language === 'hi' ? 'इस बीओक्यू को सीधे कार्य निविदा में बदलें' : 'Convert BOQ into Live Job Requirement'}
              </h4>
              <p className="text-xs text-slate-300 leading-relaxed">
                {language === 'hi'
                  ? 'स्थानीय फरीदाबाद ठेकेदारों और मिस्त्रियों से प्रतिस्पर्धी कोटेशन प्राप्त करें। 100% डायरेक्ट पेमेंट व 0% कमीशन।'
                  : 'Receive competitive proposals from verified Faridabad contractors. Zero commission and direct settlement.'}
              </p>

              <div className="mt-4">
                <label className="block text-[11px] font-semibold text-slate-300 mb-1">
                  {language === 'hi' ? 'फरीदाबाद कार्य स्थल सेक्टर चुनें' : 'Select Project Sector in Faridabad'}
                </label>
                <select
                  value={selectedSector}
                  onChange={(e) => setSelectedSector(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-800 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:ring-2 focus:ring-amber-500"
                >
                  {LAUNCH_CITY.sectors.map((sec) => (
                    <option key={sec} value={sec}>{sec}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6">
              {isJobConverted ? (
                <div className="bg-emerald-500/20 text-emerald-300 p-3 rounded-xl border border-emerald-500/40 text-center text-xs font-bold animate-pulse">
                  ✓ {language === 'hi' ? 'आवश्यकता सफलतापूर्वक पोस्ट हो गई!' : 'Requirement Live on Marketplace!'}
                </div>
              ) : (
                <button
                  onClick={handleConvertToJob}
                  className="w-full py-3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold rounded-xl text-xs shadow-lg transition flex items-center justify-center space-x-2"
                >
                  <span>{language === 'hi' ? 'काम पोस्ट करें व कोटेशन मंगवाएं' : 'Post BOQ as Live Job'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Mandatory Legal Non-Binding Disclaimer Notice */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex items-start space-x-3 text-xs text-amber-900">
        <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div>
          <div className="font-bold text-slate-900">
            {language === 'hi' ? 'सांकेतिक प्राक्कलन सूचना (Non-Binding Disclaimer):' : 'Important Engineering Notice (Non-Binding Estimate):'}
          </div>
          <p className="mt-0.5 text-amber-800 leading-relaxed">
            {language === 'hi' ? BOQ_NON_BINDING_DISCLAIMER_HI : BOQ_NON_BINDING_DISCLAIMER}
          </p>
        </div>
      </div>
    </div>
  );
};

