import type { ChapterId, Guide } from "@/lib/path/types";

/** The drawing on a guide page. The labels are real text under each picture, so they can be read and translated. */
export function GuideArt({ id, art }: { id: ChapterId; art: Guide["art"] }) {
  return (
    <figure className={`guide-art ${id}`}>
      <figcaption>{art.title}</figcaption>
      <p className="visually-hidden">{art.alt}</p>
      <ol aria-hidden="true">
        {art.labels.map((label, i) => (
          <li key={label}>
            {id === "eggs" ? <Egg stage={i} /> : id === "knife" ? <Onion cut={i} /> : <Pot part={i} />}
            <span>{label}</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

const box = { viewBox: "0 0 160 140", focusable: false } as const;

/** A poached egg cut in half, from liquid to almost firm. */
function Egg({ stage }: { stage: number }) {
  const yolk = ["#f59a12", "#f5a31c", "#f4b23a", "#f3c65f"][stage];
  return (
    <svg {...box}>
      <ellipse cx="80" cy="112" rx="66" ry="12" fill="#00000014" />
      <path d="M18 92C14 60 42 34 82 34s66 24 62 58c-2 16-28 20-64 20S20 108 18 92Z" fill="#fffdf6" stroke="#dccfb5" strokeWidth="2.5" />
      {stage === 0 ? <path d="M30 88c0-20 20-36 50-36s50 14 50 34" fill="none" stroke="#e9dfca" strokeWidth="6" strokeLinecap="round" strokeDasharray="1 13" /> : null}
      {stage < 2 ? <path d={stage === 0 ? "M52 84c0 16 4 34 8 46 3 7 11 7 12-1 1-7 4-8 8-2 6 10 15 6 15-4l10-38Z" : "M56 86c2 14 6 24 12 30 5 5 10 2 11-4 2-6 6-6 9-1 5 6 11 2 12-6l4-18Z"} fill={yolk} /> : null}
      <circle cx="80" cy="80" r="27" fill={yolk} />
      {stage > 1 ? <circle cx="80" cy="80" r={stage === 2 ? 15 : 7} fill="#f59a12" /> : null}
      <path d="M64 70c3-6 8-9 14-10" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity=".75" />
    </svg>
  );
}

/** Half an onion, root to the left: seen from above for the first and last cut, from the side for the one in between. */
function Onion({ cut }: { cut: number }) {
  const line = { fill: "none", stroke: "#d92414", strokeWidth: 3.5, strokeLinecap: "round" as const };
  const cubes = [[133, 48], [145, 58], [134, 68], [147, 77], [133, 88], [146, 96]];
  if (cut === 1) {
    return (
      <svg {...box}>
        <rect x="4" y="104" width="152" height="13" rx="5" fill="#c99a5e" />
        <path d="M23 100c-7-1-12-4-16-8M22 102c-7 1-12 1-17 0M26 92c-5-3-8-6-10-11" stroke="#9a7a4a" strokeWidth="2.4" strokeLinecap="round" fill="none" />
        <path d="M22 104C20 70 52 40 92 42c28 1 44 24 46 62Z" fill="#f6ecf3" stroke="#8d4a78" strokeWidth="3" strokeLinejoin="round" />
        <path d="M152 74H52M152 90H46" {...line} />
      </svg>
    );
  }
  return (
    <svg {...box}>
      <rect x="4" y="18" width="152" height="108" rx="12" fill="#c99a5e" />
      <path d="M22 66 10 60M20 72H7M22 78l-12 6" stroke="#7b5d31" strokeWidth="2.6" strokeLinecap="round" />
      <path d={cut ? "M20 72C26 50 46 32 76 32c16 0 30 3 42 8v64c-12 5-26 8-42 8-30 0-50-18-56-40Z" : "M20 72C26 50 46 32 76 32c34 0 62 16 68 40-6 24-34 40-68 40-30 0-50-18-56-40Z"} fill="#f6ecf3" stroke="#8d4a78" strokeWidth="3" strokeLinejoin="round" />
      {cut ? (
        <>
          <path d="M46 46h71M40 59h77M38 72h79M40 85h77M46 98h71" fill="none" stroke="#b98aab" strokeWidth="2" />
          <path d="M104 26v92M88 26v92M72 26v92" {...line} />
          {cubes.map(([x, y]) => (
            <rect key={y} x={x - 5} y={y - 5} width="10" height="10" rx="1.5" fill="#f6ecf3" stroke="#8d4a78" strokeWidth="2" />
          ))}
        </>
      ) : (
        <path d="M46 46h84M40 59h104M38 72h112M40 85h104M46 98h84" {...line} />
      )}
    </svg>
  );
}

/** Pasta, water and salt. */
function Pot({ part }: { part: number }) {
  return (
    <svg {...box}>
      <ellipse cx="80" cy="122" rx="60" ry="9" fill="#00000014" />
      {part === 0 ? (
        <>
          {[-26, -19, -12, -5, 2, 9, 16, 23].map((x, i) => (
            <path key={x} d={`M${80 + x * 1.25} ${18 + (i % 3) * 4}L${80 + x * 0.35} 70L${80 + x * 1.15} 120`} fill="none" stroke={i % 2 ? "#e6b04a" : "#f3c86c"} strokeWidth="6" strokeLinecap="round" />
          ))}
          <rect x="62" y="62" width="36" height="15" rx="4" fill="#b3241a" />
        </>
      ) : null}
      {part === 1 ? (
        <>
          <path d="M40 22h74l-6 96a6 6 0 0 1-6 5H52a6 6 0 0 1-6-5Z" fill="#fffdf8" stroke="#1b2620" strokeWidth="3" strokeLinejoin="round" />
          <path d="M42.5 50h69l-4 66a4 4 0 0 1-4 3.5H51a4 4 0 0 1-4-3.5Z" fill="#a9d3dc" />
          <path d="M114 38h12a10 10 0 0 1 10 11l-2 28a12 12 0 0 1-12 11h-11" fill="none" stroke="#1b2620" strokeWidth="5" />
          <path d="M88 50h22M93 68h15M88 86h19M93 104h12" stroke="#1b2620" strokeWidth="2.5" />
        </>
      ) : null}
      {part === 2 ? (
        <>
          <path d="M60 52h40l9 62a7 7 0 0 1-7 8H58a7 7 0 0 1-7-8Z" fill="#dcebee" stroke="#1b2620" strokeWidth="3" strokeLinejoin="round" />
          <path d="M56.5 88h47l3.5 26a4 4 0 0 1-4 5H57a4 4 0 0 1-4-5Z" fill="#fff" />
          <path d="M60 52c0-16 8-26 20-26s20 10 20 26Z" fill="#8d9a93" stroke="#1b2620" strokeWidth="3" strokeLinejoin="round" />
          <g fill="#1b2620">
            <circle cx="73" cy="38" r="2.2" />
            <circle cx="87" cy="38" r="2.2" />
            <circle cx="80" cy="44" r="2.2" />
          </g>
        </>
      ) : null}
    </svg>
  );
}
