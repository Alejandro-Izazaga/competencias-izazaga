import { auth, db } from "./firebase-init.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { actualizarTabla } from "./leaderboard.js";
import { nivelDominio } from "./medallas.js";

// Cambia esta URL si tu sitio de Netlify tiene otro nombre.
const FUNCION_CALIFICAR = "https://competencias-izazaga.netlify.app/.netlify/functions/calificar-examen";

const BANCO_PREGUNTAS = [
  { id: "alg-01", materia: "álgebra", tema: "operaciones básicas", enunciado: "¿Cuánto es 7 × 8?", opciones: ["54", "56", "58", "64"], correcta: 1 },
  { id: "alg-02", materia: "álgebra", tema: "ecuaciones lineales", enunciado: "Resuelve: 2x + 4 = 12. ¿Cuánto vale x?", opciones: ["3", "4", "6", "8"], correcta: 1 },
  { id: "alg-03", materia: "álgebra", tema: "productos notables", enunciado: "¿Cuál es el resultado de (x + 3)(x − 3)?", opciones: ["x² − 9", "x² + 9", "x² − 6x + 9", "x² + 6x − 9"], correcta: 0 },
  { id: "alg-04", materia: "álgebra", tema: "potencias", enunciado: "¿Cuánto es (−3)²?", opciones: ["−9", "9", "−6", "6"], correcta: 1 },
  { id: "alg-05", materia: "álgebra", tema: "simplificación de expresiones", enunciado: "Simplifica: 3x + 2x − x", opciones: ["4x", "5x", "6x", "3x"], correcta: 0 },
  { id: "alg-06", materia: "álgebra", tema: "raíces", enunciado: "¿Cuál es la raíz cuadrada de 144?", opciones: ["11", "12", "13", "14"], correcta: 1 },
  { id: "geo-01", materia: "geometría", tema: "áreas", enunciado: "¿Cuál es el área de un triángulo con base 10 y altura 6?", opciones: ["16", "30", "60", "40"], correcta: 1 },
  { id: "geo-02", materia: "geometría", tema: "ángulos", enunciado: "¿Cuántos grados suman los ángulos internos de un triángulo?", opciones: ["90°", "180°", "270°", "360°"], correcta: 1 },
  { id: "geo-03", materia: "geometría", tema: "áreas", enunciado: "¿Cuál es el área de un círculo con radio 5? (usa π ≈ 3.14)", opciones: ["15.7", "31.4", "78.5", "157"], correcta: 2 },
  { id: "geo-04", materia: "geometría", tema: "teorema de Pitágoras", enunciado: "En un triángulo rectángulo con catetos 3 y 4, ¿cuánto mide la hipotenusa?", opciones: ["5", "6", "7", "12"], correcta: 0 },
  { id: "geo-05", materia: "geometría", tema: "polígonos", enunciado: "¿Cuántos lados tiene un hexágono?", opciones: ["5", "6", "7", "8"], correcta: 1 },
  { id: "geo-06", materia: "geometría", tema: "perímetros", enunciado: "¿Cuál es el perímetro de un cuadrado de lado 9?", opciones: ["18", "27", "36", "81"], correcta: 2 },
  { id: "fis-01", materia: "física", tema: "cinemática", enunciado: "¿Cuál es la fórmula de la velocidad?", opciones: ["v = d/t", "v = d·t", "v = t/d", "v = d + t"], correcta: 0 },
  { id: "fis-02", materia: "física", tema: "unidades y magnitudes", enunciado: "¿Cuál es la unidad de la fuerza en el Sistema Internacional?", opciones: ["Joule", "Watt", "Newton", "Pascal"], correcta: 2 },
  { id: "fis-03", materia: "física", tema: "cinemática", enunciado: "¿Cuál es la aceleración de la gravedad aproximada en la Tierra?", opciones: ["5 m/s²", "9.8 m/s²", "15 m/s²", "20 m/s²"], correcta: 1 },
  { id: "fis-04", materia: "física", tema: "leyes de Newton", enunciado: "Según la segunda ley de Newton, ¿cómo se calcula la fuerza?", opciones: ["F = m/a", "F = m + a", "F = m·a", "F = a/m"], correcta: 2 },
  { id: "fis-05", materia: "física", tema: "energía", enunciado: "¿Qué tipo de energía tiene un objeto en movimiento?", opciones: ["Potencial", "Cinética", "Térmica", "Química"], correcta: 1 },
  { id: "fis-06", materia: "física", tema: "unidades y magnitudes", enunciado: "¿Cuál es la unidad de medida de la energía?", opciones: ["Newton", "Watt", "Joule", "Pascal"], correcta: 2 },
  { id: "alg-07", materia: "álgebra", tema: "ecuaciones lineales", enunciado: "Resuelve: 3x − 5 = 10. ¿Cuánto vale x?", opciones: ["3", "4", "5", "6"], correcta: 2 },
  { id: "alg-08", materia: "álgebra", tema: "factorización", enunciado: "Factoriza: x² − 16", opciones: ["(x + 4)(x − 4)", "(x − 4)(x − 4)", "(x + 8)(x − 2)", "(x + 2)(x − 8)"], correcta: 0 },
  { id: "alg-09", materia: "álgebra", tema: "potencias", enunciado: "¿Cuánto es 5² − 3²?", opciones: ["8", "16", "4", "34"], correcta: 1 },
  { id: "alg-10", materia: "álgebra", tema: "exponentes", enunciado: "Simplifica: (2x²)(3x³)", opciones: ["5x⁵", "6x⁵", "6x⁶", "5x⁶"], correcta: 1 },
  { id: "alg-11", materia: "álgebra", tema: "funciones y pendiente", enunciado: "¿Cuál es la pendiente de la recta y = 4x − 7?", opciones: ["4", "−7", "−4", "7"], correcta: 0 },
  { id: "alg-12", materia: "álgebra", tema: "sistemas de ecuaciones", enunciado: "Resuelve el sistema: x + y = 10, x − y = 2. ¿Cuánto vale x?", opciones: ["4", "5", "6", "7"], correcta: 2 },
  { id: "alg-13", materia: "álgebra", tema: "fracciones", enunciado: "¿Cuánto es (2/3) + (1/6)?", opciones: ["1/2", "5/6", "3/9", "2/3"], correcta: 1 },
  { id: "alg-14", materia: "álgebra", tema: "valor absoluto", enunciado: "¿Cuál es el valor absoluto de −15?", opciones: ["−15", "15", "0", "30"], correcta: 1 },
  { id: "alg-15", materia: "álgebra", tema: "funciones y pendiente", enunciado: "Si f(x) = 2x + 1, ¿cuánto vale f(3)?", opciones: ["5", "6", "7", "8"], correcta: 2 },
  { id: "geo-07", materia: "geometría", tema: "volumen", enunciado: "¿Cuál es el volumen de un cubo de lado 3?", opciones: ["9", "18", "27", "81"], correcta: 2 },
  { id: "geo-08", materia: "geometría", tema: "ángulos", enunciado: "En un triángulo equilátero, ¿cuánto mide cada ángulo interno?", opciones: ["45°", "60°", "90°", "120°"], correcta: 1 },
  { id: "geo-09", materia: "geometría", tema: "áreas", enunciado: "¿Cuál es el área de un rectángulo de base 8 y altura 5?", opciones: ["13", "40", "45", "80"], correcta: 1 },
  { id: "geo-10", materia: "geometría", tema: "polígonos", enunciado: "¿Cuántas diagonales tiene un pentágono?", opciones: ["3", "4", "5", "6"], correcta: 2 },
  { id: "geo-11", materia: "geometría", tema: "perímetros", enunciado: "¿Cuál es el perímetro (circunferencia) de un círculo con radio 7? (usa π ≈ 3.14)", opciones: ["21.98", "43.96", "153.86", "14"], correcta: 1 },
  { id: "geo-12", materia: "geometría", tema: "ángulos", enunciado: "Dos ángulos son complementarios y uno mide 35°. ¿Cuánto mide el otro?", opciones: ["45°", "55°", "65°", "145°"], correcta: 1 },
  { id: "geo-13", materia: "geometría", tema: "áreas", enunciado: "¿Cuál es el área de un trapecio con bases 6 y 10, y altura 4?", opciones: ["16", "32", "64", "40"], correcta: 1 },
  { id: "geo-14", materia: "geometría", tema: "ángulos", enunciado: "¿Cuántos grados mide un ángulo recto?", opciones: ["45°", "90°", "180°", "360°"], correcta: 1 },
  { id: "geo-15", materia: "geometría", tema: "ángulos", enunciado: "En un triángulo isósceles los ángulos de la base miden 50° cada uno, ¿cuánto mide el ángulo restante?", opciones: ["50°", "80°", "90°", "100°"], correcta: 1 },
  { id: "fis-07", materia: "física", tema: "cinemática", enunciado: "¿Cuál es la fórmula de la aceleración?", opciones: ["a = v·t", "a = Δv/t", "a = v/t²", "a = F/v"], correcta: 1 },
  { id: "fis-08", materia: "física", tema: "unidades y magnitudes", enunciado: "¿Qué instrumento mide la temperatura?", opciones: ["Barómetro", "Termómetro", "Manómetro", "Anemómetro"], correcta: 1 },
  { id: "fis-09", materia: "física", tema: "unidades y magnitudes", enunciado: "¿Cuál es la unidad de la potencia en el Sistema Internacional?", opciones: ["Joule", "Newton", "Watt", "Pascal"], correcta: 2 },
  { id: "fis-10", materia: "física", tema: "energía", enunciado: "Un objeto está en reposo. ¿Cuánta energía cinética tiene?", opciones: ["Máxima", "Cero", "Negativa", "Depende de la masa"], correcta: 1 },
  { id: "fis-11", materia: "física", tema: "leyes de Newton", enunciado: "¿Qué ley explica que a toda acción corresponde una reacción igual y opuesta?", opciones: ["Primera ley de Newton", "Segunda ley de Newton", "Tercera ley de Newton", "Ley de la gravitación universal"], correcta: 2 },
  { id: "fis-12", materia: "física", tema: "energía", enunciado: "¿Cuál es la fórmula del trabajo mecánico?", opciones: ["W = F/d", "W = F·d", "W = F+d", "W = F²·d"], correcta: 1 },
  { id: "fis-13", materia: "física", tema: "cinemática", enunciado: "Si un cuerpo cae libremente durante 2 s desde el reposo, ¿qué rapidez lleva aproximadamente? (g ≈ 9.8 m/s²)", opciones: ["4.9 m/s", "9.8 m/s", "19.6 m/s", "39.2 m/s"], correcta: 2 },
  { id: "fis-14", materia: "física", tema: "energía", enunciado: "¿Qué tipo de energía almacena un resorte comprimido?", opciones: ["Cinética", "Térmica", "Potencial elástica", "Eléctrica"], correcta: 2 },
  { id: "fis-15", materia: "física", tema: "unidades y magnitudes", enunciado: "¿Cuál es la unidad de medida de la presión en el Sistema Internacional?", opciones: ["Newton", "Joule", "Watt", "Pascal"], correcta: 3 }
];

