
import React, { useState } from 'react';
import { CurrentVenture } from '../types';
import { Plus, Trash2, ExternalLink, Globe, Palette, User, X, Check } from 'lucide-react';

interface VentureManagerProps {
  ventures: CurrentVenture[];
  onAddVenture: (venture: CurrentVenture) => void;
  onDeleteVenture: (id: string) => void;
  onSelectVenture: (id: string) => void;
}

const VentureManager: React.FC<VentureManagerProps> = ({ ventures, onAddVenture, onDeleteVenture, onSelectVenture }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    director_name: '',
    logo_url: 'https://picsum.photos/seed/venture/200/200',
    primary_color: '#10B981'
  });

  const colors = [
    '#10B981', '#3B82F6', '#6366F1', '#8B5CF6', 
    '#EC4899', '#F43F5E', '#F59E0B', '#0F172A'
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const id = `vnt-${Date.now()}`;
    onAddVenture({ id, ...formData });
    setIsModalOpen(false);
    setFormData({
      name: '',
      director_name: '',
      logo_url: 'https://picsum.photos/seed/venture/200/200',
      primary_color: '#10B981'
    });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex items-center justify-between">
        <div>
           <h2 className="text-2xl font-black text-slate-900 tracking-tight">Venture Portefeuille</h2>
           <p className="text-slate-500 text-sm font-medium">Beheer alle actieve ventures binnen het platform.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-sm hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
        >
          <Plus size={18} /> Nieuwe Venture
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {ventures.map((v) => (
          <div key={v.id} className="bg-white rounded-[32px] border border-slate-100 shadow-sm overflow-hidden group hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300">
            <div className="h-24 relative" style={{ backgroundColor: v.primary_color }}>
               <div className="absolute -bottom-6 left-8 w-16 h-16 rounded-2xl bg-white p-1 shadow-lg">
                  <img src={v.logo_url} className="w-full h-full object-cover rounded-xl" alt={v.name} />
               </div>
            </div>
            
            <div className="pt-10 p-8 space-y-4">
              <div>
                <h3 className="text-xl font-black text-slate-900 leading-tight">{v.name}</h3>
                <div className="flex items-center gap-2 text-slate-400 mt-1">
                  <User size={14} />
                  <span className="text-xs font-bold">{v.director_name}</span>
                </div>
              </div>

              <div className="flex items-center gap-4 pt-4">
                <button 
                  onClick={() => onSelectVenture(v.id)}
                  className="flex-1 bg-slate-900 text-white py-2.5 rounded-xl font-black text-xs hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
                >
                  Beheren <ExternalLink size={14} />
                </button>
                <button 
                  onClick={() => { if(confirm(`Weet je zeker dat je ${v.name} wilt verwijderen?`)) onDeleteVenture(v.id) }}
                  className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsModalOpen(false)} />
          <div className="bg-white w-full max-w-lg rounded-[40px] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-8 duration-300">
            <div className="p-8 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-2xl font-black text-slate-900">Venture Toevoegen</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-all">
                <X size={24} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Venture Naam</label>
                  <input 
                    required
                    placeholder="EcoFlow..."
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-2xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-slate-200 font-bold text-slate-800"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Directeur Naam</label>
                  <input 
                    required
                    placeholder="Sarah Jenkins..."
                    value={formData.director_name}
                    onChange={(e) => setFormData({...formData, director_name: e.target.value})}
                    className="w-full bg-slate-50 border-none rounded-2xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-slate-200 font-bold text-slate-800"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Logo URL</label>
                <input 
                  required
                  value={formData.logo_url}
                  onChange={(e) => setFormData({...formData, logo_url: e.target.value})}
                  className="w-full bg-slate-50 border-none rounded-2xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-slate-200 font-bold text-slate-800"
                />
              </div>

              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Merkkleur</label>
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
                  {colors.map((color) => (
                    <button
                      key={color}
                      type="button"
                      onClick={() => setFormData({...formData, primary_color: color})}
                      className={`aspect-square rounded-xl border-4 transition-all flex items-center justify-center ${
                        formData.primary_color === color ? 'border-slate-200 scale-110' : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: color }}
                    >
                      {formData.primary_color === color && <Check className="text-white" size={16} />}
                    </button>
                  ))}
                </div>
              </div>

              <button 
                type="submit"
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 mt-4"
              >
                Venture Creëren
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default VentureManager;
