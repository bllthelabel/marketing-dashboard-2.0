
import React, { useMemo } from 'react';
import { 
  ScatterChart, 
  Scatter, 
  XAxis, 
  YAxis, 
  ZAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  ReferenceLine,
  Label
} from 'recharts';
import { 
  Download, 
  FileJson, 
  TrendingUp, 
  Zap, 
  MousePointer2, 
  Bookmark, 
  AlertTriangle, 
  Star, 
  Share2, 
  Table as TableIcon,
  Info
} from 'lucide-react';
import { PinterestPinData } from '../types';
import Papa from 'papaparse';

interface PinterestDashboardProps {
  data: PinterestPinData[];
  period: string;
  onReset: () => void;
  onAnalyzeWithAI?: (data: any) => void;
}

const PinterestDashboard: React.FC<PinterestDashboardProps> = ({ data, period, onReset, onAnalyzeWithAI }) => {
  const totals = useMemo(() => {
    return data.reduce((acc, curr) => ({
      impressions: acc.impressions + curr.impressions,
      saves: acc.saves + curr.saves,
      clicks: acc.clicks + curr.clicks
    }), { impressions: 0, saves: 0, clicks: 0 });
  }, [data]);

  const avgCtr = totals.impressions > 0 ? (totals.clicks / totals.impressions) * 100 : 0;
  const avgSaves = data.length > 0 ? totals.saves / data.length : 0;
  const avgClicks = data.length > 0 ? totals.clicks / data.length : 0;

  const exportJSON = () => {
    const exportData = {
      meta: {
        platform: 'Pinterest',
        period,
        exportDate: new Date().toISOString(),
        totals: { ...totals, avgCtr: avgCtr.toFixed(2) + '%' }
      },
      data
    };
    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Pinterest_Analytics_${period.replace(/\s/g, '_')}.json`;
    a.click();
  };

  const exportCSV = () => {
    const csv = Papa.unparse(data);
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Pinterest_Analysis_${period.replace(/\s/g, '_')}.csv`;
    a.click();
  };

  const CustomTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const pin = payload[0].payload;
      return (
        <div className="bg-white p-5 rounded-2xl shadow-2xl border border-slate-100 max-w-xs animate-in fade-in zoom-in-95 duration-200">
          <p className="text-xs font-black text-slate-900 uppercase tracking-tighter mb-2 leading-tight">{pin.title}</p>
          <div className="space-y-1 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
            <div className="flex justify-between"><span>Impressies:</span> <span className="text-slate-900">{pin.impressions.toLocaleString()}</span></div>
            <div className="flex justify-between"><span>Saves:</span> <span className="text-slate-900">{pin.saves}</span></div>
            <div className="flex justify-between"><span>Kliks:</span> <span className="text-slate-900">{pin.clicks}</span></div>
            <div className="flex justify-between"><span>CTR:</span> <span className="text-slate-900">{pin.ctr.toFixed(2)}%</span></div>
          </div>
          <div className="mt-3 pt-3 border-t border-slate-50">
             <span className="text-[10px] font-black text-indigo-600 uppercase">{pin.advice}</span>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-10 animate-in fade-in duration-700">
      {/* Header with Branding */}
      <div className="bg-white p-10 rounded-[48px] border border-slate-100 shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-8">
         <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-[#E60023] rounded-[24px] flex items-center justify-center text-white shadow-xl shadow-red-200">
               <Share2 size={32} />
            </div>
            <div>
               <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#E60023]">Pinterest Analytics</span>
                  <span className="text-slate-300">•</span>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Stuur-Dashboard</span>
               </div>
               <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">{period}</h2>
            </div>
         </div>

         <div className="flex flex-wrap items-center gap-3">
            <button onClick={onReset} className="px-6 py-4 bg-slate-50 text-slate-400 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 hover:text-slate-900 transition-all">Nieuw Bestand</button>
            <button onClick={exportCSV} className="px-6 py-4 bg-white border border-slate-200 text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2"><Download size={14}/> Export CSV</button>
            <button onClick={exportJSON} className="px-6 py-4 bg-white border border-slate-200 text-slate-900 rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-50 transition-all shadow-sm flex items-center gap-2"><FileJson size={14}/> Export JSON</button>
            <button 
              onClick={() => onAnalyzeWithAI?.(data)}
              className="px-8 py-4 bg-slate-900 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-800 transition-all shadow-xl shadow-slate-200 flex items-center gap-2"
            >
              <Zap size={14} className="text-amber-400" /> Vraag AI om Advies
            </button>
         </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Bereik', value: totals.impressions.toLocaleString(), sub: 'Impressies', icon: <TrendingUp size={24}/>, color: 'slate' },
          { label: 'Viraliteit', value: totals.saves.toLocaleString(), sub: 'Saves', icon: <Bookmark size={24}/>, color: 'red' },
          { label: 'Traffic', value: totals.clicks.toLocaleString(), sub: 'Uitgaande Kliks', icon: <MousePointer2 size={24}/>, color: 'blue' },
          { label: 'Gem. CTR', value: avgCtr.toFixed(2) + '%', sub: 'Target: >1.0%', icon: <Zap size={24}/>, color: avgCtr > 1.0 ? 'emerald' : 'amber' },
        ].map((kpi, i) => (
          <div key={i} className="bg-white p-8 rounded-[40px] border border-slate-100 shadow-sm group hover:shadow-xl hover:-translate-y-1 transition-all">
             <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${
                kpi.color === 'red' ? 'bg-red-50 text-[#E60023]' :
                kpi.color === 'blue' ? 'bg-blue-50 text-blue-500' :
                kpi.color === 'emerald' ? 'bg-emerald-50 text-emerald-500' :
                kpi.color === 'amber' ? 'bg-amber-50 text-amber-500' : 'bg-slate-50 text-slate-400'
             }`}>
                {kpi.icon}
             </div>
             <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{kpi.label}</p>
             <h3 className="text-3xl font-black text-slate-900">{kpi.value}</h3>
             <p className="text-[9px] font-bold text-slate-300 uppercase mt-2 tracking-widest">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* The Matrix (Bubble Chart) */}
        <div className="lg:col-span-8 bg-white p-10 rounded-[48px] border border-slate-100 shadow-sm overflow-hidden">
           <div className="flex items-center justify-between mb-10">
              <div className="flex items-center gap-4">
                 <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                    <TrendingUp size={24} />
                 </div>
                 <div>
                    <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">De Stuur-Matrix</h3>
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Saves vs Klikken (Grootte = Bereik)</p>
                 </div>
              </div>
              <div className="flex items-center gap-3">
                 <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl"><Info size={16} /></div>
                 <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest max-w-[140px] leading-tight">Gefilterd op items met >0 impressies</p>
              </div>
           </div>

           <div className="h-[500px] w-full">
             <ResponsiveContainer width="100%" height="100%">
               <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                 <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                 <XAxis 
                   type="number" 
                   dataKey="saves" 
                   name="Saves" 
                   axisLine={false} 
                   tickLine={false} 
                   tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}}
                 >
                    <Label value="VIRALITEIT (SAVES)" position="insideBottom" offset={-10} style={{fontSize: 9, fontWeight: 900, fill: '#94a3b8', letterSpacing: 1}} />
                 </XAxis>
                 <YAxis 
                   type="number" 
                   dataKey="clicks" 
                   name="Kliks" 
                   axisLine={false} 
                   tickLine={false} 
                   tick={{fontSize: 10, fontWeight: 700, fill: '#94a3b8'}}
                 >
                    <Label value="TRAFFIC (KLIKS)" angle={-90} position="insideLeft" offset={10} style={{fontSize: 9, fontWeight: 900, fill: '#94a3b8', letterSpacing: 1}} />
                 </YAxis>
                 <ZAxis type="number" dataKey="impressions" range={[100, 3000]} />
                 <Tooltip content={<CustomTooltip />} />
                 
                 {/* Average Reference Lines to Create Quadrants */}
                 <ReferenceLine x={avgSaves} stroke="#e2e8f0" strokeDasharray="5 5" />
                 <ReferenceLine y={avgClicks} stroke="#e2e8f0" strokeDasharray="5 5" />

                 <Scatter name="Pins" data={data}>
                   {data.map((entry, index) => (
                     <Cell 
                        key={`cell-${index}`} 
                        fill={entry.advice.includes('TOPPER') ? '#10B981' : entry.advice.includes('CHECK') ? '#EF4444' : entry.advice.includes('VIRAL') ? '#F59E0B' : '#6366F1'} 
                        fillOpacity={0.6}
                        strokeWidth={2}
                        stroke={entry.advice.includes('TOPPER') ? '#059669' : '#4F46E5'}
                     />
                   ))}
                 </Scatter>
               </ScatterChart>
             </ResponsiveContainer>
           </div>
        </div>

        {/* Action Table */}
        <div className="lg:col-span-4 bg-white p-10 rounded-[48px] border border-slate-100 shadow-sm flex flex-col">
           <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-400">
                 <TableIcon size={24} />
              </div>
              <h3 className="text-xl font-black text-slate-900 uppercase tracking-tighter">Content Advies</h3>
           </div>

           <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4 pr-2">
              {data.map((pin, i) => (
                <div key={i} className="p-6 bg-slate-50/50 rounded-3xl border border-slate-100 group hover:border-indigo-500 hover:bg-white transition-all">
                   <div className="flex items-center justify-between mb-2">
                      <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest ${
                         pin.advice.includes('TOPPER') ? 'bg-emerald-100 text-emerald-700' :
                         pin.advice.includes('CHECK') ? 'bg-red-100 text-red-700' :
                         pin.advice.includes('VIRAL') ? 'bg-amber-100 text-amber-700' : 'bg-slate-200 text-slate-500'
                      }`}>
                         {pin.advice.split(':')[0]}
                      </span>
                      <span className="text-[10px] font-black text-slate-300 uppercase">{pin.ctr.toFixed(1)}% CTR</span>
                   </div>
                   <h4 className="text-xs font-black text-slate-800 line-clamp-2 leading-tight mb-3">{pin.title}</h4>
                   <div className="flex items-center gap-4 pt-3 border-t border-slate-100/50">
                      <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400"><TrendingUp size={12}/> {pin.impressions.toLocaleString()}</div>
                      <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400"><Bookmark size={12}/> {pin.saves}</div>
                      <div className="flex items-center gap-1.5 text-[10px] font-black text-slate-400"><MousePointer2 size={12}/> {pin.clicks}</div>
                   </div>
                </div>
              ))}
           </div>
        </div>
      </div>

      {/* Privacy Notice */}
      <div className="p-6 bg-slate-900 rounded-[32px] text-center">
         <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center justify-center gap-3">
            <AlertTriangle size={14} className="text-amber-500" /> 
            Privacy First: Alle verwerking vindt lokaal in je browser plaats. Er wordt geen data geüpload naar externe servers.
         </p>
      </div>
    </div>
  );
};

export default PinterestDashboard;
