import { useEffect, useState } from "react";
import { BezierPoints, buildCubicBezierString } from "@/utils/bezierUtils";

interface AnimationCompareProps {
  customPoints: BezierPoints;
  duration: number;
  playing: boolean;
  direction: "forward" | "backward" | "alternate";
  animationKey: number;
}

export default function AnimationCompare({
  customPoints,
  duration,
  playing,
  direction,
  animationKey,
}: AnimationCompareProps) {
  const [moveRight, setMoveRight] = useState(true);

  useEffect(() => {
    setMoveRight(true);
  }, [animationKey]);

  const customTiming = buildCubicBezierString(customPoints);

  const commonBallClass =
    "w-10 h-10 rounded-full shadow-lg flex items-center justify-center text-xs font-bold";

  const transformStyle = playing
    ? moveRight
      ? "translateX(calc(100% + 320px))"
      : "translateX(0)"
    : "translateX(0)";

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wide">
        动画对比
      </h3>
      <div className="bg-slate-800/50 rounded-xl p-5 border border-slate-700/50 space-y-4">
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-amber-400 w-20 shrink-0">
            标准 ease
          </span>
          <div className="relative flex-1 h-12 bg-slate-900/60 rounded-lg border border-slate-700/50 overflow-hidden">
            <div className="absolute inset-x-0 inset-y-1/2 flex justify-between px-2 -translate-y-1/2 pointer-events-none">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="w-px h-3 bg-slate-700/60" />
              ))}
            </div>
            <div
              key={`std-${animationKey}-${moveRight}`}
              className={`${commonBallClass} absolute top-1 left-1 bg-gradient-to-br from-amber-400 to-amber-600 text-amber-900`}
              style={{
                transition: playing
                  ? `transform ${duration}s ease ${direction === "alternate" && !moveRight ? "ease" : ""}`
                  : "none",
                transform: transformStyle,
              }}
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-pink-400 w-20 shrink-0">
            自定义
          </span>
          <div className="relative flex-1 h-12 bg-slate-900/60 rounded-lg border border-slate-700/50 overflow-hidden">
            <div className="absolute inset-x-0 inset-y-1/2 flex justify-between px-2 -translate-y-1/2 pointer-events-none">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="w-px h-3 bg-slate-700/60" />
              ))}
            </div>
            <div
              key={`custom-${animationKey}-${moveRight}`}
              className={`${commonBallClass} absolute top-1 left-1 bg-gradient-to-br from-pink-400 to-pink-600 text-pink-50`}
              style={{
                transition: playing
                  ? `transform ${duration}s ${customTiming}`
                  : "none",
                transform: transformStyle,
              }}
            />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-700/50 flex items-center justify-between text-xs">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-gradient-to-br from-amber-400 to-amber-600" />
              <span className="text-slate-400 font-mono">ease</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-gradient-to-br from-pink-400 to-pink-600" />
              <span className="text-slate-400 font-mono truncate max-w-[200px]">
                {customTiming}
              </span>
            </div>
          </div>
          <span className="text-slate-500 font-mono">
            {duration.toFixed(2)}s
          </span>
        </div>
      </div>
    </div>
  );
}
