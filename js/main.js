/* ===========================================================
   main.js — Catálogo de productos y carrito (front-end)
   =========================================================== */

const productos = [
  { id: "nike-air-max-270", nombre: "Nike Air Max 270", categoria: "Tenis", precio: 649000, imagen: "img/fotos/nike-air-max-270.jpg" },
  { id: "adidas-ultraboost-light", nombre: "Adidas Ultraboost Light", categoria: "Tenis", precio: 799000, imagen: "img/fotos/adidas-ultraboost-light.jpg" },
  { id: "nike-pegasus-41", nombre: "Nike Pegasus 41", categoria: "Tenis", precio: 579000, imagen: "img/fotos/nike-pegasus-41.jpg" },
  { id: "converse-chuck-taylor-all-star", nombre: "Converse Chuck Taylor All Star", categoria: "Tenis", precio: 299000, imagen: "img/fotos/converse-chuck-taylor-all-star.jpg" },
  { id: "nike-air-force-1-07", nombre: "Nike Air Force 1 '07", categoria: "Tenis", precio: 549000, imagen: "img/fotos/nike-air-force-1-07.jpg" },
  { id: "vans-classic-slip-on", nombre: "Vans Classic Slip-On", categoria: "Tenis", precio: 299000, imagen: "img/fotos/vans-classic-slip-on.jpg" },
  { id: "salomon-speedcross-6", nombre: "Salomon Speedcross 6", categoria: "Tenis", precio: 649000, imagen: "img/fotos/salomon-speedcross-6.jpg" },
  { id: "adidas-samba-og", nombre: "Adidas Samba OG", categoria: "Tenis", precio: 499000, imagen: "img/fotos/adidas-samba-og.jpg" },
  { id: "adidas-superstar", nombre: "Adidas Superstar", categoria: "Tenis", precio: 449000, imagen: "img/fotos/adidas-superstar.jpg" },
  { id: "puma-suede-classic", nombre: "Puma Suede Classic", categoria: "Tenis", precio: 349000, imagen: "img/fotos/puma-suede-classic.jpg" },
  { id: "new-balance-574", nombre: "New Balance 574", categoria: "Tenis", precio: 399000, imagen: "img/fotos/new-balance-574.jpg" },
  { id: "reebok-club-c-85", nombre: "Reebok Club C 85", categoria: "Tenis", precio: 329000, imagen: "img/fotos/reebok-club-c-85.jpg" },
  { id: "asics-gel-kayano-30", nombre: "Asics Gel-Kayano 30", categoria: "Tenis", precio: 749000, imagen: "img/fotos/asics-gel-kayano-30.jpg" },
  { id: "nike-dunk-low", nombre: "Nike Dunk Low", categoria: "Tenis", precio: 529000, imagen: "img/fotos/nike-dunk-low.jpg" },
  { id: "air-jordan-1-low", nombre: "Air Jordan 1 Low", categoria: "Tenis", precio: 599000, imagen: "img/fotos/air-jordan-1-low.jpg" },
  { id: "nike-air-max-90", nombre: "Nike Air Max 90", categoria: "Tenis", precio: 619000, imagen: "img/fotos/nike-air-max-90.jpg" },
  { id: "skechers-go-walk", nombre: "Skechers Go Walk", categoria: "Tenis", precio: 279000, imagen: "img/fotos/skechers-go-walk.jpg" },
  { id: "timberland-6-inch-premium", nombre: "Timberland 6-Inch Premium", categoria: "Botas", precio: 699000, imagen: "img/fotos/timberland-6-inch-premium.jpg" },
  { id: "columbia-newton-ridge-plus", nombre: "Columbia Newton Ridge Plus", categoria: "Botas", precio: 459000, imagen: "img/fotos/columbia-newton-ridge-plus.jpg" },
  { id: "merrell-moab-3-mid", nombre: "Merrell Moab 3 Mid", categoria: "Botas", precio: 499000, imagen: "img/fotos/merrell-moab-3-mid.jpg" },
  { id: "dr-martens-2976-chelsea", nombre: "Dr. Martens 2976 Chelsea", categoria: "Botas", precio: 649000, imagen: "img/fotos/dr-martens-2976-chelsea.jpg" },
  { id: "ariat-heritage-western", nombre: "Ariat Heritage Western", categoria: "Botas", precio: 599000, imagen: "img/fotos/ariat-heritage-western.jpg" },
  { id: "dr-martens-1460", nombre: "Dr. Martens 1460", categoria: "Botas", precio: 649000, imagen: "img/fotos/dr-martens-1460.jpg" },
  { id: "caterpillar-colorado", nombre: "Caterpillar Colorado", categoria: "Botas", precio: 429000, imagen: "img/fotos/caterpillar-colorado.jpg" },
  { id: "timberland-euro-hiker", nombre: "Timberland Euro Hiker", categoria: "Botas", precio: 649000, imagen: "img/fotos/timberland-euro-hiker.jpg" },
  { id: "ugg-classic-short-ii", nombre: "UGG Classic Short II", categoria: "Botas", precio: 799000, imagen: "img/fotos/ugg-classic-short-ii.jpg" },
  { id: "blundstone-500", nombre: "Blundstone 500", categoria: "Botas", precio: 579000, imagen: "img/fotos/blundstone-500.jpg" },
  { id: "clarks-desert-boot", nombre: "Clarks Originals Desert Boot", categoria: "Botas", precio: 449000, imagen: "img/fotos/clarks-desert-boot.jpg" },
  { id: "red-wing-iron-ranger", nombre: "Red Wing Iron Ranger", categoria: "Botas", precio: 999000, imagen: "img/fotos/red-wing-iron-ranger.jpg" },
  { id: "dr-martens-jadon", nombre: "Dr. Martens Jadon", categoria: "Botas", precio: 799000, imagen: "img/fotos/dr-martens-jadon.jpg" },
  { id: "sorel-caribou", nombre: "Sorel Caribou", categoria: "Botas", precio: 679000, imagen: "img/fotos/sorel-caribou.jpg" },
  { id: "palladium-pampa-hi", nombre: "Palladium Pampa Hi", categoria: "Botas", precio: 389000, imagen: "img/fotos/palladium-pampa-hi.jpg" },
  { id: "hunter-original-tall", nombre: "Hunter Original Tall", categoria: "Botas", precio: 549000, imagen: "img/fotos/hunter-original-tall.jpg" },
  { id: "wolverine-1000-mile", nombre: "Wolverine 1000 Mile", categoria: "Botas", precio: 899000, imagen: "img/fotos/wolverine-1000-mile.jpg" },
  { id: "birkenstock-arizona", nombre: "Birkenstock Arizona", categoria: "Sandalias", precio: 399000, imagen: "img/fotos/birkenstock-arizona.jpg" },
  { id: "teva-original-universal", nombre: "Teva Original Universal", categoria: "Sandalias", precio: 279000, imagen: "img/fotos/teva-original-universal.jpg" },
  { id: "havaianas-brasil-logo", nombre: "Havaianas Brasil Logo", categoria: "Sandalias", precio: 69000, imagen: "img/fotos/havaianas-brasil-logo.jpg" },
  { id: "birkenstock-gizeh", nombre: "Birkenstock Gizeh", categoria: "Sandalias", precio: 379000, imagen: "img/fotos/birkenstock-gizeh.jpg" },
  { id: "crocs-brooklyn-low-wedge", nombre: "Crocs Brooklyn Low Wedge", categoria: "Sandalias", precio: 229000, imagen: "img/fotos/crocs-brooklyn-low-wedge.jpg" },
  { id: "teva-hurricane-xlt2", nombre: "Teva Hurricane XLT2", categoria: "Sandalias", precio: 299000, imagen: "img/fotos/teva-hurricane-xlt2.jpg" },
  { id: "chaco-z1-classic", nombre: "Chaco Z/1 Classic", categoria: "Sandalias", precio: 369000, imagen: "img/fotos/chaco-z1-classic.jpg" },
  { id: "birkenstock-madrid", nombre: "Birkenstock Madrid", categoria: "Sandalias", precio: 349000, imagen: "img/fotos/birkenstock-madrid.jpg" },
  { id: "adidas-adilette-shower", nombre: "Adidas Adilette Shower", categoria: "Sandalias", precio: 109000, imagen: "img/fotos/adidas-adilette-shower.jpg" },
  { id: "nike-victori-one-slide", nombre: "Nike Victori One Slide", categoria: "Sandalias", precio: 129000, imagen: "img/fotos/nike-victori-one-slide.jpg" },
  { id: "crocs-classic-sandal", nombre: "Crocs Classic Sandal", categoria: "Sandalias", precio: 149000, imagen: "img/fotos/crocs-classic-sandal.jpg" },
  { id: "puma-leadcat-20", nombre: "Puma Leadcat 2.0", categoria: "Sandalias", precio: 119000, imagen: "img/fotos/puma-leadcat-20.jpg" },
  { id: "havaianas-slim", nombre: "Havaianas Slim", categoria: "Sandalias", precio: 79000, imagen: "img/fotos/havaianas-slim.jpg" },
  { id: "reef-fanning", nombre: "Reef Fanning", categoria: "Sandalias", precio: 189000, imagen: "img/fotos/reef-fanning.jpg" },
  { id: "keen-newport-h2", nombre: "Keen Newport H2", categoria: "Sandalias", precio: 429000, imagen: "img/fotos/keen-newport-h2.jpg" },
  { id: "hoka-ora-recovery-slide", nombre: "Hoka Ora Recovery Slide", categoria: "Sandalias", precio: 259000, imagen: "img/fotos/hoka-ora-recovery-slide.jpg" },
  { id: "fitflop-iqushion", nombre: "FitFlop iQushion", categoria: "Sandalias", precio: 329000, imagen: "img/fotos/fitflop-iqushion.jpg" },
  { id: "steve-madden-vala", nombre: "Steve Madden Vala", categoria: "Tacones", precio: 349000, imagen: "img/fotos/steve-madden-vala.jpg" },
  { id: "steve-madden-carrson", nombre: "Steve Madden Carrson", categoria: "Tacones", precio: 379000, imagen: "img/fotos/steve-madden-carrson.jpg" },
  { id: "steve-madden-irenee", nombre: "Steve Madden Irenee", categoria: "Tacones", precio: 359000, imagen: "img/fotos/steve-madden-irenee.jpg" },
  { id: "michael-kors-flex-pump", nombre: "Michael Kors Flex Pump", categoria: "Tacones", precio: 599000, imagen: "img/fotos/michael-kors-flex-pump.jpg" },
  { id: "steve-madden-lillie", nombre: "Steve Madden Lillie", categoria: "Tacones", precio: 369000, imagen: "img/fotos/steve-madden-lillie.jpg" },
  { id: "sam-edelman-bianka", nombre: "Sam Edelman Bianka", categoria: "Tacones", precio: 499000, imagen: "img/fotos/sam-edelman-bianka.jpg" },
  { id: "aldo-stessy", nombre: "Aldo Stessy", categoria: "Tacones", precio: 329000, imagen: "img/fotos/aldo-stessy.jpg" },
  { id: "sam-edelman-hazel", nombre: "Sam Edelman Hazel", categoria: "Tacones", precio: 519000, imagen: "img/fotos/sam-edelman-hazel.jpg" },
  { id: "nine-west-gabrielle", nombre: "Nine West Gabrielle", categoria: "Tacones", precio: 299000, imagen: "img/fotos/nine-west-gabrielle.jpg" },
  { id: "steve-madden-dailyn", nombre: "Steve Madden Dailyn", categoria: "Tacones", precio: 339000, imagen: "img/fotos/steve-madden-dailyn.jpg" },
  { id: "aldo-cassedy", nombre: "Aldo Cassedy", categoria: "Tacones", precio: 319000, imagen: "img/fotos/aldo-cassedy.jpg" },
  { id: "michael-kors-alina-flex", nombre: "Michael Kors Alina Flex", categoria: "Tacones", precio: 579000, imagen: "img/fotos/michael-kors-alina-flex.jpg" },
  { id: "jessica-simpson-roelyn-heeled-sandal", nombre: "Jessica Simpson Women's Roelyn Heeled Sandal", categoria: "Tacones", precio: 259000, imagen: "img/fotos/jessica-simpson-roelyn-heeled-sandal.jpg" },
  { id: "clarks-kendra-sienna", nombre: "Clarks Kendra Sienna", categoria: "Tacones", precio: 389000, imagen: "img/fotos/clarks-kendra-sienna.jpg" },
  { id: "schutz-arissa", nombre: "Schutz Arissa", categoria: "Tacones", precio: 459000, imagen: "img/fotos/schutz-arissa.jpg" },
  { id: "sam-edelman-yaro", nombre: "Sam Edelman Yaro", categoria: "Tacones", precio: 449000, imagen: "img/fotos/sam-edelman-yaro.jpg" },
  { id: "madden-girl-beella", nombre: "Madden Girl Beella", categoria: "Tacones", precio: 229000, imagen: "img/fotos/madden-girl-beella.jpg" },
];

