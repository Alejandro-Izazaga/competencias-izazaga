import { auth, db } from "./firebase-init.js";
import { doc, getDoc } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";
import { actualizarTabla } from "./leaderboard.js";
import { nivelDominio } from "./medallas.js";

// Cambia esta URL si tu sitio de Netlify tiene otro nombre.
const FUNCION_CALIFICAR = "https://competencias-izazaga.netlify.app/.netlify/functions/calificar-examen";

const BANCO_PREGUNTAS = [
  { id: "alg-01", materia: "álgebra", nivel: null, tema: "operaciones básicas", enunciado: "¿Cuánto es 7 × 8?", opciones: ["54", "56", "58", "64"], correcta: 1 },
  { id: "alg-02", materia: "álgebra", nivel: null, tema: "ecuaciones lineales", enunciado: "Resuelve: 2x + 4 = 12. ¿Cuánto vale x?", opciones: ["3", "4", "6", "8"], correcta: 1 },
  { id: "alg-03", materia: "álgebra", nivel: null, tema: "productos notables", enunciado: "¿Cuál es el resultado de (x + 3)(x − 3)?", opciones: ["x² − 9", "x² + 9", "x² − 6x + 9", "x² + 6x − 9"], correcta: 0 },
  { id: "alg-04", materia: "álgebra", nivel: null, tema: "potencias", enunciado: "¿Cuánto es (−3)²?", opciones: ["−9", "9", "−6", "6"], correcta: 1 },
  { id: "alg-05", materia: "álgebra", nivel: null, tema: "simplificación de expresiones", enunciado: "Simplifica: 3x + 2x − x", opciones: ["4x", "5x", "6x", "3x"], correcta: 0 },
  { id: "alg-06", materia: "álgebra", nivel: null, tema: "raíces", enunciado: "¿Cuál es la raíz cuadrada de 144?", opciones: ["11", "12", "13", "14"], correcta: 1 },
  { id: "geo-01", materia: "geometría", nivel: null, tema: "áreas", enunciado: "¿Cuál es el área de un triángulo con base 10 y altura 6?", opciones: ["16", "30", "60", "40"], correcta: 1 },
  { id: "geo-02", materia: "geometría", nivel: null, tema: "ángulos", enunciado: "¿Cuántos grados suman los ángulos internos de un triángulo?", opciones: ["90°", "180°", "270°", "360°"], correcta: 1 },
  { id: "geo-03", materia: "geometría", nivel: null, tema: "áreas", enunciado: "¿Cuál es el área de un círculo con radio 5? (usa π ≈ 3.14)", opciones: ["15.7", "31.4", "78.5", "157"], correcta: 2 },
  { id: "geo-04", materia: "geometría", nivel: null, tema: "teorema de Pitágoras", enunciado: "En un triángulo rectángulo con catetos 3 y 4, ¿cuánto mide la hipotenusa?", opciones: ["5", "6", "7", "12"], correcta: 0 },
  { id: "geo-05", materia: "geometría", nivel: null, tema: "polígonos", enunciado: "¿Cuántos lados tiene un hexágono?", opciones: ["5", "6", "7", "8"], correcta: 1 },
  { id: "geo-06", materia: "geometría", nivel: null, tema: "perímetros", enunciado: "¿Cuál es el perímetro de un cuadrado de lado 9?", opciones: ["18", "27", "36", "81"], correcta: 2 },
  { id: "fis-01", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "¿Cuál es la fórmula de la velocidad?", opciones: ["v = d/t", "v = d·t", "v = t/d", "v = d + t"], correcta: 0 },
  { id: "fis-02", materia: "física", nivel: "Física I", tema: "unidades y magnitudes", enunciado: "¿Cuál es la unidad de la fuerza en el Sistema Internacional?", opciones: ["Joule", "Watt", "Newton", "Pascal"], correcta: 2 },
  { id: "fis-03", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "¿Cuál es la aceleración de la gravedad aproximada en la Tierra?", opciones: ["5 m/s²", "9.8 m/s²", "15 m/s²", "20 m/s²"], correcta: 1 },
  { id: "fis-04", materia: "física", nivel: "Física I", tema: "leyes de Newton", enunciado: "Según la segunda ley de Newton, ¿cómo se calcula la fuerza?", opciones: ["F = m/a", "F = m + a", "F = m·a", "F = a/m"], correcta: 2 },
  { id: "fis-05", materia: "física", nivel: "Física I", tema: "energía", enunciado: "¿Qué tipo de energía tiene un objeto en movimiento?", opciones: ["Potencial", "Cinética", "Térmica", "Química"], correcta: 1 },
  { id: "fis-06", materia: "física", nivel: "Física I", tema: "unidades y magnitudes", enunciado: "¿Cuál es la unidad de medida de la energía?", opciones: ["Newton", "Watt", "Joule", "Pascal"], correcta: 2 },
  { id: "alg-07", materia: "álgebra", nivel: null, tema: "ecuaciones lineales", enunciado: "Resuelve: 3x − 5 = 10. ¿Cuánto vale x?", opciones: ["3", "4", "5", "6"], correcta: 2 },
  { id: "alg-08", materia: "álgebra", nivel: null, tema: "factorización", enunciado: "Factoriza: x² − 16", opciones: ["(x + 4)(x − 4)", "(x − 4)(x − 4)", "(x + 8)(x − 2)", "(x + 2)(x − 8)"], correcta: 0 },
  { id: "alg-09", materia: "álgebra", nivel: null, tema: "potencias", enunciado: "¿Cuánto es 5² − 3²?", opciones: ["8", "16", "4", "34"], correcta: 1 },
  { id: "alg-10", materia: "álgebra", nivel: null, tema: "exponentes", enunciado: "Simplifica: (2x²)(3x³)", opciones: ["5x⁵", "6x⁵", "6x⁶", "5x⁶"], correcta: 1 },
  { id: "alg-11", materia: "álgebra", nivel: null, tema: "funciones y pendiente", enunciado: "¿Cuál es la pendiente de la recta y = 4x − 7?", opciones: ["4", "−7", "−4", "7"], correcta: 0 },
  { id: "alg-12", materia: "álgebra", nivel: null, tema: "sistemas de ecuaciones", enunciado: "Resuelve el sistema: x + y = 10, x − y = 2. ¿Cuánto vale x?", opciones: ["4", "5", "6", "7"], correcta: 2 },
  { id: "alg-13", materia: "álgebra", nivel: null, tema: "fracciones", enunciado: "¿Cuánto es (2/3) + (1/6)?", opciones: ["1/2", "5/6", "3/9", "2/3"], correcta: 1 },
  { id: "alg-14", materia: "álgebra", nivel: null, tema: "valor absoluto", enunciado: "¿Cuál es el valor absoluto de −15?", opciones: ["−15", "15", "0", "30"], correcta: 1 },
  { id: "alg-15", materia: "álgebra", nivel: null, tema: "funciones y pendiente", enunciado: "Si f(x) = 2x + 1, ¿cuánto vale f(3)?", opciones: ["5", "6", "7", "8"], correcta: 2 },
  { id: "geo-07", materia: "geometría", nivel: null, tema: "volumen", enunciado: "¿Cuál es el volumen de un cubo de lado 3?", opciones: ["9", "18", "27", "81"], correcta: 2 },
  { id: "geo-08", materia: "geometría", nivel: null, tema: "ángulos", enunciado: "En un triángulo equilátero, ¿cuánto mide cada ángulo interno?", opciones: ["45°", "60°", "90°", "120°"], correcta: 1 },
  { id: "geo-09", materia: "geometría", nivel: null, tema: "áreas", enunciado: "¿Cuál es el área de un rectángulo de base 8 y altura 5?", opciones: ["13", "40", "45", "80"], correcta: 1 },
  { id: "geo-10", materia: "geometría", nivel: null, tema: "polígonos", enunciado: "¿Cuántas diagonales tiene un pentágono?", opciones: ["3", "4", "5", "6"], correcta: 2 },
  { id: "geo-11", materia: "geometría", nivel: null, tema: "perímetros", enunciado: "¿Cuál es el perímetro (circunferencia) de un círculo con radio 7? (usa π ≈ 3.14)", opciones: ["21.98", "43.96", "153.86", "14"], correcta: 1 },
  { id: "geo-12", materia: "geometría", nivel: null, tema: "ángulos", enunciado: "Dos ángulos son complementarios y uno mide 35°. ¿Cuánto mide el otro?", opciones: ["45°", "55°", "65°", "145°"], correcta: 1 },
  { id: "geo-13", materia: "geometría", nivel: null, tema: "áreas", enunciado: "¿Cuál es el área de un trapecio con bases 6 y 10, y altura 4?", opciones: ["16", "32", "64", "40"], correcta: 1 },
  { id: "geo-14", materia: "geometría", nivel: null, tema: "ángulos", enunciado: "¿Cuántos grados mide un ángulo recto?", opciones: ["45°", "90°", "180°", "360°"], correcta: 1 },
  { id: "geo-15", materia: "geometría", nivel: null, tema: "ángulos", enunciado: "En un triángulo isósceles los ángulos de la base miden 50° cada uno, ¿cuánto mide el ángulo restante?", opciones: ["50°", "80°", "90°", "100°"], correcta: 1 },
  { id: "fis-07", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "¿Cuál es la fórmula de la aceleración?", opciones: ["a = v·t", "a = Δv/t", "a = v/t²", "a = F/v"], correcta: 1 },
  { id: "fis-08", materia: "física", nivel: "Física I", tema: "unidades y magnitudes", enunciado: "¿Qué instrumento mide la temperatura?", opciones: ["Barómetro", "Termómetro", "Manómetro", "Anemómetro"], correcta: 1 },
  { id: "fis-09", materia: "física", nivel: "Física I", tema: "unidades y magnitudes", enunciado: "¿Cuál es la unidad de la potencia en el Sistema Internacional?", opciones: ["Joule", "Newton", "Watt", "Pascal"], correcta: 2 },
  { id: "fis-10", materia: "física", nivel: "Física I", tema: "energía", enunciado: "Un objeto está en reposo. ¿Cuánta energía cinética tiene?", opciones: ["Máxima", "Cero", "Negativa", "Depende de la masa"], correcta: 1 },
  { id: "fis-11", materia: "física", nivel: "Física I", tema: "leyes de Newton", enunciado: "¿Qué ley explica que a toda acción corresponde una reacción igual y opuesta?", opciones: ["Primera ley de Newton", "Segunda ley de Newton", "Tercera ley de Newton", "Ley de la gravitación universal"], correcta: 2 },
  { id: "fis-12", materia: "física", nivel: "Física I", tema: "energía", enunciado: "¿Cuál es la fórmula del trabajo mecánico?", opciones: ["W = F/d", "W = F·d", "W = F+d", "W = F²·d"], correcta: 1 },
  { id: "fis-13", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "Si un cuerpo cae libremente durante 2 s desde el reposo, ¿qué rapidez lleva aproximadamente? (g ≈ 9.8 m/s²)", opciones: ["4.9 m/s", "9.8 m/s", "19.6 m/s", "39.2 m/s"], correcta: 2 },
  { id: "fis-14", materia: "física", nivel: "Física I", tema: "energía", enunciado: "¿Qué tipo de energía almacena un resorte comprimido?", opciones: ["Cinética", "Térmica", "Potencial elástica", "Eléctrica"], correcta: 2 },
  { id: "fis-15", materia: "física", nivel: "Física I", tema: "unidades y magnitudes", enunciado: "¿Cuál es la unidad de medida de la presión en el Sistema Internacional?", opciones: ["Newton", "Joule", "Watt", "Pascal"], correcta: 3 },
  { id: "fis-16", materia: "física", nivel: "Física I", tema: "mediciones y errores", enunciado: "Comparar una cantidad con un patrón de la misma naturaleza es:", opciones: ["Calibrar", "Convertir", "Medir", "Definir"], correcta: 2 },
  { id: "fis-17", materia: "física", nivel: "Física I", tema: "unidades y magnitudes", enunciado: "Unidades fundamentales del SI para longitud, masa y tiempo:", opciones: ["ft, lb, s", "m, kg, s", "cm, g, s", "km, kg, h"], correcta: 1 },
  { id: "fis-18", materia: "física", nivel: "Física I", tema: "mediciones y errores", enunciado: "Diferencia entre el valor medido y el valor real:", opciones: ["Escala", "Comparación", "Error", "Patrón"], correcta: 2 },
  { id: "fis-19", materia: "física", nivel: "Física I", tema: "magnitudes escalares y vectoriales", enunciado: "Una cantidad escalar queda definida por:", opciones: ["Magnitud, dirección y sentido", "Solo dirección", "Solo sentido", "Magnitud y unidad"], correcta: 3 },
  { id: "fis-20", materia: "física", nivel: "Física I", tema: "magnitudes escalares y vectoriales", enunciado: "La velocidad es una cantidad:", opciones: ["Escalar", "Vectorial", "Adimensional", "Fundamental"], correcta: 1 },
  { id: "fis-21", materia: "física", nivel: "Física I", tema: "vectores", enunciado: "Vector que sustituye a un sistema y produce el mismo efecto:", opciones: ["Equilibrante", "Unitario", "Resultante", "Libre"], correcta: 2 },
  { id: "fis-22", materia: "física", nivel: "Física I", tema: "vectores", enunciado: "Vector de igual magnitud que la resultante y sentido contrario:", opciones: ["Equilibrante", "Paralelo", "Concurrente", "Libre"], correcta: 0 },
  { id: "fis-23", materia: "física", nivel: "Física I", tema: "estática", enunciado: "Rama que estudia los cuerpos en equilibrio:", opciones: ["Cinemática", "Estática", "Dinámica", "Óptica"], correcta: 1 },
  { id: "fis-24", materia: "física", nivel: "Física I", tema: "estática", enunciado: "ΣM = 0 corresponde a:", opciones: ["Primera ley de Newton", "Primera condición de equilibrio", "Segunda condición de equilibrio", "Tercera ley"], correcta: 2 },
  { id: "fis-25", materia: "física", nivel: "Física I", tema: "estática", enunciado: "El momento de una fuerza es máximo cuando forma con el brazo un ángulo de:", opciones: ["0°", "45°", "90°", "180°"], correcta: 2 },
  { id: "fis-26", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "En caída libre la aceleración es:", opciones: ["Cero", "Constante", "Creciente", "Decreciente"], correcta: 1 },
  { id: "fis-27", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "En tiro vertical, a una misma altura las velocidades de subida y bajada son:", opciones: ["Iguales en magnitud y sentido", "Iguales en magnitud y opuestas", "Distintas", "Nulas"], correcta: 1 },
  { id: "fis-28", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "El alcance horizontal es máximo, sobre terreno plano, con un ángulo de:", opciones: ["30°", "45°", "60°", "90°"], correcta: 1 },
  { id: "fis-29", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "Parte de la mecánica que estudia el movimiento sin considerar sus causas:", opciones: ["Dinámica", "Cinemática", "Estática", "Cinética"], correcta: 1 },
  { id: "fis-30", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "En un movimiento rectilíneo desacelerado, la aceleración respecto al desplazamiento es:", opciones: ["Del mismo sentido", "Perpendicular", "De sentido contrario", "A 30°"], correcta: 2 },
  { id: "fis-31", materia: "física", nivel: "Física I", tema: "dinámica", enunciado: "Producto de una fuerza por el tiempo que actúa:", opciones: ["Energía", "Impulso", "Potencia", "Trabajo"], correcta: 1 },
  { id: "fis-32", materia: "física", nivel: "Física I", tema: "leyes de Newton", enunciado: "Fuerza que da a 1 kg una aceleración de 1 m/s²:", opciones: ["Dina", "Newton", "Joule", "Kilogramo fuerza"], correcta: 1 },
  { id: "fis-33", materia: "física", nivel: "Física I", tema: "dinámica", enunciado: "Cociente entre la fuerza de fricción y la normal:", opciones: ["Peso", "Tensión", "Coeficiente de fricción", "Presión"], correcta: 2 },
  { id: "fis-34", materia: "física", nivel: "Física I", tema: "leyes de Newton", enunciado: "Si la fuerza aplicada a una masa se reduce a la mitad, la aceleración:", opciones: ["Se reduce a la mitad", "No cambia", "Se duplica", "Se anula"], correcta: 0 },
  { id: "fis-35", materia: "física", nivel: "Física I", tema: "unidades y magnitudes", enunciado: "Un radián equivale aproximadamente a:", opciones: ["57.3°", "90°", "110°", "360°"], correcta: 0 },
  { id: "fis-36", materia: "física", nivel: "Física I", tema: "fundamentos de la física", enunciado: "¿Qué estudia la Física y cuáles son sus principales divisiones?", opciones: ["Estudia la materia, la energía y sus interacciones; se divide en física clásica y moderna", "Estudia solo los fenómenos químicos de la materia; se divide en orgánica e inorgánica", "Estudia únicamente el movimiento de los cuerpos; se divide en cinemática y dinámica", "Estudia los seres vivos y su clasificación; se divide en botánica y zoología"], correcta: 0 },
  { id: "fis-37", materia: "física", nivel: "Física I", tema: "método científico", enunciado: "¿Cuáles son, en orden, los pasos del método científico?", opciones: ["Hipótesis, conclusión, observación, experimentación, análisis y planteamiento", "Observación, planteamiento del problema, hipótesis, experimentación, análisis y conclusión", "Experimentación, hipótesis, observación, conclusión, análisis y planteamiento", "Conclusión, observación, planteamiento, hipótesis, análisis y experimentación"], correcta: 1 },
  { id: "fis-38", materia: "física", nivel: "Física I", tema: "estática", enunciado: "¿Cuáles son las dos condiciones de equilibrio?", opciones: ["ΣF = 0 únicamente, no se requiere otra condición", "ΣF = 0 (suma de fuerzas) y ΣM = 0 (suma de momentos)", "ΣM = 0 y Σv = 0 (suma de velocidades)", "ΣF = constante y ΣM = constante"], correcta: 1 },
  { id: "fis-39", materia: "física", nivel: "Física I", tema: "leyes de Newton", enunciado: "¿Qué establece la tercera ley de Newton?", opciones: ["Un cuerpo permanece en reposo o en movimiento rectilíneo uniforme si no actúa una fuerza neta sobre él", "La aceleración de un cuerpo es directamente proporcional a la fuerza neta aplicada", "A toda acción corresponde una reacción de igual magnitud y dirección contraria, actuando sobre cuerpos distintos", "La acción y la reacción actúan sobre el mismo cuerpo y se anulan entre sí"], correcta: 2 },
  { id: "fis-40", materia: "física", nivel: "Física I", tema: "dinámica", enunciado: "¿Cómo se definen el peso y la fuerza centrípeta, y en qué unidades se miden?", opciones: ["Peso: W = m/g; fuerza centrípeta dirigida hacia afuera del centro; ambas en kilogramos (kg)", "Peso: W = mg; fuerza centrípeta: Fc = mv/r (sin elevar al cuadrado); ambas en joules (J)", "Peso y fuerza centrípeta son la misma cantidad física, medida en newtons (N)", "Peso: W = mg; fuerza centrípeta dirigida hacia el centro, Fc = mv²/r; ambas en newtons (N)"], correcta: 3 },
  { id: "fis-41", materia: "física", nivel: "Física I", tema: "dinámica", enunciado: "¿Cuál es la diferencia entre un choque elástico y uno inelástico?", opciones: ["El elástico conserva energía cinética y momento; el inelástico no conserva ninguno de los dos", "Ambos conservan el momento lineal, pero solo el choque elástico conserva también la energía cinética", "El inelástico conserva energía cinética; el elástico solo conserva momento", "Ninguno conserva el momento lineal; solo el elástico conserva la energía cinética"], correcta: 1 },
  { id: "fis-42", materia: "física", nivel: "Física I", tema: "estática", enunciado: "¿Cuál es la diferencia entre centroide y centro de gravedad, y cuáles son las coordenadas del centroide?", opciones: ["Son el mismo punto siempre, sin importar la forma del cuerpo; x̄ = ΣA/Σx", "El centroide depende del peso del cuerpo; el centro de gravedad es solo geométrico; ȳ = ΣA/Σy", "El centroide es el centro geométrico de un área; el centro de gravedad es el punto donde actúa el peso; x̄ = ΣxA/ΣA, ȳ = ΣyA/ΣA", "El centroide es el punto más alto del cuerpo; el centro de gravedad es el más bajo"], correcta: 2 },
  { id: "fis-43", materia: "física", nivel: "Física I", tema: "energía", enunciado: "¿Cómo se enuncian la conservación de la energía y la ley de gravitación universal?", opciones: ["La energía se crea constantemente en los sistemas aislados; F = Gm₁m₂/r", "La energía no se crea ni se destruye, solo se transforma; F = Gm₁m₂/r²", "La energía siempre se destruye con el tiempo; F = G(m₁+m₂)/r²", "La energía se transforma solo en sistemas vivos; F = Gm₁m₂·r²"], correcta: 1 },
  { id: "fis-44", materia: "física", nivel: "Física I", tema: "vectores", enunciado: "Suma por triángulo oblicuángulo: A = 90 u a 210° y B = 70 u a 0°. ¿Cuál es la resultante?", opciones: ["45.70 u a 260.0°", "45.70 u a 80.0°", "160.00 u a 210.0°", "20.00 u a 210.0°"], correcta: 0 },
  { id: "fis-45", materia: "física", nivel: "Física I", tema: "vectores", enunciado: "Suma gráfica y analíticamente: A = 26 N a 26° y B = 28 N a 90°. ¿Cuál es la resultante?", opciones: ["54.00 N a 58.0°", "45.81 N a 59.33°", "45.81 N a 30.67°", "68.00 N a 90.0°"], correcta: 1 },
  { id: "fis-46", materia: "física", nivel: "Física I", tema: "vectores", enunciado: "Por componentes: A = 100 N a 0°, B = 200 N a 30°, C = 150 N a 210°. ¿Cuál es la resultante?", opciones: ["150.00 N a 0.0°", "143.30 N a 0.0°", "145.47 N a 9.90°", "25.00 N a 90.0°"], correcta: 2 },
  { id: "fis-47", materia: "física", nivel: "Física I", tema: "vectores", enunciado: "Por componentes: F1 = 100 N a 150°, F2 = 160 N a 50°, F3 = 70 N a 270°. ¿Cuál es la resultante?", opciones: ["16.24 N a 0.0°", "102.57 N a 90.0°", "330.00 N a 50.0°", "103.85 N a 81.0°"], correcta: 3 },
  { id: "fis-48", materia: "física", nivel: "Física I", tema: "vectores", enunciado: "Por componentes: A = 3 u a 335°, B = 4.5 u a 275°, C = 2 u a 130°. ¿Cuál es la resultante?", opciones: ["9.50 u a 293.4°", "4.60 u a 293.4°", "4.60 u a 113.4°", "1.83 u a 0.0°"], correcta: 1 },
  { id: "fis-49", materia: "física", nivel: "Física I", tema: "estática", enunciado: "Un cuerpo de 30 kg cuelga de dos cuerdas sujetas al techo: T1 forma 55° y T2 forma 35° con el techo (cuerdas perpendiculares entre sí). Calcule ambas tensiones.", opciones: ["T1 = 168.80 N; T2 = 241.07 N", "T1 = 294.30 N; T2 = 0 N", "T1 = 147.15 N; T2 = 147.15 N", "T1 = 241.07 N; T2 = 168.80 N"], correcta: 3 },
  { id: "fis-50", materia: "física", nivel: "Física I", tema: "estática", enunciado: "Una piñata de 50 N cuelga de dos cuerdas que forman con la horizontal 40° (T1) y 30° (T2). Halle las tensiones.", opciones: ["T1 = 46.08 N; T2 = 40.76 N", "T1 = 40.76 N; T2 = 46.08 N", "T1 = 25.00 N; T2 = 25.00 N", "T1 = 50.00 N; T2 = 0 N"], correcta: 0 },
  { id: "fis-51", materia: "física", nivel: "Física I", tema: "estática", enunciado: "Un peso W cuelga de un nudo sostenido por TA = 180 N (horizontal, hacia la izquierda) y TB (hacia arriba a la derecha, a 40° de la horizontal). Calcule TB y W.", opciones: ["TB = 180.00 N; W = 180.00 N", "TB = 151.04 N; W = 234.97 N", "TB = 234.97 N; W = 180.00 N", "TB = 234.97 N; W = 151.04 N"], correcta: 3 },
  { id: "fis-52", materia: "física", nivel: "Física I", tema: "estática", enunciado: "Una tabla ligera de 10 m tiene soportes en x = 2 m y x = 10 m, y cargas de 100 N en x = 0, 200 N en x = 5 m y 500 N en x = 8 m. Halle las reacciones.", opciones: ["425 N en x=2; 375 N en x=10", "400 N en x=2; 400 N en x=10", "800 N en x=2; 0 N en x=10", "375 N en x=2; 425 N en x=10"], correcta: 3 },
  { id: "fis-53", materia: "física", nivel: "Física I", tema: "estática", enunciado: "Una barra de 4 m y 800 N se apoya en sus extremos A y B. Soporta 300 N a 1 m de A y 400 N a 3 m de A. Halle las reacciones.", opciones: ["RA = 775 N; RB = 725 N", "RA = 750 N; RB = 750 N", "RA = 1500 N; RB = 0 N", "RA = 725 N; RB = 775 N"], correcta: 3 },
  { id: "fis-54", materia: "física", nivel: "Física I", tema: "estática", enunciado: "Una barra de 6 m y 5 N tiene apoyo B en x = 1 m y apoyo A en x = 4 m. Lleva 20 N en x = 0, 10 N en x = 2 m y 5 N en x = 6 m. Calcule las reacciones.", opciones: ["A = 31.67 N; B = 8.33 N", "A = 20.00 N; B = 20.00 N", "A = 40.00 N; B = 0 N", "A = 8.33 N; B = 31.67 N"], correcta: 3 },
  { id: "fis-55", materia: "física", nivel: "Física I", tema: "estática", enunciado: "Una viga de 6 m y 100 N, apoyada en sus extremos a y b, soporta 100 N a 1 m y 200 N a 3 m de a. Calcule las reacciones.", opciones: ["Ra = 166.67 N; Rb = 233.33 N", "Ra = 200.00 N; Rb = 200.00 N", "Ra = 400.00 N; Rb = 0 N", "Ra = 233.33 N; Rb = 166.67 N"], correcta: 3 },
  { id: "fis-56", materia: "física", nivel: "Física I", tema: "estática", enunciado: "Sobre una barra actúan hacia arriba 30, 50 y 45 N en x = 2, 5, 8 m, y hacia abajo 55 y 60 N en x = 3, 6 m. Halle la resultante, el momento respecto a x = 0 y el punto de aplicación.", opciones: ["R = 10 N hacia abajo; M = 145 N·m; x = 14.5 m", "R = 220 N hacia arriba; M = 145 N·m; x = 0.66 m", "R = 10 N hacia arriba; M = 115 N·m; x = 11.5 m", "R = 10 N hacia arriba; M = 145 N·m; x = 14.5 m"], correcta: 3 },
  { id: "fis-57", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "Un autobús viaja a 70 km/h y frena uniformemente hasta detenerse en 15 s. ¿Cuál es su aceleración?", opciones: ["-4.67 m/s²", "1.30 m/s²", "-0.76 m/s²", "-1.30 m/s²"], correcta: 3 },
  { id: "fis-58", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "Ese mismo autobús (70 km/h, se detiene en 15 s desacelerando uniformemente): ¿qué distancia total recorre hasta detenerse?", opciones: ["291.67 m", "19.44 m", "116.67 m", "145.83 m"], correcta: 3 },
  { id: "fis-59", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "Ese mismo autobús (70 km/h, se detiene en 15 s desacelerando uniformemente): ¿cuál es su velocidad a los 6 s?", opciones: ["19.44 m/s", "7.78 m/s", "13.00 m/s", "11.67 m/s"], correcta: 3 },
  { id: "fis-60", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "Ese mismo autobús (70 km/h, se detiene en 15 s desacelerando uniformemente): ¿qué distancia recorre en esos primeros 6 s?", opciones: ["116.67 m", "70.00 m", "60.00 m", "93.33 m"], correcta: 3 },
  { id: "fis-61", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "Un auto parte del reposo con aceleración constante de 10 m/s². ¿Qué distancia recorre en 20 s?", opciones: ["200 m", "4000 m", "100 m", "2000 m"], correcta: 3 },
  { id: "fis-62", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "Ese mismo auto (parte del reposo, a = 10 m/s²): ¿qué rapidez alcanza a los 20 s?", opciones: ["20 m/s", "100 m/s", "2000 m/s", "200 m/s"], correcta: 3 },
  { id: "fis-63", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "Se deja caer un objeto en caída libre desde 40 m de altura. ¿Con qué velocidad llega al suelo? (use g = 9.81 m/s²)", opciones: ["19.81 m/s", "40.00 m/s", "9.81 m/s", "28.01 m/s"], correcta: 3 },
  { id: "fis-64", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "Ese mismo objeto (caída libre desde 40 m): ¿cuánto tiempo tarda en caer?", opciones: ["8.15 s", "4.08 s", "1.43 s", "2.86 s"], correcta: 3 },
  { id: "fis-65", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "Un proyectil se lanza verticalmente hacia arriba y regresa al punto de partida después de 6 s. ¿Cuál fue su velocidad inicial? (use g = 9.81 m/s²)", opciones: ["58.86 m/s", "19.62 m/s", "14.72 m/s", "29.43 m/s"], correcta: 3 },
  { id: "fis-66", materia: "física", nivel: "Física I", tema: "cinemática", enunciado: "Ese mismo proyectil (lanzado verticalmente, regresa a los 6 s): ¿cuál fue la altura máxima alcanzada?", opciones: ["88.29 m", "22.07 m", "176.58 m", "44.15 m"], correcta: 3 },
  { id: "fis-67", materia: "física", nivel: "Física I", tema: "dinámica", enunciado: "Un elevador de 700 N cuelga de una cuerda y acelera hacia arriba a 2 m/s². ¿Cuál es la tensión de la cuerda? (use g = 9.81 m/s²)", opciones: ["700.00 N", "557.29 N", "985.71 N", "842.71 N"], correcta: 3 },
  { id: "fis-68", materia: "física", nivel: "Física I", tema: "dinámica", enunciado: "Ese mismo elevador de 700 N: si en vez de subir acelera hacia abajo a 2 m/s², ¿cuál es la tensión?", opciones: ["700.00 N", "842.71 N", "414.29 N", "557.29 N"], correcta: 3 },
  { id: "fis-69", materia: "física", nivel: "Física I", tema: "dinámica", enunciado: "Una masa de 2 kg describe un círculo de 1 m de radio a 10 m/s. ¿Cuál es su aceleración centrípeta?", opciones: ["10 m/s²", "20 m/s²", "50 m/s²", "100 m/s²"], correcta: 3 },
  { id: "fis-70", materia: "física", nivel: "Física I", tema: "dinámica", enunciado: "Esa misma masa (2 kg, círculo de 1 m de radio a 10 m/s): ¿cuál es la fuerza centrípeta?", opciones: ["100 N", "20 N", "400 N", "200 N"], correcta: 3 },
  { id: "fis-71", materia: "física", nivel: "Física I", tema: "dinámica", enunciado: "Un camión de 2000 kg a 10 m/s choca con un auto de 1200 kg en reposo y quedan unidos. ¿Cuál es la velocidad común tras el choque?", opciones: ["10.00 m/s", "8.33 m/s", "5.00 m/s", "6.25 m/s"], correcta: 3 },
  { id: "fis-72", materia: "física", nivel: "Física I", tema: "hidráulica", enunciado: "Fluye agua a 2 m/s por un tubo de 6 cm de diámetro que se reduce a 4 cm. ¿Cuál es la velocidad de salida?", opciones: ["3.0 m/s", "1.33 m/s", "9.0 m/s", "4.5 m/s"], correcta: 3 },
  { id: "fis-73", materia: "física", nivel: "Física I", tema: "hidráulica", enunciado: "Ese mismo tubo (agua a 2 m/s, diámetro de 6 cm que se reduce a 4 cm): ¿cuál es el gasto (caudal)?", opciones: ["2.83 × 10⁻³ m³/s", "1.13 × 10⁻² m³/s", "3.39 × 10⁻³ m³/s", "5.65 × 10⁻³ m³/s"], correcta: 3 },
  { id: "fis-74", materia: "física", nivel: "Física I", tema: "hidráulica", enunciado: "En una prensa hidráulica se aplican 400 N en un pistón de 4 cm de diámetro. ¿Qué diámetro debe tener el otro pistón para levantar 29400 N?", opciones: ["4.00 cm", "17.15 cm", "68.58 cm", "34.29 cm"], correcta: 3 }
];

export { BANCO_PREGUNTAS, FUNCION_CALIFICAR };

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
        "Content-Type": "text/plain"
      },
      body: JSON.stringify({ token, respuestas: respuestasParaServidor })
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
