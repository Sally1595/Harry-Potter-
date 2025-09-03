const DEBUG = false; 
const API_URL = "https://hp-api.onrender.com/api/characters";
const contenedor = document.getElementById("contenedor");
const buscar = document.getElementById("buscar");
const selectCasa = document.getElementById("casa");
const status = document.getElementById("status");
const defaultImg = "img/escudoHogwarts.webp";

let personajes = [];

// Cargar personajes
async function cargarPersonajes() {
  try {
    status.textContent = "Cargando personajes...";
    const res = await fetch(API_URL);
    if (!res.ok) throw new Error("Respuesta no OK " + res.status);
    personajes = await res.json();
    if (DEBUG) console.log("personajes cargados:", personajes.length);
    mostrarPersonajes(personajes);
    status.textContent = `Mostrando ${personajes.length} personajes.`;
  } catch (err) {
    console.error(err);
    status.textContent = "Error al cargar personajes. Abre la consola para más detalle.";
  }
}

// Mostrar tarjetas
function mostrarPersonajes(lista) {
  contenedor.innerHTML = "";
  if (!lista.length) {
    contenedor.innerHTML = `<div class="empty">No se encontraron personajes.</div>`;
    status.textContent = `Mostrando 0 de ${personajes.length} personajes.`;
    return;
  }

  lista.forEach(p => {
    const img = (p.image && p.image.trim() !== "") ? p.image : defaultImg;
    const house = p.house || "Desconocida";
    const ficha = document.createElement("article");
    ficha.className = "ficha";
    ficha.innerHTML = `
      <img src="${img}" alt="${escapeHtml(p.name || 'personaje')}">
      <div class="info">
        <h2>${escapeHtml(p.name || "Sin nombre")}</h2>
        <p><strong>Casa:</strong> ${escapeHtml(house)}</p>
        <p><strong>Especie:</strong> ${escapeHtml(p.species || "N/A")}</p>
        <p><strong>Actor:</strong> ${escapeHtml(p.actor || "N/A")}</p>
      </div>
    `;
    contenedor.appendChild(ficha);
  });

  status.textContent = `Mostrando ${lista.length} de ${personajes.length} personajes.`;
}

// Filtrado robusto y case-insensitive
function filtrar() {
  const texto = (buscar.value || "").trim().toLowerCase();
  const casaSeleccionada = (selectCasa.value || "").trim().toLowerCase();

  if (DEBUG) console.log({ texto, casaSeleccionada });

  const filtrados = personajes.filter(p => {
    const name = (p.name || "").toLowerCase();
    const house = (p.house || "").toLowerCase();
    const actor = (p.actor || "").toLowerCase();
    const species = (p.species || "").toLowerCase();

    // Coincide con el texto (si texto está vacío devuelve true)
    const matchesText =
      texto === "" ||
      name.includes(texto) ||
      house.includes(texto) ||
      actor.includes(texto) ||
      species.includes(texto);

    // Coincide con el select de casa (si casa está vacía devuelve true)
    const matchesHouse = casaSeleccionada === "" || house === casaSeleccionada;

    return matchesText && matchesHouse;
  });

  if (DEBUG) console.log("filtrados:", filtrados.length);
  mostrarPersonajes(filtrados);
}

// Helper: evita inyección simple en html
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

// Listeners
buscar.addEventListener("input", filtrar);
selectCasa.addEventListener("change", filtrar);

// Inicializa
cargarPersonajes();
