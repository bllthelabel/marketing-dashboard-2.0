
import React, { useState, useRef, useMemo } from 'react';
import Papa from 'papaparse';
import { Task } from '../types';
import { 
  ArrowRight, 
  ArrowLeft, 
  Plus, 
  X, 
  Upload, 
  Search, 
  Trash2, 
  Edit2, 
  CheckCircle2, 
  Clock, 
  Check
} from 'lucide-react';

interface TaskBoardProps {
  tasks: Task[];
  onUpdateStatus: (taskId: string, newStatus: Task['status']) => void;
  onAddTask: (title: string, description: string) => void;
  onAddTasks?: (tasks: Task[]) => void;
  onDeleteTask?: (taskId: string) => void;
  onUpdateTask?: (task: Task) => void;
  canManageStatus: boolean;
}

const TaskBoard: React.FC<TaskBoardProps> = ({ 
  tasks, 
  onUpdateStatus, 
  onAddTask, 
  onAddTasks, 
  onDeleteTask,
  onUpdateTask,
  canManageStatus 
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [title, setTitle] = useState('');
  const [desc, setDesc] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const columns: { id: Task['status']; label: string; color: string }[] = [
    { id: 'open', label: 'Wachtrij', color: 'neutral' },
    { id: 'in_progress', label: 'In Werk', color: 'primary' },
    { id: 'done', label: 'Voltooid', color: 'success' },
  ];

  const filteredTasks = useMemo(() => {
    return tasks.filter(t => 
      t.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
      t.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [tasks, searchTerm]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddTask(title, desc);
    setIsAdding(false);
    setTitle(''); setDesc('');
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingTask && onUpdateTask) {
      onUpdateTask(editingTask);
      setEditingTask(null);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onAddTasks) {
      Papa.parse(file, {
        header: true,
        skipEmptyLines: true,
        complete: (results) => {
          const newTasks: Task[] = results.data.map((row: any) => {
            const csvStatus = row.Status?.toLowerCase();
            let status: Task['status'] = 'open';
            if (['bezig', 'in progress', 'working'].includes(csvStatus)) status = 'in_progress';
            if (['klaar', 'done', 'voltooid', 'finished'].includes(csvStatus)) status = 'done';

            return {
              id: `task-csv-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              title: row.Taak || row.Task || 'Nieuwe Taak',
              description: row.Description || row.Notities || '',
              status: status,
              requested_by_client: false,
              created_at: new Date().toISOString()
            };
          });
          onAddTasks(newTasks);
          if (fileInputRef.current) fileInputRef.current.value = '';
        }
      });
    }
  };

  const renderTaskCard = (task: Task) => (
    <div key={task.id} className="bg-white p-5 rounded-card border border-neutral/30 shadow-card group hover:shadow-card-hover transition-all animate-in fade-in slide-in-from-bottom-2 duration-300">
      <div className="flex items-start justify-between mb-3">
        {task.requested_by_client ? (
          <span className="bg-primary/5 text-primary text-[8px] font-black uppercase px-2 py-0.5 rounded border border-primary/10 tracking-widest">Cliënt Priority</span>
        ) : (
          <span className="text-[8px] font-black uppercase text-dark/30 tracking-widest">Operatie</span>
        )}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {canManageStatus && (
            <>
              <button onClick={() => setEditingTask(task)} className="p-1 text-dark/20 hover:text-primary transition-all"><Edit2 size={12} /></button>
              <button onClick={() => onDeleteTask?.(task.id)} className="p-1 text-dark/20 hover:text-red-500 transition-all"><Trash2 size={12} /></button>
            </>
          )}
        </div>
      </div>

      <h4 className="text-xs font-black text-dark mb-1.5 leading-tight group-hover:text-primary transition-colors">{task.title}</h4>
      <p className="text-[10px] text-dark/50 font-medium leading-relaxed line-clamp-2 mb-4 italic">{task.description}</p>
      
      <div className="flex items-center justify-between pt-3 border-t border-neutral/10">
        <div className="flex items-center gap-1.5 text-[8px] font-black text-dark/20 uppercase tracking-widest">
          <Clock size={10} /> {new Date(task.created_at).toLocaleDateString('nl-NL')}
        </div>
        
        {canManageStatus && (
          <div className="flex gap-1">
            {task.status !== 'open' && (
              <button onClick={() => onUpdateStatus(task.id, task.status === 'done' ? 'in_progress' : 'open')} className="p-1.5 bg-neutral-light text-dark/40 hover:text-dark rounded-md transition-all"><ArrowLeft size={10}/></button>
            )}
            {task.status !== 'done' && (
              <button onClick={() => onUpdateStatus(task.id, task.status === 'open' ? 'in_progress' : 'done')} className="p-1.5 bg-primary/5 text-primary hover:bg-primary hover:text-white rounded-md transition-all"><ArrowRight size={10}/></button>
            )}
            {task.status === 'done' && (
              <div className="p-1.5 bg-success/5 text-success rounded-md"><Check size={12} /></div>
            )}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-[calc(100vh-180px)] animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row items-center justify-between gap-6 mb-8">
         <div className="relative w-full md:w-72">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-dark/20" />
            <input 
              type="text" 
              placeholder="Taken doorzoeken..." 
              className="w-full pl-9 pr-4 py-2.5 bg-white border border-neutral/30 rounded-card text-[11px] font-bold text-dark outline-none focus:ring-2 focus:ring-primary/10 shadow-card transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
         </div>

         <div className="flex items-center gap-3 shrink-0">
           <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-4 py-2.5 bg-white border border-neutral/30 text-dark/40 rounded-card text-[10px] font-black uppercase tracking-widest hover:bg-neutral-light transition-all shadow-card"><Upload size={14} /> Import CSV</button>
           <input type="file" ref={fileInputRef} className="hidden" accept=".csv" onChange={handleFileUpload} />
           <button onClick={() => setIsAdding(true)} className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-card text-[10px] font-black uppercase tracking-widest hover:bg-primary-light transition-all shadow-md"><Plus size={14} /> Nieuwe Taak</button>
         </div>
      </div>

      <div className="flex gap-6 overflow-x-auto pb-6 custom-scrollbar flex-1">
        {columns.map(col => (
          <div key={col.id} className="min-w-[300px] max-w-[300px] flex flex-col">
            <div className="flex items-center justify-between mb-4 px-3">
              <div className="flex items-center gap-2">
                 <div className={`w-1.5 h-1.5 rounded-full ${col.id === 'done' ? 'bg-success' : col.id === 'in_progress' ? 'bg-primary' : 'bg-neutral'}`} />
                 <h3 className="text-[10px] font-black uppercase tracking-widest text-dark/40">{col.label}</h3>
              </div>
              <span className="bg-neutral/20 text-dark/60 text-[9px] font-black px-2 py-0.5 rounded-full border border-neutral/10">
                {filteredTasks.filter(t => t.status === col.id).length}
              </span>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto pr-1 custom-scrollbar">
              {col.id === 'open' && isAdding && (
                <form onSubmit={handleSubmit} className="bg-white p-5 rounded-card border-2 border-primary shadow-xl space-y-4 animate-in zoom-in-95 duration-300">
                  <input autoFocus required placeholder="Titel..." className="w-full bg-neutral-light p-3 rounded-card text-xs font-black outline-none border border-neutral/20" value={title} onChange={e => setTitle(e.target.value)} />
                  <textarea placeholder="Omschrijving..." className="w-full bg-neutral-light p-3 rounded-card text-[11px] font-bold text-dark/60 outline-none resize-none h-20 border border-neutral/20" value={desc} onChange={e => setDesc(e.target.value)} />
                  <div className="flex gap-2">
                    <button className="flex-1 py-2.5 bg-primary text-white text-[10px] font-black rounded-card hover:bg-primary-light transition-all uppercase tracking-widest">Opslaan</button>
                    <button type="button" onClick={() => setIsAdding(false)} className="px-3 py-2 text-dark/40 hover:text-dark transition-colors"><X size={16}/></button>
                  </div>
                </form>
              )}

              {filteredTasks.filter(t => t.status === col.id).length > 0 ? (
                filteredTasks.filter(t => t.status === col.id).map(renderTaskCard)
              ) : (
                !isAdding || col.id !== 'open' ? (
                  <div className="py-16 text-center border border-dashed border-neutral/30 rounded-card bg-neutral-light/20">
                    <p className="text-[9px] font-black text-dark/20 uppercase tracking-widest">Geen items</p>
                  </div>
                ) : null
              )}
            </div>
          </div>
        ))}
      </div>

      {editingTask && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-dark/20 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setEditingTask(null)} />
           <div className="bg-white w-full max-w-md rounded-card shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 duration-300">
              <div className="p-6 border-b border-neutral/10 flex items-center justify-between bg-neutral-light/30">
                 <h3 className="text-sm font-black text-dark uppercase tracking-widest">Bewerk Taak</h3>
                 <button onClick={() => setEditingTask(null)} className="p-2 text-dark/40 hover:text-dark"><X size={20} /></button>
              </div>
              <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
                 <div className="space-y-1">
                    <label className="text-[9px] font-black text-dark/40 uppercase tracking-widest ml-1">Titel</label>
                    <input required value={editingTask.title} onChange={(e) => setEditingTask({...editingTask, title: e.target.value})} className="w-full bg-neutral-light border border-neutral/20 rounded-card py-2.5 px-4 outline-none font-black text-dark text-xs" />
                 </div>
                 <div className="space-y-1">
                    <label className="text-[9px] font-black text-dark/40 uppercase tracking-widest ml-1">Details</label>
                    <textarea required value={editingTask.description} onChange={(e) => setEditingTask({...editingTask, description: e.target.value})} className="w-full bg-neutral-light border border-neutral/20 rounded-card py-2.5 px-4 outline-none font-bold text-dark/60 h-24 resize-none text-[11px]" />
                 </div>
                 <button type="submit" className="w-full py-3 bg-primary text-white rounded-card font-black text-[10px] uppercase tracking-widest hover:bg-primary-light transition-all shadow-md mt-2">Opslaan</button>
              </form>
           </div>
        </div>
      )}
    </div>
  );
};

export default TaskBoard;
