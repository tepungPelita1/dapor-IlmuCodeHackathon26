import { useId } from "react";
import { stockOf, stockOfLook, type Look, type Produce, type Stock } from "@/lib/pantry-art";

// Illustration colours. White enamel with a navy rim; red marks what is gone.
const RIM = "#17306b";
const SHADE = "#d5dded";
const GLASS = "#edf2fa";
const RED = "#d3362d";

const JAR = "M22 24h36a9 9 0 0 1 9 9v48a9 9 0 0 1-9 9H22a9 9 0 0 1-9-9V33a9 9 0 0 1 9-9z";
const BOTTLE =
  "M33 14h14v16c0 7 11 9 11 20v35a5 5 0 0 1-5 5H27a5 5 0 0 1-5-5V50c0-11 11-13 11-20z";

// back row to front row, so a half-empty bowl loses its peak first
const HEAP = [[22, 45], [58, 45], [40, 43], [31, 30], [50, 30], [40, 17]];

function Heap({ fill, shade, count }: { fill: string; shade: string; count: number }) {
  return HEAP.slice(0, count).map(([x, y]) => (
    <g key={`${x}-${y}`}>
      <circle cx={x} cy={y} r="11.5" fill={fill} />
      <path d={`M${x + 4} ${y - 10.5}a11.5 11.5 0 0 1-9 21a14 14 0 0 0 9-21z`} fill={shade} />
    </g>
  ));
}

