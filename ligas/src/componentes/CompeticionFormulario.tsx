import { useState } from "react";
import Boton from "./Boton";
import {
  ETIQUETAS_TIPO,
  TIPOS_COMPETICION,
  type NuevaCompeticion,
  type TipoCompeticion,
} from "../types/Competicion";

interface CompeticionFormProps {
  inicial?: NuevaCompeticion;
  modo: "crear" | "editar";
  onGuardar: (datos: NuevaCompeticion) => Promise<void> | void;
  onCancelar: () => void;
}

// Formulario para crear o editar una competición (todos los campos obligatorios)
export function CompeticionForm({
  inicial,
  modo,
  onGuardar,
  onCancelar,
}: CompeticionFormProps) {
  const [nombre, setNombre] = useState(inicial?.nombre ?? "");
  const [pais, setPais] = useState(inicial?.pais ?? "");
  const [anioFundacion, setAnioFundacion] = useState(
    inicial?.anioFundacion ?? 1955,
  );
  const [tipo, setTipo] = useState<TipoCompeticion>(inicial?.tipo ?? "liga");
  const [activa, setActiva] = useState(inicial?.activa ?? true);
  const [notas, setNotas] = useState(inicial?.notas ?? "");
  const [caracteristicasTexto, setCaracteristicasTexto] = useState(
    (inicial?.caracteristicas ?? []).join(", "),
  );
  const [enviando, setEnviando] = useState(false);
  const [errorForm, setErrorForm] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    // Convierte el texto separado por comas en un array limpio
    const caracteristicas = caracteristicasTexto
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    if (
      !nombre.trim() ||
      !pais.trim() ||
      !anioFundacion ||
      Number(anioFundacion) <= 0 ||
      !tipo ||
      caracteristicas.length === 0 ||
      !notas.trim()
    ) {
      setErrorForm(
        "Todos los campos (nombre, país, año de fundación, formato, características y notas) son obligatorios.",
      );
      return;
    }

    setErrorForm(null);
    setEnviando(true);
    try {
      await onGuardar({
        nombre: nombre.trim(),
        pais: pais.trim(),
        anioFundacion: Number(anioFundacion),
        tipo,
        activa,
        notas: notas.trim(),
        caracteristicas,
        equiposParticipantes: inicial?.equiposParticipantes ?? [],
      });
    } catch (err: unknown) {
      setErrorForm(
        err instanceof Error
          ? err.message
          : "No se pudo guardar la competición.",
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={handleSubmit}>
      {errorForm && <p role="alert">{errorForm}</p>}

      <div>
        <div>
          <label>
            Nombre de la competición
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
            />
          </label>
        </div>

        <div>
          <label>
            País / Ámbito
            <input
              type="text"
              value={pais}
              onChange={(e) => setPais(e.target.value)}
              required
            />
          </label>
        </div>

        <div>
          <label>
            Año de fundación
            <input
              type="number"
              min={1850}
              value={anioFundacion}
              onChange={(e) => setAnioFundacion(Number(e.target.value))}
              required
            />
          </label>
        </div>

        <div>
          <label>
            Formato
            <select
              value={tipo}
              onChange={(e) => setTipo(e.target.value as TipoCompeticion)}
              required
            >
              {TIPOS_COMPETICION.map((t) => (
                <option key={t} value={t}>
                  {ETIQUETAS_TIPO[t] ?? t}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <div>
        <label>
          Características (separadas por coma)
          <input
            type="text"
            value={caracteristicasTexto}
            onChange={(e) => setCaracteristicasTexto(e.target.value)}
            placeholder="VAR, Fase de grupos, Ascensos..."
            required
          />
        </label>
      </div>

      <div>
        <label>
          Notas
          <textarea
            rows={3}
            value={notas}
            onChange={(e) => setNotas(e.target.value)}
            required
          />
        </label>
      </div>

      <div>
        <label>
          <input
            type="checkbox"
            checked={activa}
            onChange={(e) => setActiva(e.target.checked)}
          />
          Competición activa
        </label>
      </div>

      <div>
        <Boton type="button" variante="ghost" onClick={onCancelar}>
          Cancelar
        </Boton>
        <Boton
          type="submit"
          variante="primary"
          disabled={enviando}
          cargando={enviando}
        >
          {enviando
            ? "Guardando..."
            : modo === "crear"
              ? "Crear competición"
              : "Guardar cambios"}
        </Boton>
      </div>
    </form>
  );
}

export default CompeticionForm;
