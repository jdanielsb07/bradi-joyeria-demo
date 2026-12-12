"use client";
import { CheckCircle2, AlertTriangle, Info } from "lucide-react";
import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { cn } from "./cn";

type ToastTone = "success" | "error" | "info";
interface ToastItem {
  id: number;
  title: string;
  description?: string;
  tone: ToastTone;
}

const Ctx = createContext<(t: Omit<ToastItem, "id" | "tone"> & { tone?: ToastTone }) => void>(() => {});

export function useToast() {
  return useContext(Ctx);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const push = useCallback((t: Omit<ToastItem, "id" | "tone"> & { tone?: ToastTone }) => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev.slice(-2), { id, tone: "success", ...t }]);
    setTimeout(() => setItems((prev) => prev.filter((x) => x.id !== id)), 4200);
  }, []);

  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 lg:bottom-6 lg:items-end lg:px-6">
        {items.map((t) => {
          const Icon = t.tone === "success" ? CheckCircle2 : t.tone === "error" ? AlertTriangle : Info;
          return (
            <div
              key={t.id}
              role="status"
              className="animate-toast-in pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl bg-zinc-900 px-4 py-3 text-white shadow-xl"
            >
              <Icon
                className={cn(
                  "mt-0.5 size-5 shrink-0",
                  t.tone === "success" && "text-emerald-400",
                  t.tone === "error" && "text-red-400",
                  t.tone === "info" && "text-zinc-300",
                )}
              />
              <div className="min-w-0">
                <p className="text-sm font-medium">{t.title}</p>
                {t.description && <p className="tabular mt-0.5 text-[13px] text-zinc-300">{t.description}</p>}
              </div>
            </div>
          );
        })}
      </div>
    </Ctx.Provider>
  );
}
