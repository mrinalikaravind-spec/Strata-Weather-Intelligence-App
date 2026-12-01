export type TemperatureUnit = 'C' | 'F';

export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  elevation?: number;
  country_code?: string;
  country?: string;
  admin1?: string;
  admin2?: string;
  timezone?: string;
  population?: number;
}

export interface GeocodingApiResponse {
  results?: GeocodingResult[];
  generationtime_ms?: number;
}

export interface CurrentWeatherRaw {
  time: string;
  interval: number;
  temperature_2m: number;
  relative_humidity_2m: number;
  apparent_temperature: number;
  weather_code: number;
  wind_speed_10m: number;
}

export interface DailyForecastRaw {
  time: string[];
  weather_code: number[];
  temperature_2m_max: number[];
  temperature_2m_min: number[];
  precipitation_probability_max: number[];
}

export interface WeatherForecastResponse {
  latitude: number;
  longitude: number;
  generationtime_ms: number;
  utc_offset_seconds: number;
  timezone: string;
  timezone_abbreviation: string;
  elevation: number;
  current_units: {
    temperature_2m: string;
    relative_humidity_2m: string;
    apparent_temperature: string;
    wind_speed_10m: string;
  };
  current: CurrentWeatherRaw;
  daily_units: {
    temperature_2m_max: string;
    temperature_2m_min: string;
    precipitation_probability_max: string;
  };
  daily: DailyForecastRaw;
}

export interface ForecastDay {
  date: string;
  dayShort: string;
  dayFull: string;
  dateLabel: string;
  weatherCode: number;
  tempMaxC: number;
  tempMinC: number;
  precipProbabilityMax: number;
}

export interface PlanningTip {
  id: 'clothing' | 'rain' | 'outdoor';
  category: string;
  headline: string;
  detail: string;
  metricContext: string;
  severity: 'nominal' | 'advisory' | 'alert';
}

export interface PlanningSummary {
  overview: string;
  contextLabel: string;
  tips: PlanningTip[];
}
