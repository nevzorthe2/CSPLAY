import Link from "next/link";

const LINKS = [
  { href: "/play", label: "Jogar" },
  { href: "/tournaments", label: "Torneios" },
  { href: "/friends", label: "Amigos" },
  { href: "/profile", label: "Perfil" },
];

export function NavBar() {
  return (
    <header className="border-b border-white/5 bg-panel/60 backdrop-blur">
      <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
        <Link href="/play" className="text-lg font-bold tracking-tight text-foreground">
          CS<span className="text-accent">PLAY</span>
        </Link>
        <ul className="flex gap-6 text-sm text-foreground/70">
          {LINKS.map((link) => (
            <li key={link.href}>
              <Link href={link.href} className="transition-colors hover:text-foreground">
                {link.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