function Food({ produce, fill, shade, count }: {
  produce: Produce; fill: string; shade: string; count: number;
}) {
  switch (produce) {
    case "round":
      return <Heap fill={fill} shade={shade} count={count} />;
    case "noodle":
      return (
        <>
          <path d="M11 54c0-22 13-33 29-33s29 11 29 33z" fill={fill} />
          <path
            d="M18 52c0-14 9-22 20-22s17 7 17 15-6 9-12 9M28 53c0-8 5-12 11-12M62 52c1-12-5-22-15-26"
            fill="none" stroke={shade} strokeWidth="3.5" strokeLinecap="round"
          />
        </>
      );
    case "leaf":
      return [-34, -14, 8, 28].map((turn, i) => (
        <g key={turn} transform={`rotate(${turn} 40 56)`}>
          <path d="M40 56V34" stroke="#c9dfa4" strokeWidth="5" />
          <path d="M40 6c13 8 14 25 0 34C26 31 27 14 40 6z" fill={i % 2 ? shade : fill} />
          <path d="M40 12v26" stroke="#a9cf8b" strokeWidth="2" />
        </g>
      ));
    case "stalk":
      return [-30, -16, -4, 10, 24].map((turn, i) => (
        <g key={turn} transform={`rotate(${turn} 40 60)`} strokeLinecap="round">
          <path d="M40 58V12" stroke={i % 2 ? shade : fill} strokeWidth="6.5" />
          <path d="M40 58V44" stroke="#e8edc9" strokeWidth="6.5" />
        </g>
      ));
    case "chili":
      return [-38, -14, 12, 36].map((turn, i) => (
        <g key={turn} transform={`rotate(${turn} 40 58)`}>
          <path d="M34 56c-1-18 1-32 8-44 5 12 6 28 4 44z" fill={i % 2 ? shade : fill} />
          <path d="M34 50h12v8H34z" fill="#3f8a3f" />
        </g>
      ));
    case "long":
      return [-34, -10, 16, 40].map((turn, i) => (
        <g key={turn} transform={`rotate(${turn} 40 60)`}>
          <rect x="33.5" y="12" width="13" height="50" rx="6.5" fill={i % 2 ? shade : fill} />
          <path d="M37 24h6M37 34h6" stroke="#fff" strokeWidth="2" opacity=".45" strokeLinecap="round" />
        </g>
      ));
    case "banana":
      return (
        <>
          <path d="M12 22c4 22 22 32 50 28 5-1 6-6 1-7-20 0-34-8-42-24-2-4-9-3-9 3z" fill={shade} />
          <path d="M26 12c2 20 16 31 40 32 5 0 6-5 2-7-17-4-27-13-33-27-2-4-9-3-9 2z" fill={fill} />
          <path d="M26 12l-1-6 7-1 2 5z" fill="#6b4a1d" />
        </>
      );
    case "chicken":
      return (
        <>
          <path d="M55 24l9-9" stroke="#f4ead8" strokeWidth="7" />
          <circle cx="64" cy="10" r="5.5" fill="#f4ead8" />
          <circle cx="69" cy="16" r="5.5" fill="#f4ead8" />
          <path d="M60 22c5 9-1 21-12 32H12C8 36 20 24 34 22c10-2 20-8 26 0z" fill={fill} />
          <path d="M60 22c5 9-1 21-12 32H34c14-7 23-19 26-32z" fill={shade} />
          <path d="M19 42c3-8 9-12 17-13" fill="none" stroke="#f8c795" strokeWidth="5" strokeLinecap="round" />
        </>
      );
    case "meat":
      return (
        <>
          <path d="M12 54c-3-19 10-34 30-33 18 1 30 13 27 33z" fill={fill} />
          <path d="M58 26c9 6 13 16 11 28H54c6-9 8-19 4-28z" fill={shade} />
          <path d="M20 45c6-10 15-4 21-11s14-4 16-2" fill="none" stroke="#f6d3cc" strokeWidth="4" strokeLinecap="round" />
        </>
      );
    case "fish":
      return (
        <>
          <path d="M58 34l17-13-3 14 3 13z" fill={shade} />
          <path d="M3 36c10-20 40-22 58-2-16 20-46 21-58 2z" fill={fill} />
          <path d="M3 36c10-20 40-22 58-2-18-5-38-5-58 2z" fill={shade} />
          <path d="M28 20l10-9 8 10z" fill={shade} />
          <path d="M20 27c4 6 4 11 1 17" fill="none" stroke="#10204a" strokeWidth="2" />
          <circle cx="13" cy="33" r="2.8" fill="#10204a" />
        </>
      );
    case "prawn":
      return [[4, 0], [28, 6]].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`} fill="none" strokeLinecap="round">
          <path d="M34 44C40 26 28 14 14 20" stroke={fill} strokeWidth="13" />
          <path d="M31 22l-6 7M37 31l-9 3" stroke={shade} strokeWidth="2.5" />
          <path d="M14 20C6 12 6 6 10 2" stroke={shade} strokeWidth="2" />
          <circle cx="15" cy="18" r="1.8" fill="#10204a" />
        </g>
      ));
  }
}

const outline = { fill: "none", stroke: RIM, strokeWidth: 3 } as const;

function Drawing({ look, level, count, clip }: Omit<Stock, "empty"> & { clip: string }) {
  switch (look.kind) {
    case "bowl":
      return (
        <>
          <Food {...look} count={count} />
          <path d="M7 56h66c0 21-13 34-33 34S7 77 7 56z" fill="#fff" stroke={RIM} strokeWidth="3" />
          <path d="M58 60c-1 14-9 23-20 27 20 0 31-11 32-27z" fill={SHADE} />
          <rect x="3" y="51" width="74" height="8" rx="4" fill={RIM} />
        </>
      );
    case "jar": {
      const height = 62 * level;
      return (
        <>
          <clipPath id={clip}><path d={JAR} /></clipPath>
          <path d={JAR} fill={GLASS} />
          <g clipPath={`url(#${clip})`}>
            <rect x="13" y={90 - height} width="54" height={height} fill={look.fill} />
            <rect x="54" y="24" width="13" height="66" fill={RIM} opacity=".12" />
          </g>
          <rect x="20" y="33" width="5" height="44" rx="2.5" fill="#fff" opacity=".8" />
          <path d={JAR} {...outline} />
          <rect x="10" y="11" width="60" height="14" rx="3" fill={RIM} />
        </>
      );
    }
    case "bottle": {
      const height = 70 * level;
      return (
        <>
          <clipPath id={clip}><path d={BOTTLE} /></clipPath>
          <path d={BOTTLE} fill={GLASS} />
          <g clipPath={`url(#${clip})`}>
            <rect x="20" y={90 - height} width="40" height={height} fill={look.fill} />
            <rect x="50" y="10" width="10" height="82" opacity=".14" />
          </g>
          <rect x="23.5" y="58" width="33" height="17" fill="#fff" />
          <path d="M28 64h24M28 70h15" stroke={RIM} strokeWidth="2.5" />
          <path d={BOTTLE} {...outline} />
          <rect x="30" y="4" width="20" height="11" rx="2" fill={RED} />
        </>
      );
    }
    case "carton":
      return Array.from({ length: count }, (_, i) => {
        const x = 40 - (count * 23 - 2) / 2 + i * 23;
        return (
          <g key={i}>
            <rect x={x} y="44" width="21" height="46" fill="#fff" stroke={RIM} strokeWidth="3" />
            <rect x={x + 1.5} y="58" width="18" height="17" fill={look.fill} />
            <path d={`M${x} 44l4-9h13l4 9z`} fill={RIM} />
          </g>
        );
      });
    case "tin":
      return (
        <>
          <path d="M16 30h48v52c0 5-11 8-24 8s-24-3-24-8z" fill={GLASS} stroke={RIM} strokeWidth="3" />
          <path d="M17.5 42c12 5 33 5 45 0v30c-12 5-33 5-45 0z" fill={look.fill} />
          <path d="M53 45c4-.7 7-1.5 9.5-3v30c-2.5 1.5-5.5 2.3-9.5 3z" opacity=".16" />
          <ellipse cx="40" cy="30" rx="24" ry="7" fill="#fff" stroke={RIM} strokeWidth="3" />
        </>
      );
    case "packet":
      return (
        <>
          <path d="M14 22h52l-4 34 4 34H14l4-34z" fill={look.fill} stroke={RIM} strokeWidth="3" strokeLinejoin="round" />
          <path d="M52 24h12l-4 32 4 32H52c4-20 4-44 0-64z" opacity=".13" />
          <path d="M13 22h54v9H13zM13 81h54v9H13z" fill={RIM} />
          <rect x="25" y="44" width="28" height="22" rx="2" fill="#fff" />
          <path d="M30 51h18M30 59h11" stroke={RIM} strokeWidth="2.5" />
        </>
      );
    case "sack":
      return (
        <>
          <clipPath id={clip}>
            <path d="M20 20c-9 18-12 47-9 66 1 4 57 4 58 0 3-19 0-48-9-66z" />
          </clipPath>
          <path d="M20 20c-9 18-12 47-9 66 1 4 57 4 58 0 3-19 0-48-9-66z" fill="#fff" />
          <g clipPath={`url(#${clip})`}>
            <rect x="8" y={90 - 70 * level} width="64" height={70 * level} fill="#f0ddb4" />
            <path d="M54 18c8 20 10 48 6 72h14V18z" fill="#b08a3e" opacity=".28" />
          </g>
          <path d="M20 20c-9 18-12 47-9 66 1 4 57 4 58 0 3-19 0-48-9-66z" {...outline} />
          <path d="M18 20l5-12 9 6 8-8 9 8 9-6 4 12z" fill="#f0ddb4" stroke={RIM} strokeWidth="3" strokeLinejoin="round" />
          <rect x="25" y="42" width="28" height="26" fill={RED} />
          <path d="M39 47c7 5 7 11 0 16-7-5-7-11 0-16z" fill="#fff" />
        </>
      );
    case "eggs":
      return (
        <>
          {Array.from({ length: 12 }, (_, i) => {
            const x = 13 + (i % 4) * 18;
            const y = 36 + Math.floor(i / 4) * 18;
            return i < count ? (
              <g key={i}>
                <ellipse cx={x} cy={y} rx="7.6" ry="9.4" fill="#d9a273" />
                <ellipse cx={x - 2} cy={y - 3} rx="2.6" ry="3.6" fill="#f1cda9" />
              </g>
            ) : (
              <circle key={i} cx={x} cy={y + 2} r="4.5" fill="#c3cfe4" />
            );
          })}
          <path d="M3 84h74v6H3z" fill={RIM} />
        </>
      );
    case "milk": {
      const top = 88.5 - 50 * level;
      return (
        <>
          <path d="M20 34h40v56H20z" fill="#fff" stroke={RIM} strokeWidth="3" />
          <path d={`M21.5 ${top + 3}c10-8 27 6 37 0V88.5h-37z`} fill="#6aa5e3" />
          <path d="M20 34l9-17h22l9 17z" fill="#cfe0f7" stroke={RIM} strokeWidth="3" />
          <rect x="28" y="7" width="24" height="11" fill={RIM} />
        </>
      );
    }
    case "butter":
      return (
        <>
          <path d="M16 56l10-10h42l-8 10z" fill="#fff0a8" />
          <path d="M16 56h44v24H16z" fill="#f7d65a" />
          <path d="M60 56l8-10v24l-8 10z" fill="#d9b133" />
          <path d="M36 56h24v24H36z" fill="#fff" />
          <path d="M42 64h12M42 71h8" stroke={RIM} strokeWidth="2.5" />
          <path d="M5 80h70c-1 6-6 10-12 10H17C11 90 6 86 5 80z" fill={RIM} />
        </>
      );
    case "cheese":
      return (
        <>
          <path d="M10 58l48-22c9 3 13 11 13 22z" fill="#ffe27a" />
          <path d="M10 58h61v22H10z" fill="#f5bf37" />
          <circle cx="26" cy="69" r="5" fill="#d99c1c" />
          <circle cx="49" cy="72" r="4" fill="#d99c1c" />
          <circle cx="58" cy="63" r="3" fill="#d99c1c" />
          <path d="M5 80h70c-1 6-6 10-12 10H17C11 90 6 86 5 80z" fill={RIM} />
        </>
      );
    case "loaf":
      return (
        <>
          <path d="M8 90V58c-7-14 5-24 16-24h34c12 0 21 11 14 24v32z" fill="#c98544" />
          <path d="M8 90V58c-7-14 5-24 16-24s22 10 15 24v32z" fill="#f4dcb0" stroke="#a9672c" strokeWidth="3" />
          <path d="M50 44v36M61 44v36" stroke="#a9672c" strokeWidth="3" strokeLinecap="round" />
        </>
      );
    case "roll":
      return (
        <>
          <path d="M14 34v46c0 6 12 10 26 10s26-4 26-10V34z" fill="#fff" stroke={RIM} strokeWidth="3" />
          <path d="M54 40v48c7-2 10.5-5 10.5-8V36z" fill={SHADE} />
          <ellipse cx="40" cy="34" rx="26" ry="10" fill="#fff" stroke={RIM} strokeWidth="3" />
          <ellipse cx="40" cy="34" rx="8" ry="3.5" fill={RIM} />
        </>
      );
  }
}

