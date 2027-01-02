import { Pic } from "./Pic";
import { LogoMark } from "./Logo";
import { cookHue, initials, linkKind, linkLabel, type LinkKind, type ProfileLink } from "@/lib/profile";

/** Round profile picture, or the cook's initials on their own colour. */
export function CookAvatar({
  name,
  username,
  src,
  size = 48,
  className = "",
}: {
  name: string;
  username: string;
  src?: string | null;
  size?: number;
  className?: string;
}) {
  const hue = cookHue(username);
  return (
    <span
      className={`avatar ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.38, background: `hsl(${hue} 42% 38%)` }}
      aria-hidden={src ? undefined : true}
    >
      {src ? (
        <Pic src={src} alt={name} width={size} height={size} sizes={`${size}px`} priority={size > 100} />
      ) : username === "forkmundo" ? (
        <LogoMark size={size} />
      ) : (
        initials(name)
      )}
    </span>
  );
}

/** Banner photo, else the cook's latest dishes side by side, else a soft pattern in the cook's colour. */
export function CookBanner({ username, src, photos = [], alt }: { username: string; src?: string | null; photos?: string[]; alt: string }) {
  const hue = cookHue(username);
  if (!src && photos.length >= 3) {
    return (
      <div className="cook-banner dishes" aria-hidden="true">
        {photos.map((p) => (
          // The same width as the cards below, so that no extra size has to be made.
          <Pic key={p} src={p} alt="" sizes="(max-width: 620px) 100vw, 350px" priority />
        ))}
      </div>
    );
  }
  return (
    <div
      className={`cook-banner${src ? " has-photo" : ""}`}
      style={
        src
          ? undefined
          : {
              background: `radial-gradient(circle at 18% 30%, hsl(${(hue + 40) % 360} 70% 78% / 0.9), transparent 55%),
                radial-gradient(circle at 85% 75%, hsl(${(hue + 320) % 360} 65% 70% / 0.85), transparent 50%),
                linear-gradient(120deg, hsl(${hue} 45% 42%), hsl(${(hue + 30) % 360} 50% 55%))`,
            }
      }
    >
      {src ? (
        <Pic src={src} alt={alt} sizes="(max-width: 1200px) 100vw, 1160px" priority />
      ) : null}
    </div>
  );
}

const paths: Record<LinkKind, React.ReactNode> = {
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <circle cx="17.3" cy="6.7" r="0.6" fill="currentColor" />
    </>
  ),
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10 9.2v5.6l4.8-2.8z" fill="currentColor" />
    </>
  ),
  tiktok: <path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5M14 3c.5 2.6 2.3 4.3 5 4.6" />,
  facebook: <path d="M14.5 21v-8h2.7l.4-3.2h-3.1V7.9c0-.9.3-1.5 1.6-1.5h1.6V3.6a21 21 0 0 0-2.4-.1c-2.4 0-4 1.4-4 4.1v2.2H8.6V13h2.7v8" />,
  x: <path d="M4 4l16 16M20 4L4 20" />,
  pinterest: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M10.6 20.5l1.8-7.5M10 11.2c0-2.1 1.4-3.4 3.1-3.4 1.6 0 2.6 1.1 2.6 2.6 0 2-1.2 3.6-2.6 3.6-.8 0-1.3-.5-1.3-1.2" />
    </>
  ),
  threads: <path d="M16.5 11c-.5-2.5-2.2-3.6-4.3-3.6-2.8 0-4.4 2-4.4 4.6S9.3 17 12.3 17c2 0 4-1 4-3.2 0-2.6-3.6-3.3-5.6-2.3M19 8c-1.3-3-4-4.5-7-4.5C7.2 3.5 4 6.8 4 12s3.2 8.5 8 8.5c3.2 0 5.8-1.6 6.8-4.4" />,
  bluesky: <path d="M12 11c-1.5-3-5-6.5-7.5-6.5S4 9 4.6 11c.6 2 3 2.6 5.2 2.1-3.3.7-4.2 2.6-2.2 4.4 2.6 2.3 3.8-.6 4.4-2.5.6 1.9 1.8 4.8 4.4 2.5 2-1.8 1.1-3.7-2.2-4.4 2.2.5 4.6-.1 5.2-2.1.6-2-.9-6.5-3.4-6.5S13.5 8 12 11z" />,
  web: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c-2.5 2.6-3.7 5.6-3.7 9s1.2 6.4 3.7 9M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9" />
    </>
  ),
};

export function LinkIcon({ kind }: { kind: LinkKind }) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[kind]}
    </svg>
  );
}

/** The cook's links as chips. Outbound links are marked ugc + nofollow. */
export function CookLinks({ links }: { links: ProfileLink[] }) {
  if (!links.length) return null;
  return (
    <ul className="cook-links">
      {links.map((l) => (
        <li key={l.url}>
          <a href={l.url} target="_blank" rel="ugc nofollow noopener noreferrer">
            <LinkIcon kind={linkKind(l.url)} />
            <span>{linkLabel(l)}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
