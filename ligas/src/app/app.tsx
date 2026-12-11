import { useEffect, useState } from "react";
import Boton from "../componentes/Boton";
import CompeticionCard from "../componentes/CompeticionCard";
import CompeticionDetalle from "../componentes/CompeticionDetalle";
import CompeticionForm from "../componentes/CompeticionFormulario";
import Modal from "../componentes/Modal";
import { Tabla, type Columna } from "../componentes/Tabla";
import { BanderaPais } from "../componentes/Visuales";
import { competicionesApi } from "../services/api";
import {
  ETIQUETAS_TIPO,
  TIPOS_COMPETICION,
  type Competicion,
  type IdEntidad,
  type NuevaCompeticion,
} from "../types/Competicion";

const CLAVE_FAVORITOS = "competiciones-favoritas";

// Compara IDs aunque vengan como número o texto desde json-server
const mismoId = (a: IdEntidad, b: IdEntidad) => String(a) === String(b);

// Lee favoritas guardadas en el navegador
function leerFavoritos(): IdEntidad[] {
  try {
    return JSON.parse(localStorage.getItem(CLAVE_FAVORITOS) || "[]");
  } catch {
    return [];
  }
}

export function App() {
  const [competiciones, setCompeticiones] = useState<Competicion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [errorAccion, setErrorAccion] = useState<string | null>(null);

  // Filtros, favoritas y vista actual
  const [busqueda, setBusqueda] = useState("");
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [filtroEstado, setFiltroEstado] = useState<
    "todas" | "activas" | "extintas"
  >("todas");
  const [favoritos, setFavoritos] = useState<IdEntidad[]>(leerFavoritos);
  const [soloFavoritas, setSoloFavoritas] = useState(false);
  const [vista, setVista] = useState<"tabla" | "cards">("tabla");

  // Modales: null = cerrado, "crear" = nueva, Competicion = editando esa fila
  const [modalForm, setModalForm] = useState<"crear" | Competicion | null>(
    null,
  );
  const [detalle, setDetalle] = useState<Competicion | null>(null);

  // Carga inicial desde la API
  useEffect(() => {
    competicionesApi
      .getAll()
      .then(setCompeticiones)
      .catch((e: unknown) =>
        setError(e instanceof Error ? e.message : "Error al cargar datos"),
      )
      .finally(() => setCargando(false));
  }, []);

  // Aplica todos los filtros activos
  const texto = busqueda.trim().toLowerCase();
  const competicionesFiltradas = competiciones.filter((c) => {
    const infoExtra =
      `${c.notas ?? ""} ${(c.caracteristicas ?? []).join(" ")}`.toLowerCase();
    const coincideTexto =
      !texto ||
      c.nombre.toLowerCase().includes(texto) ||
      c.pais.toLowerCase().includes(texto) ||
      infoExtra.includes(texto);
    const coincideTipo = filtroTipo === "todos" || c.tipo === filtroTipo;
    const coincideEstado =
      filtroEstado === "todas" ||
      (filtroEstado === "activas" && c.activa) ||
      (filtroEstado === "extintas" && !c.activa);
    const coincideFav =
      !soloFavoritas || favoritos.some((id) => mismoId(id, c.id));

    return coincideTexto && coincideTipo && coincideEstado && coincideFav;
  });

  function limpiarFiltros() {
    setBusqueda("");
    setFiltroTipo("todos");
    setFiltroEstado("todas");
    setSoloFavoritas(false);
  }

  // Guarda competición nueva o editada y cierra el modal
  async function handleGuardar(datos: NuevaCompeticion) {
    setErrorAccion(null);
    const editando = modalForm && modalForm !== "crear" ? modalForm : null;

    if (editando) {
      const actualizada = await competicionesApi.update(editando.id, datos);
      setCompeticiones((prev) =>
        prev.map((c) => (mismoId(c.id, editando.id) ? actualizada : c)),
      );
    } else {
      const creada = await competicionesApi.create(datos);
      setCompeticiones((prev) => [...prev, creada]);
    }

    setModalForm(null);
  }

  // Elimina una competición
  async function handleBorrar(id: IdEntidad) {
    try {
      setErrorAccion(null);
      await competicionesApi.remove(id);
      setCompeticiones((prev) => prev.filter((c) => !mismoId(c.id, id)));
      actualizarFavoritos(favoritos.filter((favId) => !mismoId(favId, id)));
    } catch (e: unknown) {
      setErrorAccion(e instanceof Error ? e.message : "Error al borrar");
    }
  }

  function actualizarFavoritos(nuevos: IdEntidad[]) {
    setFavoritos(nuevos);
    localStorage.setItem(CLAVE_FAVORITOS, JSON.stringify(nuevos));
  }

  function handleToggleFavorita(id: IdEntidad) {
    const existe = favoritos.some((favId) => mismoId(favId, id));
    const nuevos = existe
      ? favoritos.filter((favId) => !mismoId(favId, id))
      : [...favoritos, id];
    actualizarFavoritos(nuevos);
  }

  const columnas: Columna<Competicion>[] = [
    {
      key: "fav",
      titulo: "Fav",
      render: (c) => (
        <button
          type="button"
          onClick={() => handleToggleFavorita(c.id)}
          aria-label="Marcar favorita"
        >
          {favoritos.some((id) => mismoId(id, c.id)) ? "★" : "☆"}
        </button>
      ),
    },
    {
      key: "nombre",
      titulo: "Competición",
      render: (c) => <strong>{c.nombre}</strong>,
    },
    {
      key: "pais",
      titulo: "País / Ámbito",
      render: (c) => (
        <span>
          <BanderaPais pais={c.pais} /> {c.pais}
        </span>
      ),
    },
    { key: "anioFundacion", titulo: "Fundación" },
    {
      key: "tipo",
      titulo: "Formato",
      render: (c) => ETIQUETAS_TIPO[c.tipo] ?? c.tipo,
    },
    {
      key: "activa",
      titulo: "Estado",
      render: (c) => (c.activa ? "Activa" : "Extinta"),
    },
    {
      key: "acciones",
      titulo: "Acciones",
      render: (c) => (
        <div>
          <Boton
            type="button"
            variante="secondary"
            tamano="sm"
            onClick={() => setDetalle(c)}
          >
            Detalle
          </Boton>
          <Boton
            type="button"
            variante="primary"
            tamano="sm"
            onClick={() => {
              setErrorAccion(null);
              setModalForm(c);
            }}
          >
            Editar
          </Boton>
          <Boton
            type="button"
            variante="danger"
            tamano="sm"
            onClick={() => handleBorrar(c.id)}
          >
            Borrar
          </Boton>
        </div>
      ),
    },
  ];

  const compEditando = modalForm && modalForm !== "crear" ? modalForm : null;

  // Modal para crear o editar una competición
  const modalFormulario = (
    <Modal
      abierto={modalForm !== null}
      onCerrar={() => setModalForm(null)}
      titulo={
        compEditando
          ? `Editar: ${compEditando.nombre}`
          : "Nueva Competición Europea"
      }
    >
      <CompeticionForm
        key={compEditando ? String(compEditando.id) : "crear"}
        inicial={compEditando ?? undefined}
        modo={compEditando ? "editar" : "crear"}
        onGuardar={handleGuardar}
        onCancelar={() => setModalForm(null)}
      />
    </Modal>
  );

  // Modal para ver el detalle de una competición
  const modalDetalle = (
    <Modal
      abierto={detalle !== null}
      onCerrar={() => setDetalle(null)}
      titulo={detalle ? detalle.nombre : ""}
    >
      {detalle && <CompeticionDetalle competicion={detalle} />}
    </Modal>
  );

  return (
    <main>
      <header>
        <h1>Gestor de Fútbol Europeo</h1>
        <p>Administración de competiciones.</p>
      </header>

      <section aria-label="Filtros y acciones">
        <div>
          <label>
            <span>Buscar</span>
            <input
              type="text"
              value={busqueda}
              placeholder="Nombre, país, VAR, notas..."
              onChange={(e) => setBusqueda(e.target.value)}
            />
          </label>

          <label>
            <span>Formato</span>
            <select
              value={filtroTipo}
              onChange={(e) => setFiltroTipo(e.target.value)}
            >
              <option value="todos">Todos los formatos</option>
              {TIPOS_COMPETICION.map((tipo) => (
                <option key={tipo} value={tipo}>
                  {ETIQUETAS_TIPO[tipo] ?? tipo}
                </option>
              ))}
            </select>
          </label>

          <label>
            <span>Estado</span>
            <select
              value={filtroEstado}
              onChange={(e) =>
                setFiltroEstado(
                  e.target.value as "todas" | "activas" | "extintas",
                )
              }
            >
              <option value="todas">Todas</option>
              <option value="activas">Activas</option>
              <option value="extintas">Extintas</option>
            </select>
          </label>

          <label>
            <input
              type="checkbox"
              checked={soloFavoritas}
              onChange={(e) => setSoloFavoritas(e.target.checked)}
            />
            <span>Solo favoritas ({favoritos.length})</span>
          </label>
        </div>

        <div>
          <Boton
            type="button"
            variante="ghost"
            tamano="sm"
            onClick={limpiarFiltros}
          >
            Limpiar filtros
          </Boton>
          <Boton
            type="button"
            variante="secondary"
            tamano="sm"
            onClick={() => setVista(vista === "tabla" ? "cards" : "tabla")}
          >
            Vista {vista === "tabla" ? "Cards" : "Tabla"}
          </Boton>
          <Boton
            type="button"
            variante="exito"
            tamano="sm"
            onClick={() => {
              setErrorAccion(null);
              setModalForm("crear");
            }}
          >
            + Nueva Competición
          </Boton>
        </div>
      </section>

      {cargando && <p>Cargando competiciones...</p>}
      {error && <p role="alert">Error: {error}</p>}
      {errorAccion && (
        <p role="alert">
          <strong>Aviso:</strong> {errorAccion}
        </p>
      )}

      {!cargando && !error && (
        <section>
          <p>
            Mostrando {competicionesFiltradas.length} de {competiciones.length}{" "}
            competiciones.
          </p>

          {vista === "tabla" ? (
            <Tabla
              datos={competicionesFiltradas}
              columnas={columnas}
              keyExtractor={(c) => c.id}
            />
          ) : competicionesFiltradas.length === 0 ? (
            <p>No se encontraron competiciones con esos filtros.</p>
          ) : (
            <div>
              {competicionesFiltradas.map((comp) => (
                <CompeticionCard
                  key={comp.id}
                  competicion={comp}
                  esFavorita={favoritos.some((id) => mismoId(id, comp.id))}
                  onToggleFavorita={handleToggleFavorita}
                  onVerDetalle={setDetalle}
                  onEditar={(item) => {
                    setErrorAccion(null);
                    setModalForm(item);
                  }}
                  onBorrar={handleBorrar}
                />
              ))}
            </div>
          )}
        </section>
      )}

      {modalFormulario}
      {modalDetalle}
    </main>
  );
}

export default App;
