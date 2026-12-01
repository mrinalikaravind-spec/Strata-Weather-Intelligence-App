import { TemperatureUnit } from '../types/weather';

export type WeatherCategory =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'fog'
  | 'drizzle'
  | 'rain'
  | 'freezing-rain'
  | 'snow'
  | 'thunderstorm';

export interface WmoWeatherInfo {
  code: number;
  description: string;
  shortLabel: string;
  category: WeatherCategory;
}

const WMO_CODE_MAP: Record<number, Omit<WmoWeatherInfo, 'code'>> = {
  0: { description: 'Clear sky', shortLabel: 'Clear', category: 'clear' },
  1: { description: 'Mainly clear', shortLabel: 'Mostly Clear', category: 'clear' },
  2: { description: 'Partly cloudy', shortLabel: 'Partly Cloudy', category: 'partly-cloudy' },
  3: { description: 'Overcast', shortLabel: 'Overcast', category: 'cloudy' },
  45: { description: 'Foggy conditions', shortLabel: 'Fog', category: 'fog' },
  48: { description: 'Depositing rime fog', shortLabel: 'Rime Fog', category: 'fog' },
  51: { description: 'Light drizzle', shortLabel: 'Light Drizzle', category: 'drizzle' },
  53: { description: 'Moderate drizzle', shortLabel: 'Drizzle', category: 'drizzle' },
  55: { description: 'Dense drizzle', shortLabel: 'Heavy Drizzle', category: 'drizzle' },
  56: { description: 'Light freezing drizzle', shortLabel: 'Freezing Drizzle', category: 'freezing-rain' },
  57: { description: 'Dense freezing drizzle', shortLabel: 'Freezing Drizzle', category: 'freezing-rain' },
  61: { description: 'Slight rain', shortLabel: 'Light Rain', category: 'rain' },
  63: { description: 'Moderate rain', shortLabel: 'Rain', category: 'rain' },
  65: { description: 'Heavy rain', shortLabel: 'Heavy Rain', category: 'rain' },
  66: { description: 'Light freezing rain', shortLabel: 'Freezing Rain', category: 'freezing-rain' },
  67: { description: 'Heavy freezing rain', shortLabel: 'Freezing Rain', category: 'freezing-rain' },
  71: { description: 'Slight snow fall', shortLabel: 'Light Snow', category: 'snow' },
  73: { description: 'Moderate snow fall', shortLabel: 'Snow', category: 'snow' },
  75: { description: 'Heavy snow fall', shortLabel: 'Heavy Snow', category: 'snow' },
  77: { description: 'Snow grains', shortLabel: 'Snow Grains', category: 'snow' },
  80: { description: 'Slight rain showers', shortLabel: 'Light Showers', category: 'rain' },
  81: { description: 'Moderate rain showers', shortLabel: 'Showers', category: 'rain' },
  82: { description: 'Violent rain showers', shortLabel: 'Heavy Showers', category: 'rain' },
  85: { description: 'Slight snow showers', shortLabel: 'Snow Showers', category: 'snow' },
  86: { description: 'Heavy snow showers', shortLabel: 'Heavy Snow Showers', category: 'snow' },
  95: { description: 'Thunderstorm', shortLabel: 'Thunderstorm', category: 'thunderstorm' },
  96: { description: 'Thunderstorm with slight hail', shortLabel: 'T-Storm & Hail', category: 'thunderstorm' },
  99: { description: 'Thunderstorm with heavy hail', shortLabel: 'Severe T-Storm', category: 'thunderstorm' },
};

export function getWmoWeatherInfo(code: number): WmoWeatherInfo {
  const mapped = WMO_CODE_MAP[code];
  if (mapped) {
    return { code, ...mapped };
  }
  return {
    code,
    description: `Weather condition (WMO ${code})`,
    shortLabel: 'Variable',
    category: 'cloudy',
  };
}

export function convertTemp(tempC: number, unit: TemperatureUnit): number {
  if (unit === 'F') {
    return (tempC * 9) / 5 + 32;
  }
  return tempC;
}

export function formatTemp(tempC: number, unit: TemperatureUnit, decimals = 0): string {
  const value = convertTemp(tempC, unit);
  return `${value.toFixed(decimals)}°${unit}`;
}

export function formatTempNumber(tempC: number, unit: TemperatureUnit, decimals = 0): string {
  const value = convertTemp(tempC, unit);
  return `${value.toFixed(decimals)}°`;
}

export function formatWindSpeed(windKmh: number, unit: TemperatureUnit): { value: string; unitLabel: string } {
  if (unit === 'F') {
    const mph = windKmh * 0.621371;
    return { value: mph.toFixed(1), unitLabel: 'mph' };
  }
  return { value: windKmh.toFixed(1), unitLabel: 'km/h' };
}

export function formatCoordinates(lat: number, lon: number): string {
  const latDir = lat >= 0 ? 'N' : 'S';
  const lonDir = lon >= 0 ? 'E' : 'W';
  return `${Math.abs(lat).toFixed(2)}° ${latDir} · ${Math.abs(lon).toFixed(2)}° ${lonDir}`;
}

export function parseForecastDate(isoDate: string, index: number): {
  dayShort: string;
  dayFull: string;
  dateLabel: string;
} {
  const [year, month, day] = isoDate.split('-').map(Number);
  const dateObj = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));

  const dayShort =
    index === 0
      ? 'Today'
      : new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: 'UTC' }).format(dateObj);

  const dayFull =
    index === 0
      ? 'Today'
      : new Intl.DateTimeFormat('en-US', { weekday: 'long', timeZone: 'UTC' }).format(dateObj);

  const dateLabel = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(dateObj);

  return { dayShort, dayFull, dateLabel };
}
