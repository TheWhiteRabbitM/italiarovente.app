import type { CSSProperties, ReactNode } from "react";
import { thermalTextPair } from "@/lib/format";

// Testo colorato con la palette termica che resta leggibile in ENTRAMBI i temi.
//
// I colori di tempColor/anomalyColor sono tarati per sfondi chiari: usati come
// colore del testo sul tema scuro — che è il predefinito del sito — perdono
// contrasto fino a sparire (misurato in produzione: il record di freddo usciva
// a 1.34, sotto ogni soglia leggibile). Qui si calcolano entrambe le varianti
// lato server e si lascia al CSS scegliere quella del tema attivo, così il
// componente resta un Server Component e non serve conoscere il tema al render.
export function ThermalText({
  color,
  children,
  className = "",
  min,
  title,
}: {
  color: string;
  children: ReactNode;
  className?: string;
  /** Soglia di contrasto: 3 basta per testo grande (>=24px o >=18.66px bold). */
  min?: number;
  title?: string;
}) {
  const { light, dark } = thermalTextPair(color, min);
  return (
    <span
      className={`thermal-text ${className}`.trim()}
      style={{ "--tc-l": light, "--tc-d": dark } as CSSProperties}
      title={title}
    >
      {children}
    </span>
  );
}
