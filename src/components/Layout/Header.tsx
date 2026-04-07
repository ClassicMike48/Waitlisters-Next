import Link from "next/link";

export default function Header() {
  return (
    <header className="bg-blue-500">
      <nav className="flex items-center justify-between pr-5 pl-5">
        <Link
          href={"/"}
          className="m-1 rounded-lg bg-blue-400 pr-2 pl-2 text-nowrap"
        >
          Waitlisters - Next edition
        </Link>
        <div className="flex justify-between gap-1 rounded-lg bg-blue-400">
          <Link
            href={"/login"}
            className="rounded-lg pr-1 pl-1 hover:bg-blue-700"
          >
            login
          </Link>
          <Link
            href={"/register"}
            className="rounded-lg pr-1 pl-1 hover:bg-blue-700"
          >
            register
          </Link>
        </div>
      </nav>
    </header>
  );
}
