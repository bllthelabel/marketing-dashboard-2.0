
import React from 'react';
import { LayoutDashboard, Calendar, ClipboardCheck, FileText, X, LogOut, Users, Settings, Briefcase, Rocket } from 'lucide-react';
import { CurrentVenture } from '../types';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: any) => void;
  venture: CurrentVenture | null;
  isOpen: boolean;
  onClose: () => void;
  onLogout: () => void;
  isAdmin: boolean;
  ventures?: CurrentVenture[];
  activeVentureId?: string | null;
  onSwitchVenture?: (id: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  activeTab, 
  setActiveTab, 
  venture, 
  isOpen, 
  onClose, 
  onLogout,
  isAdmin,
  ventures,
  activeVentureId,
  onSwitchVenture
}) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} />, public: true },
    { id: 'calendar', label: 'Planning', icon: <Calendar size={18} />, public: true },
    { id: 'tasks', label: 'Taken', icon: <ClipboardCheck size={18} />, public: true },
    { id: 'reports', label: 'Documenten', icon: <FileText size={18} />, public: true },
    { id: 'team', label: 'Team', icon: <Users size={18} />, public: true },
    { id: 'settings', label: 'Instellingen', icon: <Settings size={18} />, public: true },
    { id: 'portfolio', label: 'Portefeuille', icon: <Briefcase size={18} />, public: false },
  ];

  const filteredNav = navItems.filter(item => item.public || isAdmin);

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 bg-dark/20 backdrop-blur-sm z-40 lg:hidden" onClick={onClose} />
      )}

      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-neutral/30 flex flex-col transition-transform duration-300
        lg:static lg:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        {/* Branding */}
        <div className="p-6 border-b border-neutral/10 bg-dark">
           <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center text-white shadow-lg shadow-primary/20">
                <Rocket size={16} />
             </div>
             <div>
               <h2 className="text-white font-bold text-[10px] tracking-widest uppercase leading-none mb-0.5">Venture</h2>
               <h2 className="text-white font-bold text-[10px] tracking-widest uppercase leading-none opacity-60">Dashboard</h2>
             </div>
           </div>
        </div>

        {/* Venture Switcher */}
        <div className="p-4 border-b border-neutral/10 bg-neutral-light/50">
          <label className="text-[10px] font-medium text-dark/40 uppercase tracking-widest ml-2 mb-2 block">
            Current Venture
          </label>
          {isAdmin && ventures ? (
            <select 
              value={activeVentureId || ''}
              onChange={(e) => onSwitchVenture?.(e.target.value)}
              className="w-full bg-white border border-neutral/40 rounded-card px-3 py-2 text-[13px] font-medium text-dark outline-none focus:ring-2 focus:ring-primary/20 shadow-sm appearance-none cursor-pointer"
            >
              <option value="" disabled>Selecteer...</option>
              {ventures.map(v => (
                <option key={v.id} value={v.id}>{v.name}</option>
              ))}
            </select>
          ) : (
            venture && (
              <div className="flex items-center gap-2 px-2 py-1.5 bg-white border border-neutral/10 rounded-card shadow-sm">
                <img src={venture.logo_url} className="w-6 h-6 rounded-md shadow-xs object-cover" alt={venture.name} />
                <span className="text-[13px] font-medium text-dark truncate">{venture.name}</span>
              </div>
            )
          )}
        </div>
        
        <nav className="flex-1 p-4 space-y-1 mt-2">
          {filteredNav.map((item) => (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); onClose(); }}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-card transition-all ${
                activeTab === item.id 
                  ? 'bg-primary-fade text-primary font-bold' 
                  : 'text-dark/60 hover:bg-neutral-light hover:text-dark'
              }`}
            >
              <span className={activeTab === item.id ? 'text-primary' : 'text-neutral'}>{item.icon}</span>
              <span className="text-sm tracking-tight">{item.label}</span>
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-neutral/10">
          <button onClick={onLogout} className="flex items-center gap-3 px-4 py-3 w-full text-dark/40 hover:text-primary transition-colors text-sm font-medium">
            <LogOut size={18} />
            <span>Uitloggen</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
