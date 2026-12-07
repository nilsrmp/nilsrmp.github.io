import type { ReactNode } from "react";

export type IconName =
  | "images"
  | "documents"
  | "uuid"
  | "code"
  | "key"
  | "colors"
  | "prompts"
  | "text"
  | "braces"
  | "clock"
  | "qr"
  | "search"
  | "close"
  | "back"
  | "refresh";

const PATHS: Record<IconName, ReactNode> = {
  images: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2.5" />
      <circle cx="8.8" cy="10" r="1.4" />
      <path d="m21 16-4.2-4.2a1.8 1.8 0 0 0-2.6 0L7 19" />
    </>
  ),
  documents: (
    <>
      <path d="M14 3H5v18h14V8z" />
      <path d="M14 3v5h5M8.5 13h7M8.5 17h4.5" />
    </>
  ),
  uuid: (
    <>
      <path d="M4.5 9h15M4.5 15h15M10.5 3.5 8.5 20.5M16 3.5l-2 17" />
    </>
  ),
  code: (
    <>
      <path d="m8.5 7-5 5 5 5M15.5 7l5 5-5 5M13.5 4.5l-3 15" />
    </>
  ),
  key: (
    <>
      <circle cx="8" cy="15.5" r="4.2" />
      <path d="m11 12.5 8-8M16.5 7l2.5 2.5M19 4.5 21.5 7" />
    </>
  ),
  colors: (
    <>
      <path d="M12 21.5a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5-2 1.6-3 3.5-3 5.5a7 7 0 0 0 7 7z" />
    </>
  ),
  prompts: (
    <>
      <path d="M4 19.3A2.6 2.6 0 0 1 6.6 16.7H20" />
      <path d="M6.6 2.5H20v19.2H6.6A2.6 2.6 0 0 1 4 19.1V5.1a2.6 2.6 0 0 1 2.6-2.6z" />
      <path d="M8.5 7.5h7M8.5 11h4.5" />
    </>
  ),
  text: (
    <>
      <path d="M4 6.5h16M4 12h16M4 17.5h9" />
    </>
  ),
  braces: (
    <>
      <path d="M8 4c-2 0-2.5 1-2.5 2.5v3c0 1.5-.7 2.5-2 2.5 1.3 0 2 1 2 2.5v3C5.5 19 6 20 8 20" />
      <path d="M16 4c2 0 2.5 1 2.5 2.5v3c0 1.5.7 2.5 2 2.5-1.3 0-2 1-2 2.5v3c0 1.5-.5 2.5-2.5 2.5" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2.5" />
    </>
  ),
  qr: (
    <>
      <rect x="4" y="4" width="6.5" height="6.5" rx="1" />
      <rect x="13.5" y="4" width="6.5" height="6.5" rx="1" />
      <rect x="4" y="13.5" width="6.5" height="6.5" rx="1" />
      <path d="M14 14h2.5v2.5H14zM19 14h1M14 19h1M17.5 19H20v-1.5" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="m16.6 16.6 4.4 4.4" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6 6 18" />,
  back: <path d="M19 12H5m7 7-7-7 7-7" />,
  refresh: (
    <>
      <path d="M20 11a8 8 0 1 0-2.6 6.9" />
      <path d="M20 4v7h-7" />
    </>
  ),
};

export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {PATHS[name]}
    </svg>
  );
}
