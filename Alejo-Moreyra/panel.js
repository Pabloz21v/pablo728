// Panel de inventario de la entrega estática.
// Lee el inventario base, suma los artículos agregados desde el formulario
// (guardados en el navegador) y arma la tabla, las métricas y el JSON.

const CLAVE = "arsenal_productos_extra";

const BASE = [
  {
    id: "ars-900",
    nombre: "Máquina Cortadora ARS-900",
    categoria: "Máquinas",
    marca: "Arsenal Pro",
    precio: 289900,
    stock: 9,
    imagen: "https://media.base44.com/images/public/6b0321af4d58cb54542170da/c85f745d7_generated_41703ff6.png",
    descripcion: "Cuerpo de aluminio fresado y cuchilla de tungsteno. Batería de litio de 4 horas, 6 peines guía y base de carga.",
    destacado: true
  },
  {
    id: "sillon-hidraulico",
    nombre: "Sillón Hidráulico Reclinable",
    categoria: "Sillones y equipamiento",
    marca: "Barbera",
    precio: 1290000,
    stock: 3,
    imagen: "https://media.base44.com/images/public/6b0321af4d58cb54542170da/349a54777_generated_51871444.png",
    descripcion: "Estructura de acero, tapizado en cuero sintético de alta densidad y bomba hidráulica de 400 kg. Reclina 180° y gira 360°.",
    destacado: true
  },
  {
    id: "tijera-6",
    nombre: "Tijera de Corte 6\" Acero Japonés",
    categoria: "Tijeras y navajas",
    marca: "Acero Negro",
    precio: 128500,
    stock: 14,
    imagen: "https://media.base44.com/images/public/6b0321af4d58cb54542170da/f13fcded8_generated_3bbada9b.png",
    descripcion: "Acero 440C forjado en frío, filo convexo y rodamiento central. Corte silencioso para trabajo a tijera.",
    destacado: true
  },
  {
    id: "aceite-cedro",
    nombre: "Aceite para Barba Cedro 30 ml",
    categoria: "Cuidado y afeitado",
    marca: "Cedro & Co.",
    precio: 18900,
    stock: 32,
    imagen: "https://media.base44.com/images/public/6b0321af4d58cb54542170da/ee8820092_generated_6214178c.png",
    descripcion: "Base de jojoba, argán y cedro del Líbano. Absorción rápida, sin brillo grasoso y aroma amaderado.",
    destacado: false
  },
  {
    id: "brocha-tejon",
    nombre: "Brocha de Afeitar Cerda de Tejón",
    categoria: "Cuidado y afeitado",
    marca: "Barbera",
    precio: 32400,
    stock: 11,
    imagen: "https://media.base44.com/images/public/6b0321af4d58cb54542170da/bd33f0763_generated_41f79096.png",
    descripcion: "Cerda natural de tejón, mango de madera dura y anillo metálico reforzado. Espuma densa y aplicación pareja.",
    destacado: false
  },
  {
    id: "capa-impermeable",
    nombre: "Capa de Corte Impermeable",
    categoria: "Capas y descartables",
    marca: "Arsenal Pro",
    precio: 21900,
    stock: 18,
    imagen: "https://media.base44.com/images/public/6b0321af4d58cb54542170da/2cc17149e_generated_caade542.png",
    descripcion: "Nylon técnico repelente al agua, cierre de presión y cuello ajustable. 1,60 x 1,40 m, lavable a máquina.",
    destacado: false
  },
  {
    id: "guantes-nitrilo",
    nombre: "Guantes de Nitrilo Negros x100",
    categoria: "Capas y descartables",
    marca: "Arsenal Pro",
    precio: 12400,
    stock: 40,
    imagen: "https://media.base44.com/images/public/6b0321af4d58cb54542170da/3b5cfac8f_generated_9d3d5f1f.png",
    descripcion: "Caja de 100 unidades sin polvo, talle M. Textura en yemas para mejor agarre y resistencia a tinturas.",
    destacado: false
  },
  {
    id: "navaja-nogal",
    nombre: "Navaja Clásica Mango de Nogal",
    categoria: "Tijeras y navajas",
    marca: "Barbera",
    precio: 46500,
    stock: 8,
    imagen: "https://media.base44.com/images/public/6b0321af4d58cb54542170da/517d89aa9_generated_ce7a0633.png",
    descripcion: "Hoja de acero inoxidable full hollow, mango de nogal macizo y bisagra de apertura suave.",
    destacado: false
  }
];

