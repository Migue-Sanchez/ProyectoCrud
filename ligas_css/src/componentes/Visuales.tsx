import { useEffect, useState } from "react";

// Mapa de nombres normalizados de países/ámbitos a códigos de bandera
const CODIGOS_PAIS: Record<string, string> = {
  espana: "es",
  spain: "es",
  inglaterra: "gb-eng",
  england: "gb-eng",
  "reino unido": "gb",
  uk: "gb",
  escocia: "gb-sct",
  gales: "gb-wls",
  italia: "it",
  italy: "it",
  alemania: "de",
  germany: "de",
  francia: "fr",
  france: "fr",
  portugal: "pt",
  "paises bajos": "nl",
  holanda: "nl",
  netherlands: "nl",
  belgica: "be",
  belgium: "be",
  suiza: "ch",
  austria: "at",
  turquia: "tr",
  grecia: "gr",
  croacia: "hr",
  polonia: "pl",
  ucrania: "ua",
  dinamarca: "dk",
  suecia: "se",
  noruega: "no",
  argentina: "ar",
  brasil: "br",
  mexico: "mx",
  "estados unidos": "us",
  europa: "eu",
  uefa: "eu",
};

// Quita tildes y pasa a minúsculas para comparar países fácilmente
function normalizar(texto: string): string {
  return texto
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

// Muestra la bandera del país o un icono genérico si no se reconoce
export function BanderaPais({ pais }: { pais: string }) {
  const clave = normalizar(pais);
  const codigo = CODIGOS_PAIS[clave];

  if (!codigo) {
    return (
      <span
        aria-hidden="true"
        className="inline-flex h-5 w-6 shrink-0 items-center justify-center rounded-xs border border-[#E2DDD0] bg-[#FAF9F6] text-xs"
      >
        🏳️
      </span>
    );
  }

  return (
    <img
      src={`https://flagcdn.com/24x18/${codigo}.png`}
      alt={`Bandera de ${pais}`}
      width={20}
      height={15}
      loading="lazy"
      className="inline-block shrink-0 rounded-xs border border-[#E2DDD0] object-cover"
    />
  );
}

// Caché en memoria para no repetir peticiones de escudo por el mismo equipo
const cacheEscudos = new Map<string, string | null>();

// Genera iniciales limpiando siglas comunes de clubes
function obtenerIniciales(nombre: string): string {
  const palabras = nombre
    .trim()
    .split(/\s+/)
    .filter(
      (p) =>
        !["fc", "cf", "cd", "ud", "rcd", "ac", "sc"].includes(p.toLowerCase()),
    );

  if (palabras.length === 0) return nombre.slice(0, 2).toUpperCase();
  if (palabras.length === 1) return palabras[0].slice(0, 2).toUpperCase();
  return (palabras[0][0] + palabras[1][0]).toUpperCase();
}

// Escudo de equipo: usa URL directa, consulta TheSportsDB o muestra iniciales
export function EscudoIniciales({
  nombre,
  escudoUrl,
}: {
  nombre: string;
  escudoUrl?: string;
}) {
  const [urlApi, setUrlApi] = useState<string | null>(() =>
    cacheEscudos.has(nombre) ? (cacheEscudos.get(nombre) ?? null) : null,
  );
  const [falloImagen, setFalloImagen] = useState(false);

  useEffect(() => {
    setFalloImagen(false);
  }, [escudoUrl, nombre]);

  useEffect(() => {
    if (escudoUrl) return;
    if (cacheEscudos.has(nombre)) {
      setUrlApi(cacheEscudos.get(nombre) ?? null);
      return;
    }

    const controller = new AbortController();
    fetch(
      `https://www.thesportsdb.com/api/v1/json/3/searchteams.php?t=${encodeURIComponent(nombre)}`,
      { signal: controller.signal },
    )
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { teams?: Array<{ strBadge?: string }> } | null) => {
        const badge = data?.teams?.[0]?.strBadge ?? null;
        cacheEscudos.set(nombre, badge);
        setUrlApi(badge);
      })
      .catch(() => {
        // Si falla la red, se muestran las iniciales como respaldo
      });

    return () => controller.abort();
  }, [nombre, escudoUrl]);

  const fuenteFinal = escudoUrl || urlApi;

  if (fuenteFinal && !falloImagen) {
    return (
      <img
        src={fuenteFinal}
        alt={`Escudo de ${nombre}`}
        width={28}
        height={28}
        loading="lazy"
        onError={() => setFalloImagen(true)}
        className="h-9 w-9 shrink-0 rounded-lg border border-[#D6D1C4] bg-[#FAF9F6] object-contain p-0.5"
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#143D32] bg-[#143D32] text-xs font-bold tracking-wider text-[#FAF9F6]"
    >
      {obtenerIniciales(nombre)}
    </span>
  );
}
