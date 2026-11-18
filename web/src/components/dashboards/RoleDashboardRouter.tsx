import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { WorkerDashboard } from './WorkerDashboard';
import { EmployerDashboard } from './EmployerDashboard';
import { OrganisationDashboard } from './OrganisationDashboard';
import { GroupLeaderDashboard } from './GroupLeaderDashboard';
import { ShopkeeperDashboard } from './ShopkeeperDashboard';
import { SalesExecutiveDashboard } from './SalesExecutiveDashboard';
import { AdminExecutiveDashboard } from './AdminExecutiveDashboard';
import { SupportExecutiveDashboard } from './SupportExecutiveDashboard';
import { SuperAdminDashboard } from '../admin/SuperAdminDashboard';
import { ShieldCheck, ArrowRightLeft } from 'lucide-react';

export const RoleDashboardRouter: React.FC = () => {
  const { currentUser } = useAuth();
  const { language } = useLanguage();
  const isHi = language === 'hi';

  const defaultRole = currentUser?.userType || 'WORKER';
  const [selectedDashboardRole, setSelectedDashboardRole] = useState<string>(defaultRole);

  const isAdminUser = currentUser?.isAdmin || currentUser?.userType === 'ADMIN' || currentUser?.userType === 'SUPER_ADMIN' || currentUser?.userType === 'SUPER_TO_SUPER_ADMIN';

  const renderActiveDashboard = () => {
    const role = isAdminUser ? selectedDashboardRole : (currentUser?.userType || 'WORKER');

    switch (role) {
      case 'SUPER_TO_SUPER_ADMIN':
      case 'SUPER_ADMIN':
      case 'ADMIN':
        return <SuperAdminDashboard />;
      case 'SALES_EXECUTIVE':
      case 'SALES_EXEC':
        return <SalesExecutiveDashboard />;
      case 'ADMIN_EXECUTIVE':
      case 'ADMIN_EXEC':
        return <AdminExecutiveDashboard />;
      case 'SUPPORT_EXECUTIVE':
      case 'SUPPORT_EXEC':
        return <SupportExecutiveDashboard />;
      case 'LB_SHOPKEEPER':
      case 'SHOPKEEPER':
        return <ShopkeeperDashboard />;
      case 'LB_GROUP_LEADER':
      case 'GROUP_LEADER':
        return <GroupLeaderDashboard />;
      case 'EMPLOYER_ORGANISATION':
      case 'ORGANISATION':
        return <OrganisationDashboard />;
      case 'EMPLOYER_INDIVIDUAL':
      case 'CUSTOMER':
        return <EmployerDashboard />;
      case 'WORKER':
      case 'ORG_WORKER':
      default:
        return <WorkerDashboard />;
    }
  };

  return (
    <div className="space-y-4">
      {/* If Admin, show Quick Role Dashboard Switcher */}
      {isAdminUser && (
        <div className="bg-white p-3 rounded-xl border border-sky-200 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center space-x-2 text-blue-900 font-bold">
            <ShieldCheck className="w-4 h-4 text-blue-600" />
            <span>
              {isHi ? 'प्रशासक डैशबोर्ड पूर्वावलोकन (9 समर्पित डैशबोर्ड):' : 'Administrator Dashboard Preview (9 Dedicated Roles):'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 font-bold">
            {[
              { id: 'SUPER_ADMIN', label: isHi ? 'सुपर एडमिन' : 'Super Admin' },
              { id: 'WORKER', label: isHi ? 'कामगार' : 'Worker' },
              { id: 'EMPLOYER_INDIVIDUAL', label: isHi ? 'व्यक्तिगत नियोक्ता' : 'Employer' },
              { id: 'EMPLOYER_ORGANISATION', label: isHi ? 'कंपनी / संस्था' : 'Organisation' },
              { id: 'LB_GROUP_LEADER', label: isHi ? 'ग्रुप लीडर' : 'Group Leader' },
              { id: 'LB_SHOPKEEPER', label: isHi ? 'शॉपकीपर' : 'Shopkeeper' },
              { id: 'SALES_EXECUTIVE', label: isHi ? 'सेल्स' : 'Sales' },
              { id: 'ADMIN_EXECUTIVE', label: isHi ? 'एडमिन' : 'Admin Exec' },
              { id: 'SUPPORT_EXECUTIVE', label: isHi ? 'सपोर्ट' : 'Support' }
            ].map((r) => (
              <button
                key={r.id}
                onClick={() => setSelectedDashboardRole(r.id)}
                className={`px-2.5 py-1 rounded-md text-[11px] transition ${
                  selectedDashboardRole === r.id
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Render the role-specific dashboard */}
      {renderActiveDashboard()}
    </div>
  );
};

