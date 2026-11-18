import React, { useState, useEffect } from 'react';
import { 
  CheckCircle2, 
  Clock, 
  Camera, 
  Plus, 
  ShieldCheck, 
  FileText, 
  Users, 
  Calendar, 
  DollarSign, 
  AlertCircle,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { useAuth } from '../../context/AuthContext';
import { agreementService } from '../../services/agreementService';
import { WorkAgreement, MilestoneStage, DailySiteLog } from '../../../../shared/types/agreement';

interface ProjectMilestoneTrackerProps {
  initialAgreementId?: string;
  onOpenAgreement?: (agreementId: string) => void;
}

export const ProjectMilestoneTracker: React.FC<ProjectMilestoneTrackerProps> = ({
  initialAgreementId = 'agr_faridabad_01',
  onOpenAgreement
}) => {
  const { language } = useLanguage();
  const { currentUser } = useAuth();

  const [agreement, setAgreement] = useState<WorkAgreement | undefined>(undefined);
  const [dailyLogs, setDailyLogs] = useState<DailySiteLog[]>([]);
  
  // Submission modal state
  const [activeStageForSubmission, setActiveStageForSubmission] = useState<MilestoneStage | null>(null);
  const [submissionPhotoUrl, setSubmissionPhotoUrl] = useState<string>('https://images.unsplash.com/photo-1541888946425-d0fbb1861564?auto=format&fit=crop&w=600&q=80');
  
  // Add Daily Log modal state
  const [isDailyLogOpen, setIsDailyLogOpen] = useState<boolean>(false);
  const [logNotes, setLogNotes] = useState<string>('');
  const [logWorkersCount, setLogWorkersCount] = useState<number>(3);
  const [logTasks, setLogTasks] = useState<string>('Brickwork 35 Rft, mortar mixing, leveling');

  const [notificationMsg, setNotificationMsg] = useState<string>('');

  useEffect(() => {
    const refreshData = () => {
      const agr = agreementService.getAgreementById(initialAgreementId) || agreementService.getAllAgreements()[0];
      setAgreement(agr);
      if (agr) {
        setDailyLogs(agreementService.getDailyLogsForAgreement(agr.id));
      }
    };

    refreshData();
    const unsub = agreementService.subscribe(refreshData);
    return () => unsub();
  }, [initialAgreementId]);

  if (!agreement) {
    return (
      <div className="p-12 text-center bg-white rounded-3xl border border-sky-200 shadow-sm max-w-lg mx-auto my-8">
        <Clock className="w-12 h-12 text-slate-300 mx-auto mb-3" />
        <h3 className="font-bold text-slate-800 text-sm">
          {language === 'hi' ? 'कोई सक्रिय प्रोजेक्ट या साइट कार्य नहीं मिला' : 'No Active Project Milestone Tracker Found'}
        </h3>
        <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
          {language === 'hi' 
            ? 'कार्य अनुबंध सक्रिय होने के बाद, चरणबद्ध माइलस्टोन और दैनिक प्रगति रिपोर्ट यहां ट्रैक होगी।'
            : 'Once a work agreement becomes active, stage-wise milestones and photo logs will track here.'}
        </p>
      </div>
    );
  }

  // Calculate percentage of verified milestones
  const verifiedCount = agreement.milestones.filter((m) => m.status === 'VERIFIED').length;
  const progressPercent = Math.round((verifiedCount / agreement.milestones.length) * 100);

  const handleWorkerSubmitCompletion = () => {
    if (!activeStageForSubmission) return;
    const updated = agreementService.submitMilestoneCompletion(
      agreement.id,
      activeStageForSubmission.id,
      [submissionPhotoUrl]
    );
    setAgreement({ ...updated });
    setActiveStageForSubmission(null);
    setNotificationMsg(language === 'hi' ? 'माइलस्टोन कार्य पूर्णता फोटो सहित ग्राहक को भेज दी गई!' : 'Milestone completion submitted to customer with photos!');
    setTimeout(() => setNotificationMsg(''), 4000);
  };

  const handleCustomerVerify = (milestoneId: string) => {
    const updated = agreementService.verifyMilestoneAndRecordPayment(agreement.id, milestoneId);
    setAgreement({ ...updated });
    setNotificationMsg(language === 'hi' ? 'माइलस्टोन सत्यापित! सीधा भुगतान दर्ज कर दिया गया है।' : 'Milestone verified! Direct payment recorded successfully.');
    setTimeout(() => setNotificationMsg(''), 4000);
  };

  const handleAddDailyLog = (e: React.FormEvent) => {
    e.preventDefault();
    const newLog = agreementService.addDailyLog(
      agreement.id,
      logNotes,
      logTasks.split(',').map((t) => t.trim()),
      logWorkersCount,
      []
    );
    setDailyLogs([newLog, ...dailyLogs]);
    setIsDailyLogOpen(false);
    setLogNotes('');
    setNotificationMsg(language === 'hi' ? 'दैनिक साइट कार्य लॉग सफलतापूर्वक दर्ज किया गया!' : 'Daily site work log added successfully!');
    setTimeout(() => setNotificationMsg(''), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 shadow-xl border border-slate-700/80 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-amber-400 text-xs font-semibold uppercase tracking-wider mb-1">
            <Clock className="w-4 h-4" />
            <span>{language === 'hi' ? 'साइट प्रगति व माइलस्टोन ट्रैकर' : 'Live Site Progress & Milestone Tracker'}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white">
            {agreement.siteAddress.locality}, {agreement.siteAddress.sector} Project
          </h1>
          <p className="text-xs text-slate-300 mt-0.5">
            Contract: <span className="text-amber-400 font-mono font-bold">{agreement.agreementNumber}</span> • Contractor: {agreement.workerName}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {onOpenAgreement && (
            <button
              onClick={() => onOpenAgreement(agreement.id)}
              className="flex items-center space-x-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-600 transition"
            >
              <FileText className="w-4 h-4 text-slate-400" />
              <span>{language === 'hi' ? 'अनुबंध देखें' : 'View Agreement'}</span>
            </button>
          )}

          <button
            onClick={() => setIsDailyLogOpen(true)}
            className="flex items-center space-x-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 px-3.5 py-2 rounded-xl text-xs font-bold transition shadow"
          >
            <Plus className="w-4 h-4" />
            <span>{language === 'hi' ? '+ दैनिक कार्य लॉग' : '+ Daily Work Log'}</span>
          </button>
        </div>
      </div>

      {notificationMsg && (
        <div className="p-3 bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 rounded-xl text-xs flex items-center space-x-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{notificationMsg}</span>
        </div>
      )}

      {/* Progress Metric Card */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
              {language === 'hi' ? 'कुल कार्य प्रगति' : 'Overall Milestone Completion'}
            </span>
            <div className="text-2xl font-black text-slate-900 mt-0.5">
              {progressPercent}% <span className="text-xs font-normal text-slate-500">({verifiedCount} of {agreement.milestones.length} Stages Verified)</span>
            </div>
          </div>

          <div className="flex items-center space-x-4 text-xs">
            <div>
              <span className="text-slate-400 block">{language === 'hi' ? 'कुल तय राशि:' : 'Total Agreed:'}</span>
              <span className="font-extrabold text-slate-900">₹{agreement.totalAgreedAmount.toLocaleString('en-IN')}</span>
            </div>
            <div className="border-l pl-4 border-slate-200">
              <span className="text-slate-400 block">{language === 'hi' ? 'सीधा भुगतान हुआ:' : 'Direct Paid:'}</span>
              <span className="font-extrabold text-emerald-700">
                ₹{agreement.milestones.filter((m) => m.isDirectPaid).reduce((sum, m) => sum + m.amount, 0).toLocaleString('en-IN')}
              </span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-slate-100 rounded-full h-3 overflow-hidden">
          <div 
            className="bg-gradient-to-r from-amber-500 to-emerald-500 h-3 rounded-full transition-all duration-500" 
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Sequential Milestones List */}
      <div className="space-y-4">
        <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider flex items-center space-x-2 px-1">
          <Clock className="w-4 h-4 text-amber-600" />
          <span>{language === 'hi' ? 'परियोजना कार्य चरण व भुगतान माइलस्टोन' : 'Project Stages & Direct Payment Milestones'}</span>
        </h3>

        <div className="space-y-3">
          {agreement.milestones.map((ms) => {
            const isVerified = ms.status === 'VERIFIED';
            const isCompleted = ms.status === 'COMPLETED';
            const isInProgress = ms.status === 'IN_PROGRESS';

            return (
              <div
                key={ms.id}
                className={`rounded-2xl p-5 border transition flex flex-col md:flex-row md:items-center justify-between gap-4 ${
                  isVerified
                    ? 'bg-emerald-50/40 border-emerald-300'
                    : isCompleted
                    ? 'bg-amber-50/40 border-amber-300 ring-2 ring-amber-400/20'
                    : isInProgress
                    ? 'bg-white border-blue-300 shadow-sm'
                    : 'bg-white border-slate-200 opacity-75'
                }`}
              >
                <div className="space-y-1 max-w-xl">
                  <div className="flex items-center space-x-2">
                    <span className="w-6 h-6 rounded-full bg-slate-800 text-amber-400 font-bold text-xs flex items-center justify-center shrink-0">
                      {ms.stageNumber}
                    </span>
                    <h4 className="text-sm font-bold text-slate-900">
                      {language === 'hi' ? ms.titleHi : ms.title}
                    </h4>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      isVerified
                        ? 'bg-emerald-100 text-emerald-800'
                        : isCompleted
                        ? 'bg-amber-100 text-amber-800'
                        : isInProgress
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}>
                      {ms.status}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 pl-8">
                    {ms.description}
                  </p>

                  <div className="flex items-center space-x-4 text-[11px] text-slate-500 pl-8 pt-1">
                    <span>{language === 'hi' ? `लक्ष्य: ${ms.targetDays} दिन` : `Target: ${ms.targetDays} Days`}</span>
                    <span>•</span>
                    <span className="font-bold text-slate-900">₹{ms.amount.toLocaleString('en-IN')} (Direct Pay)</span>
                  </div>

                  {/* Attached verification photos */}
                  {ms.completionPhotos.length > 0 && (
                    <div className="pl-8 pt-2 flex items-center space-x-2">
                      {ms.completionPhotos.map((url, pIdx) => (
                        <img 
                          key={pIdx} 
                          src={url} 
                          alt="Milestone proof" 
                          className="w-16 h-12 object-cover rounded-lg border border-slate-300 cursor-pointer hover:scale-105 transition"
                          onClick={() => window.open(url, '_blank')}
                        />
                      ))}
                      <span className="text-[10px] text-slate-400">{language === 'hi' ? 'सत्यापन फोटो संलग्न' : 'Proof photo attached'}</span>
                    </div>
                  )}
                </div>

                {/* Action Buttons based on status */}
                <div className="flex items-center space-x-2 shrink-0 md:justify-end pl-8 md:pl-0">
                  {isInProgress && (
                    <button
                      onClick={() => setActiveStageForSubmission(ms)}
                      className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl text-xs transition flex items-center space-x-1.5 shadow"
                    >
                      <Camera className="w-3.5 h-3.5 text-amber-400" />
                      <span>{language === 'hi' ? 'कार्य पूर्णता फोटो भेजें' : 'Submit Completion'}</span>
                    </button>
                  )}

                  {isCompleted && (
                    <button
                      onClick={() => handleCustomerVerify(ms.id)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs transition flex items-center space-x-1.5 shadow-md"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{language === 'hi' ? 'निरीक्षण कर भुगतान रिकॉर्ड करें' : 'Verify & Record Direct Pay'}</span>
                    </button>
                  )}

                  {isVerified && (
                    <div className="flex items-center space-x-1 text-emerald-700 font-bold text-xs bg-emerald-100/70 px-3 py-1.5 rounded-xl">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>{language === 'hi' ? 'सत्यापित व भुगतान संपन्न' : 'Verified & Settled'}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Daily Progress Logs Feed */}
      <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b pb-3">
          <div>
            <h3 className="font-bold text-sm text-slate-900 uppercase tracking-wider">
              {language === 'hi' ? 'दैनिक साइट कार्य प्रगति लॉग' : 'Daily Site Work Logs & Attendance'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {language === 'hi' ? 'मिस्त्री व ठेकेदार द्वारा प्रतिदिन दर्ज किया गया कार्य' : 'Daily logs submitted from site by contractor & workers'}
            </p>
          </div>

          <button
            onClick={() => setIsDailyLogOpen(true)}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold rounded-lg text-xs transition flex items-center space-x-1"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{language === 'hi' ? 'लॉग जोड़ें' : 'Add Log'}</span>
          </button>
        </div>

        <div className="space-y-3">
          {dailyLogs.map((log) => (
            <div key={log.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 flex items-center space-x-1.5">
                  <Calendar className="w-3.5 h-3.5 text-amber-600" />
                  <span>Date: {log.date}</span>
                </span>
                <span className="text-[11px] text-slate-500 flex items-center space-x-1">
                  <Users className="w-3.5 h-3.5 text-slate-400" />
                  <span>{log.workersPresent} Workers on Site</span>
                </span>
              </div>

              <p className="text-slate-700 italic">
                "{log.workerNotes}"
              </p>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {log.tasksCompleted.map((t, idx) => (
                  <span key={idx} className="bg-white text-slate-700 px-2 py-0.5 rounded text-[10px] border border-slate-200 font-medium">
                    ✓ {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Submit Milestone Proof Modal */}
      {activeStageForSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-xs">
            <h3 className="font-bold text-sm text-slate-900 mb-1">
              {language === 'hi' ? 'माइलस्टोन कार्य पूर्णता प्रमाण भेजें' : 'Submit Milestone Proof'}
            </h3>
            <p className="text-slate-500 text-[11px] mb-3">
              Stage {activeStageForSubmission.stageNumber}: {activeStageForSubmission.title}
            </p>

            <label className="block font-semibold text-slate-700 mb-1">
              {language === 'hi' ? 'साइट कार्य पूर्णता फोटो URL:' : 'Completed Site Photo URL:'}
            </label>
            <input
              type="text"
              value={submissionPhotoUrl}
              onChange={(e) => setSubmissionPhotoUrl(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs mb-3 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />

            {submissionPhotoUrl && (
              <img 
                src={submissionPhotoUrl} 
                alt="Proof" 
                className="w-full h-40 object-cover rounded-lg mb-4 border border-slate-200" 
              />
            )}

            <div className="flex justify-end space-x-2">
              <button
                type="button"
                onClick={() => setActiveStageForSubmission(null)}
                className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
              >
                {language === 'hi' ? 'रद्द करें' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={handleWorkerSubmitCompletion}
                className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg shadow"
              >
                {language === 'hi' ? 'जमा करें' : 'Submit for Verification'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Daily Log Modal */}
      {isDailyLogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-xs">
            <h3 className="font-bold text-sm text-slate-900 mb-3">
              {language === 'hi' ? 'दैनिक साइट कार्य रिपोर्ट दर्ज करें' : 'Submit Daily Site Progress Log'}
            </h3>

            <form onSubmit={handleAddDailyLog} className="space-y-3">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'आज उपस्थित श्रमिकों की संख्या' : 'Workers Present on Site Today'}
                </label>
                <input
                  type="number"
                  min="1"
                  value={logWorkersCount}
                  onChange={(e) => setLogWorkersCount(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'आज पूर्ण किए गए कार्य (कॉमा से अलग करें)' : 'Tasks Completed Today (comma separated)'}
                </label>
                <input
                  type="text"
                  value={logTasks}
                  onChange={(e) => setLogTasks(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  required
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">
                  {language === 'hi' ? 'कार्य विवरण व टिप्पणी (Notes)' : 'Work Progress Notes'}
                </label>
                <textarea
                  rows={3}
                  value={logNotes}
                  onChange={(e) => setLogNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-amber-500 focus:outline-none"
                  placeholder={language === 'hi' ? 'आज क्या कार्य संपन्न हुआ...' : 'Brief description of progress achieved...'}
                  required
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsDailyLogOpen(false)}
                  className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
                >
                  {language === 'hi' ? 'रद्द करें' : 'Cancel'}
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg shadow"
                >
                  {language === 'hi' ? 'लॉग सुरक्षित करें' : 'Save Daily Log'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

