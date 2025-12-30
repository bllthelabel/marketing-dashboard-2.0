
import React from 'react';
import { 
  ClipboardCheck, 
  Calendar, 
  FileText, 
  ArrowRight, 
  CheckCircle2, 
  Sparkles,
  Clock
} from 'lucide-react';
import { VentureState } from '../types';

interface DashboardOverviewProps {
  data: VentureState;
  onNavigate?: (tab: 'dashboard' | 'reports' | 'calendar' | 'tasks' | 'team' | 'settings' | 'portfolio') => void;
}

const DashboardOverview: React.FC<DashboardOverviewProps> = ({ data, onNavigate }) => {
  const openTasksCount = data.tasks.filter(t => t.status === 'open' || t.status === 'in_progress').length;
  const doneTasksCount = data.tasks.filter(t => t.status === 'done').length;
  const totalTasksCount = data.tasks.length;
  const progressPercent = totalTasksCount > 0 ? Math.round((doneTasksCount / totalTasksCount) * 100) : 0;

  const now = new Date();
  const nextContent = [...data.contentCalendar]
    .filter(item => new Date(item.scheduled_date) >= now)
    .sort((a, b) => new Date(a.scheduled_date).getTime() - new Date(b.scheduled_date).getTime())[0];

  const latestReport = [...data.reports]
    .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];

  const combinedActivity = [
    ...data.tasks.map(t => ({ 
      id: t.id, 
      title: t.title, 
      date: t.created_at, 
      type: 'task',
      status: t.status 
    })),
    ...data.contentCalendar.map(c => ({ 
      id: c.id, 
      title: c.title, 
      date: c.scheduled_date, 
      type: 'calendar',
      status: c.status 
    }))
  ]
  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  .slice(0, 5);

  const aiPriorities = data.tasks
    .filter(t => t.status !== 'done')
    .slice(0, 3);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-2">
             <div className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
             <span className="text-[12px] font-medium uppercase tracking-widest text-dark/60">Operationele Monitor</span>
          </div>
          <h2 className="text-xl font-bold text-dark tracking-tight">
            Welkom, {data.venture.director_name}
          </h2>
          <p className="text-sm text-dark/40 font-medium italic">
            Dashboard voor <span className="text-primary font-bold">{data.venture.name}</span>.
          </p>
        </div>

        <div className="flex items-center gap-4">
           <div className="flex flex-col items-end">
             <span className="text-[10px] font-medium text-dark/40 uppercase tracking-widest mb-1">Voortgang</span>
             <div className="flex items-center gap-3">
                <div className="w-24 h-1.5 bg-neutral/20 rounded-full overflow-hidden">
                   <div className="h-full bg-success transition-all duration-1000" style={{ width: `${progressPercent}%` }}></div>
                </div>
                <span className="text-sm font-bold text-dark">{progressPercent}%</span>
             </div>
           </div>
        </div>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <button 
          onClick={() => onNavigate?.('tasks')}
          className="bento-card p-6 text-left relative group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-primary-fade text-primary rounded-lg group-hover:bg-primary group-hover:text-white transition-all duration-300">
              <ClipboardCheck size={20} />
            </div>
            <ArrowRight size={14} className="text-neutral group-hover:text-primary transition-colors" />
          </div>
          <p className="text-xs font-medium text-dark/60 uppercase tracking-widest mb-1">Taken Open</p>
          <div className="flex items-baseline gap-2">
            <span className="text-kpi-big text-dark">{openTasksCount}</span>
            <span className="text-[10px] font-bold text-primary uppercase">Nu actueel</span>
          </div>
        </button>

        <button 
          onClick={() => onNavigate?.('calendar')}
          className="bento-card p-6 text-left relative group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-primary-fade text-primary rounded-lg group-hover:bg-primary group-hover:text-white transition-all duration-300">
              <Calendar size={20} />
            </div>
            <ArrowRight size={14} className="text-neutral group-hover:text-primary transition-colors" />
          </div>
          <p className="text-xs font-medium text-dark/60 uppercase tracking-widest mb-1">Volgende Content</p>
          <p className="text-md font-medium text-dark line-clamp-1 truncate leading-tight mb-1">{nextContent?.title || 'Geen planning'}</p>
          <p className="text-[10px] font-bold text-primary uppercase tracking-widest">
            {nextContent ? new Date(nextContent.scheduled_date).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' }) : 'Update vereist'}
          </p>
        </button>

        <button 
          onClick={() => onNavigate?.('reports')}
          className="bento-card p-6 text-left relative group"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="p-3 bg-primary-fade text-primary rounded-lg group-hover:bg-primary group-hover:text-white transition-all duration-300">
              <FileText size={20} />
            </div>
            <ArrowRight size={14} className="text-neutral group-hover:text-primary transition-colors" />
          </div>
          <p className="text-xs font-medium text-dark/60 uppercase tracking-widest mb-1">Laatste Rapport</p>
          <p className="text-md font-medium text-dark line-clamp-1 truncate leading-tight mb-1">{latestReport?.title || 'Nog geen docs'}</p>
          <p className="text-[10px] font-bold text-primary uppercase tracking-widest">{latestReport?.period || 'N.v.t.'}</p>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Activity Feed */}
        <div className="lg:col-span-8 bg-white rounded-card border border-neutral/50 shadow-card overflow-hidden">
            <div className="p-6 border-b border-neutral-dim flex items-center justify-between bg-neutral-light/50">
              <div className="flex items-center gap-3">
                 <Clock size={16} className="text-dark/40" />
                 <h3 className="text-xs font-medium text-dark/60 uppercase tracking-widest">Activiteit Log</h3>
              </div>
            </div>
            <div className="divide-y divide-neutral-dim">
              {combinedActivity.length > 0 ? combinedActivity.map((item) => (
                <div key={item.id} className="p-5 flex items-center gap-4 hover:bg-neutral-light/50 transition-colors cursor-pointer group" onClick={() => onNavigate?.(item.type === 'task' ? 'tasks' : 'calendar')}>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                    item.type === 'task' ? 'bg-amber-50 text-amber-600' : 'bg-primary-fade text-primary'
                  }`}>
                    {item.type === 'task' ? <CheckCircle2 size={18} /> : <Calendar size={18} />}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                       <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded ${
                         item.type === 'task' ? 'bg-amber-100 text-amber-800' : 'bg-primary-fade text-primary'
                       }`}>
                         {item.type === 'task' ? 'Taak' : 'Content'}
                       </span>
                       <span className="text-[12px] text-dark/30 font-medium">
                         {new Date(item.date).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' })}
                       </span>
                    </div>
                    <h4 className="text-sm font-medium text-dark truncate group-hover:text-primary transition-colors">{item.title}</h4>
                  </div>
                  <div className={`text-[10px] font-bold uppercase px-2 py-1 rounded-md border ${
                      item.status === 'done' || item.status === 'published' 
                        ? 'bg-success/10 text-success border-success/20' 
                        : 'bg-neutral-light text-dark/40 border-neutral/50'
                  }`}>
                    {item.status}
                  </div>
                </div>
              )) : (
                <div className="p-12 text-center text-dark/20 italic text-sm">Nog geen activiteiten om te tonen</div>
              )}
            </div>
        </div>

        {/* AI Strategic Column */}
        <div className="lg:col-span-4 flex flex-col gap-6">
          <div className="bg-dark p-8 rounded-card shadow-card text-white flex flex-col justify-between h-full min-h-[350px] relative overflow-hidden">
            <div className="absolute top-[-10%] right-[-10%] w-32 h-32 bg-primary/10 rounded-full blur-2xl"></div>
            
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-8">
                 <div className="p-2 bg-primary rounded-lg shadow-lg shadow-primary/30"><Sparkles size={16} /></div>
                 <h4 className="text-xs font-medium uppercase tracking-widest opacity-60">AI Strategie</h4>
              </div>
              
              <div className="space-y-4">
                 {aiPriorities.length > 0 ? aiPriorities.map((task) => (
                   <div key={task.id} className="bg-white/5 border border-white/10 p-5 rounded-lg hover:bg-white/10 transition-all cursor-pointer group" onClick={() => onNavigate?.('tasks')}>
                      <h5 className="text-xs font-bold uppercase text-primary mb-1 group-hover:text-primary-light transition-colors">{task.title}</h5>
                      <p className="text-xs text-white/50 font-medium line-clamp-2 italic leading-relaxed">"{task.description}"</p>
                   </div>
                 )) : (
                   <p className="text-xs text-white/20 italic text-center py-8 font-medium">Focus op lopende operaties.</p>
                 )}
              </div>
            </div>

            <button 
              onClick={() => onNavigate?.('tasks')}
              className="w-full py-4 mt-8 bg-white text-dark rounded-lg text-xs font-bold uppercase tracking-widest hover:bg-neutral-light transition-all flex items-center justify-center gap-2 relative z-10"
            >
               Alle Taken <ArrowRight size={14} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
