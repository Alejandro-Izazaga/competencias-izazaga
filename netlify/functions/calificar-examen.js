const admin = require("./_firebase-admin");
const BANCO_PREGUNTAS = require("./_banco-preguntas");

const PUNTOS_POR_ACIERTO = 10;

// Cambia esto por el origen real de tu GitHub Pages si es distinto.
const ORIGEN_PERMITIDO = "https://alejandro-izazaga.github.io";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": ORIGEN_PERMITIDO,
  "Access-Control-Allow-Headers": "Content-Type, Authorization",
  "Access-Control-Allow-Methods": "POST, OPTIONS"
};

function hoyMexico(offsetDias = 0) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + offsetDias);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(d);
}

function obtenerFechaHoraMexico() {
  const ahora = new Date();
  const fecha = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Mexico_City" }).format(ahora);
  const hora = parseInt(
    new Intl.DateTimeFormat("en-US", { timeZone: "America/Mexico_City", hour: "numeric", hourCycle: "h23" }).format(ahora),
    10
  );
  return { fecha, hora };
}

function semanaIso(fechaStr) {
  const d = new Date(fechaStr + "T00:00:00Z");
  const dia = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - dia + 3);
  const primerJueves = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  const semana = 1 + Math.round(
    ((d - primerJueves) / 86400000 - 3 + ((primerJueves.getUTCDay() + 6) % 7)) / 7
  );
  return `${d.getUTCFullYear()}-W${String(semana).padStart(2, "0")}`;
}

