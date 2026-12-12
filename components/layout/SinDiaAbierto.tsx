import { Lock } from "lucide-react";
import Link from "next/link";
import { Button } from "../ui/Button";
import { Card } from "../ui/Card";
import { EmptyState } from "../ui/EmptyState";

export function SinDiaAbierto({ accion = "registrar movimientos" }: { accion?: string }) {
  return (
    <Card className="mt-6">
      <EmptyState
        icon={<Lock />}
        title="No hay un día abierto"
        description={`Abre el día con los pesos iniciales y precios para ${accion}.`}
        action={
          <Link href="/inicio">
            <Button>Ir a Inicio del día</Button>
          </Link>
        }
      />
    </Card>
  );
}
