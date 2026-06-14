import { useState, useCallback } from "react";
import { Play, RotateCcw, Clock, ArrowRightLeft, Sparkles } from "lucide-react";
import BezierCanvas from "@/components/BezierCanvas";
import AnimationCompare from "@/components/AnimationCompare";
import CodeOutput from "@/components/CodeOutput";
import PresetSelector from "@/components/PresetSelector";
import {
  BezierPoints,
  formatNumber,
  clamp,
} from "@/utils/bezierUtils";
import { EasingPreset, defaultPreset } from "@/utils/easingPresets";

export default function Home() {
  const [points, setPoints] = useState<BezierPoints>({
    x1: defaultPreset.x1,
    y1: defaultPreset.y1,
    x2: defaultPreset.x2,
    y2: defaultPreset.y2,
  });

  const [duration, setDuration] = useState(1.2);
  const [playing, setPlaying] = useState(false);
  const [direction, setDirection] =
    useState<"forward" | "backward" | "alternate">("alternate");
  const [animationKey, setAnimationKey] = useState(0);

  const handlePointsChange = useCallback((newPoints: BezierPoints) => {
    setPoints(newPoints);
  }, []);

  const handlePresetSelect = useCallback((preset: EasingPreset) => {
    setPoints({
      x1: preset.x1,
      y1: preset.y1,
      x2: preset.x2,
      y2: preset.y2,
    });
  }, []);

  const handlePlay = () => {
    setAnimationKey((k) => k + 1);
    setPlaying(true);
  };

  const handleReset = () => {
    setPlaying(false);
    setAnimationKey((k) => k + 1);
  };

  const handleCoordChange = (
    key: keyof BezierPoints,
    value: string,
  ) => {
    const num = parseFloat(value);
    if (isNaN(num)) return;
    const min = key.startsWith("x") ? 0 : -0.5;
    const max = key.startsWith("x") ? 1 : 1.5;
    setPoints({ ...points, [key]: clamp(num, min, max) });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -left-40 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 right-1/3 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl" />
      </div>

      <div className="relative max-w-7xl mx-auto px-6 py-10">
        <header className="mb-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-4">
            <Sparkles size={14} className="text-indigo-400" />
            <span className="text-xs font-medium text-indigo-300 tracking-wide">
              CSS Easing Visualizer
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-white via-indigo-200 to-purple-300 bg-clip-text text-transparent mb-3">
            可视化缓动曲线编辑器
          </h1>
          <p className="text-slate-400 max-w-2xl mx-auto">
            拖拽控制点调整贝塞尔曲线形状，实时对比动画效果，生成可复制的 CSS 代码
          </p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-800/50">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h2 className="text-lg font-semibold text-white mb-1">
                    贝塞尔曲线
                  </h2>
                  <p className="text-sm text-slate-500">
                    拖拽紫色控制点调整曲线形状
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <PointInput
                    label="P1 X"
                    value={points.x1}
                    onChange={(v) => handleCoordChange("x1", v)}
                  />
                  <PointInput
                    label="P1 Y"
                    value={points.y1}
                    onChange={(v) => handleCoordChange("y1", v)}
                  />
                  <PointInput
                    label="P2 X"
                    value={points.x2}
                    onChange={(v) => handleCoordChange("x2", v)}
                  />
                  <PointInput
                    label="P2 Y"
                    value={points.y2}
                    onChange={(v) => handleCoordChange("y2", v)}
                  />
                </div>
              </div>
              <div className="flex justify-center">
                <BezierCanvas
                  points={points}
                  onChange={handlePointsChange}
                />
              </div>
            </div>

            <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-800/50">
              <div className="flex items-start justify-between mb-5">
                <div>
                  <h2 className="text-lg font-semibold text-white mb-1">
                    动画控制
                  </h2>
                  <p className="text-sm text-slate-500">
                    播放小球动画，对比两种缓动效果
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePlay}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-medium transition-colors shadow-lg shadow-emerald-500/20"
                  >
                    <Play size={14} /> 播放
                  </button>
                  <button
                    onClick={handleReset}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-sm font-medium transition-colors"
                  >
                    <RotateCcw size={14} /> 重置
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                <div>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-400 mb-2">
                    <Clock size={12} /> 动画时长
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="range"
                      min="0.2"
                      max="4"
                      step="0.1"
                      value={duration}
                      onChange={(e) =>
                        setDuration(parseFloat(e.target.value))
                      }
                      className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                    />
                    <span className="text-sm font-mono text-indigo-300 w-14 text-right">
                      {formatNumber(duration, 1)}s
                    </span>
                  </div>
                </div>

                <div>
                  <label className="flex items-center gap-1.5 text-xs font-medium text-slate-400 mb-2">
                    <ArrowRightLeft size={12} /> 播放方向
                  </label>
                  <div className="flex gap-1 p-1 bg-slate-800 rounded-lg">
                    {[
                      { v: "forward", l: "正向" },
                      { v: "backward", l: "反向" },
                      { v: "alternate", l: "交替" },
                    ].map((d) => (
                      <button
                        key={d.v}
                        onClick={() =>
                          setDirection(
                            d.v as "forward" | "backward" | "alternate",
                          )
                        }
                        className={`flex-1 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                          direction === d.v
                            ? "bg-indigo-500 text-white shadow"
                            : "text-slate-400 hover:text-white"
                        }`}
                      >
                        {d.l}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <AnimationCompare
                customPoints={points}
                duration={duration}
                playing={playing}
                direction={direction}
                animationKey={animationKey}
              />
            </div>
          </div>

          <div className="lg:col-span-2 space-y-6">
            <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-800/50">
              <PresetSelector
                currentPoints={points}
                onSelect={handlePresetSelect}
              />
            </div>

            <div className="bg-slate-900/50 backdrop-blur-sm rounded-2xl p-6 border border-slate-800/50">
              <CodeOutput points={points} duration={duration} />
            </div>

            <div className="bg-gradient-to-br from-indigo-500/10 to-purple-500/10 backdrop-blur-sm rounded-2xl p-5 border border-indigo-500/20">
              <h3 className="text-sm font-semibold text-indigo-200 mb-3">
                💡 使用提示
              </h3>
              <ul className="space-y-2 text-xs text-slate-400">
                <li className="flex gap-2">
                  <span className="text-indigo-400 shrink-0">•</span>
                  <span>拖拽画布中的 P1、P2 控制点改变曲线</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-indigo-400 shrink-0">•</span>
                  <span>右侧输入框可精确设置控制点坐标</span>
                </li>
                <li className="flex gap-2">
                  <span className="text-indigo-400 shrink-0">•</span>
                  <span>
                    X 轴范围 0~1（时间），Y 轴可超出 0~1（弹性效果）
                  </span>
                </li>
                <li className="flex gap-2">
                  <span className="text-indigo-400 shrink-0">•</span>
                  <span>匹配到预设时会自动高亮提示</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <footer className="mt-12 text-center text-xs text-slate-600">
          cubic-bezier curve editor · drag to explore easing functions
        </footer>
      </div>
    </div>
  );
}

function PointInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-slate-500 font-mono w-8">{label}</span>
      <input
        type="number"
        step="0.01"
        value={formatNumber(value, 2)}
        onChange={(e) => onChange(e.target.value)}
        className="w-20 px-2 py-1 text-xs font-mono rounded-md bg-slate-800 border border-slate-700 text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
      />
    </div>
  );
}
