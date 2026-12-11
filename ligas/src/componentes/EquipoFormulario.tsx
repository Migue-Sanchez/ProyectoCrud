import { useState } from "react";
import Boton from "./Boton";
import type { Competicion, IdEntidad, NuevoEquipo } from "../types/Competicion";

interface EquipoFormularioProps {
  inicial?: NuevoEquipo;
  competiciones: Competicion[];
  modo: "crear" | "editar";
  onGuardar: (datos: NuevoEquipo) => Promise<void> | void;
  onCancelar: () => void;
}

// Formulario de equipo conservado para futuras ampliaciones (escudo automático)
export function EquipoFormulario({
  inicial,
  competiciones,
  modo,
  onGuardar,
  onCancelar,
}: EquipoFormularioProps) {
  const [nombre, setNombre] = useState(inicial?.nombre ?? "");
  const [ciudad, setCiudad] = useState(inicial?.ciudad ?? "");
  const [pais, setPais] = useState(inicial?.pais ?? "");
  const [anioFundacion, setAnioFundacion] = useState(
    inicial?.fechaFuncadion ?? 1900,
  );
  const [estadio, setEstadio] = useState(inicial?.estadio ?? "");
  const [competicionesIds, setCompeticionesIds] = useState<string[]>(() => {
    if (Array.isArray(inicial?.competicionesIds)) {
      return inicial.competicionesIds.map(String);
    }
    if (inicial?.competicionId !== undefined && inicial.competicionId !== "") {
      return [String(inicial.competicionId)];
    }
    return [];
  });
  const [activo, setActivo] = useState(inicial?.activo ?? true);
  const [enviando, setEnviando] = useState(false);
  const [errorForm, setErrorForm] = useState<string | null>(null);

  function handleToggleCompeticion(id: IdEntidad) {
    const idStr = String(id);
    setCompeticionesIds((prev) =>
      prev.includes(idStr)
        ? prev.filter((item) => item !== idStr)
        : [...prev, idStr],
    );
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (
      !nombre.trim() ||
      !ciudad.trim() ||
      !pais.trim() ||
      !anioFundacion ||
      Number(anioFundacion) <= 0 ||
      !estadio.trim() ||
      competicionesIds.length === 0
    ) {
      setErrorForm(
        "Todos los campos (nombre, ciudad, país, año de fundación, estadio y al menos una competición) son obligatorios.",
      );
      return;
    }

    setErrorForm(null);
    setEnviando(true);
    try {
      await onGuardar({
        nombre: nombre.trim(),
        ciudad: ciudad.trim(),
        pais: pais.trim(),
        fechaFuncadion: Number(anioFundacion),
        estadio: estadio.trim(),
        competicionesIds,
        activo,
        escudoUrl: inicial?.escudoUrl,
      });
    } catch (err: unknown) {
      setErrorForm(
        err instanceof Error ? err.message : "No se pudo guardar el equipo.",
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
            Nombre del equipo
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
            Ciudad
            <input
              type="text"
              value={ciudad}
              onChange={(e) => setCiudad(e.target.value)}
              required
            />
          </label>
        </div>

        <div>
          <label>
            País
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
            Estadio
            <input
              type="text"
              value={estadio}
              onChange={(e) => setEstadio(e.target.value)}
              required
            />
          </label>
        </div>
      </div>

      <fieldset>
        <legend>
          Competiciones en las que participa ({competicionesIds.length}) *
        </legend>

        {competiciones.length === 0 ? (
          <p>No hay competiciones disponibles.</p>
        ) : (
          <div>
            {competiciones.map((comp) => {
              const marcada = competicionesIds.includes(String(comp.id));
              return (
                <label key={comp.id}>
                  <input
                    type="checkbox"
                    checked={marcada}
                    onChange={() => handleToggleCompeticion(comp.id)}
                  />
                  <span>{comp.nombre}</span>
                </label>
              );
            })}
          </div>
        )}
      </fieldset>

      <div>
        <label>
          <input
            type="checkbox"
            checked={activo}
            onChange={(e) => setActivo(e.target.checked)}
          />
          Equipo activo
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
              ? "Crear equipo"
              : "Guardar cambios"}
        </Boton>
      </div>
    </form>
  );
}

export default EquipoFormulario;
