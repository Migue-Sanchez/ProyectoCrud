import type { Competicion, Equipo, IdEntidad } from "../types/Competicion";
import Boton from "./Boton";
import { BanderaPais, EscudoIniciales } from "./Visuales";

interface EquipoCardProps {
  equipo: Equipo;
  competiciones: Competicion[];
  onEditar: (equipo: Equipo) => void;
  onBorrar: (id: IdEntidad) => void;
}

// Extrae los ids de competiciones asignadas al equipo (soporta array o id único)
function obtenerIdsCompeticiones(eq: Equipo): string[] {
  if (Array.isArray(eq.competicionesIds)) {
    return eq.competicionesIds.map(String);
  }
  if (eq.competicionId !== undefined && eq.competicionId !== "") {
    return [String(eq.competicionId)];
  }
  return [];
}

// Tarjeta de equipo conservada para futuras ampliaciones
export function EquipoCard({
  equipo,
  competiciones,
  onEditar,
  onBorrar,
}: EquipoCardProps) {
  const idsAsignados = obtenerIdsCompeticiones(equipo);
  const nombresCompeticiones = idsAsignados
    .map((id) => competiciones.find((c) => String(c.id) === id)?.nombre)
    .filter((nombre): nombre is string => Boolean(nombre));

  return (
    <article className="flex flex-col justify-between rounded-xl border border-[#D6D1C4] bg-white p-5 shadow-xs transition hover:border-[#143D32]">
      <div className="space-y-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <EscudoIniciales
              nombre={equipo.nombre}
              escudoUrl={equipo.escudoUrl}
            />
            <div className="min-w-0">
              <h3 className="break-words text-base font-bold text-[#1C1B18]">
                {equipo.nombre}
              </h3>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[#4A473E]">
                <BanderaPais pais={equipo.pais} />
                <span className="truncate">
                  {equipo.ciudad}, <strong>{equipo.pais}</strong>
                </span>
              </p>
            </div>
          </div>

          <span
            className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold ${
              equipo.activo
                ? "border border-[#B7D4C8] bg-[#E3EFEA] text-[#143D32]"
                : "border border-[#D6D1C4] bg-[#EFECE6] text-[#5C584F]"
            }`}
          >
            {equipo.activo ? "Activo" : "Inactivo"}
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-2 rounded-lg border border-[#EAE6DC] bg-[#FAF9F6] p-3 text-xs">
          <div>
            <dt className="font-semibold tracking-wide text-[#5C584F] uppercase">
              Fundación:
            </dt>
            <dd className="mt-0.5 font-bold tabular-nums text-[#1C1B18]">
              {equipo.fechaFuncadion}
            </dd>
          </div>
          <div>
            <dt className="font-semibold tracking-wide text-[#5C584F] uppercase">
              Estadio:
            </dt>
            <dd className="mt-0.5 break-words font-semibold text-[#1C1B18]">
              {equipo.estadio || "No especificado"}
            </dd>
          </div>
        </dl>

        <div className="space-y-1.5">
          <span className="block text-xs font-semibold tracking-wide text-[#5C584F] uppercase">
            Competiciones ({nombresCompeticiones.length}):
          </span>
          {nombresCompeticiones.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {nombresCompeticiones.map((nombre) => (
                <span
                  key={nombre}
                  className="rounded-md border border-[#B7D4C8] bg-[#E3EFEA] px-2.5 py-1 text-xs font-semibold text-[#143D32]"
                >
                  {nombre}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#5C584F]">
              Sin competiciones asignadas
            </p>
          )}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#EAE6DC] pt-4">
        <Boton
          type="button"
          variante="primary"
          tamano="sm"
          onClick={() => onEditar(equipo)}
        >
          Editar
        </Boton>

        <Boton
          type="button"
          variante="danger"
          tamano="sm"
          onClick={() => onBorrar(equipo.id)}
        >
          Borrar
        </Boton>
      </div>
    </article>
  );
}

export default EquipoCard;
