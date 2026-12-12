function piezaEsmalte(id, colorClaro, colorOscuro, colorBorde, contenido) {
  return `<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <radialGradient id="grad-${id}" cx="35%" cy="30%" r="75%">
        <stop offset="0%" stop-color="${colorClaro}"/>
        <stop offset="100%" stop-color="${colorOscuro}"/>
      </radialGradient>
    </defs>
    <circle cx="24" cy="24" r="21" fill="#0b1329" stroke="${colorBorde}" stroke-width="1.5"/>
    <circle cx="24" cy="24" r="18" fill="url(#grad-${id})"/>
    <ellipse cx="18" cy="15" rx="7" ry="4" fill="#ffffff" opacity="0.22" transform="rotate(-25 18 15)"/>
    ${contenido}
  </svg>`;
}

export function svgBienvenida() {
  return piezaEsmalte(
    "bienvenida", "#7dd3fc", "#0369a1", "#38bdf8",
    `<text x="24" y="30" font-size="16" text-anchor="middle" fill="#0b1329" font-weight="bold">π</text>`
  );
}

export function svgPrimeros50() {
  return piezaEsmalte(
    "primeros50", "#fde68a", "#b45309", "#fbbf24",
    `<text x="24" y="28" font-size="10" text-anchor="middle" fill="#0b1329" font-weight="bold">TOP 50</text>`
  );
}

export function svgExamenPerfecto() {
  return piezaEsmalte(
    "examenPerfecto", "#86efac", "#166534", "#4ade80",
    `<text x="24" y="30" font-size="16" text-anchor="middle" fill="#0b1329" font-weight="bold">★</text>`
  );
}

export function svgRacha7() {
  return piezaEsmalte(
    "racha7", "#fdba74", "#9a3412", "#fb923c",
    `<text x="24" y="30" font-size="16" text-anchor="middle" fill="#0b1329" font-weight="bold">🔥</text>`
  );
}

export function svgRachaRecord() {
  return piezaEsmalte(
    "rachaRecord", "#d8b4fe", "#6b21a8", "#c084fc",
    `<text x="24" y="30" font-size="16" text-anchor="middle" fill="#0b1329" font-weight="bold">⏱</text>`
  );
}

export function svgMateatleta() {
  return piezaEsmalte(
    "mateatleta", "#7dd3fc", "#075985", "#38bdf8",
    `<text x="24" y="30" font-size="16" text-anchor="middle" fill="#0b1329" font-weight="bold">🏆</text>`
  );
}

export const MEDALLA_SVG = {
  bienvenida: svgBienvenida,
  primeros50: svgPrimeros50,
  examenPerfecto: svgExamenPerfecto,
  racha7: svgRacha7,
  rachaRecord: svgRachaRecord,
  mateatleta: svgMateatleta
};

// Niveles de dominio por tema: 0 = sin empezar, 1-5 = bronce, plata, oro, diamante, obsidiana.
export const NOMBRES_NIVEL = ["Sin empezar", "Bronce", "Plata", "Oro", "Diamante", "Obsidiana"];

// Aciertos acumulados necesarios para alcanzar cada nivel (índice 0 → nivel 1, etc.).
export const UMBRALES_DOMINIO = [5, 12, 25, 45, 75];

const COLORES_NIVEL = [
  { claro: "#475569", oscuro: "#1e293b", borde: "#64748b" },  // sin empezar (gris)
  { claro: "#d7a06e", oscuro: "#7c4a1e", borde: "#c17f3f" },  // bronce
  { claro: "#e5e7eb", oscuro: "#6b7280", borde: "#cbd5e1" },  // plata
  { claro: "#fde68a", oscuro: "#b45309", borde: "#fbbf24" },  // oro
  { claro: "#bae6fd", oscuro: "#0e7490", borde: "#67e8f9" },  // diamante
  { claro: "#8b5cf6", oscuro: "#050007", borde: "#c4b5fd" }   // obsidiana
];

const NUMERALES_NIVEL = ["", "I", "II", "III", "IV", "V"];

export function nivelDominio(aciertos) {
  let nivel = 0;
  for (let i = 0; i < UMBRALES_DOMINIO.length; i++) {
    if (aciertos >= UMBRALES_DOMINIO[i]) nivel = i + 1;
  }
  return nivel;
}

export function svgDominio(nivel) {
  const n = Math.max(0, Math.min(5, nivel));
  const c = COLORES_NIVEL[n];
  const texto = n > 0 ? NUMERALES_NIVEL[n] : "?";
  return piezaEsmalte(
    `dominio-${n}`, c.claro, c.oscuro, c.borde,
    `<text x="24" y="30" font-size="15" text-anchor="middle" fill="#0b1329" font-weight="bold">${texto}</text>`
  );
}