const formatoCOP = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

// Única fuente de verdad de las categorías: el filtro, las tarjetas y la validación usan esta lista.
const CATEGORIAS = ["Tenis", "Botas", "Sandalias", "Tacones"];
productos.forEach((p) => {
  if (!CATEGORIAS.includes(p.categoria)) console.warn("Categoría inválida:", p.nombre, p.categoria);
});

// Tallas y colores disponibles por categoría (un solo lugar para editarlos).
// Para un zapato con opciones distintas, agrega en su línea de `productos`:
//   tallas: [38, 39, 40], colores: ["Negro", "Blanco"]
const TALLAS_POR_CATEGORIA = {
  Tenis:     [36, 37, 38, 39, 40, 41, 42, 43, 44],
  Botas:     [36, 37, 38, 39, 40, 41, 42, 43, 44],
  Sandalias: [35, 36, 37, 38, 39, 40, 41, 42],
  Tacones:   [35, 36, 37, 38, 39, 40],
};
const COLORES = {
  "Negro": "#1A1A1A", "Blanco": "#FFFFFF", "Gris": "#9AA0A6", "Marrón": "#6B4226",
  "Azul marino": "#1F2F5C", "Rojo": "#B3262E", "Beige": "#D8C3A5", "Rosado": "#E7A3B8",
};
const COLORES_POR_CATEGORIA = {
  Tenis:     ["Blanco", "Negro", "Gris", "Azul marino", "Rojo"],
  Botas:     ["Negro", "Marrón", "Beige", "Gris"],
  Sandalias: ["Negro", "Marrón", "Beige", "Blanco"],
  Tacones:   ["Negro", "Beige", "Rojo", "Rosado"],
};
const tallasDe  = (p) => p.tallas  || TALLAS_POR_CATEGORIA[p.categoria]  || [];
const coloresDe = (p) => p.colores || COLORES_POR_CATEGORIA[p.categoria] || [];

