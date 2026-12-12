import { db } from "./firebase-init.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { MEDALLA_SVG } from "./medallas.js";

const params = new URLSearchParams(location.search);
const apodoConsultado = (params.get("u") || "").toLowerCase();

if (apodoConsultado) {
  mostrarPerfilPublico(apodoConsultado);
}

async function mostrarPerfilPublico(apodo) {
  document.getElementById("vista-login").remove();
  const vista = document.getElementById("vista-perfil-publico");
  vista.classList.remove("oculto");

  const avatarEl = document.getElementById("pp-avatar");
  const apodoEl = document.getElementById("pp-apodo");
  const medallasEl = document.getElementById("pp-medallas");
  const estadoEl = document.getElementById("pp-estado");

  try {
    const usernameSnap = await getDoc(doc(db, "usernames", apodo));
    if (!usernameSnap.exists()) {
      estadoEl.textContent = "No existe ningún competidor con ese @apodo.";
      estadoEl.className = "estado-apodo error";
      return;
    }

    const uid = usernameSnap.data().uid;
    const userSnap = await getDoc(doc(db, "users", uid));
    if (!userSnap.exists()) {
      estadoEl.textContent = "Ese perfil ya no está disponible.";
      estadoEl.className = "estado-apodo error";
      return;
    }

    const apodoReal = userSnap.data().apodo;
    apodoEl.textContent = "@" + apodoReal;
    avatarEl.textContent = apodoReal.charAt(0).toUpperCase();

    const [medallasSnap, statsSnap] = await Promise.all([
      getDoc(doc(db, "medallas", uid)),
      getDoc(doc(db, "statsPublicas", uid))
    ]);
    const lista = medallasSnap.exists() ? medallasSnap.data().lista : [];
    const stats = statsSnap.exists() ? statsSnap.data() : {};

    const piezas = [svgMedalla("Competidor", MEDALLA_SVG.bienvenida())];
    if (lista.includes("primeros50")) piezas.push(svgMedalla("Primeros 50", MEDALLA_SVG.primeros50()));
    if (lista.includes("examenPerfecto")) piezas.push(svgMedalla("Examen perfecto", MEDALLA_SVG.examenPerfecto()));
    if (lista.includes("racha7")) piezas.push(svgMedalla("Racha de 7 días", MEDALLA_SVG.racha7()));
    if (lista.includes("mateatleta")) piezas.push(svgMedalla("Mateatleta", MEDALLA_SVG.mateatleta()));
    if (stats.rachaMaxima) piezas.push(svgMedalla(`Racha récord: ${stats.rachaMaxima}`, MEDALLA_SVG.rachaRecord()));
    medallasEl.innerHTML = piezas.join("");
  } catch (err) {
    console.error("No se pudo cargar el perfil:", err);
    estadoEl.textContent = "No se pudo cargar el perfil. Intenta de nuevo.";
    estadoEl.className = "estado-apodo error";
  }
}

function svgMedalla(etiqueta, svg) {
  return `<div class="medalla">${svg}<div>${etiqueta}</div></div>`;
}
