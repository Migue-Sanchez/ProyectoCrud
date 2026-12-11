import {
  ETIQUETAS_TIPO,
  type Competicion,
  type IdEntidad,
} from "../types/Competicion";
import Boton from "./Boton";
import { BanderaPais } from "./Visuales";

interface CompeticionCardProps {
  competicion: Competicion;
  esFavorita: boolean;
  onToggleFavorita: (id: IdEntidad) => void;
  onVerDetalle: (competicion: Competicion) => void;
  onEditar: (competicion: Competicion) => void;
  onBorrar: (id: IdEntidad) => void;
}

// Tarjeta visual de una competición con acciones rápidas
export function CompeticionCard({
  competicion,
  esFavorita,
  onToggleFavorita,
  onVerDetalle,
  onEditar,
  onBorrar,
}: CompeticionCardProps) {
  return (
    <article>
      <div>
        <div>
          <h3>{competicion.nombre}</h3>
          <p>
            <BanderaPais pais={competicion.pais} />{" "}
            <span>{competicion.pais}</span> ·{" "}
            <span>{ETIQUETAS_TIPO[competicion.tipo] ?? competicion.tipo}</span>
          </p>
        </div>

        <div>
          <span>{competicion.activa ? "Activa" : "Extinta"}</span>
          <button
            type="button"
            onClick={() => onToggleFavorita(competicion.id)}
            aria-label={
              esFavorita ? "Quitar de favoritas" : "Marcar como favorita"
            }
          >
            {esFavorita ? "★" : "☆"}
          </button>
        </div>
      </div>

      <dl>
        <div>
          <dt>Fundación:</dt>
          <dd>{competicion.anioFundacion}</dd>
        </div>
        {competicion.numeroEquipos !== undefined && (
          <div>
            <dt>Equipos:</dt>
            <dd>{competicion.numeroEquipos}</dd>
          </div>
        )}
      </dl>

      {competicion.notas && <p>{competicion.notas}</p>}

      <div>
        <Boton
          type="button"
          variante="secondary"
          tamano="sm"
          onClick={() => onVerDetalle(competicion)}
        >
          Detalle
        </Boton>
        <Boton
          type="button"
          variante="primary"
          tamano="sm"
          onClick={() => onEditar(competicion)}
        >
          Editar
        </Boton>
        <Boton
          type="button"
          variante="danger"
          tamano="sm"
          onClick={() => onBorrar(competicion.id)}
        >
          Borrar
        </Boton>
      </div>
    </article>
  );
}

export default CompeticionCard;