function obtenerPeriodos() {
  const { fecha, hora } = obtenerFechaHoraMexico();
  return {
    doce: `${fecha}-${hora < 12 ? "AM" : "PM"}`,
    semana: semanaIso(fecha),
    mes: fecha.slice(0, 7)
  };
}

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") {
    return { statusCode: 204, headers: CORS_HEADERS, body: "" };
  }
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, headers: CORS_HEADERS, body: "Método no permitido" };
  }

  // 1) Verificar quién es el usuario real (nunca confiar en un uid que mande el cliente)
  const authHeader = event.headers.authorization || event.headers.Authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) {
    return { statusCode: 401, headers: CORS_HEADERS, body: JSON.stringify({ error: "Falta token de autenticación." }) };
  }

  let uid;
  try {
    const decoded = await admin.auth().verifyIdToken(token);
    uid = decoded.uid;
  } catch (err) {
    return { statusCode: 401, headers: CORS_HEADERS, body: JSON.stringify({ error: "Token inválido." }) };
  }

  // 2) Leer y validar las respuestas enviadas
  let body;
  try {
    body = JSON.parse(event.body || "{}");
  } catch {
    return { statusCode: 400, headers: CORS_HEADERS, body: JSON.stringify({ error: "JSON inválido." }) };
  }

  const respuestas = Array.isArray(body.respuestas) ? body.respuestas : [];
  if (respuestas.length === 0 || respuestas.length > 50) {
    return { statusCode: 400, headers: CORS_HEADERS, body: JSON.stringify({ error: "Respuestas inválidas." }) };
  }

  const bancoPorId = Object.fromEntries(BANCO_PREGUNTAS.map((p) => [p.id, p]));

  // 3) Calificar usando el banco REAL del servidor, ignorando cualquier cosa que diga el cliente
  const resultadosDelIntento = [];
  const materiasUsadas = new Set();
  let aciertos = 0;

  for (const r of respuestas) {
    const pregunta = bancoPorId[r && r.id];
    if (!pregunta) continue; // id desconocido: se ignora, no se le da crédito
    const fueCorrecta = Number(r.opcionElegida) === pregunta.correcta;
    if (fueCorrecta) aciertos++;
    resultadosDelIntento.push({ tema: pregunta.tema, correcta: fueCorrecta });
    materiasUsadas.add(pregunta.materia);
  }

  const total = resultadosDelIntento.length;
  if (total === 0) {
    return { statusCode: 400, headers: CORS_HEADERS, body: JSON.stringify({ error: "Ninguna pregunta reconocida." }) };
  }

  const db = admin.firestore();
  const hoy = hoyMexico(0);
  const ayer = hoyMexico(-1);

  const privadoRef = db.collection("userPrivate").doc(uid);
  const privadoSnap = await privadoRef.get();
  const previo = privadoSnap.exists ? privadoSnap.data() : {};

  let nuevaRacha = 1;
  if (previo.ultimoDia === hoy) {
    nuevaRacha = previo.rachaActual || 1;
  } else if (previo.ultimoDia === ayer) {
    nuevaRacha = (previo.rachaActual || 0) + 1;
  }

  const nuevoXp = (previo.xp || 0) + aciertos * PUNTOS_POR_ACIERTO;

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
  const nuevoAciertosPorTema = { ...(previo.aciertosPorTema || {}) };
  Object.entries(conteoAciertosPorTema).forEach(([tema, n]) => {
    incrementosDominio[`aciertosPorTema.${tema}`] = admin.firestore.FieldValue.increment(n);
    nuevoAciertosPorTema[tema] = (nuevoAciertosPorTema[tema] || 0) + n;
  });

  try {
    await privadoRef.update({
      xp: nuevoXp,
      rachaActual: nuevaRacha,
      ultimoDia: hoy,
      temasARepasar: nuevosTemasARepasar,
      actualizado: admin.firestore.FieldValue.serverTimestamp(),
      ...incrementosDominio
    });

    await db.collection("sesionesExamen").add({
      uid,
      materia: [...materiasUsadas].join(", "),
      aciertos,
      total,
      fecha: admin.firestore.FieldValue.serverTimestamp()
    });

    if (aciertos === total) {
      await db.collection("medallas").doc(uid).set({
        lista: admin.firestore.FieldValue.arrayUnion("examenPerfecto"),
        actualizado: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
    }
    if (nuevaRacha >= 7) {
      await db.collection("medallas").doc(uid).set({
        lista: admin.firestore.FieldValue.arrayUnion("racha7"),
        actualizado: admin.firestore.FieldValue.serverTimestamp()
      }, { merge: true });
    }

    const statsRef = db.collection("statsPublicas").doc(uid);
    const statsSnap = await statsRef.get();
    const statsPrevio = statsSnap.exists ? statsSnap.data() : {};
    const rachaMaxima = Math.max(statsPrevio.rachaMaxima || 0, nuevaRacha);
    await statsRef.set({
      xp: nuevoXp,
      rachaMaxima,
      actualizado: admin.firestore.FieldValue.serverTimestamp()
    }, { merge: true });

    const userSnap = await db.collection("users").doc(uid).get();
    const apodo = userSnap.exists ? userSnap.data().apodo : "anonimo";
    const puntosGanados = aciertos * PUNTOS_POR_ACIERTO;
    const periodos = obtenerPeriodos();
    for (const periodId of [periodos.doce, periodos.semana, periodos.mes]) {
      const ref = db.collection("leaderboards").doc(periodId).collection("entries").doc(uid);
      await db.runTransaction(async (tx) => {
        const snap = await tx.get(ref);
        const puntosPrevios = snap.exists ? snap.data().puntos : 0;
        tx.set(ref, {
          apodo,
          puntos: Math.min(puntosPrevios + puntosGanados, 100000),
          actualizado: admin.firestore.FieldValue.serverTimestamp()
        });
      });
    }

    return {
      statusCode: 200,
      headers: { ...CORS_HEADERS, "Content-Type": "application/json" },
      body: JSON.stringify({
        aciertos,
        total,
        nuevoXp,
        nuevaRacha,
        temasARepasar: nuevosTemasARepasar,
        aciertosPorTema: nuevoAciertosPorTema
      })
    };
  } catch (err) {
    console.error("Error al calificar examen:", err);
    return { statusCode: 500, headers: CORS_HEADERS, body: JSON.stringify({ error: "No se pudo guardar el resultado." }) };
  }
};