export { BANCO_PREGUNTAS };

const PREGUNTAS_POR_INTENTO = 5;
const NIVEL_CONSIDERADO_DOMINADO = 3; // Oro o superior: se evita repetir salvo que no alcancen preguntas

const btnEmpezar = document.getElementById("btn-empezar-examen");
const btnRepasar = document.getElementById("btn-repasar-errores");
const estadoRepasoEl = document.getElementById("estado-repaso");
const panelExamen = document.getElementById("panel-examen");
const panelResultado = document.getElementById("panel-resultado");
const progresoEl = document.getElementById("examen-progreso");
const enunciadoEl = document.getElementById("examen-enunciado");
const opcionesEl = document.getElementById("examen-opciones");
const resultadoTextoEl = document.getElementById("resultado-texto");
const statXpEl = document.getElementById("stat-xp");
const statRachaEl = document.getElementById("stat-racha");

let preguntasDelIntento = [];
let indiceActual = 0;
let aciertos = 0;
let resultadosDelIntento = [];
let respuestasParaServidor = [];
let temasARepasarActuales = [];
let aciertosPorTemaActuales = {};

function construirPoolPracticaPonderada() {
  const noDominadas = BANCO_PREGUNTAS.filter(
    (p) => nivelDominio(aciertosPorTemaActuales[p.tema] || 0) < NIVEL_CONSIDERADO_DOMINADO
  );
  if (noDominadas.length >= PREGUNTAS_POR_INTENTO) return noDominadas;

  const dominadas = BANCO_PREGUNTAS.filter(
    (p) => nivelDominio(aciertosPorTemaActuales[p.tema] || 0) >= NIVEL_CONSIDERADO_DOMINADO
  );
  return [...noDominadas, ...dominadas];
}

