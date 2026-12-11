import { ETIQUETAS_TIPO, type Competicion } from "../types/Competicion";
import { BanderaPais } from "./Visuales";

interface CompeticionDetalleProps {
  competicion: Competicion;
}

// Vista detallada de una competición mostrada dentro de un modal
export function CompeticionDetalle({ competicion }: CompeticionDetalleProps) {
  return (
    <div>
      <div>
        <p>
          <BanderaPais pais={competicion.pais} />{" "}
          <strong>{competicion.pais}</strong> ·{" "}
          {ETIQUETAS_TIPO[competicion.tipo] ?? competicion.tipo}
        </p>
        <span>{competicion.activa ? "Activa" : "Extinta"}</span>
      </div>

      <dl>
        <div>
          <dt>Año de fundación</dt>
          <dd>{competicion.anioFundacion}</dd>
        </div>
        {competicion.numeroEquipos !== undefined && (
          <div>
            <dt>Número de equipos</dt>
            <dd>{competicion.numeroEquipos}</dd>
          </div>
        )}
        <div>
          <dt>Confederación</dt>
          <dd>{competicion.confederacion || "UEFA"}</dd>
        </div>
        <div>
          <dt>Último campeón</dt>
          <dd>{competicion.ultimoCampeon || "No registrado"}</dd>
        </div>
      </dl>

      {competicion.caracteristicas &&
        competicion.caracteristicas.length > 0 && (
          <div>
            <h3>Características</h3>
            <ul>
              {competicion.caracteristicas.map((caract) => (
                <li key={caract}>{caract}</li>
              ))}
            </ul>
          </div>
        )}

      {competicion.equiposParticipantes &&
        competicion.equiposParticipantes.length > 0 && (
          <div>
            <h3>
              Equipos participantes ({competicion.equiposParticipantes.length})
            </h3>
            <ul>
              {competicion.equiposParticipantes.map((eq) => (
                <li key={eq}>{eq}</li>
              ))}
            </ul>
          </div>
        )}

      {competicion.notas && (
        <div>
          <h3>Notas</h3>
          <p>{competicion.notas}</p>
        </div>
      )}
    </div>
  );
}

export default CompeticionDetalle;
