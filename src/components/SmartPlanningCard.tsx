import {
  AlertTriangle,
  CheckCircle2,
  Compass,
  Info,
  Shirt,
  Umbrella,
} from 'lucide-react';
import { PlanningSummary, PlanningTip } from '../types/weather';

interface SmartPlanningCardProps {
  planning: PlanningSummary;
  isShowingToday: boolean;
  onResetToToday: () => void;
}

function TipCategoryIcon({ id }: { id: PlanningTip['id'] }) {
  switch (id) {
    case 'clothing':
      return <Shirt size={18} className="text-slate-700 shrink-0" aria-hidden="true" />;
    case 'rain':
      return <Umbrella size={18} className="text-blue-600 shrink-0" aria-hidden="true" />;
    case 'outdoor':
      return <Compass size={18} className="text-emerald-700 shrink-0" aria-hidden="true" />;
  }
}

function SeverityIndicator({ severity }: { severity: PlanningTip['severity'] }) {
  if (severity === 'alert') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-rose-700">
        <AlertTriangle size={13} aria-hidden="true" />
        <span>Precaution</span>
      </span>
    );
  }
  if (severity === 'advisory') {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700">
        <Info size={13} aria-hidden="true" />
        <span>Advisory</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
      <CheckCircle2 size={13} aria-hidden="true" />
      <span>Nominal</span>
    </span>
  );
}

export function SmartPlanningCard({
  planning,
  isShowingToday,
  onResetToToday,
}: SmartPlanningCardProps) {
  return (
    <section
      id="smart-planning"
      aria-labelledby="smart-planning-heading"
      className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8"
    >
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 pb-6 border-b border-slate-200">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono text-slate-500">
            <span>{planning.contextLabel}</span>
            <span aria-hidden="true">·</span>
            <span>Automated guidance from live forecast telemetry</span>
          </div>
          <h2
            id="smart-planning-heading"
            className="font-display text-lg font-semibold text-slate-900"
          >
            Smart Planning Recommendations
          </h2>
          <p className="text-sm text-slate-600">{planning.overview}</p>
        </div>

        {!isShowingToday && (
          <button
            type="button"
            onClick={onResetToToday}
            className="px-3 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Return to Today
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 pt-6">
        {planning.tips.map((tip, idx) => (
          <div
            key={tip.id}
            className={`space-y-3 ${
              idx === 0
                ? 'pb-6 lg:pb-0 lg:pr-6'
                : idx === 1
                ? 'py-6 lg:py-0 lg:px-6'
                : 'pt-6 lg:pt-0 lg:pl-6'
            }`}
          >
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <TipCategoryIcon id={tip.id} />
                <h3 className="font-display text-sm font-semibold text-slate-900">
                  {tip.category}
                </h3>
              </div>
              <SeverityIndicator severity={tip.severity} />
            </div>

            <p className="text-base font-medium text-slate-900 leading-snug">
              {tip.headline}
            </p>
            <p className="text-sm text-slate-600 leading-relaxed">{tip.detail}</p>

            <p className="pt-1 text-xs font-mono text-slate-500 tabular-nums">
              {tip.metricContext}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
