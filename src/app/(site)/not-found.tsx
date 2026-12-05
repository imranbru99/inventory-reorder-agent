import Link from "next/link";

export default function SiteNotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-16">
      <h1 className="font-display text-4xl">That public page is not on the bench.</h1>
      <Link className="mt-4 inline-flex text-sm font-semibold text-forest" href="/">
        Home
      </Link>
    </div>
  );
}
