import Link from "next/link";

export default function AdminNotFound() {
  return (
    <div>
      <h1 className="font-display text-4xl">That office record is not on file.</h1>
      <Link className="mt-3 inline-flex text-sm font-semibold text-forest" href="/admin">
        Back to the office
      </Link>
    </div>
  );
}
