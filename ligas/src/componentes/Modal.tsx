import { useEffect, type ReactNode } from "react";
import { createPortal } from "react-dom";
import Boton from "./Boton";

interface ModalProps {
  abierto: boolean;
  titulo: string;
  onCerrar: () => void;
  children: ReactNode;
}

// Ventana modal superpuesta encima de toda la página mediante Portal
export function Modal({ abierto, titulo, onCerrar, children }: ModalProps) {
  // Permite cerrar el modal pulsando la tecla Escape
  useEffect(() => {
    if (!abierto) return;

    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        onCerrar();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [abierto, onCerrar]);

  // Evita que se haga scroll en la página de fondo mientras el modal está abierto
  useEffect(() => {
    if (!abierto) return;
    const scrollAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = scrollAnterior;
    };
  }, [abierto]);

  if (!abierto) return null;

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-titulo"
      onClick={onCerrar}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "rgba(0, 0, 0, 0.55)",
      }}
    >
      {/* Evita que hacer clic dentro del contenido cierre el modal */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          position: "relative",
          maxHeight: "90vh",
          overflowY: "auto",
          backgroundColor: "#ffffff",
          color: "#000000",
          padding: "16px",
        }}
      >
        <div>
          <h2 id="modal-titulo">{titulo}</h2>
          <Boton
            type="button"
            variante="ghost"
            tamano="sm"
            onClick={onCerrar}
            aria-label="Cerrar ventana"
          >
            ✕
          </Boton>
        </div>

        <div>{children}</div>
      </div>
    </div>,
    document.body,
  );
}

export default Modal;
