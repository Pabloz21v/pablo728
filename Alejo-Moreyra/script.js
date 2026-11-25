// Filtros y búsqueda del catálogo estático.
// Recorre las tarjetas del DOM y muestra solo las que coinciden con el rubro y el texto buscado.

const chips = document.querySelectorAll("[data-filter]");
const cards = document.querySelectorAll("[data-categoria]");
const search = document.getElementById("search");
const count = document.getElementById("count");
const empty = document.getElementById("empty");

let activo = "Todas";

function aplicar() {
  const q = (search && search.value ? search.value : "").trim().toLowerCase();
  let visibles = 0;

  cards.forEach((card) => {
    const categoria = card.dataset.categoria;
    const texto = card.textContent.toLowerCase();
    const okCategoria = activo === "Todas" || categoria === activo;
    const okTexto = !q || texto.includes(q);
    const mostrar = okCategoria && okTexto;

    card.style.display = mostrar ? "" : "none";
    if (mostrar) visibles++;
  });

  if (count) count.textContent = visibles + " de " + cards.length + " artículos";
  if (empty) empty.hidden = visibles !== 0;
}

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    chips.forEach((c) => c.classList.remove("is-active"));
    chip.classList.add("is-active");
    activo = chip.dataset.filter;
    aplicar();
  });
});

if (search) search.addEventListener("input", aplicar);
aplicar();
