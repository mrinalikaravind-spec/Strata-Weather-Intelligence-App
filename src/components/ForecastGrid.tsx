import { Droplets } from 'lucide-react';
import { ForecastDay, TemperatureUnit } from '../types/weather';
import { formatTempNumber, getWmoWeatherInfo } from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface ForecastGridProps {
  days: ForecastDay[];
  unit: TemperatureUnit;
  selectedDayIndex: number;
  onSelectDay: (index: number) => void;
}

export function ForecastGrid({
  days,
  unit,
  selectedDayIndex,
  onSelectDay,
}: ForecastGridProps) {
  const weekMin = Math.min(...days.map((d) => d.tempMinC));
  const weekMax = Math.max(...days.map((d) => d.tempMaxC));
  const weekSpan = Math.max(weekMax - weekMin, 1);

  return (
    <section id="seven-day-forecast" aria-labelledby="forecast-grid-heading">
      <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-2 mb-4">
        <h2
          id="forecast-grid-heading"
          className="font-display text-lg font-semibold text-slate-900"
        >
          7-Day Forecast
        </h2>
        <p className="text-xs text-slate-500">
          Select any day to inspect daily planning guidance
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 xl:grid-cols-7 gap-3">
        {days.map((day, index) => {
          const wmo = getWmoWeatherInfo(day.weatherCode);
          const isSelected = index === selectedDayIndex;

          const leftPct = ((day.tempMinC - weekMin) / weekSpan) * 100;
          const widthPct = Math.max(((day.tempMaxC - day.tempMinC) / weekSpan) * 100, 10);

          return (
            <button
              key={day.date}
              type="button"
              onClick={() => onSelectDay(index)}
              aria-pressed={isSelected}
              className={`text-left rounded-xl border p-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 flex flex-col justify-between gap-4 ${
                isSelected
                  ? 'bg-white border-blue-600 ring-1 ring-blue-600'
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-display text-sm font-semibold text-slate-900">
                    {day.dayShort}
                  </span>
                  <span className="font-mono text-xs text-slate-500">
                    {day.dateLabel}
                  </span>
                </div>

                <div className="mt-3 flex items-center gap-2.5">
                  <WeatherIcon code={day.weatherCode} size={24} />
                  <span className="text-xs font-medium text-slate-700 leading-snug line-clamp-2">
                    {wmo.shortLabel}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5 pt-2 border-t border-slate-100">
                <div className="flex items-center justify-between text-xs font-mono text-slate-500 tabular-nums">
                  <span className="inline-flex items-center gap-1">
                    <Droplets size={12} className="text-sky-600" aria-hidden="true" />
                    <span>{day.precipProbabilityMax}%</span>
                  </span>
                  <span className="text-slate-400">precip</span>
                </div>

                {/* Proportional thermal span bar */}
                <div
                  className="relative h-1.5 w-full bg-slate-100 rounded-full overflow-hidden"
                  aria-hidden="true"
                >
                  <div
                    className="absolute top-0 bottom-0 rounded-full bg-gradient-to-r from-sky-500 to-amber-500"
                    style={{
                      left: `${leftPct}%`,
                      width: `${Math.min(widthPct, 100 - leftPct)}%`,
                    }}
                  />
                </div>

                <div className="flex items-baseline justify-between font-mono tabular-nums">
                  <span className="text-xs text-slate-500">
                    {formatTempNumber(day.tempMinC, unit)}
                  </span>
                  <span className="text-sm font-semibold text-slate-900">
                    {formatTempNumber(day.tempMaxC, unit)}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
