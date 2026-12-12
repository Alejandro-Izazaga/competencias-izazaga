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
