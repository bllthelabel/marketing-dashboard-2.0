
import React, { useState, useMemo, useEffect } from 'react';
import Papa from 'papaparse';
import { VentureState, Report, ChannelConfig } from '../types';
import StatsChart from './StatsChart';
import { 
  BarChart3, 
  TrendingUp, 
  Database, 
  Sparkles, 
  FileText, 
  AlertCircle,
  Filter,
  ArrowRight,
  Settings as SettingsIcon,
  Layout
} from 'lucide-react';

interface ReportingDashboardProps {
  data: VentureState;
  onImportData?: (metrics: any[]) => void;
  onAnalyzeWithAI?: (reportData: any) => void;
  canManage: boolean;
}

const ReportingDashboard: React.FC<ReportingDashboardProps> = ({ 
  data, 
  onAnalyzeWithAI,
  canManage 
}) => {
  const reportingSources = useMemo(() => {
    return data.reports.filter(r => 
      (r.fileType === 'csv' || r.fileType === 'json') && 
      r.isReportingSource && 
      r.textContent
    );
  }, [data.reports]);

  const [selectedReportId, setSelectedReportId] = useState<string | null>(null);
  const [showRawData, setShowRawData] = useState(false);
  const [activeMetric, setActiveMetric] = useState<string | null>(null);

  // Auto-select first source if none selected
  useEffect(() => {
    if (!selectedReportId && reportingSources.length > 0) {
      setSelectedReportId(reportingSources[0].id);
    }
  }, [reportingSources, selectedReportId]);

  const activeReport = useMemo(() => {
    return reportingSources.find(r => r.id === selectedReportId) || (reportingSources.length > 0 ? reportingSources[0] : null);
  }, [reportingSources, selectedReportId]);

  // Retrieve channel specific config
  const channelConfig = useMemo(() => {
    if (!activeReport?.channel || !data.venture.channelConfigs) return null;
    return data.venture.channelConfigs[activeReport.channel] || null;
  }, [activeReport, data.venture.channelConfigs]);

  // Parse Template Instructions
  const templateInstructions = useMemo(() => {
    if (!channelConfig?.reportTemplate) return null;
    try {
      return JSON.parse(channelConfig.reportTemplate);
    } catch (e) {
      console.warn("Invalid JSON in channel template:", e);
      return null;
    }
  }, [channelConfig]);

  const parsedData = useMemo(() => {
    if (!activeReport?.textContent) return null;
    
    try {
      if (activeReport.fileType === 'json') {
        const json = JSON.parse(activeReport.textContent);
        if (templateInstructions?.dataPath && json[templateInstructions.dataPath]) {
          return json[templateInstructions.dataPath];
        }
        if (Array.isArray(json)) return json;
        if (json.data && Array.isArray(json.data)) return json.data;
        return [json];
      }

      const result = Papa.parse(activeReport.textContent.trim(), { 
        header: true, 
        skipEmptyLines: true,
        transform: (value) => {
          if (typeof value !== 'string') return value;
          const cleaned = value.trim();
          if (!cleaned) return null;
          if (/^-?\d+(\.\d+)*(,\d+)?$/.test(cleaned)) {
             return parseFloat(cleaned.replace(/\./g, '').replace(',', '.'));
          }
          if (/^-?\d+(\.\d+)?$/.test(cleaned)) return parseFloat(cleaned);
          return cleaned;
        }
      });

      let results = result.data.filter((row: any) => Object.values(row).some(v => v !== null));

      const dateKeys = ['Datum', 'date', 'Date', 'datum', 'Period', 'Periode', 'Dag', 'Day', 'Maand', 'Month'];
      const dateKey = Object.keys(results[0] || {}).find(k => dateKeys.includes(k));

      if (dateKey) {
        results.sort((a: any, b: any) => {
          const dateA = new Date(a[dateKey]).getTime();
          const dateB = new Date(b[dateKey]).getTime();
          return (isNaN(dateA) || isNaN(dateB)) ? 0 : dateA - dateB;
        });
      }

      return results;
    } catch (err) {
      console.error("Error parsing report data:", err);
      return null;
    }
  }, [activeReport, templateInstructions]);

  const availableMetrics = useMemo(() => {
    if (!parsedData || parsedData.length === 0) return [];
    const firstRow = parsedData[0];
    
    if (templateInstructions?.kpis) {
      return templateInstructions.kpis.filter((k: string) => k in firstRow);
    }

    const exclude = ['ID', 'id', 'Datum', 'date', 'Date', 'datum', 'Period', 'Periode', 'Dag', 'Day', 'Maand', 'Month', 'Website', 'URL'];
    return Object.keys(firstRow).filter(k => typeof firstRow[k] === 'number' && !exclude.includes(k));
  }, [parsedData, templateInstructions]);

  useEffect(() => {
    if (availableMetrics.length > 0 && !availableMetrics.includes(activeMetric || '')) {
      setActiveMetric(availableMetrics[0]);
    }
  }, [availableMetrics]);

  const renderValue = (val: any) => {
    if (val === null || val === undefined) return '-';
    if (typeof val === 'number') return val.toLocaleString('nl-NL', { maximumFractionDigits: 2 });
    return String(val);
  };

  const kpis = useMemo(() => {
    if (!parsedData || parsedData.length === 0) return [];
    const latest = parsedData[parsedData.length - 1];
    return availableMetrics.map(key => ({
      key,
      value: latest[key],
      label: templateInstructions?.labels?.[key] || key.replace(/_/g, ' ')
    }));
  }, [parsedData, availableMetrics, templateInstructions]);

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      <div className="bg-white p-10 rounded-[48px] border border-slate-100 shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse" />
             <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Multi-Channel Reporting Engine</span>
          </div>
          <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Rapportage Hub</h2>
          <p className="text-slate-500 font-medium italic text-sm">Dynamische inzichten op basis van kanaal-configuratie.</p>
        </div>

        <div className="flex bg-slate-50 p-1.5 rounded-[28px] border border-slate-100 shadow-inner max-w-md overflow-x-auto scrollbar-hide">
          {reportingSources.map(r => (
            <button
              key={r.id}
              onClick={() => { setSelectedReportId(r.id); setActiveMetric(null); }}
              className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shrink-0 whitespace-nowrap ${
                activeReport?.id === r.id ? 'bg-white text-slate-900 shadow-md border border-slate-100' : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              {r.period} {r.channel ? `| ${r.channel}` : ''}
            </button>
          ))}
          {reportingSources.length === 0 && (
             <span className="px-6 py-3 text-[10px] font-black text-slate-300 uppercase italic">Geen bronnen</span>
          )}
        </div>
      </div>

      {!activeReport ? (
        <div className="py-40 text-center bg-white rounded-[64px] border border-slate-100 border-dashed">
          <BarChart3 size={40} className="text-slate-200 mx-auto mb-8" />
          <h3 className="font-black uppercase tracking-widest text-xl mb-4 text-slate-400">Geen Data Gevonden</h3>
          <p className="text-sm text-slate-400 italic max-w-sm mx-auto">
             Ga naar "Documenten", upload een CSV/JSON en vink "Gebruiken voor Rapportage" aan.
          </p>
        </div>
      ) : (
        <div className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="bg-slate-900 p-8 rounded-[40px] text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl shadow-slate-200">
             <div className="flex items-center gap-6">
                <div className="p-4 bg-white/10 rounded-2xl text-indigo-400">
                  {templateInstructions ? <SettingsIcon size={24} /> : <FileText size={24} />}
                </div>
                <div>
                   <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                     {templateInstructions ? 'Kanaal-Template Actief' : 'Generiek Bestand'}
                   </p>
                   <h4 className="text-xl font-black tracking-tighter uppercase">{activeReport.title}</h4>
                </div>
             </div>
             {activeReport.channel && (
               <div className="px-6 py-3 bg-indigo-500 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest">
                 {activeReport.channel} Focus
               </div>
             )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {kpis.slice(0, 8).map((kpi) => (
              <button 
                key={kpi.key}
                onClick={() => setActiveMetric(kpi.key)}
                className={`bg-white p-8 rounded-[40px] border text-left transition-all group relative overflow-hidden ${
                  activeMetric === kpi.key ? 'border-indigo-500 ring-4 ring-indigo-50 shadow-xl scale-[1.02]' : 'border-slate-100 hover:border-slate-300'
                }`}
              >
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-3 flex items-center justify-between group-hover:text-indigo-600 transition-colors">
                   {kpi.label}
                   {activeMetric === kpi.key ? <Filter size={12} className="text-indigo-500" /> : <TrendingUp size={12} className="opacity-0 group-hover:opacity-40" />}
                </p>
                <div className="text-3xl font-black text-slate-900 tracking-tight">{renderValue(kpi.value)}</div>
              </button>
            ))}
          </div>

          <div className="bg-white p-10 rounded-[48px] border border-slate-100 shadow-sm overflow-hidden">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-12">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-slate-50 flex items-center justify-center text-slate-400">
                    <Layout size={28} />
                  </div>
                  <div>
                    <h4 className="text-2xl font-black text-slate-900 uppercase tracking-tighter">
                      {activeMetric ? `${kpis.find(k => k.key === activeMetric)?.label || activeMetric} Trend` : 'Performance Analytics'}
                    </h4>
                  </div>
                </div>
                
                {templateInstructions?.advice && (
                  <div className="p-4 bg-indigo-50 rounded-2xl border border-indigo-100 max-w-sm">
                    <p className="text-[10px] font-black text-indigo-700 uppercase mb-1">Kanaal Instructie</p>
                    <p className="text-[11px] font-bold text-indigo-600 italic">"{templateInstructions.advice}"</p>
                  </div>
                )}
             </div>

             {parsedData && parsedData.length > 0 ? (
               <StatsChart 
                 data={parsedData} 
                 primaryColor={data.venture.primary_color} 
                 dataKey={activeMetric || undefined}
               />
             ) : (
               <div className="h-[400px] flex items-center justify-center text-slate-300 font-bold uppercase tracking-widest italic border-2 border-dashed border-slate-50 rounded-[32px]">
                 Data wordt geladen...
               </div>
             )}
          </div>

          <div className="flex flex-col md:flex-row gap-6 justify-between items-center bg-slate-50 p-6 rounded-[32px] border border-slate-100">
            <button onClick={() => setShowRawData(!showRawData)} className="flex items-center gap-3 px-6 py-4 bg-white border border-slate-200 text-slate-500 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm">
              <Database size={16} /> {showRawData ? "Verberg Bron" : "Bekijk Bron"}
            </button>
            
            <button onClick={() => onAnalyzeWithAI?.(parsedData)} className="flex items-center gap-3 px-10 py-5 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-2xl shadow-indigo-500/10 group">
               <Sparkles size={18} className="text-indigo-400 group-hover:animate-pulse" /> Start AI Rapportage
            </button>
          </div>

          {showRawData && parsedData && (
            <div className="bg-white rounded-[40px] border border-slate-100 shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-500">
               <div className="overflow-x-auto custom-scrollbar max-h-[500px]">
                  <table className="w-full text-left">
                     <thead>
                        <tr className="bg-slate-50/30 border-b border-slate-100">
                           {Object.keys(parsedData[0] || {}).map(k => (
                              <th key={k} className="px-6 py-5 text-[10px] font-black text-slate-500 uppercase tracking-widest whitespace-nowrap">{k}</th>
                           ))}
                        </tr>
                     </thead>
                     <tbody className="divide-y divide-slate-50">
                        {parsedData.map((row, i) => (
                           <tr key={i} className="hover:bg-slate-50 transition-colors">
                              {Object.values(row).map((v: any, j) => (
                                 <td key={j} className="px-6 py-4 text-xs font-bold text-slate-600 whitespace-nowrap">{renderValue(v)}</td>
                              ))}
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ReportingDashboard;
