import { easingPresets, EasingPreset } from "@/utils/easingPresets";
import { BezierPoints } from "@/utils/bezierUtils";

interface PresetSelectorProps {
  currentPoints: BezierPoints;
  onSelect: (preset: EasingPreset) => void;
}

function pointsMatch(a: BezierPoints, b: EasingPreset): boolean {
  const e = 0.001;
  return (
    Math.abs(a.x1 - b.x1) < e &&
    Math.abs(a.y1 - b.y1) < e &&
    Math.abs(a.x2 - b.x2) < e &&
    Math.abs(a.y2 - b.y2) < e
  );
}

export default function PresetSelector({
  currentPoints,
  onSelect,
}: PresetSelectorProps) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wide">
        预设缓动
      </h3>
      <div className="flex flex-wrap gap-2">
        {easingPresets.map((preset) => {
          const active = pointsMatch(currentPoints, preset);
          return (
            <button
              key={preset.name}
              onClick={() => onSelect(preset)}
              className={`
                px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-200
                border font-mono
                ${
                  active
                    ? "bg-indigo-500 text-white border-indigo-400 shadow-lg shadow-indigo-500/30 scale-105"
                    : "bg-slate-800/60 text-slate-300 border-slate-700 hover:bg-slate-700/60 hover:border-slate-600 hover:text-white"
                }
              `}
            >
              {preset.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