if (btnEmpezar) {
  btnEmpezar.addEventListener("click", () => {
    try {
      iniciarExamen(construirPoolPracticaPonderada());
    } catch (err) {
      console.error("Error al iniciar el examen:", err);
      if (window.mostrarErrorGlobal) window.mostrarErrorGlobal("Examen (iniciar): " + err.message);
    }
  });
}

if (btnRepasar) {
  btnRepasar.addEventListener("click", () => {
    try {
      if (estadoRepasoEl) estadoRepasoEl.textContent = "";

      if (temasARepasarActuales.length === 0) {
        if (estadoRepasoEl) {
          estadoRepasoEl.textContent = "Aún no tienes temas pendientes por repasar. ¡Vas muy bien!";
          estadoRepasoEl.className = "estado-apodo ok";
        }
        return;
      }

      const pool = BANCO_PREGUNTAS.filter((p) => temasARepasarActuales.includes(p.tema));
      if (pool.length === 0) {
        if (estadoRepasoEl) {
          estadoRepasoEl.textContent = "Por ahora no hay más preguntas disponibles de tus temas pendientes.";
          estadoRepasoEl.className = "estado-apodo";
        }
        return;
      }

      iniciarExamen(pool);
    } catch (err) {
      console.error("Error al iniciar el repaso:", err);
      if (window.mostrarErrorGlobal) window.mostrarErrorGlobal("Examen (repaso): " + err.message);
    }
  });
}