// Versión de las fotos: súbela (2, 3…) si cambias fotos y el navegador sigue mostrando las anteriores.
const VERSION_FOTOS = 6;

// SOLO se usan las fotos de la carpeta img/fotos/<id>.jpg (foto de lado, una por zapato).
// No hay ilustraciones ni búsquedas automáticas: si falta el archivo se muestra "Foto pendiente".
const rutaFoto = (producto) => `img/fotos/${producto.id}.jpg?v=${VERSION_FOTOS}`;

function imagenDe(producto) {
  return `<img src="${rutaFoto(producto)}" alt="${producto.nombre} — ${producto.categoria}" loading="lazy">`;
}

// Si una foto no existe o falla, se muestra un recuadro neutro (nunca una imagen equivocada).
document.addEventListener("error", (e) => {
  const img = e.target;
  if (!(img instanceof HTMLImageElement)) return;
  img.replaceWith(Object.assign(document.createElement("span"), { className: "sin-foto", textContent: "Foto pendiente" }));
}, true);

// Elimina lo que versiones anteriores guardaron en el navegador (fotos buscadas al azar en internet).
try {
  Object.keys(localStorage).filter((k) => k.startsWith("fotosZapatos")).forEach((k) => localStorage.removeItem(k));
} catch (e) {}