/** What was here is gone; the food's own colour stays as a hint. */
function Gone({ look }: { look: Look }) {
  return (
    <>
      <path d={JAR} fill="#fff" stroke={RED} strokeWidth="3" strokeDasharray="7 5" />
      <rect x="10" y="11" width="60" height="14" rx="3" fill={RED} />
      <path d="M17 82h46" stroke={"fill" in look ? look.fill : SHADE} strokeWidth="5" strokeLinecap="round" />
    </>
  );
}

/**
 * An item in its container, as full as the stock says. Decorative: the name
 * and amount must be written next to it.
 */
export default function Container({
  name = "",
  look,
  quantity,
  unit,
  full,
  size,
  className = "",
}: {
  name?: string;
  /** Draw this instead of looking the name up. */
  look?: Look;
  /** Leave out to draw it full (lists, pickers). */
  quantity?: number;
  unit?: string | null;
  /** items.full_quantity: the amount after the last restock. */
  full?: number | null;
  /** Height in px; the drawing is slightly narrower. */
  size?: number;
  className?: string;
}) {
  const clip = useId();
  const { empty, ...stock } = look
    ? stockOfLook(look, quantity, unit, full)
    : stockOf(name, quantity, unit, full);
  return (
    <svg
      viewBox="0 0 80 92"
      aria-hidden
      className={`shrink-0 ${className}`}
      style={size ? { height: size, width: (size * 80) / 92 } : undefined}
    >
      {empty ? <Gone look={stock.look} /> : <Drawing {...stock} clip={clip} />}
    </svg>
  );
}
