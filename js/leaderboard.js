import { db } from "./firebase-init.js";
import { collection, query, orderBy, limit, getDocs } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { obtenerPeriodos } from "./periodos.js";

const listaEl = document.getElementById("leaderboard-lista");
const tabsEl = document.getElementById("tabs-ranking");

const ETIQUETAS_VACIO = {
  doce: "Todavía nadie tiene puntos en este periodo. ¡Sé el primero!",
  semana: "Todavía nadie tiene puntos esta semana. ¡Sé el primero!",
  mes: "Todavía nadie tiene puntos este mes. ¡Sé el primero!"
};

let periodoActual = "doce";

export async function actualizarTabla() {
  if (!listaEl) return;
  const periodos = obtenerPeriodos();
  const periodId = periodos[periodoActual];

  try {
    const q = query(collection(db, "leaderboards", periodId, "entries"), orderBy("puntos", "desc"), limit(10));
    const snap = await getDocs(q);

    if (snap.empty) {
      listaEl.innerHTML = `<li class="leaderboard-vacio">${ETIQUETAS_VACIO[periodoActual]}</li>`;
      return;
    }

    listaEl.innerHTML = "";
    let posicion = 1;
    snap.forEach((docSnap) => {
      const datos = docSnap.data();
      const li = document.createElement("li");
      li.innerHTML = `<span class="lb-pos">${posicion}</span><span class="lb-apodo">@${datos.apodo}</span><span class="lb-puntos">${datos.puntos} pts</span>`;
      listaEl.appendChild(li);
      posicion++;
    });
  } catch (err) {
    console.warn(`No se pudo cargar el ranking de "${periodoActual}":`, err);
    listaEl.innerHTML = `<li class="leaderboard-vacio">No se pudo cargar el ranking.</li>`;
  }
}

if (tabsEl) {
  tabsEl.addEventListener("click", (e) => {
    const btn = e.target.closest(".tab-ranking");
    if (!btn || btn.classList.contains("activa")) return;
    periodoActual = btn.dataset.periodo;
    tabsEl.querySelectorAll(".tab-ranking").forEach((b) => b.classList.toggle("activa", b === btn));
    actualizarTabla();
  });
}

actualizarTabla();
