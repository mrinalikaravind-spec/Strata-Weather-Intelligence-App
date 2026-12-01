import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ForecastDay, TemperatureUnit } from '../types/weather';
import { convertTemp } from '../utils/weatherCodes';

interface TemperatureTrendChartProps {
  days: ForecastDay[];
  unit: TemperatureUnit;
}

interface ChartDatum {
  name: string;
  fullLabel: string;
  maxTemp: number;
  minTemp: number;
  precipProb: number;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: ChartDatum;
  }>;
  unit: TemperatureUnit;
}

function CustomChartTooltip({ active, payload, unit }: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  const point = payload[0].payload;
  const spread = (point.maxTemp - point.minTemp).toFixed(1);

  return (
    <div className="bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 shadow-sm text-xs">
      <p className="font-display font-semibold text-slate-900 mb-1.5">
        {point.fullLabel}
      </p>
      <div className="space-y-1 font-mono tabular-nums">
        <div className="flex items-center justify-between gap-5">
          <span className="text-amber-700 font-medium">High</span>
          <span className="text-slate-900 font-semibold">
            {point.maxTemp.toFixed(1)}°{unit}
          </span>
        </div>
        <div className="flex items-center justify-between gap-5">
          <span className="text-sky-700 font-medium">Low</span>
          <span className="text-slate-900 font-semibold">
            {point.minTemp.toFixed(1)}°{unit}
          </span>
        </div>
        <div className="pt-1 mt-1 border-t border-slate-100 flex items-center justify-between gap-5 text-slate-500">
          <span>Spread / Precip</span>
          <span>
            {spread}°{unit} · {point.precipProb}%
          </span>
        </div>
      </div>
    </div>
  );
}

export function TemperatureTrendChart({ days, unit }: TemperatureTrendChartProps) {
  const chartData: ChartDatum[] = days.map((day) => ({
    name: `${day.dayShort} ${day.dateLabel.split(' ')[1]}`,
    fullLabel: `${day.dayFull}, ${day.dateLabel}`,
    maxTemp: Number(convertTemp(day.tempMaxC, unit).toFixed(1)),
    minTemp: Number(convertTemp(day.tempMinC, unit).toFixed(1)),
    precipProb: day.precipProbabilityMax,
  }));

  const allValues = chartData.flatMap((d) => [d.maxTemp, d.minTemp]);
  const minBound = Math.floor(Math.min(...allValues) - 3);
  const maxBound = Math.ceil(Math.max(...allValues) + 3);

  return (
    <section
      id="temperature-trend"
      aria-labelledby="trend-chart-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-6">
        <div>
          <h2
            id="trend-chart-heading"
            className="font-display text-lg font-semibold text-slate-900"
          >
            7-Day Temperature Trend
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Daily maximum and minimum temperature trajectory across the forecast window.
          </p>
        </div>

        <div className="flex items-center gap-5 text-xs font-medium text-slate-600 shrink-0">
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-0.5 bg-amber-600 inline-block" aria-hidden="true" />
            <span>Max Temp (°{unit})</span>
          </span>
          <span className="inline-flex items-center gap-2">
            <span className="w-3 h-0.5 bg-sky-600 inline-block" aria-hidden="true" />
            <span>Min Temp (°{unit})</span>
          </span>
        </div>
      </div>

      <div className="w-full h-72">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={chartData}
            margin={{ top: 10, right: 12, left: -12, bottom: 0 }}
          >
            <defs>
              <linearGradient id="maxTempFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#d97706" stopOpacity={0.14} />
                <stop offset="95%" stopColor="#d97706" stopOpacity={0.01} />
              </linearGradient>
              <linearGradient id="minTempFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#0284c7" stopOpacity={0.14} />
                <stop offset="95%" stopColor="#0284c7" stopOpacity={0.01} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
            <XAxis
              dataKey="name"
              tick={{ fill: '#64748b', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}
              tickLine={false}
              axisLine={{ stroke: '#e2e8f0' }}
              dy={8}
            />
            <YAxis
              domain={[minBound, maxBound]}
              tick={{ fill: '#64748b', fontSize: 12, fontFamily: 'JetBrains Mono, monospace' }}
              tickLine={false}
              axisLine={false}
              tickFormatter={(val: number) => `${val}°`}
            />
            <Tooltip
              content={<CustomChartTooltip unit={unit} />}
              cursor={{ stroke: '#94a3b8', strokeWidth: 1, strokeDasharray: '3 3' }}
            />
            <Area
              type="monotone"
              dataKey="maxTemp"
              name="Max Temp"
              stroke="#d97706"
              strokeWidth={2.25}
              fill="url(#maxTempFill)"
              activeDot={{ r: 5, fill: '#d97706', stroke: '#ffffff', strokeWidth: 2 }}
            />
            <Area
              type="monotone"
              dataKey="minTemp"
              name="Min Temp"
              stroke="#0284c7"
              strokeWidth={2.25}
              fill="url(#minTempFill)"
              activeDot={{ r: 5, fill: '#0284c7', stroke: '#ffffff', strokeWidth: 2 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