function actualizarBotonRepaso() {
  if (!btnRepasar) return;
  const n = temasARepasarActuales.length;
  btnRepasar.textContent = n > 0 ? `Repasar mis errores (${n} tema${n === 1 ? "" : "s"})` : "Repasar mis errores";
}

const XP_POR_NIVEL = 100;

function actualizarTarjetaJugador(xp) {
  const nivel = Math.floor(xp / XP_POR_NIVEL) + 1;
  const xpEnNivel = xp % XP_POR_NIVEL;
  const nivelEl = document.getElementById("jugador-nivel");
  const barraEl = document.getElementById("barra-progreso-fill");
  const xpTextoEl = document.getElementById("jugador-xp-texto");
  if (nivelEl) nivelEl.textContent = `Nivel ${nivel}`;
  if (barraEl) barraEl.style.width = `${xpEnNivel}%`;
  if (xpTextoEl) xpTextoEl.textContent = `${xpEnNivel}/${XP_POR_NIVEL} XP para subir de nivel`;
}

onAuthStateChanged(auth, async (user) => {
  if (!user) return;
  const snap = await getDoc(doc(db, "userPrivate", user.uid));
  if (snap.exists()) {
    const datos = snap.data();
    const xp = datos.xp || 0;
    statXpEl.textContent = xp;
    statRachaEl.textContent = datos.rachaActual || 0;
    temasARepasarActuales = datos.temasARepasar || [];
    aciertosPorTemaActuales = datos.aciertosPorTema || {};
    actualizarBotonRepaso();
    actualizarTarjetaJugador(xp);
  }

  const statsSnap = await getDoc(doc(db, "statsPublicas", user.uid));
  if (statsSnap.exists()) {
    const mejorRachaEl = document.getElementById("stat-mejor-racha");
    if (mejorRachaEl) mejorRachaEl.textContent = statsSnap.data().rachaMaxima || 0;
  }
});

