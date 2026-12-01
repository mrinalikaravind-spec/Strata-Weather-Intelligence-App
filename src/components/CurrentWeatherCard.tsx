import { Droplets, Thermometer, Wind } from 'lucide-react';
import {
  ForecastDay,
  GeocodingResult,
  TemperatureUnit,
  WeatherForecastResponse,
} from '../types/weather';
import {
  formatCoordinates,
  formatTemp,
  formatTempNumber,
  formatWindSpeed,
  getWmoWeatherInfo,
} from '../utils/weatherCodes';
import { WeatherIcon } from './WeatherIcon';

interface CurrentWeatherCardProps {
  location: GeocodingResult;
  forecast: WeatherForecastResponse;
  todayForecast?: ForecastDay;
  unit: TemperatureUnit;
}

export function CurrentWeatherCard({
  location,
  forecast,
  todayForecast,
  unit,
}: CurrentWeatherCardProps) {
  const { current, timezone, timezone_abbreviation } = forecast;
  const wmo = getWmoWeatherInfo(current.weather_code);
  const wind = formatWindSpeed(current.wind_speed_10m, unit);

  const regionParts = [location.admin1, location.country].filter(Boolean);
  const locationSubtitle = regionParts.join(', ');

  const observedTime = current.time.includes('T')
    ? current.time.split('T')[1]
    : current.time;

  return (
    <section
      id="current-conditions"
      aria-labelledby="current-city-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-8">
        {/* Location & Primary Temperature Display */}
        <div className="space-y-3">
          <div>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500">
              <span>{formatCoordinates(forecast.latitude, forecast.longitude)}</span>
              <span aria-hidden="true">·</span>
              <span>
                {timezone} ({timezone_abbreviation})
              </span>
              <span aria-hidden="true">·</span>
              <span>Observed {observedTime}</span>
            </div>

            <h1
              id="current-city-heading"
              className="mt-2 font-display text-3xl sm:text-4xl font-bold tracking-tight text-slate-900"
            >
              {location.name}
            </h1>
            {locationSubtitle && (
              <p className="mt-0.5 text-base text-slate-600">{locationSubtitle}</p>
            )}
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-5">
            <div className="flex items-baseline gap-2">
              <span className="font-display text-6xl sm:text-7xl font-bold tracking-tight text-slate-900 tabular-nums">
                {formatTempNumber(current.temperature_2m, unit, 0)}
              </span>
              <span className="font-mono text-xl font-medium text-slate-400">
                °{unit}
              </span>
            </div>

            <div className="flex items-center gap-3 pl-5 border-l border-slate-200">
              <WeatherIcon code={current.weather_code} size={36} />
              <div>
                <p className="text-lg font-semibold text-slate-900 leading-tight">
                  {wmo.description}
                </p>
                {todayForecast && (
                  <p className="mt-1 text-xs font-mono text-slate-500 tabular-nums">
                    High {formatTemp(todayForecast.tempMaxC, unit)}
                    <span className="mx-1.5" aria-hidden="true">·</span>
                    Low {formatTemp(todayForecast.tempMinC, unit)}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Clean Divided Telemetry Strip (Single-Elevation, Zero Nested Boxes) */}
        <dl className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-2 xl:grid-cols-4 gap-y-6 gap-x-8 pt-6 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-200 lg:pl-8 shrink-0">
          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Thermometer size={14} className="text-slate-400" aria-hidden="true" />
              <span>Feels Like</span>
            </dt>
            <dd className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {formatTemp(current.apparent_temperature, unit, 1)}
            </dd>
          </div>

          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Droplets size={14} className="text-slate-400" aria-hidden="true" />
              <span>Humidity</span>
            </dt>
            <dd className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {current.relative_humidity_2m}
              <span className="text-sm font-normal text-slate-500 ml-0.5">%</span>
            </dd>
          </div>

          <div>
            <dt className="flex items-center gap-1.5 text-xs font-medium text-slate-500">
              <Wind size={14} className="text-slate-400" aria-hidden="true" />
              <span>Wind Speed</span>
            </dt>
            <dd className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {wind.value}
              <span className="text-xs font-normal text-slate-500 ml-1">
                {wind.unitLabel}
              </span>
            </dd>
          </div>

          <div>
            <dt className="text-xs font-medium text-slate-500">
              Today Precip Risk
            </dt>
            <dd className="mt-1.5 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
              {todayForecast ? todayForecast.precipProbabilityMax : 0}
              <span className="text-sm font-normal text-slate-500 ml-0.5">%</span>
            </dd>
          </div>
        </dl>
      </div>
    </section>
  );
}
