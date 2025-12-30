
import React, { useRef, useState, useMemo } from 'react';
import { ContentItem } from '../types';
import { 
  Calendar as CalendarIcon, 
  Plus, 
  Instagram, 
  Globe, 
  Mail, 
  Users, 
  Edit2, 
  Trash2, 
  FileJson, 
  AlertCircle, 
  X, 
  LayoutList, 
  ChevronLeft, 
  ChevronRight,
  Clock,
  ExternalLink,
  MapPin,
  Tag,
  Hash,
  Share2,
  CheckCircle2
} from 'lucide-react';

interface CalendarViewProps {
  content: ContentItem[];
  availableChannels: string[];
  onUpdateStatus: (id: string, status: ContentItem['status']) => void;
  onAddContent: (item: ContentItem) => void;
  onAddItems?: (items: ContentItem[]) => void;
  onUpdateContent: (item: ContentItem) => void;
  onDeleteContent: (id: string) => void;
  canManage: boolean;
}

const CalendarView: React.FC<CalendarViewProps> = ({ 
  content, 
  availableChannels,
  onUpdateStatus, 
  onAddContent, 
  onAddItems,
  onUpdateContent,
  onDeleteContent, 
  canManage 
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'calendar' | 'list'>('calendar');
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedItem, setSelectedItem] = useState<ContentItem | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  
  const [newItemData, setNewItemData] = useState<Partial<ContentItem>>({
    title: '',
    channel: availableChannels[0] || 'Social',
    status: 'scheduled',
    scheduled_date: new Date().toISOString().split('T')[0],
    preview_text: ''
  });

  const [editItemData, setEditItemData] = useState<ContentItem | null>(null);

  const getIcon = (c: string) => {
    const channel = c.toLowerCase();
    if (channel.includes('insta')) return <Instagram size={14} />;
    if (channel.includes('web')) return <Globe size={14} />;
    if (channel.includes('mail') || channel.includes('nieuwsbrief')) return <Mail size={14} />;
    if (channel.includes('linkedin') || channel.includes('social')) return <Share2 size={14} />;
    if (channel.includes('event')) return <MapPin size={14} />;
    return <Hash size={14} />;
  };

  const handleJsonUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && onAddItems) {
      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const json = JSON.parse(event.target?.result as string);
          if (!Array.isArray(json)) throw new Error("JSON moet een array van items zijn.");

          const validatedItems: ContentItem[] = json.map((item: any) => {
            const scheduled_date = item.scheduled_date || item.date;
            if (!item.title || !scheduled_date) throw new Error("Sommige items missen verplichte velden.");
            return {
              id: item.id || `cnt-json-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              title: item.title,
              channel: item.channel || availableChannels[0] || 'Social',
              scheduled_date: scheduled_date,
              status: item.status || 'scheduled',
              preview_text: item.preview_text || item.description || '',
              image_url: item.image_url || item.imageUrl,
              external_url: item.external_url || item.trelloUrl
            };
          });

          onAddItems(validatedItems);
          setError(null);
          if (fileInputRef.current) fileInputRef.current.value = '';
        } catch (err: any) {
          setError(err.message || "Fout bij het verwerken van JSON bestand.");
        }
      };
      reader.readAsText(file);
    }
  };

  const handleManualAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newItemData.title || !newItemData.scheduled_date) return;
    
    onAddContent({
      id: `cnt-manual-${Date.now()}`,
      ...newItemData as ContentItem
    });

    setIsAddModalOpen(false);
    setNewItemData({
      title: '',
      channel: availableChannels[0] || 'Social',
      status: 'scheduled',
      scheduled_date: new Date().toISOString().split('T')[0],
      preview_text: ''
    });
  };

  const handleUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (editItemData) {
      onUpdateContent(editItemData);
      setIsEditModalOpen(false);
      if (selectedItem?.id === editItemData.id) setSelectedItem(editItemData);
    }
  };

  const handleEditClick = (e: React.MouseEvent, item: ContentItem) => {
    e.stopPropagation();
    setEditItemData(item);
    setIsEditModalOpen(true);
  };

  const handleDeleteClick = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (confirm('Dit item definitief uit de planning verwijderen?')) {
      onDeleteContent(id);
      if (selectedItem?.id === id) setSelectedItem(null);
    }
  };

  // Calendar Logic
  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const startDayOfMonth = (year: number, month: number) => new Date(year, month, 1).getDay();

  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const totalDays = daysInMonth(year, month);
    const offset = startDayOfMonth(year, month);
    
    const days = [];
    // Adjust for Monday start
    const mondayOffset = (offset === 0 ? 6 : offset - 1);
    for (let i = 0; i < mondayOffset; i++) {
      days.push({ day: null });
    }
    for (let i = 1; i <= totalDays; i++) {
      const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(i).padStart(2, '0')}`;
      const items = content.filter(item => item.scheduled_date.startsWith(dateStr));
      days.push({ day: i, items, dateStr });
    }
    return days;
  }, [currentDate, content]);

  const monthName = currentDate.toLocaleString('nl-NL', { month: 'long', year: 'numeric' });

  const changeMonth = (offset: number) => {
    const next = new Date(currentDate);
    next.setMonth(next.getMonth() + offset);
    setCurrentDate(next);
  };

  const renderCalendar = () => (
    <div className="bg-white rounded-[40px] border border-slate-100 shadow-sm overflow-hidden animate-in fade-in duration-500">
      <div className="p-8 border-b border-slate-50 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => changeMonth(-1)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-colors">
            <ChevronLeft size={20} />
          </button>
          <h4 className="text-lg font-black text-slate-900 capitalize min-w-[160px] text-center">{monthName}</h4>
          <button onClick={() => changeMonth(1)} className="p-2 hover:bg-slate-50 rounded-xl text-slate-400 transition-colors">
            <ChevronRight size={20} />
          </button>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-slate-400">
            <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-indigo-500"></div> Gepland</div>
            <div className="flex items-center gap-1.5"><div className="w-2 h-2 rounded-full bg-emerald-500"></div> Gepubliceerd</div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-7 border-b border-slate-50">
        {['Ma', 'Di', 'Wo', 'Do', 'Vr', 'Za', 'Zo'].map(day => (
          <div key={day} className="py-4 text-center text-[10px] font-black uppercase tracking-widest text-slate-300 border-r border-slate-50 last:border-r-0">
            {day}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 auto-rows-fr">
        {calendarDays.map((dayObj, i) => (
          <div key={i} className={`min-h-[140px] p-3 border-r border-b border-slate-50 last:border-r-0 group hover:bg-slate-50/30 transition-colors ${!dayObj.day ? 'bg-slate-50/20' : ''}`}>
            {dayObj.day && (
              <>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-black ${
                    dayObj.day === new Date().getDate() && 
                    currentDate.getMonth() === new Date().getMonth() &&
                    currentDate.getFullYear() === new Date().getFullYear()
                    ? 'text-white bg-slate-900 w-6 h-6 rounded-lg flex items-center justify-center' 
                    : 'text-slate-300'
                  }`}>
                    {dayObj.day}
                  </span>
                </div>
                <div className="space-y-1">
                  {dayObj.items.map(item => (
                    <div 
                      key={item.id} 
                      onClick={() => setSelectedItem(item)}
                      className={`px-2 py-1.5 rounded-lg border text-[9px] font-bold truncate cursor-pointer hover:shadow-sm transition-all ${
                        item.status === 'published' 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-100' 
                        : 'bg-indigo-50 text-indigo-700 border-indigo-100'
                      }`}
                      title={item.title}
                    >
                      {item.title}
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const renderList = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
      {content.length > 0 ? content.sort((a,b) => new Date(b.scheduled_date).getTime() - new Date(a.scheduled_date).getTime()).map((item) => (
        <div 
          key={item.id} 
          onClick={() => setSelectedItem(item)}
          className="bg-white rounded-[32px] border border-slate-100 shadow-sm relative group hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 flex flex-col h-full overflow-hidden cursor-pointer"
        >
          {item.image_url && (
            <div className="h-48 overflow-hidden relative">
              <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent"></div>
            </div>
          )}
          
          <div className="p-8 flex flex-col flex-1">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-xl text-slate-400">
                {getIcon(item.channel)}
                <span className="text-[9px] font-black uppercase tracking-widest">{item.channel}</span>
              </div>
              <div className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest ${
                item.status === 'published' ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-indigo-50 text-indigo-600 border border-indigo-100'
              }`}>
                {item.status}
              </div>
            </div>
            
            <h4 className="text-lg font-black text-slate-900 mb-3 leading-tight group-hover:text-emerald-600 transition-colors">{item.title}</h4>
            <p className="text-sm text-slate-500 font-medium line-clamp-4 mb-8 flex-1 italic whitespace-pre-wrap leading-relaxed">
              {item.preview_text || "Geen beschrijving..."}
            </p>
            
            <div className="flex items-center justify-between pt-6 border-t border-slate-50 mt-auto">
               <div className="flex items-center gap-2 text-slate-400">
                 <div className="w-8 h-8 rounded-lg bg-slate-50 flex items-center justify-center">
                    <Clock size={14} />
                 </div>
                 <span className="text-xs font-black uppercase tracking-widest">
                   {new Date(item.scheduled_date).toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: 'numeric' })}
                 </span>
               </div>
               {canManage && (
                 <div className="flex gap-2">
                   <button 
                     onClick={(e) => handleEditClick(e, item)}
                     className="p-2.5 text-slate-300 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all"
                   >
                     <Edit2 size={16} />
                   </button>
                   <button 
                     onClick={(e) => handleDeleteClick(e, item.id)} 
                     className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"
                   >
                    <Trash2 size={16} />
                   </button>
                 </div>
               )}
            </div>
          </div>
        </div>
      )) : (
        <div className="col-span-full py-20 text-center bg-white rounded-[40px] border border-slate-100 border-dashed">
          <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <CalendarIcon size={32} className="text-slate-200" />
          </div>
          <h4 className="text-lg font-black text-slate-900 mb-2">Geen planning gevonden</h4>
          <p className="text-sm text-slate-400 font-medium max-w-xs mx-auto">Upload een JSON bestand of voeg handmatig content toe.</p>
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-10">
      {/* Header & Controls */}
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Instagram size={16} className="text-indigo-500" />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Content Strategie</span>
            </div>
            <h2 className="text-3xl font-black text-slate-900 tracking-tight">Planning & Roadmap</h2>
            <p className="text-slate-500 font-medium italic">Visueel overzicht van alle geplande uitingen.</p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <div className="flex bg-slate-100 p-1 rounded-2xl border border-slate-200 shadow-inner">
              <button 
                onClick={() => setViewMode('calendar')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  viewMode === 'calendar' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <CalendarIcon size={14} /> Kalender
              </button>
              <button 
                onClick={() => setViewMode('list')}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  viewMode === 'list' ? 'bg-white text-slate-900 shadow-md' : 'text-slate-400 hover:text-slate-600'
                }`}
              >
                <LayoutList size={14} /> Lijst weergave
              </button>
            </div>

            <div className="w-px h-10 bg-slate-200 hidden sm:block mx-2"></div>

            {canManage && (
              <div className="flex items-center gap-3">
                 <button 
                   onClick={() => fileInputRef.current?.click()}
                   className="flex items-center gap-2 px-5 py-3 bg-amber-50 border border-amber-100 text-amber-600 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-amber-100 transition-all group"
                 >
                   <FileJson size={16} className="group-hover:scale-110 transition-transform" /> 
                   Importeer JSON
                 </button>
                 <input 
                   type="file" 
                   ref={fileInputRef} 
                   className="hidden" 
                   accept=".json" 
                   onChange={handleJsonUpload} 
                 />
                 <button 
                   onClick={() => setIsAddModalOpen(true)}
                   className="flex items-center gap-2 px-6 py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200"
                 >
                   <Plus size={16} /> Item Inplannen
                 </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-5 bg-red-50 border border-red-100 rounded-[24px] text-red-600 animate-in fade-in slide-in-from-top-2">
          <AlertCircle size={20} />
          <span className="text-xs font-bold flex-1">{error}</span>
          <button onClick={() => setError(null)} className="p-2 hover:bg-red-100 rounded-xl transition-all">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Main Views */}
      <div className="relative">
        {viewMode === 'calendar' ? renderCalendar() : renderList()}
      </div>

      {/* Manual Add Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsAddModalOpen(false)} />
           <div className="bg-white w-full max-w-md rounded-[40px] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 slide-in-from-bottom-8 duration-300">
              <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                 <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Nieuw Planning Item</h3>
                 <button onClick={() => setIsAddModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-all">
                    <X size={24} />
                 </button>
              </div>
              <form onSubmit={handleManualAdd} className="p-8 space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Onderwerp</label>
                    <input 
                       required
                       placeholder="Bijv. Launch Campaign Socials..."
                       value={newItemData.title}
                       onChange={(e) => setNewItemData({...newItemData, title: e.target.value})}
                       className="w-full bg-slate-50 border-none rounded-2xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-slate-200 font-bold text-slate-800"
                    />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Datum</label>
                       <input 
                          type="date"
                          required
                          value={newItemData.scheduled_date}
                          onChange={(e) => setNewItemData({...newItemData, scheduled_date: e.target.value})}
                          className="w-full bg-slate-50 border-none rounded-2xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-slate-200 font-bold text-slate-800"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Kanaal</label>
                       <select 
                          value={newItemData.channel}
                          onChange={(e) => setNewItemData({...newItemData, channel: e.target.value})}
                          className="w-full bg-slate-50 border-none rounded-2xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-slate-200 font-bold text-slate-800 cursor-pointer"
                       >
                          {availableChannels.map(c => <option key={c} value={c}>{c}</option>)}
                          {availableChannels.length === 0 && <option value="Social">Social Media</option>}
                       </select>
                    </div>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Toelichting / Copy</label>
                    <textarea 
                       placeholder="Schrijf hier de inhoud van de post..."
                       value={newItemData.preview_text}
                       onChange={(e) => setNewItemData({...newItemData, preview_text: e.target.value})}
                       className="w-full bg-slate-50 border-none rounded-2xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-slate-200 font-bold text-slate-800 h-32 resize-none"
                    />
                 </div>
                 <button type="submit" className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 mt-2">
                    Item Toevoegen
                 </button>
              </form>
           </div>
        </div>
      )}

      {/* Edit Modal */}
      {isEditModalOpen && editItemData && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
           <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsEditModalOpen(false)} />
           <div className="bg-white w-full max-w-md rounded-[40px] shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 duration-300">
              <div className="p-8 border-b border-slate-50 flex items-center justify-between bg-slate-50/50">
                 <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Bewerk Item</h3>
                 <button onClick={() => setIsEditModalOpen(false)} className="p-2 text-slate-400 hover:text-slate-900 transition-all">
                    <X size={24} />
                 </button>
              </div>
              <form onSubmit={handleUpdate} className="p-8 space-y-6">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Onderwerp</label>
                    <input 
                       required
                       value={editItemData.title}
                       onChange={(e) => setEditItemData({...editItemData, title: e.target.value})}
                       className="w-full bg-slate-50 border-none rounded-2xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-slate-200 font-bold text-slate-800"
                    />
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Datum</label>
                       <input 
                          type="date"
                          required
                          value={editItemData.scheduled_date}
                          onChange={(e) => setEditItemData({...editItemData, scheduled_date: e.target.value})}
                          className="w-full bg-slate-50 border-none rounded-2xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-slate-200 font-bold text-slate-800"
                       />
                    </div>
                    <div className="space-y-2">
                       <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Kanaal</label>
                       <select 
                          value={editItemData.channel}
                          onChange={(e) => setEditItemData({...editItemData, channel: e.target.value})}
                          className="w-full bg-slate-50 border-none rounded-2xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-slate-200 font-bold text-slate-800 cursor-pointer"
                       >
                          {availableChannels.map(c => <option key={c} value={c}>{c}</option>)}
                          {availableChannels.length === 0 && <option value="Social">Social Media</option>}
                       </select>
                    </div>
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Toelichting / Copy</label>
                    <textarea 
                       value={editItemData.preview_text}
                       onChange={(e) => setEditItemData({...editItemData, preview_text: e.target.value})}
                       className="w-full bg-slate-50 border-none rounded-2xl py-3.5 px-4 outline-none focus:ring-2 focus:ring-slate-200 font-bold text-slate-800 h-32 resize-none"
                    />
                 </div>
                 <button type="submit" className="w-full py-4 bg-slate-900 text-white rounded-2xl font-black text-sm hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 mt-2">
                    Wijzigingen Opslaan
                 </button>
              </form>
           </div>
        </div>
      )}

      {/* Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 md:p-8">
          <div className="absolute inset-0 bg-slate-900/60 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setSelectedItem(null)} />
          <div className="bg-white w-full max-w-5xl max-h-[90vh] rounded-[48px] shadow-2xl flex flex-col md:flex-row overflow-hidden relative z-10 animate-in zoom-in-95 duration-300">
            {/* Left: Visuals */}
            <div className="w-full md:w-1/2 bg-slate-100 relative group overflow-hidden">
              {selectedItem.image_url ? (
                <img src={selectedItem.image_url} alt={selectedItem.title} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-slate-300 gap-4 p-12 text-center">
                  <div className="w-20 h-20 rounded-3xl bg-white flex items-center justify-center shadow-sm">
                    {getIcon(selectedItem.channel)}
                  </div>
                  <p className="font-black uppercase tracking-widest text-xs">Geen afbeelding beschikbaar</p>
                </div>
              )}
              <div className="absolute top-6 left-6 flex flex-wrap gap-2">
                 <div className="px-4 py-2 bg-white/90 backdrop-blur shadow-sm rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-900 flex items-center gap-2">
                   {getIcon(selectedItem.channel)} {selectedItem.channel}
                 </div>
              </div>
            </div>

            {/* Right: Content */}
            <div className="w-full md:w-1/2 flex flex-col bg-white overflow-hidden">
              <div className="p-8 md:p-12 border-b border-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400">
                      <Clock size={20} />
                   </div>
                   <div>
                     <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Gepland op</p>
                     <p className="text-sm font-bold text-slate-900">
                       {new Date(selectedItem.scheduled_date).toLocaleDateString('nl-NL', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                     </p>
                   </div>
                </div>
                <div className="flex items-center gap-2">
                   {canManage && (
                     <>
                        <button onClick={(e) => handleEditClick(e, selectedItem)} className="p-2.5 text-slate-300 hover:text-slate-900 hover:bg-slate-50 rounded-xl transition-all">
                          <Edit2 size={20} />
                        </button>
                        <button onClick={(e) => handleDeleteClick(e, selectedItem.id)} className="p-2.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all">
                          <Trash2 size={20} />
                        </button>
                     </>
                   )}
                   <button onClick={() => setSelectedItem(null)} className="p-3 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-2xl transition-all">
                     <X size={24} />
                   </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-8 md:p-12 space-y-8 custom-scrollbar">
                <div>
                   <h3 className="text-3xl font-black text-slate-900 leading-tight mb-4 tracking-tight">{selectedItem.title}</h3>
                   <div className="flex items-center gap-4">
                      <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${
                        selectedItem.status === 'published' ? 'bg-emerald-50 text-emerald-600' : 'bg-indigo-50 text-indigo-600'
                      }`}>
                        {selectedItem.status}
                      </div>
                      <div className="flex items-center gap-2 text-slate-400">
                        <Tag size={14} />
                        <span className="text-[10px] font-black uppercase tracking-widest">Content Post</span>
                      </div>
                   </div>
                </div>

                <div className="space-y-4">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest border-b border-slate-50 pb-2">Omschrijving / Copy</h4>
                  <div className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap font-medium">
                    {selectedItem.preview_text || "Geen beschrijving beschikbaar."}
                  </div>
                </div>

                {selectedItem.external_url && (
                  <div className="pt-4">
                    <a 
                      href={selectedItem.external_url} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-3 px-6 py-3 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all group"
                    >
                      Bekijk externe link <ExternalLink size={14} className="group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform" />
                    </a>
                  </div>
                )}
              </div>

              <div className="p-8 md:p-12 bg-slate-50/50 border-t border-slate-50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white">
                      <Users size={14} />
                   </div>
                   <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Status bijwerken:</span>
                </div>
                {canManage && (
                  <div className="flex gap-2">
                    <button 
                      onClick={() => onUpdateStatus(selectedItem.id, 'scheduled')}
                      className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedItem.status === 'scheduled' ? 'bg-indigo-600 text-white shadow-md' : 'bg-white text-slate-400 hover:text-indigo-600'}`}
                    >
                      Gepland
                    </button>
                    <button 
                      onClick={() => onUpdateStatus(selectedItem.id, 'published')}
                      className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${selectedItem.status === 'published' ? 'bg-emerald-600 text-white shadow-md' : 'bg-white text-slate-400 hover:text-emerald-600'}`}
                    >
                      Gepubliceerd
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Footer Info */}
      <div className="flex items-center justify-between p-8 bg-slate-50 rounded-[32px] border border-slate-100">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-white flex items-center justify-center text-slate-400 shadow-sm border border-slate-100">
             <Clock size={24} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Laatste Synchronisatie</p>
            <p className="text-sm font-bold text-slate-800">Vandaag om {new Date().toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' })}</p>
          </div>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Totaal Items</p>
          <p className="text-sm font-bold text-slate-800">{content.length} geplande uitingen</p>
        </div>
      </div>
    </div>
  );
};

export default CalendarView;
