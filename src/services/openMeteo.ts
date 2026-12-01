import {
  ForecastDay,
  GeocodingApiResponse,
  GeocodingResult,
  WeatherForecastResponse,
} from '../types/weather';
import { parseForecastDate } from '../utils/weatherCodes';

export type WeatherErrorCode = 'EMPTY_QUERY' | 'NOT_FOUND' | 'NETWORK_ERROR';

export class WeatherApiError extends Error {
  code: WeatherErrorCode;

  constructor(code: WeatherErrorCode, message: string) {
    super(message);
    this.name = 'WeatherApiError';
    this.code = code;
  }
}

export async function searchCities(query: string): Promise<GeocodingResult[]> {
  const trimmed = query.trim();
  if (!trimmed) {
    throw new WeatherApiError(
      'EMPTY_QUERY',
      'Enter a city name to search current conditions and 7-day forecasts.'
    );
  }

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=5&language=en&format=json`;

  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new WeatherApiError(
      'NETWORK_ERROR',
      'Unable to reach the Open-Meteo geocoding service. Check your internet connection and try again.'
    );
  }

  if (!response.ok) {
    throw new WeatherApiError(
      'NETWORK_ERROR',
      `Geocoding request failed with status ${response.status}. Please retry.`
    );
  }

  let data: GeocodingApiResponse;
  try {
    data = (await response.json()) as GeocodingApiResponse;
  } catch {
    throw new WeatherApiError(
      'NETWORK_ERROR',
      'Received an invalid response from the Open-Meteo geocoding service.'
    );
  }

  if (!data.results || data.results.length === 0) {
    throw new WeatherApiError(
      'NOT_FOUND',
      `No matching city was found for "${trimmed}". Try a nearby major city or check the spelling.`
    );
  }

  return data.results;
}

export async function fetchWeatherForecast(
  latitude: number,
  longitude: number
): Promise<WeatherForecastResponse> {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
    latitude
  )}&longitude=${encodeURIComponent(
    longitude
  )}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto`;

  let response: Response;
  try {
    response = await fetch(url);
  } catch {
    throw new WeatherApiError(
      'NETWORK_ERROR',
      'Unable to fetch forecast data from Open-Meteo. Please check your connection and retry.'
    );
  }

  if (!response.ok) {
    throw new WeatherApiError(
      'NETWORK_ERROR',
      `Weather forecast request failed with status ${response.status}. Please retry.`
    );
  }

  try {
    return (await response.json()) as WeatherForecastResponse;
  } catch {
    throw new WeatherApiError(
      'NETWORK_ERROR',
      'Received an unexpected response format from the Open-Meteo forecast service.'
    );
  }
}

export function normalizeDailyForecast(forecast: WeatherForecastResponse): ForecastDay[] {
  const { daily } = forecast;
  return daily.time.map((dateStr, index) => {
    const { dayShort, dayFull, dateLabel } = parseForecastDate(dateStr, index);
    return {
      date: dateStr,
      dayShort,
      dayFull,
      dateLabel,
      weatherCode: daily.weather_code[index] ?? 0,
      tempMaxC: daily.temperature_2m_max[index] ?? 0,
      tempMinC: daily.temperature_2m_min[index] ?? 0,
      precipProbabilityMax: daily.precipitation_probability_max[index] ?? 0,
    };
  });
}
