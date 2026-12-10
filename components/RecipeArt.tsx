import type { Category } from "@/lib/i18n";

function seeded(id: string) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}

/**
 * Decorative placeholder illustration used until a recipe has a real photo.
 * Deterministic per recipe id so it never changes between builds.
 */
export function RecipeArt({ id, hue, category, title }: { id: string; hue: number; category: Category; title: string }) {
  const rnd = seeded(id);
  const bg = `hsl(${hue} 60% 86%)`;
  const bg2 = `hsl(${(hue + 25) % 360} 70% 78%)`;
  const food = `hsl(${hue} 65% 52%)`;
  const food2 = `hsl(${(hue + 40) % 360} 70% 60%)`;
  const herb = "hsl(140 38% 38%)";
  const blobs = Array.from({ length: 7 }, (_, i) => {
    const a = (i / 7) * Math.PI * 2 + rnd();
    const r = 30 + rnd() * 50;
    return { x: 200 + Math.cos(a) * r, y: 150 + Math.sin(a) * r * 0.8, s: 14 + rnd() * 18, c: i % 3 === 0 ? food2 : food };
  });
  const leaves = Array.from({ length: 5 }, () => ({ x: 140 + rnd() * 120, y: 95 + rnd() * 110, r: rnd() * 180 }));
  const dots = Array.from({ length: 18 }, () => ({ x: rnd() * 400, y: rnd() * 300, r: 2 + rnd() * 4 }));

  return (
    <svg viewBox="0 0 400 300" role="img" aria-label={title} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`g-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={bg} />
          <stop offset="1" stopColor={bg2} />
        </linearGradient>
        <radialGradient id={`p-${id}`} cx="0.45" cy="0.4" r="0.7">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="1" stopColor="#efe9df" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#g-${id})`} />
      {dots.map((d, i) => (
        <circle key={i} cx={d.x} cy={d.y} r={d.r} fill="#fff" opacity="0.35" />
      ))}
      <ellipse cx="206" cy="160" rx="132" ry="112" fill="#000" opacity="0.08" />
      <ellipse cx="200" cy="150" rx="130" ry="110" fill={`url(#p-${id})`} />
      <ellipse cx="200" cy="150" rx="100" ry="84" fill="none" stroke="#e4dccd" strokeWidth="2" />
      {category === "pasta" ? (
        <g fill="none" stroke={`hsl(${hue} 70% 70%)`} strokeWidth="6" strokeLinecap="round">
          {[0, 1, 2, 3, 4].map((i) => (
            <path
              key={i}
              d={`M${150 + i * 8} ${115 + i * 6} q ${40 + rnd() * 20} ${-30 + rnd() * 20} ${70 + rnd() * 20} ${10 + rnd() * 30} t ${-40 - rnd() * 20} ${30 + rnd() * 20}`}
            />
          ))}
        </g>
      ) : category === "baking" ? (
        <g>
          <rect x="125" y="105" width="150" height="90" rx="26" fill={`hsl(${hue} 55% 42%)`} />
          <path d="M140 120 q 60 -30 120 0" stroke={`hsl(${hue} 50% 62%)`} strokeWidth="8" fill="none" strokeLinecap="round" />
        </g>
      ) : null}
      {blobs.map((b, i) => (
        <circle key={i} cx={b.x} cy={b.y} r={b.s} fill={b.c} opacity={category === "baking" ? 0.0 : 0.92} />
      ))}
      {leaves.map((l, i) => (
        <ellipse
          key={i}
          cx={l.x}
          cy={l.y}
          rx="9"
          ry="4.5"
          fill={herb}
          transform={`rotate(${l.r} ${l.x} ${l.y})`}
        />
      ))}
    </svg>
  );
}
