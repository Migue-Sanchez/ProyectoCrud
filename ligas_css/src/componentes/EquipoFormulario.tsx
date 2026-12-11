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

  const estiloInput =
    "mt-1.5 w-full min-h-11 sm:min-h-10 rounded-lg border border-[#BFB9AA] bg-white px-3 py-2 text-sm text-[#1C1B18] placeholder-[#787368] transition hover:border-[#143D32] focus-visible:border-[#143D32] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#143D32]";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {errorForm && (
        <p
          role="alert"
          className="rounded-lg border border-[#C98A94] bg-[#FDF2F4] p-3 text-sm font-medium text-[#7A1F2D]"
        >
          {errorForm}
        </p>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold tracking-wide text-[#3D3A33] uppercase">
            Nombre del equipo
            <input
              type="text"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              required
              className={estiloInput}
            />
          </label>
        </div>

        <div>
          <label className="block text-xs font-semibold tracking-wide text-[#3D3A33] uppercase">
            Ciudad
            <input
              type="text"
              value={ciudad}
              onChange={(e) => setCiudad(e.target.value)}
              required
              className={estiloInput}
            />
          </label>
        </div>

        <div>
          <label className="block text-xs font-semibold tracking-wide text-[#3D3A33] uppercase">
            País
            <input
              type="text"
              value={pais}
              onChange={(e) => setPais(e.target.value)}
              required
              className={estiloInput}
            />
          </label>
        </div>

        <div>
          <label className="block text-xs font-semibold tracking-wide text-[#3D3A33] uppercase">
            Año de fundación
            <input
              type="number"
              min={1850}
              value={anioFundacion}
              onChange={(e) => setAnioFundacion(Number(e.target.value))}
              required
              className={estiloInput}
            />
          </label>
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold tracking-wide text-[#3D3A33] uppercase">
            Estadio
            <input
              type="text"
              value={estadio}
              onChange={(e) => setEstadio(e.target.value)}
              required
              className={estiloInput}
            />
          </label>
        </div>
      </div>

      <fieldset className="space-y-2.5 rounded-xl border border-[#D6D1C4] bg-[#FAF9F6] p-4">
        <legend className="px-1 text-xs font-semibold tracking-wide text-[#3D3A33] uppercase">
          Competiciones en las que participa ({competicionesIds.length}) *
        </legend>

        {competiciones.length === 0 ? (
          <p className="text-sm text-[#5C584F]">
            No hay competiciones disponibles.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {competiciones.map((comp) => {
              const marcada = competicionesIds.includes(String(comp.id));
              return (
                <label
                  key={comp.id}
                  className="flex min-h-11 cursor-pointer items-center gap-2.5 rounded-lg border border-[#D6D1C4] bg-white px-3 py-2 text-sm text-[#1C1B18] transition hover:border-[#143D32]"
                >
                  <input
                    type="checkbox"
                    checked={marcada}
                    onChange={() => handleToggleCompeticion(comp.id)}
                    className="h-4 w-4 cursor-pointer accent-[#143D32]"
                  />
                  <span className="truncate">{comp.nombre}</span>
                </label>
              );
            })}
          </div>
        )}
      </fieldset>

      <div>
        <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-[#D6D1C4] bg-[#FAF9F6] px-3.5 py-2 text-sm font-medium text-[#1C1B18]">
          <input
            type="checkbox"
            checked={activo}
            onChange={(e) => setActivo(e.target.checked)}
            className="h-4 w-4 cursor-pointer accent-[#143D32]"
          />
          Equipo activo
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#EAE6DC] pt-4">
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
