// One-off pictures for empty states and steps, drawn like the containers.
const RIM = "#17306b";
const SHADE = "#d5dded";
const RED = "#d3362d";

const line = { stroke: RIM, strokeWidth: 3, strokeLinejoin: "round" } as const;

const steam = (
  <path
    d="M36 20c-6-6 5-9 0-16M48 20c-6-6 5-9 0-16M60 20c-6-6 5-9 0-16"
    fill="none" stroke={SHADE} strokeWidth="4" strokeLinecap="round"
  />
);

const greens = (
  <>
    <path d="M30 40C20 28 20 14 28 6c10 8 12 22 8 34z" fill="#46994d" />
    <path d="M36 40c0-14 6-24 16-28 4 12 0 22-8 30z" fill="#2f7d3b" />
    <path d="M58 42l8-30c5-1 9 2 9 6l-8 26z" fill="#d9a273" />
  </>
);

const SCENES = {
  bag: (
    <>
      {greens}
      <path d="M16 36h64l5 56H11z" fill="#fff" {...line} />
      <path d="M26 37.5h9l-1 53H22zM45 37.5h8l1 53h-9zM63 37.5h8l4 53H64z" fill={RED} />
      <path d="M32 50V34c0-20 32-20 32 0v16" fill="none" stroke={RIM} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  basket: (
    <>
      <path d="M18 48C18 4 78 4 78 48" fill="none" stroke={RIM} strokeWidth="5" />
      <path d="M12 48h72l-8 42H20z" fill="#e3bd83" {...line} />
      <path d="M17 62h62M19 76h58M34 49l4 40M48 49v40M62 49l-4 40" stroke="#b98a4b" strokeWidth="3" />
      <rect x="8" y="42" width="80" height="10" rx="3" fill={RIM} />
    </>
  ),
  receipt: (
    <>
      <path d="M20 6h56v80l-7-5-7 5-7-5-7 5-7-5-7 5-7-5-7 5z" fill="#fff" {...line} />
      <path d="M30 22h22M30 36h18M30 48h24M30 60h16" stroke={RIM} strokeWidth="4" strokeLinecap="round" />
      <path d="M62 36h5M62 48h5M62 60h5" stroke={RED} strokeWidth="4" strokeLinecap="round" />
    </>
  ),
  pot: (
    <>
      {steam}
      <path d="M4 52h12v8H4zM80 52h12v8H80z" fill={RIM} />
      <path d="M14 44h68v32c0 9-6 15-15 15H29c-9 0-15-6-15-15z" fill="#fff" {...line} />
      <path d="M68 48h11v28c0 7-4 12-11 13z" fill={SHADE} />
      <path d="M12 42c4-12 18-16 36-16s32 4 36 16z" fill="#fff" {...line} />
      <rect x="9" y="39" width="78" height="8" rx="4" fill={RIM} />
      <rect x="41" y="20" width="14" height="8" rx="3" fill={RED} />
    </>
  ),
  mug: (
    <>
      {steam}
      <path d="M70 44c22-4 22 32-2 32" fill="none" stroke={RIM} strokeWidth="7" />
      <path d="M18 34h54v46c0 6-4 11-11 11H29c-7 0-11-5-11-11z" fill="#fff" {...line} />
      <path d="M60 38h10v42c0 5-3 9-10 9z" fill={SHADE} />
      <rect x="14" y="29" width="62" height="8" rx="4" fill={RIM} />
    </>
  ),
  shelf: (
    <>
      <path d="M8 8h80v84H8z" fill="#fff" {...line} />
      <path d="M16 24h14v20H16z" fill="#efb52e" />
      <path d="M36 24h14v20H36z" fill="#5e3218" />
      <path d="M14 18h18v6H14zM34 18h18v6H34zM64 14h9v8h-9z" fill={RIM} />
      <path d="M61 26c0-3 3-4 3-6h9c0 2 3 3 3 6v18H61z" fill={RED} />
      <path d="M18 68h28c0 9-6 16-14 16s-14-7-14-16z" fill="#fff" {...line} />
      <path d="M22 66c0-8 5-12 10-12s10 4 10 12z" fill="#dd3f31" />
      <path d="M58 62h20v22H58z" fill="#f0ddb4" {...line} />
      <path d="M8 44h80v6H8zM8 84h80v8H8z" fill={RIM} />
    </>
  ),
  tiffin: (
    <>
      <path d="M22 88V26c0-22 52-22 52 0v62" fill="none" stroke={RIM} strokeWidth="5" />
      {[30, 50, 70].map((y) => (
        <g key={y}>
          <path d={`M18 ${y}h60v12c0 4-2 7-6 7H24c-4 0-6-3-6-7z`} fill="#fff" {...line} />
          <path d={`M66 ${y + 3}h10v9c0 3-2 5-5 5h-5z`} fill={SHADE} />
          <rect x="15" y={y - 3} width="66" height="6" rx="3" fill={RIM} />
        </g>
      ))}
      <path d="M22 26c4-8 14-10 26-10s22 2 26 10z" fill={RED} />
    </>
  ),
  camera: (
    <>
      <path d="M34 22l5-10h18l5 10z" fill={RIM} />
      <rect x="8" y="22" width="80" height="60" rx="8" fill="#fff" {...line} />
      <path d="M8 36h80v8H8z" fill={RED} />
      <circle cx="48" cy="53" r="20" fill="#fff" {...line} />
      <circle cx="48" cy="53" r="11" fill={RIM} />
      <circle cx="44" cy="49" r="3.5" fill="#fff" />
    </>
  ),
};

/** food-art keys that are not an item in the pantry. */
const BY_ART: Record<string, keyof typeof SCENES> = {
  "shopping-bags": "bag",
  "shopping-cart": "bag",
  basket: "basket",
  receipt: "receipt",
  "pot-of-food": "pot",
  cooking: "pot",
  "shallow-pan-of-food": "pot",
  "fork-and-knife-with-plate": "pot",
  "waving-hand": "mug",
  "house-with-garden": "shelf",
  "party-popper": "tiffin",
  sparkles: "tiffin",
  "camera-with-flash": "camera",
};

export const sceneOf = (art: string) => BY_ART[art];

export default function Scene({
  scene,
  size,
  className = "",
}: {
  scene: keyof typeof SCENES;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 96 96"
      aria-hidden
      className={`shrink-0 ${className}`}
      style={size ? { width: size, height: size } : undefined}
    >
      {SCENES[scene]}
    </svg>
  );
}
