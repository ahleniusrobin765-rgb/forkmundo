import Link from "next/link";
import type { PostSummary } from "@/lib/posts";

/** Placeholder artwork for a post without a photo: soft stripes in the post's hue. */
export function PostArt({ id, hue, title }: { id: string; hue: number; title: string }) {
  const a = `hsl(${hue} 55% 88%)`;
  const b = `hsl(${(hue + 30) % 360} 60% 76%)`;
  const c = `hsl(${hue} 50% 45%)`;
  return (
    <svg viewBox="0 0 400 300" role="img" aria-label={title} preserveAspectRatio="xMidYMid slice">
      <defs>
        <linearGradient id={`pg-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#pg-${id})`} />
      <g fill="none" stroke={c} strokeOpacity="0.35" strokeWidth="10" strokeLinecap="round">
        <path d="M60 210 C 130 150, 200 250, 340 170" />
        <path d="M60 240 C 140 180, 210 280, 340 200" />
      </g>
      <g fill={c} fillOpacity="0.55">
        <rect x="150" y="70" width="100" height="120" rx="10" />
      </g>
      <g stroke="#fff" strokeOpacity="0.85" strokeWidth="6" strokeLinecap="round">
        <path d="M170 100h60M170 122h60M170 144h40" />
      </g>
    </svg>
  );
}

export function PostCard({
  post,
  href,
  dateLabel,
  timeLabel,
}: {
  post: PostSummary;
  href: string;
  dateLabel: string;
  timeLabel: string;
}) {
  return (
    <Link href={href} className="card post-card">
      <div className="card-media">
        {post.image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.image} alt={post.title} loading="lazy" />
        ) : (
          <PostArt id={post.id} hue={post.hue} title={post.title} />
        )}
      </div>
      <h3>{post.title}</h3>
      <p className="post-card-desc">{post.description}</p>
      <div className="card-meta">
        <time dateTime={post.published}>{dateLabel}</time>
        <span>{timeLabel}</span>
      </div>
    </Link>
  );
}
