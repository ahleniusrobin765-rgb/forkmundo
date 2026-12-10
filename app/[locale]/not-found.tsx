import Link from "next/link";

// Rendered inside the locale layout. The locale is not available here, so the text is English
// with a link back to the recipe index; the middleware sends unknown root paths to a locale first.
export default function NotFound() {
  return (
    <main className="wrap" style={{ padding: "96px 20px", textAlign: "center" }}>
      <h1>404</h1>
      <p>This page doesn&apos;t exist, or it has moved.</p>
      <p>
        <Link href="/en/recipes" className="btn">
          Recipes →
        </Link>
      </p>
    </main>
  );
}
