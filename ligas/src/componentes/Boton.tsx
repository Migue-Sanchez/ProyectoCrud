import type { ButtonHTMLAttributes, ReactNode } from "react";

type VarianteBoton = "primary" | "secondary" | "danger" | "ghost" | "exito";
type TamanoBoton = "sm" | "md" | "lg";

interface BotonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: VarianteBoton;
  tamano?: TamanoBoton;
  cargando?: boolean;
  children: ReactNode;
}

// Botón reutilizable que bloquea clics mientras está cargando
export function Boton({
  variante = "primary",
  tamano = "md",
  cargando = false,
  disabled,
  children,
  ...resto
}: BotonProps) {
  return (
    <button
      disabled={disabled || cargando}
      aria-busy={cargando || undefined}
      data-variante={variante}
      data-tamano={tamano}
      {...resto}
    >
      {children}
    </button>
  );
}

export default Boton;
