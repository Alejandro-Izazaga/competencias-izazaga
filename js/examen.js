import { auth, db } from "./firebase-init.js";
import {
  doc, getDoc, updateDoc, setDoc, addDoc, collection, serverTimestamp, arrayUnion, runTransaction, increment
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { obtenerPeriodos } from "./periodos.js";
import { actualizarTabla } from "./leaderboard.js";
import { nivelDominio } from "./medallas.js";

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

onAuthStateChanged(auth, async (user) => {
  if (!user) return;
  const snap = await getDoc(doc(db, "userPrivate", user.uid));
  if (snap.exists()) {
    const datos = snap.data();
    statXpEl.textContent = datos.xp || 0;
    statRachaEl.textContent = datos.rachaActual || 0;
    temasARepasarActuales = datos.temasARepasar || [];
    aciertosPorTemaActuales = datos.aciertosPorTema || {};
    actualizarBotonRepaso();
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

function hoyMexico(offsetDias = 0) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDias);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(d);
}

async function actualizarLeaderboards(uid, apodo, puntosGanados) {
  const periodos = obtenerPeriodos();
  const ids = [periodos.doce, periodos.semana, periodos.mes];

  for (const periodId of ids) {
    try {
      await runTransaction(db, async (tx) => {
        const ref = doc(db, "leaderboards", periodId, "entries", uid);
        const snap = await tx.get(ref);
        const puntosPrevios = snap.exists() ? snap.data().puntos : 0;
        tx.set(ref, {
          apodo,
          puntos: Math.min(puntosPrevios + puntosGanados, 100000),
          actualizado: serverTimestamp()
        });
      });
    } catch (err) {
      console.warn(`No se pudo actualizar el ranking de ${periodId}:`, err);
    }
  }
}

async function actualizarStatsPublicas(uid, xpNuevo, rachaActual) {
  try {
    const ref = doc(db, "statsPublicas", uid);
    const snap = await getDoc(ref);
    const previo = snap.exists() ? snap.data() : {};
    const rachaMaxima = Math.max(previo.rachaMaxima || 0, rachaActual);
    await setDoc(ref, {
      xp: xpNuevo,
      rachaMaxima,
      actualizado: serverTimestamp()
    }, { merge: true });
  } catch (err) {
    console.warn("No se pudieron actualizar las estadísticas públicas:", err);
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

  const hoy = hoyMexico(0);
  const ayer = hoyMexico(-1);

  const privadoRef = doc(db, "userPrivate", user.uid);
  const privadoSnap = await getDoc(privadoRef);
  const previo = privadoSnap.exists() ? privadoSnap.data() : {};

  let nuevaRacha = 1;
  if (previo.ultimoDia === hoy) {
    nuevaRacha = previo.rachaActual || 1;
  } else if (previo.ultimoDia === ayer) {
    nuevaRacha = (previo.rachaActual || 0) + 1;
  }

  const nuevoXp = (previo.xp || 0) + aciertos * 10;
  const materiasUsadas = [...new Set(preguntasDelIntento.map((p) => p.materia))].join(", ");

  const temasFallados = [...new Set(resultadosDelIntento.filter((r) => !r.correcta).map((r) => r.tema))];
  const temasAcertados = [...new Set(resultadosDelIntento.filter((r) => r.correcta).map((r) => r.tema))];
  const temasPrevios = previo.temasARepasar || [];
  const nuevosTemasARepasar = [
    ...new Set([
      ...temasPrevios.filter((t) => !temasAcertados.includes(t)),
      ...temasFallados
    ])
  ];

  const conteoAciertosPorTema = {};
  resultadosDelIntento.forEach((r) => {
    if (r.correcta) conteoAciertosPorTema[r.tema] = (conteoAciertosPorTema[r.tema] || 0) + 1;
  });
  const incrementosDominio = {};
  Object.entries(conteoAciertosPorTema).forEach(([tema, n]) => {
    incrementosDominio[`aciertosPorTema.${tema}`] = increment(n);
  });

  try {
    await updateDoc(privadoRef, {
      xp: nuevoXp,
      rachaActual: nuevaRacha,
      ultimoDia: hoy,
      temasARepasar: nuevosTemasARepasar,
      actualizado: serverTimestamp(),
      ...incrementosDominio
    });

    temasARepasarActuales = nuevosTemasARepasar;
    Object.entries(conteoAciertosPorTema).forEach(([tema, n]) => {
      aciertosPorTemaActuales[tema] = (aciertosPorTemaActuales[tema] || 0) + n;
    });
    actualizarBotonRepaso();

    await addDoc(collection(db, "sesionesExamen"), {
      uid: user.uid,
      materia: materiasUsadas,
      aciertos,
      total,
      fecha: serverTimestamp()
    });

    if (aciertos === total) {
      await setDoc(doc(db, "medallas", user.uid), {
        lista: arrayUnion("examenPerfecto"),
        actualizado: serverTimestamp()
      }, { merge: true });
    }

    if (nuevaRacha >= 7) {
      await setDoc(doc(db, "medallas", user.uid), {
        lista: arrayUnion("racha7"),
        actualizado: serverTimestamp()
      }, { merge: true });
    }

    await actualizarStatsPublicas(user.uid, nuevoXp, nuevaRacha);

    const userSnap = await getDoc(doc(db, "users", user.uid));
    const apodoReal = userSnap.exists() ? userSnap.data().apodo : "anonimo";
    await actualizarLeaderboards(user.uid, apodoReal, aciertos * 10);
    await actualizarTabla();

    statXpEl.textContent = nuevoXp;
    statRachaEl.textContent = nuevaRacha;
  } catch (err) {
    console.error("No se pudo guardar el resultado del examen:", err);
    if (window.mostrarErrorGlobal) window.mostrarErrorGlobal("Examen (guardar resultado): " + err.message);
  }

  resultadoTextoEl.textContent =
    aciertos === total
      ? `¡Examen perfecto! ${aciertos}/${total}. +${aciertos * 10} XP.`
      : `Obtuviste ${aciertos} de ${total}. +${aciertos * 10} XP.`;
  panelResultado.classList.remove("oculto");
  btnEmpezar.classList.remove("oculto");
  btnEmpezar.textContent = "Practicar de nuevo";
  if (btnRepasar) btnRepasar.classList.remove("oculto");
}
