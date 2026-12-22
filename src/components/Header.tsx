interface HeaderProps {
  onOpenExport: () => void;
  onNavigate: (sectionId: string) => void;
}

export function Header({ onOpenExport, onNavigate }: HeaderProps) {
  const links = [
    { id: 'overview', label: 'Overview' },
    { id: 'blaze', label: 'Blaze' },
    { id: 'onyxfang', label: 'Onyxfang' },
    { id: 'gallery', label: 'Gallery' },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#1E1E24] bg-[#08080A]/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6 lg:px-10">
        <a
          href="#overview"
          onClick={(e) => {
            e.preventDefault();
            onNavigate('overview');
          }}
          className="font-display text-lg font-bold tracking-tight text-[#F4F3EF] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5B731]"
        >
          Blaze &amp; Onyxfang
        </a>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A1A1AA]">
          {links.map((link) => (
            <a
              key={link.id}
              href={`#${link.id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(link.id);
              }}
              className="relative py-1 transition-colors duration-150 hover:text-[#F4F3EF] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#F5B731] after:absolute after:bottom-0 after:left-0 after:h-[1px] after:w-0 after:bg-[#F5B731] after:transition-all after:duration-150 hover:after:w-full"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <button
          type="button"
          onClick={onOpenExport}
          className="min-h-[40px] rounded-md bg-[#F5B731] px-4 py-2 text-sm font-semibold text-[#111113] transition-colors duration-150 hover:bg-[#FFC74D] active:translate-y-[1px] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F5B731]"
        >
          Export Sheet
        </button>
      </div>
    </header>
  );
}