const tbody = document.getElementById("tbody");
const statTotal = document.getElementById("stat-total");
const statValor = document.getElementById("stat-valor");
const statSinStock = document.getElementById("stat-sin-stock");
const statCategorias = document.getElementById("stat-categorias");
const jsonPre = document.getElementById("json-pre");
const form = document.getElementById("form-alta");
const panelForm = document.getElementById("form-panel");
const msg = document.getElementById("form-msg");
const btnNuevo = document.getElementById("btn-nuevo");
const btnCancelar = document.getElementById("btn-cancelar");
const btnRestaurar = document.getElementById("btn-restaurar");

function precio(valor) {
  const n = Math.round(Number(valor) || 0);
  return "$ " + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function esc(texto) {
  return String(texto == null ? "" : texto).replace(/[&<>"]/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;"
  }[c]));
}

function leerAgregados() {
  try {
    const datos = JSON.parse(localStorage.getItem(CLAVE) || "[]");
    return Array.isArray(datos) ? datos : [];
  } catch (error) {
    return [];
  }
}

function guardarAgregados(lista) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(lista));
  } catch (error) {
    /* sin almacenamiento: la lista vive solo en esta sesión */
  }
}

let agregados = leerAgregados();

function fila(producto) {
  const imagen = producto.imagen
    ? '<img src="' + esc(producto.imagen) + '" alt="' + esc(producto.nombre) + '">'
    : '<span class="thumb-empty">—</span>';

  return (
    "<tr>" +
      "<td><div class=\"prod\">" + imagen +
        "<div>" + esc(producto.nombre) +
          "<small>" + esc(producto.marca || "Sin marca") + (producto.destacado ? " · Pro" : "") + "</small>" +
        "</div>" +
      "</div></td>" +
      "<td><span class=\"cat\">" + esc(producto.categoria) + "</span></td>" +
      "<td class=\"num\">" + precio(producto.precio) + "</td>" +
      "<td class=\"num\">" + esc(producto.stock) + "</td>" +
    "</tr>"
  );
}

function render() {
  const lista = [...agregados, ...BASE];

  tbody.innerHTML = lista.map(fila).join("");

  statTotal.textContent = lista.length;
  statValor.textContent = precio(
    lista.reduce((suma, p) => suma + Number(p.precio) * Number(p.stock || 0), 0)
  );
  statSinStock.textContent = lista.filter((p) => Number(p.stock) <= 0).length;
  statCategorias.textContent = new Set(lista.map((p) => p.categoria)).size;

  jsonPre.textContent = JSON.stringify(
    {
      tienda: "Arsenal Barbershop",
      moneda: "ARS",
      total: lista.length,
      productos: lista
    },
    null,
    2
  );

  btnRestaurar.hidden = agregados.length === 0;
}

function avisar(texto, tipo) {
  msg.className = "form-msg" + (tipo ? " " + tipo : "");
  msg.textContent = texto;
}

btnNuevo.addEventListener("click", () => {
  panelForm.hidden = !panelForm.hidden;
  avisar("");
  if (!panelForm.hidden) document.getElementById("f-nombre").focus();
});

btnCancelar.addEventListener("click", () => {
  panelForm.hidden = true;
  form.reset();
  avisar("");
});

form.addEventListener("submit", (evento) => {
  evento.preventDefault();

  const datos = new FormData(form);
  const nombre = String(datos.get("nombre") || "").trim();
  const categoria = String(datos.get("categoria") || "").trim();
  const precioNum = Number(datos.get("precio"));
  const stockNum = Number(datos.get("stock"));

  if (!nombre) return avisar("Falta el nombre del artículo", "err");
  if (!categoria) return avisar("Elegí una categoría", "err");
  if (!Number.isFinite(precioNum) || precioNum < 0) return avisar("El precio tiene que ser un número", "err");
  if (!Number.isFinite(stockNum) || stockNum < 0) return avisar("El stock tiene que ser un número", "err");

  const nuevo = {
    nombre: nombre,
    categoria: categoria,
    marca: String(datos.get("marca") || "").trim(),
    precio: Math.round(precioNum),
    stock: Math.round(stockNum),
    imagen: String(datos.get("imagen") || "").trim(),
    descripcion: String(datos.get("descripcion") || "").trim(),
    destacado: datos.get("destacado") === "on"
  };

  agregados = [nuevo, ...agregados];
  guardarAgregados(agregados);
  render();

  form.reset();
  panelForm.hidden = true;
  avisar("C · creado: " + nuevo.nombre, "ok");
});

btnRestaurar.addEventListener("click", () => {
  agregados = [];
  guardarAgregados(agregados);
  render();
  avisar("Inventario restaurado a los 8 artículos originales", "ok");
});

render();
