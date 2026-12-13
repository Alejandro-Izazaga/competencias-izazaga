// Tutorial interactivo: resalta cada sección de la app con una explicación.
// Se muestra solo una vez por dispositivo (localStorage) y se puede volver
// a abrir con el enlace "¿Cómo funciona? 🎓" dentro de la tarjeta de jugador.

const CLAVE_LOCALSTORAGE = "tutorial_competencias_v1_visto";

const PASOS = [
  {
    selector: ".tarjeta-jugador",
    titulo: "Tu tarjeta de jugador",
    texto: "Aquí ves tu apodo, tu nivel, tu XP y tu racha de días seguidos practicando."
  },
  {
    selector: "#btn-empezar-examen",
    titulo: "Practicar",
    texto: "Presiona aquí para responder 5 preguntas. Cada acierto te da XP y suma puntos al ranking."
  },
  {
    selector: "#btn-repasar-errores",
    titulo: "Repasar tus errores",
    texto: "Aquí puedes repasar justo los temas en los que te has equivocado antes, con preguntas distintas."
  },
  {
    selector: "#seccion-ranking",
    titulo: "Ranking",
    texto: "Compara tus puntos con los de otros competidores: por hoy, por semana y por mes."
  },
  {
    selector: "#seccion-logros",
    titulo: "Tus logros",
    texto: "Aquí se van desbloqueando tus medallas conforme avanzas y cumples retos."
  }
];

let indiceActual = 0;
let elementoResaltado = null;
let bloqueoEl = null;
let tooltipEl = null;

function crearElementosBase() {
  if (bloqueoEl) return;

  bloqueoEl = document.createElement("div");
  bloqueoEl.className = "tutorial-bloqueo";

  tooltipEl = document.createElement("div");
  tooltipEl.className = "tutorial-tooltip";

  document.body.appendChild(bloqueoEl);
  document.body.appendChild(tooltipEl);
}

function limpiarResaltado() {
  if (elementoResaltado) {
    elementoResaltado.classList.remove("tutorial-resaltado");
    elementoResaltado = null;
  }
}

function posicionarTooltip(el) {
  const margen = 12;
  const rect = el.getBoundingClientRect();
  const alto = tooltipEl.offsetHeight;
  const ancho = tooltipEl.offsetWidth;

  let top = rect.bottom + margen;
  if (top + alto > window.innerHeight - margen) {
    top = rect.top - margen - alto;
  }
  top = Math.max(margen, Math.min(top, window.innerHeight - alto - margen));

  let left = rect.left + rect.width / 2 - ancho / 2;
  left = Math.max(margen, Math.min(left, window.innerWidth - ancho - margen));

  tooltipEl.style.top = `${top}px`;
  tooltipEl.style.left = `${left}px`;
}

function render() {
  const paso = PASOS[indiceActual];
  const el = document.querySelector(paso.selector);

  if (!el) {
    siguientePaso();
    return;
  }

  limpiarResaltado();
  el.classList.add("tutorial-resaltado");
  elementoResaltado = el;

  el.scrollIntoView({ behavior: "smooth", block: "center" });

  tooltipEl.innerHTML = `
    <p class="tutorial-paso-contador">Paso ${indiceActual + 1} de ${PASOS.length}</p>
    <h3>${paso.titulo}</h3>
    <p>${paso.texto}</p>
    <div class="tutorial-tooltip-acciones">
      <button type="button" class="tutorial-omitir" id="tutorial-btn-omitir">Omitir tutorial</button>
      <button type="button" class="tutorial-btn" id="tutorial-btn-siguiente">
        ${indiceActual === PASOS.length - 1 ? "Entendido" : "Siguiente"}
      </button>
    </div>
  `;

  document.getElementById("tutorial-btn-siguiente").addEventListener("click", siguientePaso);
  document.getElementById("tutorial-btn-omitir").addEventListener("click", cerrarTutorial);

  setTimeout(() => posicionarTooltip(el), 350);
}

function siguientePaso() {
  indiceActual++;
  if (indiceActual >= PASOS.length) {
    cerrarTutorial();
    return;
  }
  render();
}

function cerrarTutorial() {
  limpiarResaltado();
  if (bloqueoEl) bloqueoEl.remove();
  if (tooltipEl) tooltipEl.remove();
  bloqueoEl = null;
  tooltipEl = null;
  window.removeEventListener("resize", reposicionarActual);
  try {
    localStorage.setItem(CLAVE_LOCALSTORAGE, "1");
  } catch {
    // Si localStorage no está disponible, simplemente no se recuerda la preferencia.
  }
}

function reposicionarActual() {
  if (elementoResaltado && tooltipEl) posicionarTooltip(elementoResaltado);
}

export function iniciarTutorial() {
  indiceActual = 0;
  crearElementosBase();
  window.addEventListener("resize", reposicionarActual);
  render();
}

function yaVioElTutorial() {
  try {
    return localStorage.getItem(CLAVE_LOCALSTORAGE) === "1";
  } catch {
    return false;
  }
}

// Enlace para volver a ver el tutorial cuando quiera.
const linkTutorial = document.getElementById("link-tutorial");
if (linkTutorial) {
  linkTutorial.addEventListener("click", (e) => {
    e.preventDefault();
    iniciarTutorial();
  });
}

// Mostrarlo automáticamente la primera vez que alguien entra a vista-app.
const vistaApp = document.getElementById("vista-app");
if (vistaApp && !yaVioElTutorial()) {
  const observador = new MutationObserver(() => {
    if (!vistaApp.classList.contains("oculto")) {
      observador.disconnect();
      setTimeout(iniciarTutorial, 500);
    }
  });
  observador.observe(vistaApp, { attributes: true, attributeFilter: ["class"] });
}
