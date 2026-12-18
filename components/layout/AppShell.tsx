"use client";
import { Menu, MoreHorizontal, Smartphone, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "../ui/cn";
import { NAV, NAV_MOVIL } from "./nav";

function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <nav className="flex flex-col gap-0.5">
      {NAV.map((item) => {
        const active = pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active ? "bg-white text-brand shadow-sm" : "text-white/75 hover:bg-white/10 hover:text-white",
            )}
          >
            <Icon className={cn("size-[18px]", active ? "text-brand" : "text-white/60 group-hover:text-white")} />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col">
      <div className="px-6 pt-7 pb-6">
        <Link href="/inicio" onClick={onNavigate} className="block">
          <Image src="/logo-blanco.png" alt="Bradi Joyería" width={1114} height={504} priority className="h-auto w-[150px]" />
        </Link>
      </div>
      <div className="flex-1 overflow-y-auto px-3">
        <NavLinks onNavigate={onNavigate} />
      </div>
      <div className="px-3 pb-3">
        <Link
          href="/movil"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-lg border border-white/15 px-3 py-2 text-sm font-medium text-white/80 hover:bg-white/10 hover:text-white"
        >
          <Smartphone className="size-[18px] text-white/60" />
          Ver app móvil
        </Link>
      </div>
      <div className="border-t border-white/10 px-6 py-4">
        <p className="text-[11px] leading-relaxed text-white/50">
          Desarrollado por
          <br />
          <span className="font-medium text-white/70">FullColor Technology</span>
        </p>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
  }, [open]);

  const actual = NAV.find((n) => pathname.startsWith(n.href));

  // La presentación de la app móvil va a pantalla completa, sin barra lateral.
  if (pathname.startsWith("/movil")) return <>{children}</>;

  return (
    <div className="min-h-dvh bg-zinc-50/40">
      {/* Barra lateral (laptop) */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 bg-brand lg:block">
        <SidebarContent />
      </aside>

      {/* Barra superior (celular) */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200 bg-white/90 px-4 backdrop-blur lg:hidden">
        <Link href="/inicio" className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-lg bg-brand">
            <Image src="/icono-blanco.png" alt="" width={315} height={342} className="h-5 w-auto" />
          </span>
          <span className="text-[15px] font-semibold text-zinc-900">{actual?.label ?? "Bradi Joyería"}</span>
        </Link>
        <button onClick={() => setOpen(true)} className="-mr-2 rounded-lg p-2 text-zinc-600 hover:bg-zinc-100" aria-label="Abrir menú">
          <Menu className="size-5" />
        </button>
      </header>

      {/* Menú lateral (celular) */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="animate-fade-in absolute inset-0 bg-zinc-950/40" onClick={() => setOpen(false)} />
          <aside className="animate-modal-in absolute inset-y-0 left-0 w-72 bg-brand shadow-2xl">
            <button
              onClick={() => setOpen(false)}
              className="absolute top-4 right-3 rounded-lg p-2 text-white/70 hover:bg-white/10"
              aria-label="Cerrar menú"
            >
              <X className="size-5" />
            </button>
            <SidebarContent onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <main className="pb-24 lg:pb-10 lg:pl-60">{children}</main>

      {/* Navegación inferior (celular) */}
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-zinc-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden">
        {NAV.filter((n) => NAV_MOVIL.includes(n.href)).map((item) => {
          const active = pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn("flex flex-col items-center gap-1 py-2 text-[11px] font-medium", active ? "text-brand" : "text-zinc-500")}
            >
              <Icon className="size-5" />
              {item.short}
            </Link>
          );
        })}
        <button onClick={() => setOpen(true)} className="flex flex-col items-center gap-1 py-2 text-[11px] font-medium text-zinc-500">
          <MoreHorizontal className="size-5" />
          Más
        </button>
      </nav>
    </div>
  );
}
