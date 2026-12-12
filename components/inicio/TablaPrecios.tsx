"use client";
import { dinero } from "@/lib/format";
import type { PreciosGramo } from "@/lib/types";
import { Input } from "../ui/Field";
import { Table, Td, Th } from "../ui/Table";

export function TablaPrecios({ precios, onChange }: { precios: PreciosGramo; onChange?: (p: PreciosGramo) => void }) {
  const set = (m: "10k" | "14k", t: "mayoreo" | "menudeo", v: string) => {
    if (!onChange || !/^\d*\.?\d{0,2}$/.test(v)) return;
    onChange({ ...precios, [m]: { ...precios[m], [t]: Number(v) || 0 } });
  };
  return (
    <Table>
      <thead>
        <tr>
          <Th>Precio del gramo</Th>
          <Th align="right">Mayoreo</Th>
          <Th align="right">Menudeo</Th>
        </tr>
      </thead>
      <tbody>
        {(["10k", "14k"] as const).map((m) => (
          <tr key={m}>
            <Td className="font-medium text-zinc-900">Oro {m}</Td>
            {(["mayoreo", "menudeo"] as const).map((t) => (
              <Td key={t} align="right" className={onChange ? "py-2" : "font-medium text-zinc-900"}>
                {onChange ? (
                  <div className="ml-auto w-32">
                    <Input
                      inputMode="decimal"
                      prefix="$"
                      className="tabular h-9 text-right"
                      value={String(precios[m][t])}
                      onChange={(e) => set(m, t, e.target.value)}
                      aria-label={`Precio ${m} ${t}`}
                    />
                  </div>
                ) : (
                  dinero(precios[m][t])
                )}
              </Td>
            ))}
          </tr>
        ))}
      </tbody>
    </Table>
  );
}
