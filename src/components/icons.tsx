// Stroke icons used across the app (no emoji, no icon font).
type P = { size?: number; color?: string; className?: string };
const base = (size: number, color: string, className?: string) => ({
  width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: color,
  strokeWidth: 2.2, strokeLinecap: "round" as const, strokeLinejoin: "round" as const,
  "aria-hidden": true, className,
});

export const Mic = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0" /><path d="M12 18v3" /></svg>
);
export const Speaker = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><path d="M11 5 6 9H2v6h4l5 4V5z" /><path d="M15.5 8.5a5 5 0 0 1 0 7" /><path d="M19 5a10 10 0 0 1 0 14" /></svg>
);
export const Arrow = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></svg>
);
export const Lock = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>
);
export const Alert = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><path d="M12 3 2 20h20L12 3z" /><path d="M12 10v4" /><path d="M12 17h.01" /></svg>
);
export const Menu = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><path d="M4 7h16" /><path d="M4 12h16" /><path d="M4 17h16" /></svg>
);
export const Close = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><path d="M6 6l12 12" /><path d="M18 6 6 18" /></svg>
);
export const Plus = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><path d="M12 5v14" /><path d="M5 12h14" /></svg>
);
export const List = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><rect x="4" y="4" width="16" height="16" rx="2" /><path d="M8 9h8" /><path d="M8 13h8" /><path d="M8 17h5" /></svg>
);
export const People = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><circle cx="9" cy="8" r="3" /><path d="M3 20a6 6 0 0 1 12 0" /><circle cx="17" cy="9" r="2.5" /><path d="M16 14.5a5 5 0 0 1 5 5" /></svg>
);
export const Globe = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><circle cx="12" cy="12" r="9" /><path d="M3 12h18" /><path d="M12 3a14 14 0 0 1 0 18" /><path d="M12 3a14 14 0 0 0 0 18" /></svg>
);
export const Help = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7" /><path d="M12 17h.01" /></svg>
);
export const Logout = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><path d="M15 4h4v16h-4" /><path d="M10 8l-4 4 4 4" /><path d="M6 12h10" /></svg>
);
export const Camera = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><path d="M4 8h3l2-3h6l2 3h3v11H4z" /><circle cx="12" cy="13" r="3.5" /></svg>
);
export const Check = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><path d="m5 12 5 5 9-10" /></svg>
);
export const Play = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><path d="M7 5v14l12-7z" /></svg>
);
export const Back = ({ size = 24, color = "currentColor", className }: P) => (
  <svg {...base(size, color, className)}><path d="M19 12H5" /><path d="m11 6-6 6 6 6" /></svg>
);
