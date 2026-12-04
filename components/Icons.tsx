type IconProps = { size?: number; className?: string };

const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.6,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  "aria-hidden": true,
});

export function IconLaptop({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <rect x="4" y="5" width="16" height="11" rx="1.6" />
      <path d="M2 18.5h20" />
    </svg>
  );
}

export function IconMouse({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <rect x="7" y="2.5" width="10" height="19" rx="5" />
      <path d="M12 7v4" />
    </svg>
  );
}

export function IconMonitor({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <rect x="2.5" y="4" width="19" height="12" rx="1.6" />
      <path d="M9 20h6M12 16v4" />
    </svg>
  );
}

export function IconHeadphones({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
      <path d="M4 14a2.5 2.5 0 0 1 2.5 2.5v2A2.5 2.5 0 0 1 4 21a2 2 0 0 1-2-2v-3.5A1.5 1.5 0 0 1 3.5 14Z" />
      <path d="M20 14a2.5 2.5 0 0 0-2.5 2.5v2A2.5 2.5 0 0 0 20 21a2 2 0 0 0 2-2v-3.5a1.5 1.5 0 0 0-1.5-1.5Z" />
    </svg>
  );
}

export function IconSoftware({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <rect x="3" y="3" width="7" height="7" rx="1.4" />
      <rect x="14" y="3" width="7" height="7" rx="1.4" />
      <rect x="3" y="14" width="7" height="7" rx="1.4" />
      <path d="M14 17.5h7M17.5 14v7" />
    </svg>
  );
}

export function IconCheck({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="m4 12.5 5 5L20 6.5" />
    </svg>
  );
}

export function IconShield({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M12 2.8 4.5 6v6c0 4.4 3 8 7.5 9.2 4.5-1.2 7.5-4.8 7.5-9.2V6Z" />
      <path d="m9 12 2.2 2.2L15.5 10" />
    </svg>
  );
}

export function IconTruck({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M2.5 6.5h10v10h-10z" />
      <path d="M12.5 10h4l3 3v3.5h-7" />
      <circle cx="6.5" cy="18" r="1.8" />
      <circle cx="17" cy="18" r="1.8" />
    </svg>
  );
}

export function IconSupport({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.7.4-1.2 1-1.2 1.8v.3" />
      <path d="M12 17h.01" />
    </svg>
  );
}

export function IconSpark({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M12 3v4M12 17v4M3 12h4M17 12h4M6.4 6.4l2.6 2.6M15 15l2.6 2.6M17.6 6.4 15 9M9 15l-2.6 2.6" />
    </svg>
  );
}

export function IconArrow({ size = 15 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M4 12h16M14 6l6 6-6 6" />
    </svg>
  );
}

export function IconKey({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <circle cx="8" cy="8" r="4.2" />
      <path d="m11.2 11.2 8 8M16.5 15.5l2-2M19 18l2-2" />
    </svg>
  );
}

export function IconWhatsapp({ size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12.04 2C6.6 2 2.2 6.4 2.2 11.84c0 1.9.53 3.68 1.46 5.2L2 22l5.1-1.6a9.8 9.8 0 0 0 4.94 1.33h.01c5.43 0 9.84-4.4 9.84-9.84S17.47 2 12.04 2Zm0 17.94h-.01a8.1 8.1 0 0 1-4.14-1.13l-.3-.18-3.02.95.96-2.95-.19-.3a8.06 8.06 0 0 1-1.24-4.3 8.1 8.1 0 0 1 13.84-5.72 8.06 8.06 0 0 1 2.37 5.74 8.1 8.1 0 0 1-8.27 8.09Zm4.44-6.06c-.24-.12-1.44-.71-1.66-.79-.22-.08-.38-.12-.55.12-.16.24-.63.79-.77.95-.14.16-.28.18-.52.06-.24-.12-1.03-.38-1.96-1.21-.72-.65-1.21-1.44-1.35-1.68-.14-.24-.02-.37.1-.49.11-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.55-1.32-.75-1.8-.2-.48-.4-.41-.55-.42h-.47c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.7 2.6 4.12 3.64.58.25 1.03.4 1.38.51.58.19 1.11.16 1.53.1.47-.07 1.44-.59 1.64-1.16.2-.57.2-1.06.14-1.16-.06-.1-.22-.16-.46-.28Z" />
    </svg>
  );
}

