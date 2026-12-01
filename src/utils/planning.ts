import {
  ForecastDay,
  PlanningSummary,
  PlanningTip,
  TemperatureUnit,
} from '../types/weather';
import { formatTemp, formatWindSpeed, getWmoWeatherInfo } from './weatherCodes';

interface PlanningInput {
  tempC: number;
  feelsLikeC: number;
  windKmh: number;
  precipProbability: number;
  weatherCode: number;
  tempMinC: number;
  tempMaxC: number;
  unit: TemperatureUnit;
  contextLabel: string;
  isForecastDay?: boolean;
}

export function buildPlanningSummary(input: PlanningInput): PlanningSummary {
  const {
    tempC,
    feelsLikeC,
    windKmh,
    precipProbability,
    weatherCode,
    tempMinC,
    tempMaxC,
    unit,
    contextLabel,
    isForecastDay = false,
  } = input;

  const wmo = getWmoWeatherInfo(weatherCode);
  const effectiveTempC = isForecastDay ? (tempMaxC + tempMinC) / 2 : feelsLikeC;
  const diurnalSwing = tempMaxC - tempMinC;
  const windDisplay = formatWindSpeed(windKmh, unit);

  // 1. Clothing & Layering recommendation
  let clothingTip: PlanningTip;
  if (effectiveTempC <= 0) {
    clothingTip = {
      id: 'clothing',
      category: 'Clothing & Layering',
      headline: 'Heavy insulated winter outerwear',
      detail: `Sub-freezing conditions (${formatTemp(effectiveTempC, unit)}) call for a thermal base layer, insulating mid-layer, windproof winter coat, gloves, and warm headwear.`,
      metricContext: `${isForecastDay ? 'Range' : 'Feels like'} ${formatTemp(effectiveTempC, unit)}`,
      severity: 'alert',
    };
  } else if (effectiveTempC <= 9) {
    clothingTip = {
      id: 'clothing',
      category: 'Clothing & Layering',
      headline: 'Warm coat and layered knitwear',
      detail: `Cool temperatures around ${formatTemp(effectiveTempC, unit)} warrant a structured wool or insulated jacket over a long-sleeve sweater.${windKmh >= 22 ? ' Add a wind-blocking outer shell or scarf.' : ''}`,
      metricContext: `${isForecastDay ? 'Mean' : 'Feels like'} ${formatTemp(effectiveTempC, unit)}`,
      severity: 'advisory',
    };
  } else if (effectiveTempC <= 17) {
    clothingTip = {
      id: 'clothing',
      category: 'Clothing & Layering',
      headline: 'Light jacket or transitional layers',
      detail: `Mild, brisk air (${formatTemp(effectiveTempC, unit)}) suits breathable cotton or merino layers paired with a light overshirt or trench.${diurnalSwing >= 9 ? ` Expect a ${Math.round(diurnalSwing)}°C swing between morning lows and afternoon highs.` : ''}`,
      metricContext: `High ${formatTemp(tempMaxC, unit)} · Low ${formatTemp(tempMinC, unit)}`,
      severity: 'nominal',
    };
  } else if (effectiveTempC <= 25) {
    clothingTip = {
      id: 'clothing',
      category: 'Clothing & Layering',
      headline: 'Single breathable layer',
      detail: `Comfortable daytime warmth (${formatTemp(effectiveTempC, unit)}). Wear light shirts or relaxed trousers; pack a thin cardigan if staying out past sunset near ${formatTemp(tempMinC, unit)}.`,
      metricContext: `${isForecastDay ? 'High' : 'Current'} ${formatTemp(isForecastDay ? tempMaxC : tempC, unit)}`,
      severity: 'nominal',
    };
  } else {
    clothingTip = {
      id: 'clothing',
      category: 'Clothing & Layering',
      headline: 'Lightweight, sun-protective fabrics',
      detail: `Warm to hot conditions (${formatTemp(effectiveTempC, unit)}). Choose loose linen or moisture-wicking fabrics, UV sunglasses, and breathable footwear.`,
      metricContext: `Peak ${formatTemp(tempMaxC, unit)}`,
      severity: effectiveTempC >= 32 ? 'alert' : 'advisory',
    };
  }

  // 2. Rain & Weather Gear recommendation
  const isStorm = wmo.category === 'thunderstorm';
  const isSnowOrIce = wmo.category === 'snow' || wmo.category === 'freezing-rain';
  const isActiveWet =
    wmo.category === 'rain' || wmo.category === 'drizzle' || isStorm || isSnowOrIce;

  let rainTip: PlanningTip;
  if (isStorm || precipProbability >= 70) {
    rainTip = {
      id: 'rain',
      category: 'Umbrella & Rain Gear',
      headline: isStorm
        ? 'Waterproof shell & storm precautions'
        : 'Pack a sturdy umbrella and waterproof outer layer',
      detail: isStorm
        ? `${wmo.description} expected with ${precipProbability}% precipitation probability. Waterproof shoes and storm-rated outerwear are strongly advised.`
        : `High precipitation probability (${precipProbability}%) with ${wmo.description.toLowerCase()}. Carry a compact umbrella and water-resistant footwear.${windKmh >= 28 ? ' Gusty winds favor a hooded raincoat over a lightweight umbrella.' : ''}`,
      metricContext: `${precipProbability}% precip chance`,
      severity: 'alert',
    };
  } else if (precipProbability >= 35 || isActiveWet) {
    rainTip = {
      id: 'rain',
      category: 'Umbrella & Rain Gear',
      headline: isSnowOrIce
        ? 'Traction footwear and water-resistant shell'
        : 'Keep a compact umbrella on hand',
      detail: isSnowOrIce
        ? `${wmo.description} (${precipProbability}% chance). Choose slip-resistant soles and a water-repellent outer layer.`
        : `Moderate chance of showers (${precipProbability}%) under ${wmo.description.toLowerCase()} skies. A foldable umbrella or packable rain shell keeps commutes dry.`,
      metricContext: `${precipProbability}% precip chance`,
      severity: 'advisory',
    };
  } else {
    rainTip = {
      id: 'rain',
      category: 'Umbrella & Rain Gear',
      headline: 'No rain gear required',
      detail: `Low precipitation risk (${precipProbability}%) with ${wmo.description.toLowerCase()}. Safe to leave umbrellas and heavy waterproofs behind.`,
      metricContext: `${precipProbability}% precip chance`,
      severity: 'nominal',
    };
  }

  // 3. Outdoor Activity & Comfort recommendation
  let outdoorTip: PlanningTip;
  if (isStorm) {
    outdoorTip = {
      id: 'outdoor',
      category: 'Outdoor Activity Tips',
      headline: 'Prioritize indoor plans during storm cells',
      detail: `Thunderstorm activity makes exposed trails, cycling, and open water unsafe. Schedule errands or workouts indoors until conditions clear.`,
      metricContext: `${wmo.shortLabel} · Wind ${windDisplay.value} ${windDisplay.unitLabel}`,
      severity: 'alert',
    };
  } else if (windKmh >= 35) {
    outdoorTip = {
      id: 'outdoor',
      category: 'Outdoor Activity Tips',
      headline: 'Elevated wind — seek sheltered routes',
      detail: `Sustained winds around ${windDisplay.value} ${windDisplay.unitLabel} will create strong headwinds for cycling and chill exposed viewpoints. Favor urban streets or tree-lined paths.`,
      metricContext: `Wind ${windDisplay.value} ${windDisplay.unitLabel}`,
      severity: 'advisory',
    };
  } else if (effectiveTempC >= 32) {
    outdoorTip = {
      id: 'outdoor',
      category: 'Outdoor Activity Tips',
      headline: 'Schedule strenuous activity early or late',
      detail: `High thermal load near ${formatTemp(tempMaxC, unit)}. Plan runs or outdoor errands before 10:00 or after 17:00, and carry extra hydration.`,
      metricContext: `Peak ${formatTemp(tempMaxC, unit)}`,
      severity: 'advisory',
    };
  } else if (precipProbability >= 60) {
    outdoorTip = {
      id: 'outdoor',
      category: 'Outdoor Activity Tips',
      headline: 'Flexible indoor/covered itinerary advised',
      detail: `Likely wet pavement (${precipProbability}% precip probability) limits extended picnics or long hikes. Covered transit and shorter outdoor windows work best.`,
      metricContext: `${precipProbability}% rain risk`,
      severity: 'advisory',
    };
  } else if (wmo.category === 'fog') {
    outdoorTip = {
      id: 'outdoor',
      category: 'Outdoor Activity Tips',
      headline: 'Reduced visibility — use caution on roads',
      detail: `Foggy air lowers sightlines for cycling, driving, and coastal walks. Wear high-visibility accents if exercising outdoors.`,
      metricContext: `${wmo.shortLabel}`,
      severity: 'advisory',
    };
  } else {
    outdoorTip = {
      id: 'outdoor',
      category: 'Outdoor Activity Tips',
      headline: 'Favorable window for walking, cycling, or errands',
      detail: `Steady air (${windDisplay.value} ${windDisplay.unitLabel}) and low rain risk (${precipProbability}%) support extended outdoor walks, outdoor dining, and daytime travel.`,
      metricContext: `Wind ${windDisplay.value} ${windDisplay.unitLabel} · ${precipProbability}% rain`,
      severity: 'nominal',
    };
  }

  // Concise overall summary
  let overview = 'Balanced conditions for standard outdoor routines.';
  if (isStorm) {
    overview = 'Storm conditions active — plan around indoor shelter and waterproof gear.';
  } else if (precipProbability >= 65) {
    overview = 'High rain likelihood — carry waterproof gear and favor covered routes.';
  } else if (effectiveTempC <= 2) {
    overview = 'Cold weather advisory — insulate well and watch for icy surfaces.';
  } else if (effectiveTempC >= 30) {
    overview = 'Warm peak ahead — prioritize breathable fabrics, shade, and hydration.';
  } else if (windKmh >= 32) {
    overview = 'Breezy conditions — layer against wind chill on exposed routes.';
  } else if (precipProbability <= 20 && effectiveTempC >= 14 && effectiveTempC <= 25) {
    overview = 'Clear, comfortable window — ideal for outdoor commutes and walking.';
  }

  return {
    overview,
    contextLabel,
    tips: [clothingTip, rainTip, outdoorTip],
  };
}

export function buildForecastDayPlanning(
  day: ForecastDay,
  currentWindKmh: number,
  unit: TemperatureUnit,
  isToday: boolean,
  currentTempC?: number,
  currentFeelsLikeC?: number
): PlanningSummary {
  return buildPlanningSummary({
    tempC: isToday && currentTempC !== undefined ? currentTempC : day.tempMaxC,
    feelsLikeC:
      isToday && currentFeelsLikeC !== undefined
        ? currentFeelsLikeC
        : (day.tempMaxC + day.tempMinC) / 2,
    windKmh: currentWindKmh,
    precipProbability: day.precipProbabilityMax,
    weatherCode: day.weatherCode,
    tempMinC: day.tempMinC,
    tempMaxC: day.tempMaxC,
    unit,
    contextLabel: isToday ? 'Live Conditions & Today' : `${day.dayFull}, ${day.dateLabel}`,
    isForecastDay: !isToday,
  });
}