function barajar(arr) {
  const copia = [...arr];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

function iniciarExamen(pool) {
  preguntasDelIntento = barajar(pool).slice(0, PREGUNTAS_POR_INTENTO);
  indiceActual = 0;
  aciertos = 0;
  resultadosDelIntento = [];
  respuestasParaServidor = [];
  btnEmpezar.classList.add("oculto");
  if (btnRepasar) btnRepasar.classList.add("oculto");
  panelResultado.classList.add("oculto");
  panelExamen.classList.remove("oculto");
  mostrarPregunta();
}

function mostrarPregunta() {
  try {
    const pregunta = preguntasDelIntento[indiceActual];
    progresoEl.textContent = `Pregunta ${indiceActual + 1} de ${preguntasDelIntento.length} · ${pregunta.materia}`;
    enunciadoEl.textContent = pregunta.enunciado;
    opcionesEl.innerHTML = "";

    pregunta.opciones.forEach((texto, i) => {
      const btn = document.createElement("button");
      btn.className = "opcion-btn";
      btn.textContent = texto;
      btn.addEventListener("click", () => responder(i));
      opcionesEl.appendChild(btn);
    });
  } catch (err) {
    console.error("Error al mostrar la pregunta:", err);
    if (window.mostrarErrorGlobal) window.mostrarErrorGlobal("Examen (pregunta): " + err.message);
  }
}

function responder(indiceElegido) {
  try {
    const pregunta = preguntasDelIntento[indiceActual];
    const botones = opcionesEl.querySelectorAll(".opcion-btn");
    botones.forEach((b) => (b.disabled = true));

    const fueCorrecta = indiceElegido === pregunta.correcta;
    resultadosDelIntento.push({ tema: pregunta.tema, correcta: fueCorrecta });
    respuestasParaServidor.push({ id: pregunta.id, opcionElegida: indiceElegido });

    if (fueCorrecta) {
      aciertos++;
      botones[indiceElegido].classList.add("correcta");
    } else {
      botones[indiceElegido].classList.add("incorrecta");
      botones[pregunta.correcta].classList.add("correcta");
    }

    setTimeout(() => {
      indiceActual++;
      if (indiceActual < preguntasDelIntento.length) {
        mostrarPregunta();
      } else {
        finalizarExamen();
      }
    }, 900);
  } catch (err) {
    console.error("Error al responder:", err);
    if (window.mostrarErrorGlobal) window.mostrarErrorGlobal("Examen (responder): " + err.message);
  }
}

async function finalizarExamen() {
  panelExamen.classList.add("oculto");
  const user = auth.currentUser;
  const total = preguntasDelIntento.length;

  if (!user) {
    resultadoTextoEl.textContent = `Obtuviste ${aciertos} de ${total}.`;
    panelResultado.classList.remove("oculto");
    btnEmpezar.classList.remove("oculto");
    if (btnRepasar) btnRepasar.classList.remove("oculto");
    return;
  }

  let token;
  try {
    token = await user.getIdToken();
  } catch (err) {
    console.error("No se pudo obtener el token:", err);
    if (window.mostrarErrorGlobal) window.mostrarErrorGlobal("Examen (token): " + err.message);
    resultadoTextoEl.textContent = `Obtuviste ${aciertos} de ${total}, pero no se pudo guardar tu resultado. Intenta de nuevo.`;
    panelResultado.classList.remove("oculto");
    btnEmpezar.classList.remove("oculto");
    btnEmpezar.textContent = "Practicar de nuevo";
    if (btnRepasar) btnRepasar.classList.remove("oculto");
    return;
  }

  try {
    const resp = await fetch(FUNCION_CALIFICAR, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
      },
      body: JSON.stringify({ respuestas: respuestasParaServidor })
    });

    if (!resp.ok) {
      const err = await resp.json().catch(() => ({}));
      throw new Error(err.error || `Error del servidor (${resp.status})`);
    }

    const resultado = await resp.json();

    temasARepasarActuales = resultado.temasARepasar || [];
    Object.entries(resultado.aciertosPorTema || {}).forEach(([tema, n]) => {
      aciertosPorTemaActuales[tema] = n;
    });
    actualizarBotonRepaso();
    await actualizarTabla();

    statXpEl.textContent = resultado.nuevoXp;
    statRachaEl.textContent = resultado.nuevaRacha;
    actualizarTarjetaJugador(resultado.nuevoXp);
    const mejorRachaEl = document.getElementById("stat-mejor-racha");
    if (mejorRachaEl && resultado.nuevaRacha > Number(mejorRachaEl.textContent || 0)) {
      mejorRachaEl.textContent = resultado.nuevaRacha;
    }

    resultadoTextoEl.textContent =
      resultado.aciertos === resultado.total
        ? `¡Examen perfecto! ${resultado.aciertos}/${resultado.total}. +${resultado.aciertos * 10} XP.`
        : `Obtuviste ${resultado.aciertos} de ${resultado.total}. +${resultado.aciertos * 10} XP.`;
  } catch (err) {
    console.error("No se pudo calificar el examen:", err);
    if (window.mostrarErrorGlobal) window.mostrarErrorGlobal("Examen (red): " + err.message);
    resultadoTextoEl.textContent = `Obtuviste ${aciertos} de ${total}, pero no se pudo guardar tu resultado. Intenta de nuevo.`;
  }

  panelResultado.classList.remove("oculto");
  btnEmpezar.classList.remove("oculto");
  btnEmpezar.textContent = "Practicar de nuevo";
  if (btnRepasar) btnRepasar.classList.remove("oculto");
}
