
import React, { useState } from 'react';
import { CurrentVenture } from '../types';
import { 
  User, 
  Bell, 
  Shield, 
  Palette, 
  Save, 
  RotateCcw,
  Check,
  Plus,
  Trash2,
  Share2,
  ChevronLeft,
  Building2,
  Globe
} from 'lucide-react';

interface SettingsProps {
  venture: CurrentVenture;
  onUpdateVenture: (updatedVenture: CurrentVenture) => void;
  canManage: boolean;
}

const Settings: React.FC<SettingsProps> = ({ venture, onUpdateVenture, canManage }) => {
  const [activeSection, setActiveSection] = useState<'profile' | 'channels' | 'notifications' | 'security' | 'appearance'>('profile');
  const [formData, setFormData] = useState<CurrentVenture>(venture);
  const [isSaving, setIsSaving] = useState(false);
  const [showSavedToast, setShowSavedToast] = useState(false);
  const [newChannelName, setNewChannelName] = useState('');
  const [isAddingChannel, setIsAddingChannel] = useState(false);

  const colors = ['#10B981', '#3B82F6', '#6366F1', '#8B5CF6', '#EC4899', '#F43F5E', '#F59E0B', '#0F172A'];

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      onUpdateVenture(formData);
      setIsSaving(false);
      setShowSavedToast(true);
      setTimeout(() => setShowSavedToast(false), 3000);
    }, 800); 
  };

  const handleAddChannel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChannelName.trim()) return;
    const updatedChannels = [...(formData.channels || []), newChannelName.trim()];
    setFormData({ ...formData, channels: updatedChannels });
    setNewChannelName('');
    setIsAddingChannel(false);
  };

  const handleRemoveChannel = (channel: string) => {
    if (confirm(`Verwijder kanaal "${channel}"?`)) {
      setFormData({ ...formData, channels: (formData.channels || []).filter(c => c !== channel) });
    }
  };

  const navItems = [
    { id: 'profile', label: 'Venture Profiel', icon: <User size={18} /> },
    { id: 'channels', label: 'Kanalen', icon: <Share2 size={18} /> },
    { id: 'appearance', label: 'Vormgeving', icon: <Palette size={18} /> },
    { id: 'notifications', label: 'Notificaties', icon: <Bell size={18} /> },
    { id: 'security', label: 'Beveiliging', icon: <Shield size={18} /> },
  ];

  return (
    <div className="flex flex-col lg:flex-row gap-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <aside className="w-full lg:w-64 space-y-2">
        {navItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveSection(item.id as any)}
            className={`w-full flex items-center gap-3 px-5 py-4 rounded-2xl font-bold text-sm transition-all ${
              activeSection === item.id ? 'bg-white text-slate-900 shadow-sm border border-slate-100' : 'text-slate-400 hover:text-slate-600'
            }`}
          >
            <span className={activeSection === item.id ? 'text-indigo-500' : ''}>{item.icon}</span>
            {item.label}
          </button>
        ))}
      </aside>

      <div className="flex-1 space-y-6">
        <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden flex flex-col min-h-[500px]">
          <div className="p-10 border-b border-slate-50 flex items-center justify-between">
            <div>
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">{navItems.find(n => n.id === activeSection)?.label}</h3>
              <p className="text-xs text-slate-400 font-medium">Beheer venture specifieke instellingen.</p>
            </div>
            {showSavedToast && (
              <div className="flex items-center gap-2 text-emerald-600 font-black text-[10px] uppercase tracking-widest bg-emerald-50 px-4 py-2 rounded-xl animate-in fade-in zoom-in-95">
                <Check size={14} /> Opgeslagen
              </div>
            )}
          </div>

          <div className="p-10 flex-1 space-y-10">
            {activeSection === 'profile' && (
              <div className="space-y-8 max-w-3xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><Building2 size={12} /> Venture Naam</label>
                    <input type="text" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-5 outline-none font-bold text-slate-800" />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2"><User size={12} /> Venture Director</label>
                    <input type="text" value={formData.director_name} onChange={(e) => setFormData({...formData, director_name: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-5 outline-none font-bold text-slate-800" />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Omschrijving</label>
                  <textarea value={formData.description || ''} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-5 outline-none font-bold text-slate-800 h-32 resize-none" />
                </div>
              </div>
            )}

            {activeSection === 'channels' && (
              <div className="space-y-6 max-w-2xl">
                <div className="grid grid-cols-1 gap-4">
                  {formData.channels?.map(channel => (
                    <div key={channel} className="p-5 bg-slate-50 border border-slate-100 rounded-3xl flex items-center justify-between group">
                      <span className="text-sm font-black text-slate-800">{channel}</span>
                      <button onClick={() => handleRemoveChannel(channel)} className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"><Trash2 size={16} /></button>
                    </div>
                  ))}
                </div>
                {isAddingChannel ? (
                  <form onSubmit={handleAddChannel} className="flex gap-3">
                    <input autoFocus placeholder="Nieuw kanaal..." className="flex-1 bg-slate-50 border-none rounded-2xl px-5 font-bold" value={newChannelName} onChange={e => setNewChannelName(e.target.value)} />
                    <button type="submit" className="px-6 py-4 bg-slate-900 text-white rounded-2xl font-black text-[10px] uppercase">Toevoegen</button>
                  </form>
                ) : (
                  <button onClick={() => setIsAddingChannel(true)} className="w-full py-5 border-2 border-dashed border-slate-100 rounded-3xl text-[10px] font-black uppercase text-slate-400 hover:text-indigo-500 transition-all flex items-center justify-center gap-2"><Plus size={16} /> Kanaal Toevoegen</button>
                )}
              </div>
            )}
            
            {activeSection === 'appearance' && (
               <div className="space-y-8">
                  <div className="space-y-4">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Merkkleur</label>
                    <div className="grid grid-cols-8 gap-4 max-w-md">
                       {colors.map(color => (
                         <button key={color} onClick={() => setFormData({...formData, primary_color: color})} className={`aspect-square rounded-2xl border-4 transition-all ${formData.primary_color === color ? 'border-slate-100 scale-110 shadow-lg shadow-black/10' : 'border-transparent'}`} style={{backgroundColor: color}} />
                       ))}
                    </div>
                  </div>
                  <div className="space-y-2 max-w-md">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Logo URL</label>
                    <input value={formData.logo_url} onChange={e => setFormData({...formData, logo_url: e.target.value})} className="w-full bg-slate-50 border-none rounded-2xl py-4 px-5 font-bold" />
                  </div>
               </div>
            )}
          </div>

          <div className="p-8 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between mt-auto">
            <button onClick={() => setFormData(venture)} className="flex items-center gap-2 text-xs font-black uppercase text-slate-400 hover:text-slate-900 transition-colors"><RotateCcw size={14} /> Reset</button>
            {canManage && (
              <button onClick={handleSave} disabled={isSaving} className="flex items-center gap-2 bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-sm shadow-xl disabled:opacity-70">
                {isSaving ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div> : <Save size={18} />}
                Wijzigingen Opslaan
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Settings;
