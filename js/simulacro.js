import { auth, db } from "./firebase-init.js";
import { doc, getDoc, setDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { BANCO_PREGUNTAS, FUNCION_CALIFICAR } from "./examen.js";

// ---------------------------------------------------------------------------
// Simulador de examen tipo ETS (examen completo, cronómetro ascendente,
// retroalimentación solo al finalizar).
//
// PENDIENTE: la lógica de pago ($99 MXN desbloquea el resto de temas +
// 1 mes de simulacros gratis) todavía NO está conectada a Mercado Pago.
// Por ahora `tieneAccesoSimulacro()` siempre permite el simulacro completo.
// Cuando tengas tus credenciales de Mercado Pago, hay que:
//   1) Registrar en Firestore (userPrivate) cuándo un usuario ya usó su
//      primer simulacro gratis de una materia/nivel.
//   2) En esta función, bloquear intentos siguientes si no tiene
//      `pagoFisicoMatematico: true` en userPrivate.
// ---------------------------------------------------------------------------

// Qué materias tienen "nivel" (curso) y cuáles son sus niveles disponibles.
// Álgebra y Geometría no tienen niveles todavía (nivel: null en el banco).
const NIVELES_POR_MATERIA = {
  "física": ["Física I"]
};

const selectMateria = document.getElementById("select-simulacro-materia");
const contenedorNivel = document.getElementById("contenedor-simulacro-nivel");
const selectNivel = document.getElementById("select-simulacro-nivel");
const btnIniciar = document.getElementById("btn-iniciar-simulacro");
const estadoSimulacroEl = document.getElementById("estado-simulacro");

const panelSelector = document.getElementById("panel-simulacro-selector");
const panelSimulacro = document.getElementById("panel-simulacro");
const panelResultadoSimulacro = document.getElementById("panel-resultado-simulacro");

const progresoEl = document.getElementById("simulacro-progreso");
const cronometroEl = document.getElementById("simulacro-cronometro");
const enunciadoEl = document.getElementById("simulacro-enunciado");
const opcionesEl = document.getElementById("simulacro-opciones");

const resultadoTituloEl = document.getElementById("simulacro-resultado-titulo");
const resultadoTiempoEl = document.getElementById("simulacro-resultado-tiempo");
const revisionEl = document.getElementById("simulacro-revision");
const btnCerrarResultado = document.getElementById("btn-cerrar-simulacro");

let preguntasDelSimulacro = [];
let indiceActual = 0;
let respuestasElegidas = []; // { pregunta, indiceElegido } - sin mostrar si es correcta o no
let segundosTranscurridos = 0;
let intervaloCronometro = null;

function actualizarSelectorNivel() {
  const materia = selectMateria.value;
  const niveles = NIVELES_POR_MATERIA[materia];

  if (!niveles) {
    contenedorNivel.classList.add("oculto");
    selectNivel.innerHTML = "";
    return;
  }

  contenedorNivel.classList.remove("oculto");
  selectNivel.innerHTML = niveles.map((n) => `<option value="${n}">${n}</option>`).join("");
}

if (selectMateria) {
  selectMateria.addEventListener("change", actualizarSelectorNivel);
  actualizarSelectorNivel();
}

function barajar(arr) {
  const copia = [...arr];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// TODO: conectar con el estado real de pago una vez integrado Mercado Pago.
async function tieneAccesoSimulacro(/* materia, nivel */) {
  return true;
}

function formatoTiempo(totalSegundos) {
  const h = Math.floor(totalSegundos / 3600);
  const m = Math.floor((totalSegundos % 3600) / 60);
  const s = totalSegundos % 60;
  const pad = (n) => String(n).padStart(2, "0");
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}

function iniciarCronometro() {
  segundosTranscurridos = 0;
  cronometroEl.textContent = formatoTiempo(0);
  intervaloCronometro = setInterval(() => {
    segundosTranscurridos++;
    cronometroEl.textContent = formatoTiempo(segundosTranscurridos);
  }, 1000);
}

function detenerCronometro() {
  if (intervaloCronometro) clearInterval(intervaloCronometro);
  intervaloCronometro = null;
}

if (btnIniciar) {
  btnIniciar.addEventListener("click", async () => {
    try {
      estadoSimulacroEl.textContent = "";
      const materia = selectMateria.value;
      const nivel = NIVELES_POR_MATERIA[materia] ? selectNivel.value : null;

      const acceso = await tieneAccesoSimulacro(materia, nivel);
      if (!acceso) {
        estadoSimulacroEl.textContent = "Necesitas desbloquear esta materia para seguir practicando simulacros.";
        estadoSimulacroEl.className = "estado-apodo error";
        return;
      }

      const pool = BANCO_PREGUNTAS.filter(
        (p) => p.materia === materia && (nivel ? p.nivel === nivel : true)
      );

      if (pool.length === 0) {
        estadoSimulacroEl.textContent = "Todavía no hay preguntas suficientes para este simulacro.";
        estadoSimulacroEl.className = "estado-apodo error";
        return;
      }

      preguntasDelSimulacro = barajar(pool);
      indiceActual = 0;
      respuestasElegidas = [];

      panelSelector.classList.add("oculto");
      panelResultadoSimulacro.classList.add("oculto");
      panelSimulacro.classList.remove("oculto");

      iniciarCronometro();
      mostrarPreguntaSimulacro();
    } catch (err) {
      console.error("Error al iniciar el simulacro:", err);
      if (window.mostrarErrorGlobal) window.mostrarErrorGlobal("Simulacro (iniciar): " + err.message);
    }
  });
}

function mostrarPreguntaSimulacro() {
  const pregunta = preguntasDelSimulacro[indiceActual];
  progresoEl.textContent = `Pregunta ${indiceActual + 1} de ${preguntasDelSimulacro.length} · ${pregunta.materia}${pregunta.nivel ? " · " + pregunta.nivel : ""}`;
  enunciadoEl.textContent = pregunta.enunciado;
  opcionesEl.innerHTML = "";

  pregunta.opciones.forEach((texto, i) => {
    const btn = document.createElement("button");
    btn.className = "opcion-btn";
    btn.textContent = texto;
    // A propósito: NO se marca correcta/incorrecta aquí. Solo se registra
    // la elección y se avanza, sin dar retroalimentación (como un examen real).
    btn.addEventListener("click", () => elegirRespuestaSimulacro(i));
    opcionesEl.appendChild(btn);
  });
}

function elegirRespuestaSimulacro(indiceElegido) {
  const pregunta = preguntasDelSimulacro[indiceActual];
  respuestasElegidas.push({ pregunta, indiceElegido });

  indiceActual++;
  if (indiceActual < preguntasDelSimulacro.length) {
    mostrarPreguntaSimulacro();
  } else {
    finalizarSimulacro();
  }
}

async function finalizarSimulacro() {
  detenerCronometro();
  panelSimulacro.classList.add("oculto");

  const total = respuestasElegidas.length;
  const aciertos = respuestasElegidas.filter((r) => r.indiceElegido === r.pregunta.correcta).length;

  resultadoTituloEl.textContent =
    aciertos === total ? `¡Simulacro perfecto! ${aciertos}/${total}` : `Obtuviste ${aciertos} de ${total}`;
  resultadoTiempoEl.textContent = `Tiempo total: ${formatoTiempo(segundosTranscurridos)}`;

  // Revisión pregunta por pregunta: solo aquí se muestra qué estuvo bien o mal.
  revisionEl.innerHTML = "";
  respuestasElegidas.forEach((r, idx) => {
    const fueCorrecta = r.indiceElegido === r.pregunta.correcta;
    const div = document.createElement("div");
    div.className = "revision-item " + (fueCorrecta ? "revision-correcta" : "revision-incorrecta");
    div.innerHTML = `
      <p class="revision-numero">${idx + 1}. ${r.pregunta.enunciado}</p>
      <p class="revision-respuesta">Tu respuesta: ${r.pregunta.opciones[r.indiceElegido]}</p>
      ${fueCorrecta ? "" : `<p class="revision-correcta-texto">Respuesta correcta: ${r.pregunta.opciones[r.pregunta.correcta]}</p>`}
    `;
    revisionEl.appendChild(div);
  });

  panelResultadoSimulacro.classList.remove("oculto");

  // Se reutiliza la misma función de Netlify que usa la práctica normal
  // para sumar XP, racha y actualizar temasARepasar / aciertosPorTema.
  const user = auth.currentUser;
  if (!user) return;

  try {
    const token = await user.getIdToken();
    const respuestasParaServidor = respuestasElegidas.map((r) => ({
      id: r.pregunta.id,
      opcionElegida: r.indiceElegido
    }));

    const resp = await fetch(FUNCION_CALIFICAR, {
      method: "POST",
      headers: { "Content-Type": "text/plain" },
      body: JSON.stringify({ token, respuestas: respuestasParaServidor })
    });

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.error || `Error del servidor (${resp.status})`);
    }
    // No hace falta usar la respuesta aquí: la revisión ya se armó localmente
    // arriba con el banco de preguntas del cliente.
  } catch (err) {
    console.error("No se pudo guardar el resultado del simulacro:", err);
    if (window.mostrarErrorGlobal) window.mostrarErrorGlobal("Simulacro (red): " + err.message);
  }
}

if (btnCerrarResultado) {
  btnCerrarResultado.addEventListener("click", () => {
    panelResultadoSimulacro.classList.add("oculto");
    panelSelector.classList.remove("oculto");
  });
}
