import type { ReactNode } from "react";

export interface Columna<T> {
  key: string;
  titulo: string;
  render?: (fila: T) => ReactNode;
}

interface TablaProps<T> {
  datos: T[];
  columnas: Columna<T>[];
  keyExtractor: (fila: T) => string | number;
  mensajeVacio?: string;
}

// Tabla genérica reutilizable para mostrar listas de cualquier entidad
export function Tabla<T>({
  datos,
  columnas,
  keyExtractor,
  mensajeVacio = "No hay elementos para mostrar.",
}: TablaProps<T>) {
  if (datos.length === 0) {
    return <p>{mensajeVacio}</p>;
  }

  return (
    <div>
      <table>
        <thead>
          <tr>
            {columnas.map((col) => (
              <th key={col.key} scope="col">
                {col.titulo}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {datos.map((fila) => (
            <tr key={keyExtractor(fila)}>
              {columnas.map((col) => (
                <td key={col.key}>
                  {col.render
                    ? col.render(fila)
                    : String((fila as Record<string, unknown>)[col.key] ?? "")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default Tabla;
