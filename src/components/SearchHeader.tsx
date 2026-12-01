import { FormEvent, RefObject } from 'react';
import { AlertCircle, Loader2, MapPin, Search, X } from 'lucide-react';
import { GeocodingResult, TemperatureUnit } from '../types/weather';

interface SearchHeaderProps {
  query: string;
  onQueryChange: (value: string) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onClearQuery: () => void;
  onQuickCitySelect: (cityName: string) => void;
  unit: TemperatureUnit;
  onUnitChange: (unit: TemperatureUnit) => void;
  isLoading: boolean;
  errorMessage: string | null;
  onDismissError: () => void;
  candidates: GeocodingResult[];
  activeCityId: number | null;
  onSelectCandidate: (city: GeocodingResult) => void;
  inputRef: RefObject<HTMLInputElement | null>;
}

const PRESET_CITIES = ['London', 'Tokyo', 'New York', 'Zurich', 'Sydney'];

export function SearchHeader({
  query,
  onQueryChange,
  onSubmit,
  onClearQuery,
  onQuickCitySelect,
  unit,
  onUnitChange,
  isLoading,
  errorMessage,
  onDismissError,
  candidates,
  activeCityId,
  onSelectCandidate,
  inputRef,
}: SearchHeaderProps) {
  return (
    <div className="bg-white border-b border-slate-200">
      {/* Three-Zone Top Bar */}
      <header className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8 border-b border-slate-100">
        <a
          href="#top"
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
        >
          Strata Weather
        </a>

        <nav
          aria-label="Dashboard sections"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600"
        >
          <a
            href="#current-conditions"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-300"
          >
            Current
          </a>
          <a
            href="#temperature-trend"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-300"
          >
            Trend Chart
          </a>
          <a
            href="#seven-day-forecast"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-300"
          >
            7-Day Outlook
          </a>
          <a
            href="#smart-planning"
            className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:border-slate-300"
          >
            Planning
          </a>
        </nav>

        <div
          role="group"
          aria-label="Temperature unit"
          className="flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200 shrink-0"
        >
          <button
            type="button"
            onClick={() => onUnitChange('C')}
            aria-pressed={unit === 'C'}
            className={`px-3 py-1.5 text-xs font-mono font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              unit === 'C'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            °C
          </button>
          <button
            type="button"
            onClick={() => onUnitChange('F')}
            aria-pressed={unit === 'F'}
            className={`px-3 py-1.5 text-xs font-mono font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
              unit === 'F'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            °F
          </button>
        </div>
      </header>

      {/* Search & Disambiguation Workspace Bar */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3" noValidate>
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search any city worldwide (e.g., Tokyo, Reykjavik, Chicago)..."
              aria-label="Search city for weather forecast"
              className="w-full h-11 pl-10 pr-10 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-blue-600 transition-colors"
            />
            {query.length > 0 && (
              <button
                type="button"
                onClick={onClearQuery}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="h-11 px-6 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white text-sm font-medium rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-600"
          >
            {isLoading ? (
              <>
                <Loader2 size={16} className="animate-spin" aria-hidden="true" />
                <span>Loading...</span>
              </>
            ) : (
              <span>Search Weather</span>
            )}
          </button>
        </form>

        {/* Quick Cities Row */}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500">
          <span className="font-medium text-slate-600">Quick locations:</span>
          <div className="flex flex-wrap items-center gap-3">
            {PRESET_CITIES.map((city) => (
              <button
                key={city}
                type="button"
                disabled={isLoading}
                onClick={() => onQuickCitySelect(city)}
                className="text-slate-600 hover:text-blue-600 underline-offset-4 hover:underline transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 rounded"
              >
                {city}
              </button>
            ))}
          </div>
        </div>

        {/* Multiple Geocoding Matches Selector */}
        {candidates.length > 1 && (
          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 mr-1">
              <MapPin size={14} className="text-slate-400" aria-hidden="true" />
              <span>Matching locations:</span>
            </span>
            {candidates.map((candidate) => {
              const isSelected = candidate.id === activeCityId;
              const label = [candidate.name, candidate.admin1, candidate.country_code || candidate.country]
                .filter(Boolean)
                .join(', ');

              return (
                <button
                  key={candidate.id}
                  type="button"
                  disabled={isLoading}
                  onClick={() => onSelectCandidate(candidate)}
                  aria-pressed={isSelected}
                  className={`px-3 py-1.5 text-xs rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                    isSelected
                      ? 'bg-slate-900 text-white border-slate-900 font-medium'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
        )}

        {/* Accessible Error Banner */}
        {errorMessage && (
          <div
            role="alert"
            className="mt-4 flex items-start justify-between gap-3 px-4 py-3 bg-rose-50 border border-rose-200 rounded-lg text-rose-900"
          >
            <div className="flex items-start gap-2.5 text-sm">
              <AlertCircle size={18} className="text-rose-600 shrink-0 mt-0.5" aria-hidden="true" />
              <p className="leading-snug">{errorMessage}</p>
            </div>
            <button
              type="button"
              onClick={onDismissError}
              aria-label="Dismiss error message"
              className="p-1 text-rose-700 hover:text-rose-900 rounded cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-rose-600"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
