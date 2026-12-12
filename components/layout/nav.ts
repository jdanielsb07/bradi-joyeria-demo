import { ArrowLeftRight, BarChart3, ClipboardList, Scale, Settings, ShoppingBag, Sunrise, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  short: string;
  icon: LucideIcon;
}

export const NAV: NavItem[] = [
  { href: "/inicio", label: "Inicio del día", short: "Inicio", icon: Sunrise },
  { href: "/vender", label: "Vender", short: "Vender", icon: ShoppingBag },
  { href: "/pedidos", label: "Pedidos", short: "Pedidos", icon: ClipboardList },
  { href: "/movimientos", label: "Entradas y salidas", short: "Movimientos", icon: ArrowLeftRight },
  { href: "/corte", label: "Corte del día", short: "Corte", icon: Scale },
  { href: "/resumen", label: "Resumen", short: "Resumen", icon: BarChart3 },
  { href: "/configuracion", label: "Configuración", short: "Ajustes", icon: Settings },
];

/** Accesos de la barra inferior en celular. */
export const NAV_MOVIL = ["/inicio", "/vender", "/corte", "/pedidos"];