function opcionesHtml(producto, indice) {
  const tallas = tallasDe(producto), colores = coloresDe(producto);
  return `
    <div class="opciones-producto">
      <div class="grupo-opcion" role="radiogroup" aria-label="Talla de ${producto.nombre}">
        <span class="etiqueta-opcion">Talla</span>
        <div class="chips">
          ${tallas.map((t) => `<button type="button" class="chip-talla" role="radio" aria-checked="false" data-talla="${t}">${t}</button>`).join("")}
        </div>
      </div>
      <div class="grupo-opcion" role="radiogroup" aria-label="Color de ${producto.nombre}">
        <span class="etiqueta-opcion">Color: <strong class="color-elegido">${colores[0] || ""}</strong></span>
        <div class="chips">
          ${colores.map((c, k) => `<button type="button" class="chip-color" role="radio" aria-checked="${k === 0}" data-color="${c}" title="${c}" aria-label="${c}" style="--muestra:${COLORES[c] || "#CCCCCC"}"></button>`).join("")}
        </div>
      </div>
      <p class="aviso-opcion" role="alert" hidden>Elige tu talla</p>
    </div>`;
}

function renderizarProductos(lista) {
  const rejilla = document.getElementById("rejilla-productos");
  if (!rejilla) return;

  rejilla.innerHTML = lista.map((producto, indice) => `
    <article class="tarjeta-producto">
      <div class="imagen-producto">${imagenDe(producto)}</div>
      <div class="info-producto">
        <span class="categoria">${producto.categoria}</span>
        <h3>${producto.nombre}</h3>
        ${opcionesHtml(producto, indice)}
        <div class="fila-precio">
          <span class="precio">${formatoCOP.format(producto.precio)}</span>
          <button class="boton-anadir" data-indice="${indice}">Añadir</button>
        </div>
      </div>
    </article>
  `).join("");

  // Elegir talla o color (un solo valor por grupo)
  rejilla.querySelectorAll(".chip-talla, .chip-color").forEach((chip) => {
    chip.addEventListener("click", () => {
      const grupo = chip.closest(".grupo-opcion");
      grupo.querySelectorAll("[role=radio]").forEach((c) => c.setAttribute("aria-checked", String(c === chip)));
      if (chip.classList.contains("chip-color")) grupo.querySelector(".color-elegido").textContent = chip.dataset.color;
      else chip.closest(".opciones-producto").querySelector(".aviso-opcion").hidden = true;
    });
  });

  rejilla.querySelectorAll(".boton-anadir").forEach((boton) => {
    boton.addEventListener("click", () => {
      const tarjeta = boton.closest(".tarjeta-producto");
      const talla = tarjeta.querySelector(".chip-talla[aria-checked=true]");
      const color = tarjeta.querySelector(".chip-color[aria-checked=true]");
      if (!talla) {
        tarjeta.querySelector(".aviso-opcion").hidden = false;
        tarjeta.querySelector(".chip-talla")?.focus();
        return;
      }
      anadirAlCarrito(lista[Number(boton.dataset.indice)], talla.dataset.talla, color ? color.dataset.color : "");
    });
  });
}

function anadirAlCarrito(producto, talla, color) {
  // La lógica del carrito (panel, cantidades, pago) está en js/carrito.js
  if (producto && window.Carrito) window.Carrito.agregar(producto, talla, color);
}

// El filtro se hace SOLO con las tarjetas con imagen de "Compra por categoría".
// Clic en una categoría muestra solo sus zapatos; clic otra vez la oculta.
function filtrarPorCategoria(categoria) {
  const tarjetas = document.querySelectorAll("[data-ir-categoria]");
  tarjetas.forEach((t) => {
    const activa = t.dataset.irCategoria === categoria;
    t.classList.toggle("activo", activa);
    t.setAttribute("aria-pressed", String(activa));
  });

  // El catálogo solo se muestra cuando hay una categoría elegida.
  const seccion = document.getElementById("catalogo");
  if (seccion) seccion.hidden = !categoria;
  const titulo = document.getElementById("titulo-catalogo");
  if (titulo) titulo.textContent = categoria || "";

  if (categoria) renderizarProductos(productos.filter((p) => p.categoria === categoria));
  else {
    const rejilla = document.getElementById("rejilla-productos");
    if (rejilla) rejilla.innerHTML = "";
  }
}

function activarCategoriasVisuales() {
  let actual = null;
  document.querySelectorAll("[data-ir-categoria]").forEach((tarjeta) => {
    tarjeta.addEventListener("click", (e) => {
      e.preventDefault();
      const categoria = tarjeta.dataset.irCategoria;
      actual = actual === categoria ? null : categoria;
      filtrarPorCategoria(actual);
      const destino = document.getElementById(actual ? "catalogo" : "categorias");
      if (destino) destino.scrollIntoView({ behavior: "smooth" });
    });
  });

}


// Portada y tarjetas de categoría: usan la foto del primer zapato de cada categoría
function ponerPortadas() {
  document.querySelectorAll("img[data-portada]").forEach((img) => {
    const p = productos.find((x) => x.categoria === img.dataset.portada);
    if (p) { img.src = rutaFoto(p); img.alt = p.categoria; }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  activarCategoriasVisuales();
  ponerPortadas();
});
