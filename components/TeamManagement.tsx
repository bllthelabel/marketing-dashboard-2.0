
import React, { useState } from 'react';
import { TeamMember, UserRole } from '../types';
import { UserPlus, Mail, Shield, ShieldCheck, ShieldAlert, X, Trash2, Info } from 'lucide-react';

interface TeamManagementProps {
  team: TeamMember[];
  ventureName: string;
  onAddMember: (member: TeamMember) => void;
  onRemoveMember: (id: string) => void;
  onUpdateRole: (id: string, role: UserRole) => void;
  canManage: boolean;
}

const TeamManagement: React.FC<TeamManagementProps> = ({ 
  team, 
  ventureName, 
  onAddMember, 
  onRemoveMember, 
  onUpdateRole,
  canManage 
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', role: 'Viewer' as UserRole });

  const getRoleIcon = (role: UserRole) => {
    switch (role) {
      case 'Owner': return <ShieldAlert size={16} className="text-purple-600" />;
      case 'Admin': return <ShieldCheck size={16} className="text-blue-600" />;
      case 'Editor': return <Shield size={16} className="text-emerald-600" />;
      case 'Viewer': return <Mail size={16} className="text-slate-400" />;
    }
  };

  const getRoleStyles = (role: UserRole) => {
    switch (role) {
      case 'Owner': return 'bg-purple-50 text-purple-700 border-purple-100';
      case 'Admin': return 'bg-blue-50 text-blue-700 border-blue-100';
      case 'Editor': return 'bg-emerald-50 text-emerald-700 border-emerald-100';
      case 'Viewer': return 'bg-slate-50 text-slate-600 border-slate-100';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return;

    const newMember: TeamMember = {
      id: `usr-${Date.now()}`,
      name: formData.name,
      email: formData.email,
      role: formData.role,
      avatar_url: `https://i.pravatar.cc/150?u=${formData.email}`,
      status: 'invited',
      last_login: '-'
    };

    onAddMember(newMember);
    setIsModalOpen(false);
    setFormData({ name: '', email: '', role: 'Viewer' });
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
             <span className="text-[10px] font-black uppercase tracking-widest text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-md">Venture Management</span>
             <span className="text-slate-300">•</span>
             <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{ventureName}</span>
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">Toegang & Rechten</h2>
          <p className="text-slate-500 text-sm font-medium">Beheer wie toegang heeft tot de data van {ventureName}.</p>
        </div>
        {canManage && (
          <button 
            onClick={() => setIsModalOpen(true)}
            className="flex items-center justify-center gap-2 bg-slate-900 text-white px-6 py-3 rounded-2xl font-black text-sm hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
          >
            <UserPlus size={18} />
            Lid Toevoegen
          </button>
        )}
      </div>

      {!canManage && (
        <div className="bg-blue-50 border border-blue-100 p-4 rounded-2xl flex items-start gap-3">
          <Info className="text-blue-500 mt-0.5" size={18} />
          <p className="text-xs text-blue-700 font-medium leading-relaxed">
            Als Cliënt Director kunt u de teamleden inzien, maar geen wijzigingen aanbrengen. Neem contact op met uw Venture Manager om nieuwe leden uit te nodigen.
          </p>
        </div>
      )}

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/50 text-slate-400 text-[10px] uppercase font-black tracking-widest border-b border-slate-50">
                <th className="px-8 py-5">Gebruiker</th>
                <th className="px-8 py-5">Rol binnen {ventureName}</th>
                <th className="px-8 py-5">Status</th>
                <th className="px-8 py-5">Laatste Inlog</th>
                {canManage && <th className="px-8 py-5 text-right">Acties</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {team.map((member) => (
                <tr key={member.id} className="hover:bg-slate-50/30 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm ring-1 ring-slate-100">
                        <img src={member.avatar_url} alt={member.name} className="w-full h-full object-cover" />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold text-slate-800">{member.name}</span>
                        <span className="text-xs text-slate-400 font-medium">{member.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-2">
                      <div className={`flex items-center gap-2 px-3 py-1.5 border rounded-xl text-[10px] font-black uppercase tracking-widest ${getRoleStyles(member.role)}`}>
                        {getRoleIcon(member.role)}
                        {member.role}
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`flex items-center gap-1.5 text-[10px] font-bold uppercase ${member.status === 'active' ? 'text-emerald-500' : 'text-amber-500'}`}>
                      <span className={`w-1.5 h-1.5 rounded-full ${member.status === 'active' ? 'bg-emerald-500' : 'bg-amber-500 animate-pulse'}`}></span>
                      {member.status === 'active' ? 'Actief' : 'Uitgenodigd'}
                    </span>
                  </td>
                  <td className="px-8 py-5">
                    <span className="text-xs font-bold text-slate-400">{member.last_login !== '-' ? new Date(member.last_login).toLocaleDateString('nl-NL') : 'N.v.t.'}</span>
                  </td>
                  {canManage && (
                    <td className="px-8 py-5">
                      <div className="flex items-center justify-end gap-2">
                        <select 
                          value={member.role}
                          disabled={member.role === 'Owner'}
                          onChange={(e) => onUpdateRole(member.id, e.target.value as UserRole)}
                          className="text-[10px] font-bold uppercase bg-slate-50 border-none rounded-lg py-1 px-2 outline-none cursor-pointer hover:bg-slate-100 disabled:opacity-50"
                        >
                          <option value="Admin">Admin</option>
                          <option value="Editor">Editor</option>
                          <option value="Viewer">Viewer</option>
                        </select>
                        {member.role !== 'Owner' && (
                          <button 
                            onClick={() => {if(confirm(`Toegang voor ${member.name} intrekken?`)) onRemoveMember(member.id)}}
                            className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 pt-4">
        {[
          { title: 'Owner', desc: 'Meestal de Venture Director. Kan alles.', color: 'purple' },
          { title: 'Admin', desc: 'Venture Manager. Kan content & leden beheren.', color: 'blue' },
          { title: 'Editor', desc: 'Marketing specialist. Kan content inplannen.', color: 'emerald' },
          { title: 'Viewer', desc: 'Stakeholder. Alleen-lezen toegang.', color: 'slate' },
        ].map(role => (
          <div key={role.title} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm">
            <h4 className={`text-xs font-black uppercase tracking-widest text-${role.color}-600 mb-2`}>{role.title}</h4>
            <p className="text-xs text-slate-500 font-medium leading-relaxed">{role.desc}</p>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsModalOpen(false)} />
          <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-8 duration-300">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-xl font-black text-slate-900">Gebruiker Toevoegen</h3>
              <button onClick={() => setIsModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 hover:bg-white rounded-xl transition-all">
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="p-3 bg-indigo-50 rounded-2xl border border-indigo-100">
                <p className="text-[10px] text-indigo-700 font-bold leading-tight">
                  De gebruiker krijgt toegang tot alle data van <strong>{ventureName}</strong> op basis van de gekozen rol.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Naam</label>
                <input 
                  autoFocus
                  required
                  placeholder="Naam van de medewerker"
                  value={formData.name}
                  onChange={(e) => setFormData({...formData, name: e.target.value})}
                  className="w-full bg-slate-50 border-none rounded-2xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-slate-200 font-bold text-slate-800"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Email</label>
                <input 
                  type="email"
                  required
                  placeholder="zakelijk@email.nl"
                  value={formData.email}
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  className="w-full bg-slate-50 border-none rounded-2xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-slate-200 font-bold text-slate-800"
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Rol</label>
                <select 
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value as UserRole})}
                  className="w-full bg-slate-50 border-none rounded-2xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-slate-200 font-bold text-slate-800 cursor-pointer"
                >
                  <option value="Admin">Admin</option>
                  <option value="Editor">Editor</option>
                  <option value="Viewer">Viewer</option>
                </select>
              </div>

              <button 
                type="submit"
                className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 mt-2"
              >
                Toegang Verlenen
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeamManagement;
