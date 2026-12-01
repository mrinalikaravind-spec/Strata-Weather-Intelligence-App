/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CurrentWeatherCard } from './components/CurrentWeatherCard';
import { ForecastGrid } from './components/ForecastGrid';
import { SearchHeader } from './components/SearchHeader';
import { SmartPlanningCard } from './components/SmartPlanningCard';
import { TemperatureTrendChart } from './components/TemperatureTrendChart';
import {
  fetchWeatherForecast,
  normalizeDailyForecast,
  searchCities,
  WeatherApiError,
} from './services/openMeteo';
import {
  GeocodingResult,
  TemperatureUnit,
  WeatherForecastResponse,
} from './types/weather';
import { buildForecastDayPlanning } from './utils/planning';

const DEFAULT_CITY = 'London';

export default function App() {
  const [query, setQuery] = useState<string>(DEFAULT_CITY);
  const [unit, setUnit] = useState<TemperatureUnit>('C');
  const [candidates, setCandidates] = useState<GeocodingResult[]>([]);
  const [activeCity, setActiveCity] = useState<GeocodingResult | null>(null);
  const [forecast, setForecast] = useState<WeatherForecastResponse | null>(null);
  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  const loadWeatherForCity = useCallback(async (city: GeocodingResult) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const weatherData = await fetchWeatherForecast(city.latitude, city.longitude);
      setActiveCity(city);
      setForecast(weatherData);
      setSelectedDayIndex(0);
    } catch (err) {
      if (err instanceof WeatherApiError) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('An unexpected network error occurred while loading weather data.');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const executeCitySearch = useCallback(
    async (searchText: string) => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const matches = await searchCities(searchText);
        setCandidates(matches);
        const primaryMatch = matches[0];
        const weatherData = await fetchWeatherForecast(
          primaryMatch.latitude,
          primaryMatch.longitude
        );
        setActiveCity(primaryMatch);
        setForecast(weatherData);
        setSelectedDayIndex(0);
      } catch (err) {
        if (err instanceof WeatherApiError) {
          setErrorMessage(err.message);
        } else {
          setErrorMessage('An unexpected error occurred while searching for this city.');
        }
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void executeCitySearch(DEFAULT_CITY);
  }, [executeCitySearch]);

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    void executeCitySearch(query);
  };

  const handleQuickCitySelect = (cityName: string) => {
    setQuery(cityName);
    void executeCitySearch(cityName);
  };

  const handleClearQuery = () => {
    setQuery('');
    searchInputRef.current?.focus();
  };

  const forecastDays = useMemo(() => {
    if (!forecast) {
      return [];
    }
    return normalizeDailyForecast(forecast);
  }, [forecast]);

  const activePlanning = useMemo(() => {
    if (!forecast || forecastDays.length === 0) {
      return null;
    }
    const day = forecastDays[selectedDayIndex] ?? forecastDays[0];
    const isToday = selectedDayIndex === 0;
    return buildForecastDayPlanning(
      day,
      forecast.current.wind_speed_10m,
      unit,
      isToday,
      forecast.current.temperature_2m,
      forecast.current.apparent_temperature
    );
  }, [forecast, forecastDays, selectedDayIndex, unit]);

  return (
    <div id="top" className="min-h-screen flex flex-col bg-[#f6f8fb] text-slate-900">
      <SearchHeader
        query={query}
        onQueryChange={setQuery}
        onSubmit={handleSearchSubmit}
        onClearQuery={handleClearQuery}
        onQuickCitySelect={handleQuickCitySelect}
        unit={unit}
        onUnitChange={setUnit}
        isLoading={isLoading}
        errorMessage={errorMessage}
        onDismissError={() => setErrorMessage(null)}
        candidates={candidates}
        activeCityId={activeCity?.id ?? null}
        onSelectCandidate={(city) => void loadWeatherForCity(city)}
        inputRef={searchInputRef}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {isLoading && !forecast ? (
          <div className="space-y-6" aria-busy="true" aria-label="Loading weather telemetry">
            <div className="h-52 bg-white border border-slate-200 rounded-xl p-8 flex flex-col justify-between">
              <div className="h-4 w-48 bg-slate-100 rounded" />
              <div className="h-12 w-36 bg-slate-100 rounded" />
              <div className="h-4 w-72 bg-slate-100 rounded" />
            </div>
            <div className="h-80 bg-white border border-slate-200 rounded-xl p-8" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-3">
              {Array.from({ length: 7 }).map((_, i) => (
                <div
                  key={i}
                  className="h-40 bg-white border border-slate-200 rounded-xl"
                />
              ))}
            </div>
          </div>
        ) : activeCity && forecast && forecastDays.length > 0 ? (
          <div
            className={`space-y-6 transition-opacity duration-150 ${
              isLoading ? 'opacity-65' : 'opacity-100'
            }`}
          >
            <CurrentWeatherCard
              location={activeCity}
              forecast={forecast}
              todayForecast={forecastDays[0]}
              unit={unit}
            />

            <TemperatureTrendChart days={forecastDays} unit={unit} />

            <ForecastGrid
              days={forecastDays}
              unit={unit}
              selectedDayIndex={selectedDayIndex}
              onSelectDay={setSelectedDayIndex}
            />

            {activePlanning && (
              <SmartPlanningCard
                planning={activePlanning}
                isShowingToday={selectedDayIndex === 0}
                onResetToToday={() => setSelectedDayIndex(0)}
              />
            )}
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center space-y-3">
            <h2 className="font-display text-lg font-semibold text-slate-900">
              No Weather Data Loaded
            </h2>
            <p className="text-sm text-slate-600 max-w-md mx-auto">
              Search for any city above or choose a quick location to view current conditions, a 7-day forecast, and planning recommendations.
            </p>
          </div>
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white mt-auto">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>Strata Weather · Client-side meteorological intelligence</span>
          <span>Live geocoding and forecast data via Open-Meteo public APIs</span>
        </div>
      </footer>
    </div>
  );
}
