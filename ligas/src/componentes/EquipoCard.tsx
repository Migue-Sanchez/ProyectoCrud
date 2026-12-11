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
    <article>
      <div>
        <div>
          <div>
            <EscudoIniciales
              nombre={equipo.nombre}
              escudoUrl={equipo.escudoUrl}
            />
            <div>
              <h3>{equipo.nombre}</h3>
              <p>
                <BanderaPais pais={equipo.pais} />
                <span>
                  {equipo.ciudad}, <strong>{equipo.pais}</strong>
                </span>
              </p>
            </div>
          </div>

          <span>{equipo.activo ? "Activo" : "Inactivo"}</span>
        </div>

        <dl>
          <div>
            <dt>Fundación: </dt>
            <dd>{equipo.fechaFuncadion}</dd>
          </div>
          <div>
            <dt>Estadio: </dt>
            <dd>{equipo.estadio || "No especificado"}</dd>
          </div>
        </dl>

        <div>
          <span>Competiciones ({nombresCompeticiones.length}):</span>
          {nombresCompeticiones.length > 0 ? (
            <div>
              {nombresCompeticiones.map((nombre) => (
                <span key={nombre}>{nombre}</span>
              ))}
            </div>
          ) : (
            <p>Sin competiciones asignadas</p>
          )}
        </div>
      </div>

      <div>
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