export function IconInstagram({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.2 6.8h.01" />
    </svg>
  );
}

export function IconFacebook({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <path d="M14.6 7.8h-1.3a2.1 2.1 0 0 0-2.1 2.1V19" />
      <path d="M9.4 12.4h5" />
    </svg>
  );
}

export function IconMail({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <rect x="2.5" y="4.5" width="19" height="15" rx="2" />
      <path d="m3 6.5 9 6.5 9-6.5" />
    </svg>
  );
}

export function IconPin({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M12 21s7-5.6 7-11a7 7 0 1 0-14 0c0 5.4 7 11 7 11Z" />
      <circle cx="12" cy="10" r="2.5" />
    </svg>
  );
}

export function IconClock({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}

export function IconPalette({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M12 3a9 9 0 1 0 0 18c1.1 0 1.8-.8 1.8-1.8 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-1 .8-1.8 1.8-1.8H16a5 5 0 0 0 5-5c0-3.9-4-7-9-7Z" />
      <circle cx="7.5" cy="11.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="10" cy="7.5" r="1.1" fill="currentColor" stroke="none" />
      <circle cx="15" cy="8" r="1.1" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function IconGrid({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <rect x="3" y="3" width="7.5" height="7.5" rx="1.4" />
      <rect x="13.5" y="3" width="7.5" height="7.5" rx="1.4" />
      <rect x="3" y="13.5" width="7.5" height="7.5" rx="1.4" />
      <rect x="13.5" y="13.5" width="7.5" height="7.5" rx="1.4" />
    </svg>
  );
}

export function IconSettings({ size = 18 }: IconProps) {
  return (
    <svg {...base(size)}>
      <circle cx="12" cy="12" r="3.2" />
      <path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1 2 2 0 1 1-4 0 1.6 1.6 0 0 0-2.7-1.1l-.1.1A2 2 0 1 1 4.6 17l.1-.1A1.6 1.6 0 0 0 3.6 14a2 2 0 1 1 0-4 1.6 1.6 0 0 0 1.1-2.7l-.1-.1A2 2 0 1 1 7.4 4.4l.1.1a1.6 1.6 0 0 0 2.7-1.1 2 2 0 1 1 4 0 1.6 1.6 0 0 0 2.7 1.1l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0 1.1 2.7 2 2 0 1 1 0 4 1.6 1.6 0 0 0-1.4 1Z" />
    </svg>
  );
}

export function IconPlus({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

export function IconTrash({ size = 15 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M4 7h16M9.5 7V5h5v2M6.5 7l.8 12.5h9.4L17.5 7" />
    </svg>
  );
}

export function IconLogout({ size = 16 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M15 4h3.5A1.5 1.5 0 0 1 20 5.5v13a1.5 1.5 0 0 1-1.5 1.5H15" />
      <path d="M10 8.5 6 12l4 3.5M6 12h9" />
    </svg>
  );
}

export function IconExternal({ size = 14 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M14 4h6v6M20 4l-8.5 8.5" />
      <path d="M19 14v5.5A1.5 1.5 0 0 1 17.5 21h-12A1.5 1.5 0 0 1 4 19.5v-12A1.5 1.5 0 0 1 5.5 6H11" />
    </svg>
  );
}

export function IconUpload({ size = 15 }: IconProps) {
  return (
    <svg {...base(size)}>
      <path d="M12 16V4M7.5 8.5 12 4l4.5 4.5" />
      <path d="M4 15v4.5A1.5 1.5 0 0 0 5.5 21h13a1.5 1.5 0 0 0 1.5-1.5V15" />
    </svg>
  );
}
