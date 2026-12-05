import Link from "next/link";

export default function BenchNotFound() {
  return (
    <div>
      <h1 className="font-display text-4xl">That desk record is not here.</h1>
      <Link className="mt-3 inline-flex text-sm font-semibold text-forest" href="/bench">
        Back to the desk
      </Link>
    </div>
  );
}
