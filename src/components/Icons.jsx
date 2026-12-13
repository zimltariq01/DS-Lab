const s = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2.2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};
export const Play = () => (
  <svg {...s}>
    <path d="M7 5l12 7-12 7z" fill="currentColor" />
  </svg>
);
export const Pause = () => (
  <svg {...s}>
    <path d="M8 5v14M16 5v14" />
  </svg>
);
export const Prev = () => (
  <svg {...s}>
    <path d="M15 6l-6 6 6 6" />
  </svg>
);
export const Next = () => (
  <svg {...s}>
    <path d="M9 6l6 6-6 6" />
  </svg>
);
export const Reset = () => (
  <svg {...s}>
    <path d="M4 12a8 8 0 1 0 2.5-5.8" />
    <path d="M4 4v5h5" />
  </svg>
);
export const Sun = () => (
  <svg {...s}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
  </svg>
);
export const Moon = () => (
  <svg {...s}>
    <path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />
  </svg>
);
export const Check = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12l5 5 9-10" />
  </svg>
);
export const Lock = () => (
  <svg {...s} width="15" height="15">
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);
export const Arrow = () => (
  <svg {...s}>
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);
export const Back = () => (
  <svg {...s}>
    <path d="M19 12H5M11 6l-6 6 6 6" />
  </svg>
);
