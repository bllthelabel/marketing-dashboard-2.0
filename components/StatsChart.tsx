
import React, { useMemo } from 'react';
import { 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar
} from 'recharts';

interface StatsChartProps {
  data: any[];
  primaryColor: string;
  chartType?: 'area' | 'bar';
  dataKey?: string; // Specific metric to show
}

const StatsChart: React.FC<StatsChartProps> = ({ 
  data, 
  primaryColor, 
  chartType = 'area',
  dataKey
}) => {
  if (!data || data.length === 0) return null;

  // Identify numeric keys for the chart if not specified
  const excludeKeys = ['Datum', 'date', 'Date', 'datum', 'ID', 'id', 'Bedrijf', 'Area', 'Focus', 'Taak', 'KPI', 'Status', 'Tijd', 'Notities', 'label', 'channel', 'Period', 'Periode', 'Dag', 'Day', 'Maand', 'Month', 'Website', 'URL'];
  
  const availableKeys = useMemo(() => {
    return Object.keys(data[0]).filter(k => 
      !excludeKeys.includes(k) && typeof data[0][k] === 'number'
    );
  }, [data]);

  // Keys to actually render
  const renderKeys = dataKey ? [dataKey] : availableKeys.slice(0, 5);

  // Determine the best X-axis key
  const xAxisKey = useMemo(() => {
    const dateKeys = ['Datum', 'date', 'Date', 'datum', 'Dag', 'Day', 'Maand', 'Month', 'Periode', 'Period'];
    return Object.keys(data[0]).find(k => dateKeys.includes(k)) || Object.keys(data[0])[0];
  }, [data]);

  const colors = [primaryColor, '#3B82F6', '#6366F1', '#EC4899', '#F59E0B', '#8B5CF6'];

  const formatXAxis = (tick: any) => {
    if (typeof tick === 'string' && tick.includes('T')) {
      const d = new Date(tick);
      if (!isNaN(d.getTime())) return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short' });
    }
    // If it looks like a date string but not ISO
    if (typeof tick === 'string' && tick.match(/^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}$/)) {
        return tick;
    }
    return String(tick);
  };

  const formatYAxis = (val: number) => {
    if (val >= 1000000) return `${(val/1000000).toFixed(1)}M`;
    if (val >= 1000) return `${(val/1000).toFixed(1)}k`;
    return val.toString();
  };

  const renderAreaChart = () => (
    <AreaChart data={data} margin={{ top: 20, right: 30, left: 10, bottom: 0 }}>
      <defs>
        {renderKeys.map((key, index) => (
          <linearGradient key={`grad-${key}`} id={`color-${key}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={colors[index % colors.length]} stopOpacity={0.25}/>
            <stop offset="95%" stopColor={colors[index % colors.length]} stopOpacity={0}/>
          </linearGradient>
        ))}
      </defs>
      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
      <XAxis 
        dataKey={xAxisKey} 
        axisLine={false} 
        tickLine={false} 
        tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
        dy={15}
        minTickGap={30}
        tickFormatter={formatXAxis}
      />
      <YAxis 
        axisLine={false} 
        tickLine={false} 
        tick={{ fontSize: 10, fill: '#94a3b8', fontWeight: 600 }}
        dx={-10}
        tickFormatter={formatYAxis}
        width={40}
      />
      <Tooltip 
        contentStyle={{ 
          borderRadius: '24px', 
          border: 'none', 
          boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)',
          fontSize: '12px',
          fontWeight: '800',
          padding: '20px',
          backgroundColor: '#fff'
        }}
        itemStyle={{ padding: '2px 0' }}
        cursor={{ stroke: '#e2e8f0', strokeWidth: 2 }}
        formatter={(value: any) => [typeof value === 'number' ? value.toLocaleString('nl-NL') : String(value)]}
        labelFormatter={formatXAxis}
      />
      <Legend 
        verticalAlign="top" 
        align="right" 
        iconType="circle"
        wrapperStyle={{ 
          fontSize: '10px', 
          fontWeight: '900', 
          textTransform: 'uppercase', 
          letterSpacing: '0.1em', 
          paddingBottom: '40px', 
          color: '#64748b' 
        }}
      />
      {renderKeys.map((key, index) => (
        <Area
          key={key}
          type="monotone"
          dataKey={key}
          stroke={colors[index % colors.length]}
          strokeWidth={4}
          fillOpacity={1}
          fill={`url(#color-${key})`}
          animationDuration={1500}
          activeDot={{ r: 6, strokeWidth: 0, fill: colors[index % colors.length] }}
        />
      ))}
    </AreaChart>
  );

  return (
    <div className="w-full h-[450px] animate-in fade-in zoom-in-95 duration-500">
      <ResponsiveContainer width="100%" height="100%">
        {renderAreaChart()}
      </ResponsiveContainer>
    </div>
  );
};

export default StatsChart;
