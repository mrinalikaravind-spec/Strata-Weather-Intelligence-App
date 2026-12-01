import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
} from 'lucide-react';
import { getWmoWeatherInfo } from '../utils/weatherCodes';

interface WeatherIconProps {
  code: number;
  className?: string;
  size?: number;
}

export function WeatherIcon({ code, className = '', size = 24 }: WeatherIconProps) {
  const { category } = getWmoWeatherInfo(code);

  switch (category) {
    case 'clear':
      return (
        <Sun
          size={size}
          className={`text-amber-500 shrink-0 ${className}`}
          aria-hidden="true"
        />
      );
    case 'partly-cloudy':
      return (
        <CloudSun
          size={size}
          className={`text-amber-500 shrink-0 ${className}`}
          aria-hidden="true"
        />
      );
    case 'cloudy':
      return (
        <Cloud
          size={size}
          className={`text-slate-500 shrink-0 ${className}`}
          aria-hidden="true"
        />
      );
    case 'fog':
      return (
        <CloudFog
          size={size}
          className={`text-slate-400 shrink-0 ${className}`}
          aria-hidden="true"
        />
      );
    case 'drizzle':
      return (
        <CloudDrizzle
          size={size}
          className={`text-sky-600 shrink-0 ${className}`}
          aria-hidden="true"
        />
      );
    case 'rain':
      return (
        <CloudRain
          size={size}
          className={`text-blue-600 shrink-0 ${className}`}
          aria-hidden="true"
        />
      );
    case 'freezing-rain':
    case 'snow':
      return (
        <CloudSnow
          size={size}
          className={`text-cyan-600 shrink-0 ${className}`}
          aria-hidden="true"
        />
      );
    case 'thunderstorm':
      return (
        <CloudLightning
          size={size}
          className={`text-indigo-600 shrink-0 ${className}`}
          aria-hidden="true"
        />
      );
  }
}
