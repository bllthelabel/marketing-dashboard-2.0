
import React from 'react';
import { PortalUser } from '../types';
import { Rocket, ShieldCheck, User, Shield } from 'lucide-react';

interface LoginProps {
  onLogin: (user: PortalUser) => void;
  availableUsers: PortalUser[];
}

const Login: React.FC<LoginProps> = ({ onLogin, availableUsers }) => {
  return (
    <div className="min-h-screen bg-neutral-light flex items-center justify-center p-8 font-sans">
      <div className="w-full max-w-4xl grid md:grid-cols-2 bg-white rounded-card shadow-card border border-neutral/20 overflow-hidden animate-in fade-in zoom-in-95 duration-500">
        {/* Left Side: Branding */}
        <div className="bg-dark p-12 flex flex-col justify-between text-white relative overflow-hidden">
          <div className="absolute top-[-15%] right-[-15%] w-80 h-80 bg-primary/10 rounded-full blur-3xl"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-16">
               <div className="w-12 h-12 bg-primary rounded-lg flex items-center justify-center shadow-xl shadow-primary/30">
                  <Rocket size={24} />
               </div>
               <span className="text-[12px] font-bold tracking-[0.4em] uppercase text-white/80">Venture Portal</span>
            </div>
            <h1 className="text-4xl font-bold leading-tight mb-8">Optimaliseer uw <br/> <span className="text-primary">Operations.</span></h1>
            <p className="text-white/40 text-sm font-medium leading-relaxed max-w-xs uppercase tracking-widest border-l-2 border-primary/40 pl-4">
              Een centraal sturingsmiddel voor venture bouwers en directeurs.
            </p>
          </div>
          
          <div className="flex items-center gap-3 text-[10px] text-white/30 font-bold uppercase tracking-widest relative z-10">
            <ShieldCheck size={16} className="text-primary" />
            Veilige Toegang Beheerder
          </div>
        </div>

        {/* Right Side: Profile Select */}
        <div className="p-12 bg-white flex flex-col justify-center">
          <h2 className="text-[12px] font-bold text-dark/40 mb-10 uppercase tracking-[0.2em]">Selecteer uw profiel</h2>
          <div className="space-y-4">
            {availableUsers.map(user => (
              <button
                key={user.id}
                onClick={() => onLogin(user)}
                className="w-full flex items-center gap-5 p-5 bg-neutral-light/40 border border-neutral/10 rounded-card hover:border-primary hover:bg-white hover:shadow-card-hover transition-all group text-left"
              >
                <div className="relative">
                   <img src={user.avatar_url} className="w-14 h-14 rounded-card object-cover group-hover:scale-105 transition-transform shadow-md" alt={user.name} />
                   <div className="absolute bottom-[-2px] right-[-2px] w-3 h-3 bg-success rounded-full border-2 border-white"></div>
                </div>
                <div className="flex-1">
                  <h4 className="text-[15px] font-bold text-dark mb-0.5">{user.name}</h4>
                  <p className="text-[10px] text-dark/40 font-bold uppercase tracking-widest">{user.role}</p>
                </div>
                <div className={`p-2.5 rounded-lg transition-colors ${user.role === 'SuperAdmin' ? 'bg-primary-fade text-primary group-hover:bg-primary group-hover:text-white' : 'bg-neutral-light text-dark/30 group-hover:text-dark'}`}>
                  {user.role === 'SuperAdmin' ? <Shield size={18}/> : <User size={18}/>}
                </div>
              </button>
            ))}
          </div>
          <div className="mt-16 flex items-center justify-between text-neutral text-[10px] font-bold uppercase tracking-[0.1em]">
             <span>© VentureSuite 2024</span>
             <span className="text-dark/20">•</span>
             <span className="text-dark/20 uppercase tracking-[0.2em]">V1.4.2</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
