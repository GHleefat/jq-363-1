import { useState } from "react";
import { Copy, Check } from "lucide-react";
import {
  BezierPoints,
  buildCubicBezierString,
  findMatchingPreset,
  formatNumber,
} from "@/utils/bezierUtils";

interface CodeOutputProps {
  points: BezierPoints;
  duration: number;
}

export default function CodeOutput({ points, duration }: CodeOutputProps) {
  const [copied, setCopied] = useState(false);
  const matchedPreset = findMatchingPreset(points);

  const timingValue = matchedPreset
    ? matchedPreset.name
    : buildCubicBezierString(points);
  const cssDeclaration = `transition: all ${formatNumber(duration, 2)}s ${timingValue};`;
  const justTiming = `transition-timing-function: ${timingValue};`;

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      // ignore
    }
  };

  return (
    <div>
      <h3 className="text-sm font-semibold text-slate-300 mb-3 uppercase tracking-wide">
        CSS 代码
      </h3>
      <div className="space-y-3">
        {matchedPreset && (
          <div className="flex items-start gap-2 bg-emerald-500/10 border border-emerald-500/30 rounded-lg px-3 py-2">
            <span className="text-emerald-400 text-sm mt-0.5">✨</span>
            <div className="flex-1 min-w-0">
              <p className="text-emerald-300 text-xs font-medium">
                等同于{" "}
                <span className="font-mono font-bold">
                  {matchedPreset.name}
                </span>{" "}
                预设
              </p>
            </div>
          </div>
        )}

        <CodeBlock
          label="完整 transition"
          code={cssDeclaration}
          copied={copied}
          onCopy={() => handleCopy(cssDeclaration)}
        />
        <CodeBlock
          label="仅 timing-function"
          code={justTiming}
          copied={copied}
          onCopy={() => handleCopy(justTiming)}
        />
        {!matchedPreset && (
          <CodeBlock
            label="cubic-bezier 值"
            code={buildCubicBezierString(points)}
            copied={copied}
            onCopy={() => handleCopy(buildCubicBezierString(points))}
          />
        )}
      </div>
    </div>
  );
}

function CodeBlock({
  label,
  code,
  copied,
  onCopy,
}: {
  label: string;
  code: string;
  copied: boolean;
  onCopy: () => void;
}) {
  return (
    <div className="group rounded-lg overflow-hidden border border-slate-700/50">
      <div className="flex items-center justify-between bg-slate-900/80 px-3 py-1.5">
        <span className="text-xs text-slate-400">{label}</span>
        <button
          onClick={onCopy}
          className={`flex items-center gap-1 text-xs px-2 py-1 rounded transition-all ${
            copied
              ? "bg-emerald-500/20 text-emerald-400"
              : "text-slate-400 hover:bg-slate-700/50 hover:text-slate-200"
          }`}
        >
          {copied ? (
            <>
              <Check size={12} /> 已复制
            </>
          ) : (
            <>
              <Copy size={12} /> 复制
            </>
          )}
        </button>
      </div>
      <pre className="bg-slate-950/80 px-4 py-3 overflow-x-auto">
        <code className="font-mono text-sm text-emerald-300 whitespace-nowrap">
          {code}
        </code>
      </pre>
    </div>
  );
}
