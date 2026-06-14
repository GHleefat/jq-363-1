import { useEffect, useRef, useCallback, useState } from "react";
import { BezierPoints, clamp } from "@/utils/bezierUtils";

interface BezierCanvasProps {
  points: BezierPoints;
  onChange: (points: BezierPoints) => void;
}

const CANVAS_SIZE = 400;
const PADDING = 40;
const INNER_SIZE = CANVAS_SIZE - PADDING * 2;
const CONTROL_RADIUS = 10;
const HIT_RADIUS = 16;

type DraggingTarget = "p1" | "p2" | null;

function logicalToCanvas(x: number, y: number): [number, number] {
  return [PADDING + x * INNER_SIZE, PADDING + (1 - y) * INNER_SIZE];
}

function canvasToLogical(cx: number, cy: number): [number, number] {
  const x = (cx - PADDING) / INNER_SIZE;
  const y = 1 - (cy - PADDING) / INNER_SIZE;
  return [x, y];
}

export default function BezierCanvas({ points, onChange }: BezierCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [dragging, setDragging] = useState<DraggingTarget>(null);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    if (
      canvas.width !== CANVAS_SIZE * dpr ||
      canvas.height !== CANVAS_SIZE * dpr
    ) {
      canvas.width = CANVAS_SIZE * dpr;
      canvas.height = CANVAS_SIZE * dpr;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);
    ctx.fillStyle = "#1E293B";
    ctx.fillRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    ctx.strokeStyle = "rgba(148, 163, 184, 0.1)";
    ctx.lineWidth = 1;
    const steps = 10;
    for (let i = 0; i <= steps; i++) {
      const p = PADDING + (INNER_SIZE / steps) * i;
      ctx.beginPath();
      ctx.moveTo(PADDING, p);
      ctx.lineTo(PADDING + INNER_SIZE, p);
      ctx.moveTo(p, PADDING);
      ctx.lineTo(p, PADDING + INNER_SIZE);
      ctx.stroke();
    }

    ctx.strokeStyle = "rgba(148, 163, 184, 0.4)";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(PADDING, PADDING, INNER_SIZE, INNER_SIZE);

    ctx.fillStyle = "#94A3B8";
    ctx.font = "11px JetBrains Mono, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "top";
    ctx.fillText("0", PADDING, PADDING + INNER_SIZE + 8);
    ctx.fillText("1", PADDING + INNER_SIZE, PADDING + INNER_SIZE + 8);
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";
    ctx.fillText("0", PADDING - 8, PADDING + INNER_SIZE);
    ctx.fillText("1", PADDING - 8, PADDING);
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#64748B";
    ctx.fillText("time →", PADDING + INNER_SIZE + 6, PADDING + INNER_SIZE);
    ctx.save();
    ctx.translate(PADDING - 12, PADDING);
    ctx.rotate(-Math.PI / 2);
    ctx.textAlign = "center";
    ctx.fillText("progress →", INNER_SIZE / 2, 0);
    ctx.restore();

    const [p0x, p0y] = logicalToCanvas(0, 0);
    const [p1x, p1y] = logicalToCanvas(points.x1, points.y1);
    const [p2x, p2y] = logicalToCanvas(points.x2, points.y2);
    const [p3x, p3y] = logicalToCanvas(1, 1);

    ctx.strokeStyle = "rgba(148, 163, 184, 0.5)";
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(p0x, p0y);
    ctx.lineTo(p1x, p1y);
    ctx.moveTo(p3x, p3y);
    ctx.lineTo(p2x, p2y);
    ctx.stroke();
    ctx.setLineDash([]);

    const linearGrad = ctx.createLinearGradient(p0x, p0y, p3x, p3y);
    linearGrad.addColorStop(0, "#34D399");
    linearGrad.addColorStop(1, "#10B981");
    ctx.strokeStyle = linearGrad;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(p0x, p0y);
    ctx.bezierCurveTo(p1x, p1y, p2x, p2y, p3x, p3y);
    ctx.stroke();

    ctx.fillStyle = "#F8FAFC";
    ctx.strokeStyle = "#1E293B";
    ctx.lineWidth = 2;
    [
      [p0x, p0y],
      [p3x, p3y],
    ].forEach(([x, y]) => {
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });

    drawControlPoint(ctx, p1x, p1y, "P1", dragging === "p1");
    drawControlPoint(ctx, p2x, p2y, "P2", dragging === "p2");
  }, [points, dragging]);

  function drawControlPoint(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    label: string,
    active: boolean,
  ) {
    ctx.save();
    ctx.shadowColor = "rgba(99, 102, 241, 0.5)";
    ctx.shadowBlur = active ? 20 : 12;
    ctx.fillStyle = active ? "#818CF8" : "#6366F1";
    ctx.strokeStyle = "#C7D2FE";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x, y, CONTROL_RADIUS, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = "#E2E8F0";
    ctx.font = "bold 11px JetBrains Mono, monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = label === "P1" ? "top" : "bottom";
    ctx.fillText(
      label,
      x,
      label === "P1" ? y + CONTROL_RADIUS + 6 : y - CONTROL_RADIUS - 6,
    );
  }

  useEffect(() => {
    draw();
  }, [draw]);

  const getCanvasCoords = (
    e: React.MouseEvent<HTMLCanvasElement> | MouseEvent,
  ): [number, number] => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_SIZE / rect.width;
    const scaleY = CANVAS_SIZE / rect.height;
    return [(e.clientX - rect.left) * scaleX, (e.clientY - rect.top) * scaleY];
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const [cx, cy] = getCanvasCoords(e);
    const [p1x, p1y] = logicalToCanvas(points.x1, points.y1);
    const [p2x, p2y] = logicalToCanvas(points.x2, points.y2);
    const d1 = Math.hypot(cx - p1x, cy - p1y);
    const d2 = Math.hypot(cx - p2x, cy - p2y);
    if (d1 <= HIT_RADIUS && d1 <= d2) {
      setDragging("p1");
    } else if (d2 <= HIT_RADIUS) {
      setDragging("p2");
    }
  };

  useEffect(() => {
    if (!dragging) return;
    const handleMouseMove = (e: MouseEvent) => {
      const [cx, cy] = getCanvasCoords(e);
      let [lx, ly] = canvasToLogical(cx, cy);
      lx = clamp(lx, 0, 1);
      ly = clamp(ly, -0.5, 1.5);
      if (dragging === "p1") {
        onChange({ ...points, x1: lx, y1: ly });
      } else {
        onChange({ ...points, x2: lx, y2: ly });
      }
    };
    const handleMouseUp = () => setDragging(null);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [dragging, points, onChange]);

  return (
    <div className="relative">
      <canvas
        ref={canvasRef}
        onMouseDown={handleMouseDown}
        style={{
          width: CANVAS_SIZE,
          height: CANVAS_SIZE,
          cursor: dragging ? "grabbing" : "grab",
        }}
        className="rounded-xl shadow-2xl shadow-slate-900/50 border border-slate-700/50"
      />
    </div>
  );
}
