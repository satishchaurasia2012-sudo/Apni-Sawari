
import React, { useMemo } from 'react';
import { User, Lead, UserRole, LeadStatus, LocationType } from '../types';
import { VEHICLE_LABELS } from '../constants';

interface HistoryViewProps {
  user: User;
  leads: Lead[];
  language: 'en' | 'hi';
}

const getIcon = (type: LocationType) => {
  switch (type) {
    case LocationType.HOME: return '🏠';
    case LocationType.OFFICE: return '🏢';
    case LocationType.SHOP: return '🛍️';
    case LocationType.STATION: return '🚉';
    default: return '📍';
  }
};

export const HistoryView: React.FC<HistoryViewProps> = ({ user, language, leads }) => {
  const userLeads = useMemo(() => {
    if (user.role === UserRole.CUSTOMER) {
      return leads.filter(l => l.customerId === user.id);
    } else {
      return leads.filter(l => l.lockedBy === user.id);
    }
  }, [leads, user]);

  const t = {
    title: language === 'en' ? 'Activity History' : 'गतिविधि इतिहास',
    empty: language === 'en' ? 'No records found' : 'कोई रिकॉर्ड नहीं मिला',
    generated: language === 'en' ? 'Leads Generated' : 'लीड्स बनाई गईं',
    purchased: language === 'en' ? 'Leads Purchased' : 'लीड्स खरीदी गईं',
    driverInfo: language === 'en' ? 'Driver Info' : 'ड्राइवर की जानकारी',
    fareNote: language === 'en' ? 'Fare Settled Directly' : 'किराया सीधे तय किया गया'
  };

  return (
    <div className="p-4 space-y-4 animate-fadeIn pb-24">
      <div className="flex justify-between items-center mb-2">
        <h2 className="text-xl font-bold text-gray-800">{t.title}</h2>
        <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-bold">
          {userLeads.length} {user.role === UserRole.CUSTOMER ? t.generated : t.purchased}
        </span>
      </div>

      <div className="space-y-3">
        {userLeads.map(lead => (
          <div key={lead.id} className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
            <div className="flex justify-between items-start mb-2">
              <div>
                <span className="text-[10px] text-gray-400 font-bold uppercase">{new Date(lead.createdAt).toLocaleDateString()}</span>
              </div>
              <div className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${lead.status === LeadStatus.AVAILABLE ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'}`}>{lead.status}</div>
            </div>
            
            <div className="space-y-1 mb-3">
              <div className="flex items-center gap-1.5 text-sm font-bold text-gray-700">
                <span>{getIcon(lead.pickupType)}</span>
                <span>{lead.pickupArea}</span>
                <span className="text-gray-300">→</span>
                <span>{getIcon(lead.dropType)}</span>
                <span>{lead.dropArea}</span>
              </div>
            </div>

            {user.role === UserRole.CUSTOMER && lead.lockedBy && (
              <div className="bg-emerald-50/50 p-3 rounded-xl border border-emerald-100 mb-3 space-y-1">
                 <p className="text-[9px] font-bold text-emerald-600 uppercase tracking-widest">{t.driverInfo}</p>
                 <div className="flex justify-between items-center">
                    <span className="text-sm font-bold text-gray-800">{lead.assignedDriverName}</span>
                    <span className="bg-white border border-emerald-200 px-2 py-0.5 rounded text-[10px] font-mono font-bold text-emerald-700">{lead.assignedVehicleNumber}</span>
                 </div>
              </div>
            )}

            <div className="flex justify-between items-center text-xs pt-2 border-t border-gray-50">
              <span className="text-gray-500">{VEHICLE_LABELS[lead.vehicleType][language]}</span>
              <span className="font-black text-[10px] text-emerald-700 uppercase">{t.fareNote}</span>
            </div>
          </div>
        ))}
        {userLeads.length === 0 && (
          <div className="text-center py-12 text-gray-400">
             <p className="text-sm">{t.empty}</p>
          </div>
        )}
      </div>
    </div>
  );
};
