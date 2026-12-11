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
  type TipoCompeticion,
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
  const [filtroTipo, setFiltroTipo] = useState<"todas" | TipoCompeticion>(
    "todas",
  );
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
    const coincideTipo = filtroTipo === "todas" || c.tipo === filtroTipo;
    const coincideEstado =
      filtroEstado === "todas" ||
      (filtroEstado === "activas" && c.activa) ||
      (filtroEstado === "extintas" && !c.activa);
    const coincideFav =
      !soloFavoritas || favoritos.some((id) => mismoId(id, c.id));

    return coincideTexto && coincideTipo && coincideEstado && coincideFav;
  });

  // Etiquetas visibles de los filtros activos en cada momento
  const filtrosActivos: string[] = [];
  if (texto) filtrosActivos.push(`Búsqueda: "${busqueda.trim()}"`);
  if (filtroTipo !== "todas") {
    filtrosActivos.push(`Formato: ${ETIQUETAS_TIPO[filtroTipo] ?? filtroTipo}`);
  }
  if (filtroEstado !== "todas") {
    filtrosActivos.push(
      `Estado: ${filtroEstado === "activas" ? "Activas" : "Extintas"}`,
    );
  }
  if (soloFavoritas) filtrosActivos.push("Solo favoritas");

  function limpiarFiltros() {
    setBusqueda("");
    setFiltroTipo("todas");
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
      render: (c) => {
        const esFav = favoritos.some((id) => mismoId(id, c.id));
        return (
          <button
            type="button"
            onClick={() => handleToggleFavorita(c.id)}
            aria-label="Marcar favorita"
            className={`inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center rounded-lg border text-lg transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#143D32] sm:min-h-9 sm:min-w-9 ${
              esFav
                ? "border-[#B45309] bg-[#FEF3C7] text-[#B45309]"
                : "border-[#D6D1C4] bg-white text-[#6E6A5F] hover:border-[#B45309] hover:text-[#B45309]"
            }`}
          >
            {esFav ? "★" : "☆"}
          </button>
        );
      },
    },
    {
      key: "nombre",
      titulo: "Competición",
      render: (c) => (
        <div className="max-w-xs break-words">
          <strong className="font-semibold text-[#1C1B18]">{c.nombre}</strong>
        </div>
      ),
    },
    {
      key: "pais",
      titulo: "País / Ámbito",
      render: (c) => (
        <span className="inline-flex items-center gap-2 break-words text-[#2E2C27]">
          <BanderaPais pais={c.pais} /> <span>{c.pais}</span>
        </span>
      ),
    },
    {
      key: "anioFundacion",
      titulo: "Fundación",
      render: (c) => (
        <span className="tabular-nums text-[#3D3A33]">{c.anioFundacion}</span>
      ),
    },
    {
      key: "tipo",
      titulo: "Formato",
      render: (c) => (
        <span className="inline-block rounded-md border border-[#D6D1C4] bg-[#F6F4EF] px-2.5 py-1 text-xs font-medium text-[#2E2C27]">
          {ETIQUETAS_TIPO[c.tipo] ?? c.tipo}
        </span>
      ),
    },
    {
      key: "activa",
      titulo: "Estado",
      render: (c) => (
        <span
          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
            c.activa
              ? "border border-[#B7D4C8] bg-[#E3EFEA] text-[#143D32]"
              : "border border-[#D6D1C4] bg-[#EFECE6] text-[#5C584F]"
          }`}
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${
              c.activa ? "bg-[#143D32]" : "bg-[#787368]"
            }`}
          />
          {c.activa ? "Activa" : "Extinta"}
        </span>
      ),
    },
    {
      key: "acciones",
      titulo: "Acciones",
      render: (c) => (
        <div className="flex flex-wrap items-center gap-2.5">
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
          <span className="sm:ml-2">
            <Boton
              type="button"
              variante="danger"
              tamano="sm"
              onClick={() => handleBorrar(c.id)}
            >
              Borrar
            </Boton>
          </span>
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

  const estiloCampo =
    "w-full min-h-11 sm:min-h-10 rounded-lg border border-[#BFB9AA] bg-white px-3 py-2 text-sm text-[#1C1B18] placeholder-[#787368] transition hover:border-[#143D32] focus-visible:border-[#143D32] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#143D32]";

  return (
    <div className="min-h-screen bg-[#F6F4EF] text-[#1C1B18]">
      <main className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="rounded-xl border border-[#D6D1C4] bg-[#143D32] px-6 py-6 text-[#FAF9F6] shadow-xs">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-semibold tracking-wider text-[#C7DDD6] uppercase">
                Panel de Administración
              </p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                Gestor de Fútbol Europeo
              </h1>
              <p className="mt-1 text-sm text-[#E2ECE8]">
                Administración de competiciones.
              </p>
            </div>
            <div className="shrink-0">
              <Boton
                type="button"
                variante="exito"
                tamano="md"
                onClick={() => {
                  setErrorAccion(null);
                  setModalForm("crear");
                }}
              >
                + Nueva Competición
              </Boton>
            </div>
          </div>
        </header>

        <section
          aria-label="Filtros y acciones"
          className="space-y-4 rounded-xl border border-[#D6D1C4] bg-white p-4 shadow-xs sm:p-5"
        >
          <div className="grid grid-cols-1 items-end gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold tracking-wide text-[#3D3A33] uppercase">
                Buscar
              </span>
              <input
                type="text"
                value={busqueda}
                placeholder="Nombre, país, VAR, notas..."
                onChange={(e) => setBusqueda(e.target.value)}
                className={estiloCampo}
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold tracking-wide text-[#3D3A33] uppercase">
                Formato
              </span>
              <select
                value={filtroTipo}
                onChange={(e) =>
                  setFiltroTipo(e.target.value as "todas" | TipoCompeticion)
                }
                className={`${estiloCampo} cursor-pointer`}
              >
                <option value="todas">Todos los formatos</option>
                {TIPOS_COMPETICION.map((tipo) => (
                  <option key={tipo} value={tipo}>
                    {ETIQUETAS_TIPO[tipo] ?? tipo}
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-semibold tracking-wide text-[#3D3A33] uppercase">
                Estado
              </span>
              <select
                value={filtroEstado}
                onChange={(e) =>
                  setFiltroEstado(
                    e.target.value as "todas" | "activas" | "extintas",
                  )
                }
                className={`${estiloCampo} cursor-pointer`}
              >
                <option value="todas">Todas</option>
                <option value="activas">Activas</option>
                <option value="extintas">Extintas</option>
              </select>
            </label>

            <label className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border border-[#D6D1C4] bg-[#FAF9F6] px-3.5 py-2 text-sm font-medium text-[#1C1B18] transition hover:border-[#B45309] focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-[#143D32] sm:min-h-10">
              <input
                type="checkbox"
                checked={soloFavoritas}
                onChange={(e) => setSoloFavoritas(e.target.checked)}
                className="h-4 w-4 cursor-pointer accent-[#B45309]"
              />
              <span>Solo favoritas ({favoritos.length})</span>
            </label>
          </div>

          <div className="flex flex-col gap-3 border-t border-[#EAE6DC] pt-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-2">
              <Boton
                type="button"
                variante="ghost"
                tamano="sm"
                onClick={limpiarFiltros}
                disabled={filtrosActivos.length === 0}
              >
                Limpiar filtros
              </Boton>

              {filtrosActivos.map((etiqueta) => (
                <span
                  key={etiqueta}
                  className="inline-flex items-center rounded-md border border-[#D6D1C4] bg-[#F6F4EF] px-2.5 py-1 text-xs font-medium text-[#3D3A33]"
                >
                  {etiqueta}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Boton
                type="button"
                variante="secondary"
                tamano="sm"
                onClick={() => setVista(vista === "tabla" ? "cards" : "tabla")}
              >
                Vista {vista === "tabla" ? "Cards" : "Tabla"}
              </Boton>
            </div>
          </div>
        </section>

        {cargando && (
          <div
            role="status"
            className="rounded-xl border border-[#D6D1C4] bg-white p-8 text-center text-sm font-medium text-[#3D3A33]"
          >
            Cargando competiciones...
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-[#C98A94] bg-[#FDF2F4] p-4 text-sm text-[#7A1F2D]"
          >
            <strong className="font-semibold">Error:</strong> {error}
          </div>
        )}

        {errorAccion && (
          <div
            role="alert"
            className="rounded-xl border border-[#D9A773] bg-[#FEF6EC] p-4 text-sm text-[#8A4108]"
          >
            <strong className="font-semibold">Aviso:</strong> {errorAccion}
          </div>
        )}

        {!cargando && !error && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <p className="text-sm font-medium tabular-nums text-[#3D3A33]">
                Mostrando{" "}
                <strong className="font-bold text-[#1C1B18]">
                  {competicionesFiltradas.length}
                </strong>{" "}
                de{" "}
                <strong className="font-bold text-[#1C1B18]">
                  {competiciones.length}
                </strong>{" "}
                competiciones.
              </p>
            </div>

            {vista === "tabla" ? (
              <Tabla
                datos={competicionesFiltradas}
                columnas={columnas}
                keyExtractor={(c) => c.id}
                mensajeVacio="No se encontraron competiciones con esos filtros."
              />
            ) : competicionesFiltradas.length === 0 ? (
              <div className="space-y-3 rounded-xl border border-[#D6D1C4] bg-white p-8 text-center">
                <p className="text-base font-semibold text-[#1C1B18]">
                  No se encontraron competiciones con esos filtros.
                </p>
                <div className="pt-1">
                  <Boton
                    type="button"
                    variante="secondary"
                    tamano="sm"
                    onClick={limpiarFiltros}
                  >
                    Limpiar filtros
                  </Boton>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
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
    </div>
  );
}

export default App;
