import { auth, db } from "./firebase-init.js";
import { doc, getDoc, setDoc, serverTimestamp, arrayUnion } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { MEDALLA_SVG, svgDominio, nivelDominio, NOMBRES_NIVEL, UMBRALES_DOMINIO } from "./medallas.js";
import { BANCO_PREGUNTAS } from "./examen.js";

const META_PARTICIPACION = 5;
const contenedor = document.getElementById("logros-lista");
const contenedorDominio = document.getElementById("dominio-lista");

onAuthStateChanged(auth, async (user) => {
  if (!user || !contenedor) return;
  await renderizarLogros(user.uid);
});

async function renderizarLogros(uid) {
  const [privadoSnap, statsSnap, medallasSnap] = await Promise.all([
    getDoc(doc(db, "userPrivate", uid)),
    getDoc(doc(db, "statsPublicas", uid)),
    getDoc(doc(db, "medallas", uid))
  ]);

  const privado = privadoSnap.exists() ? privadoSnap.data() : {};
  const stats = statsSnap.exists() ? statsSnap.data() : {};
  const lista = medallasSnap.exists() ? medallasSnap.data().lista : [];

  const rachaActual = privado.rachaActual || 0;
  const rachaMaxima = stats.rachaMaxima || 0;
  const participacionesVerificadas = stats.participacionesVerificadas || 0;

  if (participacionesVerificadas >= META_PARTICIPACION && !lista.includes("mateatleta")) {
    try {
      await setDoc(doc(db, "medallas", uid), {
        lista: arrayUnion("mateatleta"),
        actualizado: serverTimestamp()
      }, { merge: true });
      lista.push("mateatleta");
    } catch (err) {
      console.warn("No se pudo otorgar la medalla de mateatleta:", err);
    }
  }

  const items = [
    tarjeta("bienvenida", "Bienvenida", "Por crear tu cuenta y tu @apodo.", true),
    tarjeta("primeros50", "Primeros 50", "Entre los primeros 50 en registrarse.", lista.includes("primeros50")),
    tarjeta("examenPerfecto", "Examen perfecto", "Responde bien las 5 preguntas de un intento.", lista.includes("examenPerfecto")),
    tarjeta("racha7", "Racha de 7 días", `Racha actual: ${rachaActual}/7 días seguidos.`, lista.includes("racha7")),
    tarjeta("rachaRecord", "Racha récord", `Tu racha más larga hasta ahora: ${rachaMaxima} día(s).`, "stat"),
    tarjeta(
      "mateatleta",
      "Mateatleta",
      `Participa en 5 torneos, olimpiadas o concursos de matemáticas (verificados por Alejandro): ${Math.min(participacionesVerificadas, META_PARTICIPACION)}/${META_PARTICIPACION}.`,
      lista.includes("mateatleta")
    )
  ];

  contenedor.innerHTML = items.join("");

  if (contenedorDominio) {
    const aciertosPorTema = privado.aciertosPorTema || {};
    contenedorDominio.innerHTML = renderizarDominio(aciertosPorTema);
  }
}

function renderizarDominio(aciertosPorTema) {
  const materias = [...new Set(BANCO_PREGUNTAS.map((p) => p.materia))];

  return materias.map((materia) => {
    const temas = [...new Set(
      BANCO_PREGUNTAS.filter((p) => p.materia === materia).map((p) => p.tema)
    )];

    const tarjetas = temas.map((tema) => tarjetaDominio(tema, aciertosPorTema[tema] || 0)).join("");

    return `
      <h3 class="dominio-materia">${capitalizar(materia)}</h3>
      <div class="dominio-grupo">${tarjetas}</div>
    `;
  }).join("");
}

function tarjetaDominio(tema, aciertos) {
  const nivel = nivelDominio(aciertos);
  const siguiente = UMBRALES_DOMINIO[nivel];
  const progreso = nivel < 5
    ? `${aciertos}/${siguiente} para ${NOMBRES_NIVEL[nivel + 1]}`
    : `Nivel máximo: ${NOMBRES_NIVEL[5]}`;

  return `
    <div class="dominio-item nivel-${nivel}">
      <div class="dominio-icono">${svgDominio(nivel)}</div>
      <div>
        <div class="dominio-nombre">${capitalizar(tema)}</div>
        <div class="dominio-progreso">${progreso}</div>
      </div>
    </div>
  `;
}

function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function tarjeta(id, nombre, descripcion, estado) {
  const clase = estado === "stat" ? "logro-stat" : estado ? "logro-obtenido" : "logro-pendiente";
  const svg = (MEDALLA_SVG[id] || MEDALLA_SVG.bienvenida)();
  return `
    <div class="logro ${clase}">
      <div class="logro-icono">${svg}</div>
      <div>
        <div class="logro-nombre">${nombre}</div>
        <div class="logro-descripcion">${descripcion}</div>
      </div>
    </div>
  `;
}
