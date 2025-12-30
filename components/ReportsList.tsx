
import React, { useState, useRef } from 'react';
import { Report } from '../types';
import { 
  Search, 
  Download, 
  FileText, 
  Plus, 
  X, 
  Trash2, 
  Layout, 
  Calendar, 
  Clock, 
  FileCode, 
  Eye,
  Upload,
  FileCheck,
  Check
} from 'lucide-react';

interface ReportsListProps {
  reports: Report[];
  onAddReport: (report: Report) => void;
  onDeleteReport: (id: string) => void;
  canManage: boolean;
  availableChannels?: string[];
}

const ReportsList: React.FC<ReportsListProps> = ({ reports, onAddReport, onDeleteReport, canManage, availableChannels = [] }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [previewReport, setPreviewReport] = useState<Report | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({ 
    title: '', 
    period: '', 
    report_date: new Date().toISOString().split('T')[0], 
    type: 'social' as const,
    channel: '',
    file: null as File | null
  });

  const filteredReports = reports.filter(r => 
    r.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
    r.period.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.channel && r.channel.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getFileIcon = (type: string, fileType?: string) => {
    if (fileType === 'pdf') return <div className="text-primary"><FileText size={18} /></div>;
    if (fileType === 'csv' || fileType === 'json') return <div className="text-amber-500"><FileCode size={18} /></div>;
    return <div className="text-dark/40"><FileText size={18} /></div>;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) {
      const file = e.target.files[0];
      setFormData({ 
        ...formData, 
        file, 
        title: formData.title || file.name.split('.')[0]
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    let textContent = '';
    let fileExt = 'pdf';
    
    if (formData.file) {
      const name = formData.file.name.toLowerCase();
      if (name.endsWith('.csv')) fileExt = 'csv';
      else if (name.endsWith('.txt')) fileExt = 'txt';
      else if (name.endsWith('.json')) fileExt = 'json';
      else if (name.endsWith('.pdf')) fileExt = 'pdf';
      else if (name.endsWith('.docx')) fileExt = 'docx';

      if (['txt', 'csv', 'json'].includes(fileExt)) {
        textContent = await formData.file.text();
      }
    }

    onAddReport({
      id: `doc-${Date.now()}`,
      title: formData.title,
      period: formData.period,
      report_date: formData.report_date,
      type: formData.type,
      channel: formData.channel,
      fileType: fileExt as any,
      textContent: textContent,
      download_url: '#',
      created_at: new Date().toISOString()
    });

    setIsModalOpen(false);
    setFormData({ title: '', period: '', report_date: new Date().toISOString().split('T')[0], type: 'social', channel: '', file: null });
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-8 rounded-card border border-neutral/50 shadow-card">
        <div>
           <h3 className="text-md font-bold text-dark tracking-widest uppercase">Documenten Archief</h3>
           <p className="text-[10px] text-dark/40 font-medium italic">Centraal beheer van plannen en briefings.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-dark/20" />
            <input 
              type="text" 
              placeholder="Zoeken..." 
              className="pl-10 pr-4 py-2.5 bg-neutral-light border border-neutral-dim rounded-lg text-xs outline-none focus:ring-2 focus:ring-primary/10 transition-all w-56 font-medium text-dark"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          {canManage && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-primary-hover transition-all shadow-md"
            >
              <Plus size={14} /> Toevoegen
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-card border border-neutral/50 shadow-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-neutral-light text-[10px] uppercase font-bold tracking-widest text-dark/40 border-b border-neutral-dim">
                <th className="px-8 py-5">Document</th>
                <th className="px-8 py-5 text-center">Periode</th>
                <th className="px-8 py-5 text-center">Type</th>
                <th className="px-8 py-5 text-right">Acties</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-dim">
              {filteredReports.length > 0 ? filteredReports.map(report => (
                <tr key={report.id} className="hover:bg-neutral-light/30 transition-colors group">
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-lg bg-neutral-light flex items-center justify-center text-primary-hover shadow-sm border border-neutral-dim">
                        {getFileIcon(report.type, report.fileType)}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-dark">{report.title}</span>
                        <span className="text-[10px] text-dark/30 font-bold uppercase mt-0.5 tracking-wider">
                          {new Date(report.report_date).toLocaleDateString('nl-NL')}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-dark/60 bg-neutral-light px-3 py-1 rounded-md border border-neutral-dim">{report.period}</span>
                  </td>
                  <td className="px-8 py-5 text-center">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-dark/30">{report.type}</span>
                  </td>
                  <td className="px-8 py-5">
                    <div className="flex items-center justify-end gap-1">
                      {report.textContent && (
                        <button 
                          onClick={() => setPreviewReport(report)}
                          className="p-2.5 text-dark/20 hover:text-primary hover:bg-primary-fade rounded-lg transition-all"
                        >
                          <Eye size={18} />
                        </button>
                      )}
                      <button className="p-2.5 text-dark/20 hover:text-dark hover:bg-neutral-light rounded-lg transition-all">
                        <Download size={18} />
                      </button>
                      {canManage && (
                        <button 
                          onClick={() => { if(confirm('Document definitief verwijderen?')) onDeleteReport(report.id)}}
                          className="p-2.5 text-dark/20 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        >
                          <Trash2 size={18} />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={4} className="px-8 py-24 text-center text-dark/20 uppercase font-bold text-xs tracking-widest">
                    Geen documenten in het archief.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-dark/20 backdrop-blur-sm animate-in fade-in duration-300" onClick={() => setIsModalOpen(false)} />
          <div className="bg-white w-full max-w-lg rounded-card shadow-2xl relative z-10 overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-neutral-dim flex items-center justify-between bg-neutral-light/50">
               <h3 className="text-md font-bold text-dark uppercase tracking-widest">Bestand Toevoegen</h3>
               <button onClick={() => setIsModalOpen(false)} className="p-2 text-dark/40 hover:text-dark">
                  <X size={24} />
               </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="group border-2 border-dashed border-neutral-dim rounded-xl p-8 text-center hover:border-primary hover:bg-primary-fade transition-all cursor-pointer"
              >
                <input type="file" ref={fileInputRef} className="hidden" onChange={handleFileChange} />
                <div className="w-14 h-14 bg-neutral-light rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-all shadow-sm">
                  <Upload size={24} className="text-dark/20 group-hover:text-primary" />
                </div>
                {formData.file ? (
                  <p className="text-sm font-bold text-dark truncate">{formData.file.name}</p>
                ) : (
                  <p className="text-[11px] text-dark/40 font-bold uppercase tracking-widest">Klik of sleep een bestand hierheen</p>
                )}
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-dark/40 uppercase tracking-widest ml-1">Document Titel</label>
                  <input required className="w-full py-3 px-5 bg-neutral-light border border-neutral-dim rounded-lg font-medium text-dark text-sm outline-none focus:ring-2 focus:ring-primary/10 transition-all" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="Bijv. Marketing Strategie 2024" />
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-dark/40 uppercase tracking-widest ml-1">Periode</label>
                    <input required placeholder="2024" className="w-full py-3 px-5 bg-neutral-light border border-neutral-dim rounded-lg font-medium text-dark text-sm outline-none" value={formData.period} onChange={e => setFormData({...formData, period: e.target.value})} />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-dark/40 uppercase tracking-widest ml-1">Categorie</label>
                    <select className="w-full py-3 px-5 bg-neutral-light border border-neutral-dim rounded-lg font-medium text-dark text-sm outline-none cursor-pointer" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value as any})}>
                      <option value="social">Social Media</option>
                      <option value="web">Website / SEO</option>
                      <option value="mail">E-mail</option>
                    </select>
                  </div>
                </div>
              </div>

              <button type="submit" className="w-full py-4 bg-primary text-white rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-primary-hover transition-all shadow-lg mt-2">
                Opslaan in Archief
              </button>
            </form>
          </div>
        </div>
      )}

      {previewReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-12">
           <div className="absolute inset-0 bg-dark/40 backdrop-blur-md animate-in fade-in duration-300" onClick={() => setPreviewReport(null)} />
           <div className="bg-white w-full max-w-4xl max-h-[85vh] rounded-card shadow-2xl relative z-10 flex flex-col overflow-hidden animate-in zoom-in-95 duration-300">
              <div className="p-8 border-b border-neutral-dim flex items-center justify-between bg-neutral-light/50">
                 <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-white shadow-sm flex items-center justify-center text-primary-hover border border-neutral-dim">
                       <FileText size={24} />
                    </div>
                    <div>
                       <h3 className="text-md font-bold text-dark uppercase tracking-widest">{previewReport.title}</h3>
                       <p className="text-[10px] font-medium text-dark/30 uppercase tracking-widest">Inhoud van het bestand</p>
                    </div>
                 </div>
                 <button onClick={() => setPreviewReport(null)} className="p-3 text-dark/40 hover:text-dark hover:bg-neutral-light rounded-xl transition-all">
                    <X size={24} />
                 </button>
              </div>
              <div className="flex-1 overflow-y-auto p-12 bg-neutral-light/20 custom-scrollbar">
                 <div className="bg-white rounded-xl p-10 border border-neutral-dim shadow-inner">
                    <pre className="text-sm text-dark/80 font-medium leading-relaxed whitespace-pre-wrap font-sans">{previewReport.textContent}</pre>
                 </div>
              </div>
              <div className="p-6 border-t border-neutral-dim bg-neutral-light/50 flex justify-center">
                 <button onClick={() => setPreviewReport(null)} className="px-12 py-3 bg-dark text-white rounded-lg font-bold text-[11px] uppercase tracking-widest hover:bg-black transition-all">Venster Sluiten</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
};

export default ReportsList;
