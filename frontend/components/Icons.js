// components/Icons.js
// Crisp uniform-stroke geometric icons (no emojis, zero extra packages)

const base = (size = 18, className = "") => ({
  width: size,
  height: size,
  className: className || undefined,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.9,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
});

export const BrandMark = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
    <rect width="28" height="28" rx="8" fill="#0C831F" />
    <path d="M8 19.5C8 13.5 12.2 8.5 19.5 8.5C19.5 15.8 14.5 19.5 8 19.5Z" fill="#FACC15" />
    <path d="M8 19.5L15.2 12.3" stroke="#086617" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

export const SwitchIcon = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M7 10h14l-4-4" />
    <path d="M17 14H3l4 4" />
  </svg>
);

export const ArrowRightIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M5 12h14" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

export const ArrowLeftIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M19 12H5" />
    <path d="m11 18-6-6 6-6" />
  </svg>
);

export const ChevronDownIcon = ({ size = 16, className = "" }) => (
  <svg {...base(size, className)}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const SearchIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export const MapPinIcon = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="2.5" />
  </svg>
);

export const ClockIcon = ({ size = 14 }) => (
  <svg {...base(size)}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3 2" />
  </svg>
);

export const RepeatIcon = ({ size = 14 }) => (
  <svg {...base(size)}>
    <path d="M17 2l4 4-4 4" />
    <path d="M3 11V9a4 4 0 0 1 4-4h14" />
    <path d="m7 22-4-4 4-4" />
    <path d="M21 13v2a4 4 0 0 1-4 4H3" />
  </svg>
);

export const PhoneIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M22 16.9v3a2 2 0 0 1-2.2 2A19.8 19.8 0 0 1 3.1 5.2 2 2 0 0 1 5.1 3h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L9.1 11a16 16 0 0 0 3.9 3.9l1.4-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2Z" />
  </svg>
);

export const PlusIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const MinusIcon = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M5 12h14" />
  </svg>
);

export const XIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

export const CheckIcon = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="m5 12 5 5L20 7" />
  </svg>
);

export const BagIcon = ({ size = 20 }) => (
  <svg {...base(size)}>
    <path d="M6 8h12l1 12H5L6 8Z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </svg>
);

export const SproutIcon = ({ size = 20 }) => (
  <svg {...base(size)}>
    <path d="M12 21v-9" />
    <path d="M12 12c0-4-3-7-7-7 0 4 3 7 7 7Z" />
    <path d="M12 13c0-3.5 2.5-6 6.5-6 0 3.5-2.5 6-6.5 6Z" />
  </svg>
);

export const TruckIcon = ({ size = 20 }) => (
  <svg {...base(size)}>
    <path d="M2 7h12v10H2z" />
    <path d="M14 10h4l4 4v3h-8z" />
    <circle cx="6.5" cy="18" r="2" />
    <circle cx="17.5" cy="18" r="2" />
  </svg>
);

export const BikeIcon = ({ size = 20 }) => (
  <svg {...base(size)}>
    <circle cx="6" cy="17" r="3" />
    <circle cx="18" cy="17" r="3" />
    <path d="M6 17l4-8h4l4 8" />
    <path d="M10 9 9 6h3" />
  </svg>
);

export const RefreshIcon = ({ size = 16, className = "" }) => (
  <svg {...base(size, className)}>
    <path d="M3 12a9 9 0 0 1 15.4-6.4L21 8" />
    <path d="M21 3v5h-5" />
    <path d="M21 12a9 9 0 0 1-15.4 6.4L3 16" />
    <path d="M3 21v-5h5" />
  </svg>
);

export const BoxIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M21 8v8a2 2 0 0 1-1 1.7l-7 4a2 2 0 0 1-2 0l-7-4A2 2 0 0 1 3 16V8a2 2 0 0 1 1-1.7l7-4a2 2 0 0 1 2 0l7 4A2 2 0 0 1 21 8Z" />
    <path d="m3.3 7 8.7 5 8.7-5M12 22V12" />
  </svg>
);

export const ShieldCheckIcon = ({ size = 16 }) => (
  <svg {...base(size)}>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
    <path d="m9 12 2 2 4-4" />
  </svg>
);

export const TrashIcon = ({ size = 15 }) => (
  <svg {...base(size)}>
    <path d="M3 6h18M8 6V4h8v2M19 6l-1 14H6L5 6" />
  </svg>
);

export const EditIcon = ({ size = 15 }) => (
  <svg {...base(size)}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4 12.5-12.5Z" />
  </svg>
);

export const NavigationIcon = ({ size = 16 }) => (
  <svg {...base(size)}>
    <polygon points="3 11 22 2 13 21 11 13 3 11" />
  </svg>
);

export const BackspaceIcon = ({ size = 20 }) => (
  <svg {...base(size)}>
    <path d="M21 6H9l-6 6 6 6h12a1 1 0 0 0 1-1V7a1 1 0 0 0-1-1Z" />
    <path d="m12 9 6 6m0-6-6 6" />
  </svg>
);

export const MicIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <rect x="9" y="2" width="6" height="11" rx="3" />
    <path d="M5 10a7 7 0 0 0 14 0" />
    <path d="M12 17v5M8 22h8" />
  </svg>
);

export const MicOffIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M2 2l20 20" />
    <path d="M9 9v3a3 3 0 0 0 5.12 2.12M15 9.34V5a3 3 0 0 0-5.94-.6" />
    <path d="M17 16.95A7 7 0 0 1 5 12v-2m14 0v2a7 7 0 0 1-.11 1.23" />
    <path d="M12 19v3M8 22h8" />
  </svg>
);

export const PhoneOffIcon = ({ size = 18 }) => (
  <svg {...base(size)}>
    <path d="M10.68 13.31a16 16 0 0 0 3.41 2.6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7 2 2 0 0 1 1.72 2v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07" />
    <path d="M14.5 2.5A19.79 19.79 0 0 0 2.2 4.18a2 2 0 0 0 1.72 2h3a2 2 0 0 0 1.7 1.7c.1 1 .4 1.9.7 2.8" />
    <path d="M2 2l20 20" />
  </svg>
);
