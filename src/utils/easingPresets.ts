export interface EasingPreset {
  name: string;
  label: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export const easingPresets: EasingPreset[] = [
  { name: "linear", label: "linear", x1: 0, y1: 0, x2: 1, y2: 1 },
  { name: "ease", label: "ease", x1: 0.25, y1: 0.1, x2: 0.25, y2: 1 },
  { name: "ease-in", label: "ease-in", x1: 0.42, y1: 0, x2: 1, y2: 1 },
  { name: "ease-out", label: "ease-out", x1: 0, y1: 0, x2: 0.58, y2: 1 },
  {
    name: "ease-in-out",
    label: "ease-in-out",
    x1: 0.42,
    y1: 0,
    x2: 0.58,
    y2: 1,
  },
  {
    name: "ease-in-back",
    label: "ease-in-back",
    x1: 0.6,
    y1: -0.28,
    x2: 0.735,
    y2: 0.045,
  },
  {
    name: "ease-out-back",
    label: "ease-out-back",
    x1: 0.175,
    y1: 0.885,
    x2: 0.32,
    y2: 1.275,
  },
  {
    name: "ease-in-out-back",
    label: "ease-in-out-back",
    x1: 0.68,
    y1: -0.55,
    x2: 0.265,
    y2: 1.55,
  },
];

export const defaultPreset = easingPresets.find(
  (p) => p.name === "ease-in-out",
)!;
