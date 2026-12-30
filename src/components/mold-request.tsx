import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useMoldRequestCooldown } from "@/hooks/use-mold-request-cooldown";

function formatRemaining(milliseconds: number) {
  const seconds = Math.floor(milliseconds / 1000);
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = seconds % 60;

  return `${days}d ${String(hours).padStart(2, "0")}h ${String(minutes).padStart(2, "0")}m ${String(rest).padStart(2, "0")}s`;
}

export function MoldRequestCooldown({
  nextAvailableAt,
  remaining,
  progress,
}: {
  nextAvailableAt: string;
  remaining: number;
  progress: number;
}) {
  const availableDate = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    timeZone: "America/Sao_Paulo",
  }).format(new Date(nextAvailableAt));

  return (
    <div className="mold-request-cooldown" aria-live="polite">
      <p>Você pode solicitar um novo molde na segunda-feira, dia {availableDate} às 06:00.</p>
      <strong className="mold-request-countdown">{formatRemaining(remaining)}</strong>
      <div
        className="mold-request-progress"
        role="progressbar"
        aria-label="Tempo de espera"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress)}
      >
        <span style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
}

export function MoldRequestAvailability({ userId }: { userId: string | null }) {
  const cooldown = useMoldRequestCooldown(userId);

  if (cooldown.loading)
    return <p className="mold-request-status">Verificando disponibilidade...</p>;
  if (cooldown.error) {
    return (
      <p className="mold-request-status" role="alert">
        Não foi possível verificar o prazo para um novo pedido. Atualize a página para tentar
        novamente.
      </p>
    );
  }
  if (cooldown.locked && cooldown.nextAvailableAt) {
    return (
      <MoldRequestCooldown
        nextAvailableAt={cooldown.nextAvailableAt}
        remaining={cooldown.remaining}
        progress={cooldown.progress}
      />
    );
  }

  return (
    <Link to="/pedir-molde" className="mold-request-button">
      Solicitar meu molde <ArrowRight size={17} />
    </Link>
  );
}
