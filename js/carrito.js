/* ===========================================================
   carrito.js — Carrito de compras, finalizar compra y confirmación
   - Panel lateral con la lista de productos del carrito
   - Añadir / quitar unidades, eliminar productos, vaciar carrito
   - Ventana "Finalizar compra" con datos del cliente, envío y pago
   - Verificación del pago y mensaje de éxito
   El carrito se guarda en localStorage, así no se pierde al recargar.
   =========================================================== */

(function () {
  "use strict";

  /* ---------- Configuración (ajusta a tu negocio) ---------- */
  const CLAVE_CARRITO = "carritoTienda";
  const COSTO_ENVIO = 12000;            // COP
  const ENVIO_GRATIS_DESDE = 300000;    // COP
  const TIEMPO_VERIFICACION_MS = 2200;  // simulación de la espera del banco
  const TASA_IVA = 0.19;                // IVA en Colombia: 19 %
  const PRECIOS_INCLUYEN_IVA = false;   // false: el IVA se suma al subtotal · true: el precio ya lo trae y solo se desglosa
  const CLAVE_HISTORIAL = "historialVentasTienda";

  const BANCOS_PSE = [
    "Bancolombia", "Banco de Bogotá", "Davivienda", "BBVA Colombia",
    "Banco de Occidente", "Banco Popular", "Banco AV Villas",
    "Banco Caja Social", "Scotiabank Colpatria", "Nequi", "Daviplata",
  ];

  const cop = new Intl.NumberFormat("es-CO", {
    style: "currency", currency: "COP", maximumFractionDigits: 0,
  });

  /* ---------- Estado ---------- */
  let items = cargar();
  let ultimoFoco = null;

  function cargar() {
    try {
      const datos = JSON.parse(localStorage.getItem(CLAVE_CARRITO));
      // `clave` identifica la variante (zapato + talla + color); los carritos viejos no la tenían.
      return Array.isArray(datos)
        ? datos.filter((i) => i && i.id && i.cantidad > 0).map((i) => ({ ...i, clave: i.clave || i.id }))
        : [];
    } catch (e) {
      return [];
    }
  }

  function guardar() {
    try { localStorage.setItem(CLAVE_CARRITO, JSON.stringify(items)); } catch (e) { /* sin almacenamiento */ }
  }

  /* ---------- Cálculos ---------- */
  const totalUnidades = () => items.reduce((s, i) => s + i.cantidad, 0);
  const subtotal = () => items.reduce((s, i) => s + i.precio * i.cantidad, 0);
  const envio = () => (subtotal() === 0 || subtotal() >= ENVIO_GRATIS_DESDE ? 0 : COSTO_ENVIO);
  const iva = () => Math.round(PRECIOS_INCLUYEN_IVA ? subtotal() - subtotal() / (1 + TASA_IVA) : subtotal() * TASA_IVA);
  const total = () => subtotal() + envio() + (PRECIOS_INCLUYEN_IVA ? 0 : iva());
  const etiquetaIva = () => `IVA (${Math.round(TASA_IVA * 100)} %)${PRECIOS_INCLUYEN_IVA ? " incluido" : ""}`;

  function esc(texto) {
    return String(texto).replace(/[&<>"']/g, (c) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    }[c]));
  }

  const $ = (sel, raiz = document) => raiz.querySelector(sel);

  /* ---------- Operaciones del carrito ---------- */
  function agregar(producto, talla, color) {
    // Mismo zapato con otra talla o color = línea distinta del carrito.
    const clave = [producto.id, talla || "", color || ""].join("|");
    const existente = items.find((i) => i.clave === clave);
    if (existente) {
      existente.cantidad += 1;
    } else {
      items.push({
        clave, id: producto.id, nombre: producto.nombre, categoria: producto.categoria,
        precio: producto.precio, cantidad: 1, talla: talla || "", color: color || "",
      });
    }
    actualizar();
    const detalle = [talla && `talla ${talla}`, color].filter(Boolean).join(", ");
    avisar(`${producto.nombre}${detalle ? " (" + detalle + ")" : ""} se añadió al carrito`);
  }

  function cambiarCantidad(clave, delta) {
    const item = items.find((i) => i.clave === clave);
    if (!item) return;
    item.cantidad += delta;
    if (item.cantidad <= 0) items = items.filter((i) => i.clave !== clave);
    actualizar();
  }

  function quitar(clave) {
    items = items.filter((i) => i.clave !== clave);
    actualizar();
  }

  function vaciar() {
    items = [];
    actualizar();
  }

  /* ---------- Estructura HTML (se inyecta una sola vez) ---------- */
  function construirInterfaz() {
    const html = `
      <div class="capa" id="capa-carrito" hidden></div>

      <aside class="panel-carrito" id="panel-carrito" role="dialog" aria-modal="true"
             aria-labelledby="titulo-carrito" aria-hidden="true">
        <div class="panel-carrito-cabecera">
          <h2 id="titulo-carrito">Tu carrito</h2>
          <button type="button" class="boton-cerrar" id="cerrar-carrito" aria-label="Cerrar carrito">&times;</button>
        </div>
        <ul class="lista-carrito" id="lista-carrito"></ul>
        <div class="panel-carrito-pie" id="pie-carrito">
          <dl class="totales">
            <div><dt>Subtotal</dt><dd id="carrito-subtotal"></dd></div>
            <div><dt>Envío</dt><dd id="carrito-envio"></dd></div>
            <div><dt data-etiqueta-iva></dt><dd id="carrito-iva"></dd></div>
            <div class="total-final"><dt>Total</dt><dd id="carrito-total"></dd></div>
          </dl>
          <p class="nota-envio" id="nota-envio"></p>
          <button type="button" class="boton-auth" id="ir-a-pagar">Finalizar compra</button>
          <button type="button" class="boton-vaciar" id="vaciar-carrito">Vaciar carrito</button>
        </div>
      </aside>

      <div class="modal-compra" id="modal-compra" role="dialog" aria-modal="true"
           aria-labelledby="titulo-compra" aria-hidden="true" hidden>
        <div class="modal-compra-caja">
          <button type="button" class="boton-cerrar modal-cerrar" id="cerrar-compra" aria-label="Cerrar">&times;</button>

          <div id="vista-formulario">
            <h2 id="titulo-compra">Finalizar compra</h2>
            <div class="compra-rejilla">
              <form id="form-compra" novalidate>
                <fieldset>
                  <legend>1. Tus datos</legend>
                  <div class="fila-campos">
                    <div class="campo"><label for="c-nombre">Nombre completo</label>
                      <input id="c-nombre" name="nombre" type="text" autocomplete="name" placeholder="Ej. María Pérez">
                      <small class="error-campo" data-error="nombre"></small></div>
                    <div class="campo"><label for="c-documento">Documento de identidad</label>
                      <input id="c-documento" name="documento" type="text" inputmode="numeric" placeholder="Solo números">
                      <small class="error-campo" data-error="documento"></small></div>
                  </div>
                  <div class="fila-campos">
                    <div class="campo"><label for="c-correo">Correo electrónico</label>
                      <input id="c-correo" name="correo" type="email" autocomplete="email" placeholder="tucorreo@ejemplo.com">
                      <small class="error-campo" data-error="correo"></small></div>
                    <div class="campo"><label for="c-celular">Celular</label>
                      <input id="c-celular" name="celular" type="tel" autocomplete="tel" inputmode="numeric" placeholder="3001234567">
                      <small class="error-campo" data-error="celular"></small></div>
                  </div>
                </fieldset>

                <fieldset>
                  <legend>2. Dirección de envío</legend>
                  <div class="fila-campos">
                    <div class="campo"><label for="c-departamento">Departamento</label>
                      <input id="c-departamento" name="departamento" type="text" placeholder="Ej. Risaralda">
                      <small class="error-campo" data-error="departamento"></small></div>
                    <div class="campo"><label for="c-ciudad">Ciudad</label>
                      <input id="c-ciudad" name="ciudad" type="text" autocomplete="address-level2" placeholder="Ej. Pereira">
                      <small class="error-campo" data-error="ciudad"></small></div>
                  </div>
                  <div class="campo"><label for="c-direccion">Dirección</label>
                    <input id="c-direccion" name="direccion" type="text" autocomplete="street-address" placeholder="Calle / carrera, número, barrio">
                    <small class="error-campo" data-error="direccion"></small></div>
                  <div class="campo"><label for="c-indicaciones">Indicaciones adicionales (opcional)</label>
                    <input id="c-indicaciones" name="indicaciones" type="text" placeholder="Apartamento, torre, punto de referencia…"></div>
                </fieldset>

                <fieldset>
                  <legend>3. Método de pago</legend>
                  <div class="opciones-pago">
                    <label class="opcion-pago"><input type="radio" name="metodo" value="tarjeta" checked> Tarjeta crédito / débito</label>
                    <label class="opcion-pago"><input type="radio" name="metodo" value="pse"> PSE (transferencia bancaria)</label>
                  </div>

                  <div id="pago-tarjeta">
                    <div class="campo"><label for="c-titular">Nombre del titular</label>
                      <input id="c-titular" name="titular" type="text" autocomplete="cc-name" placeholder="Como aparece en la tarjeta">
                      <small class="error-campo" data-error="titular"></small></div>
                    <div class="campo"><label for="c-tarjeta">Número de tarjeta</label>
                      <input id="c-tarjeta" name="tarjeta" type="text" inputmode="numeric" autocomplete="cc-number" placeholder="0000 0000 0000 0000" maxlength="23">
                      <small class="error-campo" data-error="tarjeta"></small></div>
                    <div class="fila-campos">
                      <div class="campo"><label for="c-vence">Vencimiento (MM/AA)</label>
                        <input id="c-vence" name="vence" type="text" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/AA" maxlength="5">
                        <small class="error-campo" data-error="vence"></small></div>
                      <div class="campo"><label for="c-cvv">CVV</label>
                        <input id="c-cvv" name="cvv" type="password" inputmode="numeric" autocomplete="cc-csc" placeholder="•••" maxlength="4">
                        <small class="error-campo" data-error="cvv"></small></div>
                    </div>
                  </div>

                  <div id="pago-pse" hidden>
                    <div class="campo"><label for="c-banco">Selecciona tu banco</label>
                      <select id="c-banco" name="banco">
                        <option value="">Elige un banco…</option>
                        ${BANCOS_PSE.map((b) => `<option value="${esc(b)}">${esc(b)}</option>`).join("")}
                      </select>
                      <small class="error-campo" data-error="banco"></small></div>
                  </div>
                </fieldset>

                <div class="mensaje-auth" id="mensaje-compra" role="alert"></div>
                <button type="submit" class="boton-auth" id="boton-pagar">Pagar ahora</button>
              </form>

              <aside class="resumen-compra" aria-label="Resumen del pedido">
                <h3>Resumen del pedido</h3>
                <ul id="resumen-items"></ul>
                <dl class="totales">
                  <div><dt>Subtotal</dt><dd id="resumen-subtotal"></dd></div>
                  <div><dt>Envío</dt><dd id="resumen-envio"></dd></div>
                  <div><dt data-etiqueta-iva></dt><dd id="resumen-iva"></dd></div>
                  <div class="total-final"><dt>Total a pagar</dt><dd id="resumen-total"></dd></div>
                </dl>
                <p class="nota-envio">Pago protegido. Tus datos de tarjeta no se guardan en este sitio.</p>
              </aside>
            </div>
          </div>

          <div id="vista-proceso" class="vista-centrada" hidden>
            <div class="spinner" aria-hidden="true"></div>
            <h2>Verificando tu pago…</h2>
            <p>Estamos confirmando la transacción. No cierres esta ventana.</p>
          </div>

          <div id="vista-exito" class="vista-centrada" hidden>
            <div class="icono-exito" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"></path></svg>
            </div>
            <h2>¡Felicitaciones por tu compra!</h2>
            <p class="texto-exito" id="texto-exito"></p>
            <div class="ficha-pedido" id="ficha-pedido"></div>
            <button type="button" class="boton-auth" id="seguir-comprando">Seguir comprando</button>
            <div class="bloque-recibo">
              <p class="pregunta-recibo">¿Necesitas recibo?</p>
              <p class="ayuda-recibo">Incluye la foto, la marca y el modelo exacto, la talla, el color y el precio de lo que compraste.</p>
              <div class="acciones-recibo">
                <button type="button" class="boton-recibo" id="descargar-recibo-pdf">Descargar recibo (PDF)</button>
                <button type="button" class="boton-recibo" id="descargar-recibo-img">Descargar como imagen</button>
              </div>
              <p class="mensaje-recibo" id="mensaje-recibo" role="status" aria-live="polite"></p>
            </div>
          </div>
        </div>
      </div>

      <div class="aviso-carrito" id="aviso-carrito" role="status" aria-live="polite"></div>
    `;
    document.body.insertAdjacentHTML("beforeend", html);
  }

  /* ---------- Pintar el panel del carrito ---------- */
  // La miniatura sale siempre de img/fotos/<id>.jpg (no se guarda ninguna ruta de imagen en el carrito).
  function iconoDe(item) {
    const v = typeof VERSION_FOTOS !== "undefined" ? VERSION_FOTOS : 1;
    return `<img src="img/fotos/${esc(item.id)}.jpg?v=${v}" alt="${esc(item.nombre)}">`;
  }

  function pintarEtiquetasIva() {
    document.querySelectorAll("[data-etiqueta-iva]").forEach((e) => { e.textContent = etiquetaIva(); });
  }

  const detalleVariante = (i) => [i.talla && `Talla ${i.talla}`, i.color].filter(Boolean).join(" · ");

  function actualizar() {
    guardar();

    document.querySelectorAll("[data-contador-carrito]").forEach((c) => {
      c.textContent = totalUnidades();
    });

    const lista = $("#lista-carrito");
    const pie = $("#pie-carrito");

    if (!items.length) {
      lista.innerHTML = `
        <li class="carrito-vacio">
          <p>Tu carrito está vacío</p>
          <small>Añade tus zapatos favoritos desde el catálogo.</small>
          <button type="button" class="boton-secundario" id="ver-catalogo">Ver catálogo</button>
        </li>`;
      pie.hidden = true;
    } else {
      lista.innerHTML = items.map((i) => `
        <li class="item-carrito" data-clave="${esc(i.clave)}">
          <div class="item-miniatura">${iconoDe(i)}</div>
          <div class="item-datos">
            <span class="item-categoria">${esc(i.categoria)}</span>
            <strong>${esc(i.nombre)}</strong>
            ${detalleVariante(i) ? `<span class="item-variante">${esc(detalleVariante(i))}</span>` : ""}
            <span class="item-precio">${cop.format(i.precio)}</span>
            <div class="cantidad" role="group" aria-label="Cantidad de ${esc(i.nombre)}">
              <button type="button" data-accion="menos" aria-label="Quitar una unidad">&minus;</button>
              <span aria-live="polite">${i.cantidad}</span>
              <button type="button" data-accion="mas" aria-label="Añadir una unidad">+</button>
            </div>
          </div>
          <div class="item-lado">
            <span class="item-subtotal">${cop.format(i.precio * i.cantidad)}</span>
            <button type="button" class="boton-texto" data-accion="quitar" aria-label="Eliminar ${esc(i.nombre)} del carrito">Eliminar</button>
          </div>
        </li>`).join("");
      pie.hidden = false;

      $("#carrito-subtotal").textContent = cop.format(subtotal());
      $("#carrito-envio").textContent = envio() === 0 ? "Gratis" : cop.format(envio());
      $("#carrito-iva").textContent = cop.format(iva());
      $("#carrito-total").textContent = cop.format(total());
      $("#nota-envio").textContent = envio() === 0
        ? "¡Tu envío es gratis!"
        : `Te faltan ${cop.format(ENVIO_GRATIS_DESDE - subtotal())} para envío gratis.`;
    }
  }

  /* ---------- Abrir / cerrar ventanas ---------- */
  function bloquearFondo(bloquear) {
    document.body.style.overflow = bloquear ? "hidden" : "";
  }

  function abrirCarrito() {
    ultimoFoco = document.activeElement;
    $("#capa-carrito").hidden = false;
    const panel = $("#panel-carrito");
    panel.classList.add("abierto");
    panel.setAttribute("aria-hidden", "false");
    bloquearFondo(true);
    $("#cerrar-carrito").focus();
  }

  function cerrarCarrito(devolverFoco = true) {
    const panel = $("#panel-carrito");
    panel.classList.remove("abierto");
    panel.setAttribute("aria-hidden", "true");
    if (!modalAbierto()) {
      $("#capa-carrito").hidden = true;
      bloquearFondo(false);
    }
    if (devolverFoco && ultimoFoco) ultimoFoco.focus();
  }

  const carritoAbierto = () => $("#panel-carrito").classList.contains("abierto");
  const modalAbierto = () => !$("#modal-compra").hidden;
  let procesando = false;

  function pintarResumen() {
    $("#resumen-items").innerHTML = items.map((i) => `
      <li><span>${esc(i.nombre)}${detalleVariante(i) ? ` <small>(${esc(detalleVariante(i))})</small>` : ""} <small>× ${i.cantidad}</small></span><span>${cop.format(i.precio * i.cantidad)}</span></li>
    `).join("");
    $("#resumen-subtotal").textContent = cop.format(subtotal());
    $("#resumen-envio").textContent = envio() === 0 ? "Gratis" : cop.format(envio());
    $("#resumen-iva").textContent = cop.format(iva());
    $("#resumen-total").textContent = cop.format(total());
  }

  function mostrarVista(nombre) {
    ["formulario", "proceso", "exito"].forEach((v) => {
      $(`#vista-${v}`).hidden = v !== nombre;
    });
  }

  function abrirCompra() {
    if (!items.length) return;
    cerrarCarrito(false);
    pintarResumen();
    limpiarErrores();
    // Rellena el formulario con lo guardado en "Mi perfil" (envío y método de pago preferido)
    if (window.Perfil) window.Perfil.aplicarAlFormulario();
    mostrarVista("formulario");
    const modal = $("#modal-compra");
    modal.hidden = false;
    modal.setAttribute("aria-hidden", "false");
    $("#capa-carrito").hidden = false;
    bloquearFondo(true);
    $("#c-nombre").focus();
  }

  function cerrarCompra() {
    if (procesando) return;
    const modal = $("#modal-compra");
    modal.hidden = true;
    modal.setAttribute("aria-hidden", "true");
    $("#capa-carrito").hidden = true;
    bloquearFondo(false);
    if (ultimoFoco) ultimoFoco.focus();
  }

  /* ---------- Validación del formulario ---------- */
  function luhn(numero) {
    let suma = 0, doble = false;
    for (let i = numero.length - 1; i >= 0; i--) {
      let d = parseInt(numero[i], 10);
      if (doble) { d *= 2; if (d > 9) d -= 9; }
      suma += d; doble = !doble;
    }
    return suma % 10 === 0;
  }

  function validar(datos) {
    const e = {};
    if (datos.nombre.trim().length < 3) e.nombre = "Escribe tu nombre completo.";
    if (!/^\d{5,12}$/.test(datos.documento.trim())) e.documento = "Documento de 5 a 12 números.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(datos.correo.trim())) e.correo = "Escribe un correo válido.";
    if (!/^3\d{9}$/.test(datos.celular.replace(/\s/g, ""))) e.celular = "Celular de 10 dígitos que empiece por 3.";
    if (datos.departamento.trim().length < 3) e.departamento = "Indica el departamento.";
    if (datos.ciudad.trim().length < 3) e.ciudad = "Indica la ciudad.";
    if (datos.direccion.trim().length < 6) e.direccion = "Escribe la dirección completa.";

    if (datos.metodo === "tarjeta") {
      const num = datos.tarjeta.replace(/\s/g, "");
      if (datos.titular.trim().length < 3) e.titular = "Escribe el nombre del titular.";
      if (!/^\d{13,19}$/.test(num) || !luhn(num)) e.tarjeta = "Número de tarjeta no válido.";
      const m = /^(\d{2})\/(\d{2})$/.exec(datos.vence);
      if (!m || +m[1] < 1 || +m[1] > 12) {
        e.vence = "Usa el formato MM/AA.";
      } else {
        const hoy = new Date();
        const fin = new Date(2000 + +m[2], +m[1], 0, 23, 59, 59);
        if (fin < hoy) e.vence = "La tarjeta está vencida.";
      }
      if (!/^\d{3,4}$/.test(datos.cvv)) e.cvv = "CVV de 3 o 4 números.";
    } else if (!datos.banco) {
      e.banco = "Selecciona tu banco.";
    }
    return e;
  }

  function limpiarErrores() {
    document.querySelectorAll("#form-compra .error-campo").forEach((s) => { s.textContent = ""; });
    document.querySelectorAll("#form-compra input, #form-compra select").forEach((i) => i.removeAttribute("aria-invalid"));
    const msg = $("#mensaje-compra");
    msg.className = "mensaje-auth";
    msg.textContent = "";
  }

  function mostrarErrores(errores) {
    limpiarErrores();
    Object.entries(errores).forEach(([campo, texto]) => {
      const aviso = $(`[data-error="${campo}"]`);
      if (aviso) aviso.textContent = texto;
      const input = $(`#form-compra [name="${campo}"]`);
      if (input) input.setAttribute("aria-invalid", "true");
    });
    const primero = $(`#form-compra [name="${Object.keys(errores)[0]}"]`);
    if (primero) primero.focus();
  }

  /* ---------- Verificación del pago ----------
     IMPORTANTE: esto es una SIMULACIÓN para el proyecto. No cobra dinero real.
     Para cobrar de verdad reemplaza el contenido de esta función por la llamada
     a tu pasarela (Wompi, PayU, Mercado Pago, etc.) desde tu backend, y resuelve
     { aprobado: true/false, referencia, mensaje } según la respuesta del banco. */
  function verificarPago(pedido) {
    return new Promise((resolver) => {
      setTimeout(() => {
        resolver({
          aprobado: true,
          referencia: "TZ-" + Date.now().toString(36).toUpperCase(),
        });
      }, TIEMPO_VERIFICACION_MS);
    });
  }

  /* ---------- Enviar el pedido ---------- */
  async function procesarCompra(evento) {
    evento.preventDefault();
    const f = new FormData($("#form-compra"));
    const datos = Object.fromEntries([...f.entries()].map(([k, v]) => [k, String(v)]));

    const errores = validar(datos);
    if (Object.keys(errores).length) {
      mostrarErrores(errores);
      return;
    }
    limpiarErrores();

    const pedido = {
      cliente: {
        nombre: datos.nombre.trim(), documento: datos.documento.trim(),
        correo: datos.correo.trim(), celular: datos.celular.trim(),
      },
      envio: {
        departamento: datos.departamento.trim(), ciudad: datos.ciudad.trim(),
        direccion: datos.direccion.trim(), indicaciones: datos.indicaciones.trim(),
      },
      metodo: datos.metodo === "pse" ? "PSE · " + datos.banco : "Tarjeta terminada en " + datos.tarjeta.replace(/\s/g, "").slice(-4),
      productos: items.map((i) => ({ ...i })),
      subtotal: subtotal(), costoEnvio: envio(),
      iva: iva(), tasaIva: TASA_IVA, ivaIncluido: PRECIOS_INCLUYEN_IVA,
      total: total(),
    };

    procesando = true;
    mostrarVista("proceso");

    let resultado;
    try {
      resultado = await verificarPago(pedido);
    } catch (err) {
      resultado = { aprobado: false, mensaje: "No pudimos comunicarnos con el banco. Intenta de nuevo." };
    }
    procesando = false;

    if (!resultado.aprobado) {
      mostrarVista("formulario");
      const msg = $("#mensaje-compra");
      msg.textContent = resultado.mensaje || "El pago no fue aprobado. Revisa tus datos o prueba otro método.";
      msg.className = "mensaje-auth visible error";
      return;
    }

    guardarVenta(pedido, resultado.referencia);
    mostrarExito(pedido, resultado.referencia);
    vaciar();
    $("#form-compra").reset();
    alternarMetodo();
  }

  /* ---------- Historial de ventas (se guarda en este navegador) ---------- */
  function guardarVenta(pedido, referencia) {
    try {
      const historial = JSON.parse(localStorage.getItem(CLAVE_HISTORIAL)) || [];
      historial.unshift({
        referencia,
        fecha: new Date().toISOString(),
        usuario: (typeof obtenerSesion === "function" && obtenerSesion()) || "",
        cliente: { nombre: pedido.cliente.nombre, correo: pedido.cliente.correo },
        envio: { ciudad: pedido.envio.ciudad, direccion: pedido.envio.direccion },
        metodo: pedido.metodo,
        productos: pedido.productos.map((p) => ({
          nombre: p.nombre, categoria: p.categoria, talla: p.talla || "", color: p.color || "",
          precio: p.precio, cantidad: p.cantidad,
        })),
        subtotal: pedido.subtotal, costoEnvio: pedido.costoEnvio,
        iva: pedido.iva, tasaIva: pedido.tasaIva, ivaIncluido: pedido.ivaIncluido,
        total: pedido.total,
      });
      localStorage.setItem(CLAVE_HISTORIAL, JSON.stringify(historial));
    } catch (e) { /* sin almacenamiento: la compra sigue su curso */ }
  }

  function mostrarExito(pedido, referencia) {
    ultimoRecibo = { pedido, referencia, fecha: new Date() };
    $("#mensaje-recibo").textContent = "";
    const primerNombre = pedido.cliente.nombre.split(/\s+/)[0];
    $("#texto-exito").textContent =
      `${primerNombre}, tu pago fue verificado y tu compra se realizó con éxito. ` +
      `Gracias por elegirnos: enviaremos la confirmación a ${pedido.cliente.correo}.`;

    $("#ficha-pedido").innerHTML = `
      <div><span>N.º de pedido</span><strong>${esc(referencia)}</strong></div>
      <div><span>Productos</span><strong>${pedido.productos.reduce((s, p) => s + p.cantidad, 0)}</strong></div>
      <div><span>${esc(etiquetaIva())}</span><strong>${cop.format(pedido.iva)}</strong></div>
      <div><span>Total pagado</span><strong>${cop.format(pedido.total)}</strong></div>
      <div><span>Método de pago</span><strong>${esc(pedido.metodo)}</strong></div>
      <div><span>Entrega en</span><strong>${esc(pedido.envio.ciudad)}, ${esc(pedido.envio.direccion)}</strong></div>
      <div><span>Tiempo estimado</span><strong>24 a 48 horas</strong></div>`;

    mostrarVista("exito");
    $("#seguir-comprando").focus();
  }

  /* ---------- Recibo descargable (PDF o imagen) ---------- */
  let ultimoRecibo = null;

  function cargarImagen(src) {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);   // si no carga, el recibo sale igual (solo sin foto)
      img.src = src;
    });
  }

  function partirTexto(ctx, texto, anchoMax) {
    const palabras = String(texto).split(/\s+/);
    const lineas = [];
    let actual = "";
    palabras.forEach((p) => {
      const prueba = actual ? actual + " " + p : p;
      if (ctx.measureText(prueba).width > anchoMax && actual) { lineas.push(actual); actual = p; }
      else actual = prueba;
    });
    if (actual) lineas.push(actual);
    return lineas;
  }

  // Dibuja el recibo en un canvas. `conFotos` = false se usa si el navegador bloquea leer las imágenes.
  async function dibujarRecibo(conFotos) {
    const { pedido, referencia, fecha } = ultimoRecibo;
    const ESC = 2, W = 794;                       // ancho A4 a 96 ppp, dibujado al doble para que se vea nítido
    const M = 48, ANCHO = W - M * 2;
    const FUENTE = '"Manrope", "Segoe UI", Arial, sans-serif';
    const fotos = conFotos ? await Promise.all(pedido.productos.map((p) => cargarImagen(`img/fotos/${p.id}.jpg`))) : [];

    const medida = document.createElement("canvas").getContext("2d");
    medida.font = `700 15px ${FUENTE}`;
    const filas = pedido.productos.map((p, i) => ({
      p, foto: fotos[i] || null,
      nombre: partirTexto(medida, p.nombre, ANCHO - 96 - 150 - 24),
    }));
    const altoFila = (f) => Math.max(92, 30 + f.nombre.length * 20 + 3 * 18);

    const totalesN = 3 + (pedido.costoEnvio ? 1 : 1);   // subtotal, envío, IVA, total
    let alto = 48 + 70 + 150 + 40 + filas.reduce((s, f) => s + altoFila(f) + 12, 0) + 30 + (totalesN + 1) * 30 + 90;

    const c = document.createElement("canvas");
    c.width = W * ESC; c.height = alto * ESC;
    const ctx = c.getContext("2d");
    ctx.scale(ESC, ESC);
    ctx.fillStyle = "#FFFFFF"; ctx.fillRect(0, 0, W, alto);

    const texto = (t, x, y, { size = 14, peso = 400, color = "#1B2A4A", align = "left" } = {}) => {
      ctx.font = `${peso} ${size}px ${FUENTE}`; ctx.fillStyle = color; ctx.textAlign = align; ctx.fillText(t, x, y);
    };
    const linea = (y, color = "#C9D6EE") => { ctx.fillStyle = color; ctx.fillRect(M, y, ANCHO, 1); };

    // Encabezado
    ctx.fillStyle = "#1E5FBF"; ctx.fillRect(0, 0, W, 96);
    texto("Tienda de Zapatos Online", M, 50, { size: 24, peso: 700, color: "#FFFFFF" });
    texto("Recibo de compra", M, 76, { size: 14, color: "#E6F0FF" });
    texto("N.º " + referencia, W - M, 50, { size: 16, peso: 700, color: "#FFFFFF", align: "right" });
    texto(fecha.toLocaleString("es-CO", { dateStyle: "long", timeStyle: "short" }), W - M, 76, { size: 13, color: "#E6F0FF", align: "right" });

    // Datos del cliente
    let y = 134;
    texto("Cliente", M, y, { size: 12, peso: 700, color: "#4A5878" });
    texto("Pago y entrega", W / 2 + 10, y, { size: 12, peso: 700, color: "#4A5878" });
    y += 22;
    texto(pedido.cliente.nombre, M, y, { size: 15, peso: 700 });
    texto(pedido.metodo, W / 2 + 10, y, { size: 15, peso: 700 });
    y += 20;
    texto("Documento: " + pedido.cliente.documento, M, y, { size: 13 });
    texto("Entrega: " + pedido.envio.ciudad + ", " + pedido.envio.direccion, W / 2 + 10, y, { size: 13 });
    y += 18;
    texto(pedido.cliente.correo, M, y, { size: 13 });
    y += 18;
    texto("Celular: " + pedido.cliente.celular, M, y, { size: 13 });
    y += 30;

    // Productos
    texto("Lo que compraste", M, y, { size: 16, peso: 700, color: "#12306B" });
    y += 12; linea(y, "#1E5FBF"); y += 14;

    filas.forEach(({ p, foto, nombre }) => {
      const h = altoFila({ nombre });
      ctx.fillStyle = "#EEF4FD"; ctx.fillRect(M, y, ANCHO, h);
      ctx.fillStyle = "#3A7BD5"; ctx.fillRect(M + 8, y + 8, 80, 80 > h - 16 ? h - 16 : 80);
      if (foto) {
        const lado = Math.min(80, h - 16);
        const r = Math.max(lado / foto.width, lado / foto.height);
        ctx.save(); ctx.beginPath(); ctx.rect(M + 8, y + 8, 80, lado); ctx.clip();
        ctx.drawImage(foto, M + 8 + (80 - foto.width * r) / 2, y + 8 + (lado - foto.height * r) / 2, foto.width * r, foto.height * r);
        ctx.restore();
      }
      let ty = y + 28;
      nombre.forEach((l) => { texto(l, M + 104, ty, { size: 15, peso: 700 }); ty += 20; });
      texto(`Marca y modelo: ${p.nombre}`, M + 104, ty, { size: 12, color: "#4A5878" }); ty += 18;
      texto(`Categoría: ${p.categoria || "Zapato"}   ·   Talla: ${p.talla || "—"}   ·   Color: ${p.color || "—"}`, M + 104, ty, { size: 12, color: "#4A5878" }); ty += 18;
      texto(`Cantidad: ${p.cantidad}  ×  ${cop.format(p.precio)}`, M + 104, ty, { size: 12, color: "#4A5878" });
      texto(cop.format(p.precio * p.cantidad), W - M - 12, y + 30, { size: 16, peso: 700, color: "#12306B", align: "right" });
      y += h + 12;
    });

    // Totales
    y += 6; linea(y); y += 28;
    const fila = (t, v, fuerte) => {
      texto(t, W - M - 190, y, { size: fuerte ? 17 : 14, peso: fuerte ? 700 : 400, align: "right" });
      texto(v, W - M, y, { size: fuerte ? 17 : 14, peso: 700, align: "right", color: fuerte ? "#12306B" : "#1B2A4A" });
      y += fuerte ? 0 : 28;
    };
    fila("Subtotal", cop.format(pedido.subtotal));
    fila("Envío", pedido.costoEnvio ? cop.format(pedido.costoEnvio) : "Gratis");
    fila(etiquetaIva(), cop.format(pedido.iva));
    linea(y - 14, "#1E5FBF"); y += 8;
    fila("Total pagado", cop.format(pedido.total), true);

    y += 50;
    texto("Gracias por tu compra. Conserva este recibo como soporte de tu pedido.", W / 2, y, { size: 12, color: "#4A5878", align: "center" });
    return { canvas: c, altoUtil: Math.min(alto, y + 30) };
  }

  function canvasABlob(canvas, tipo, calidad) {
    return new Promise((resolve, reject) => {
      try { canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("vacío"))), tipo, calidad); }
      catch (e) { reject(e); }
    });
  }

  // PDF mínimo de una página que contiene la imagen JPEG del recibo.
  async function blobAPdf(jpegBlob, anchoPx, altoPx) {
    const jpeg = new Uint8Array(await jpegBlob.arrayBuffer());
    const PW = 595.28, PH = PW * altoPx / anchoPx;
    const enc = new TextEncoder();
    const partes = []; const pos = []; let largo = 0;
    const poner = (d) => { const b = typeof d === "string" ? enc.encode(d) : d; partes.push(b); largo += b.length; };
    const obj = (n, cuerpo) => { pos[n] = largo; poner(`${n} 0 obj\n`); poner(cuerpo); poner("\nendobj\n"); };

    poner("%PDF-1.4\n");
    obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
    obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
    obj(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${PW.toFixed(2)} ${PH.toFixed(2)}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
    pos[4] = largo;
    poner(`4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${anchoPx} /Height ${altoPx} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`);
    poner(jpeg); poner("\nendstream\nendobj\n");
    const flujo = `q ${PW.toFixed(2)} 0 0 ${PH.toFixed(2)} 0 0 cm /Im0 Do Q`;
    obj(5, `<< /Length ${flujo.length} >>\nstream\n${flujo}\nendstream`);
    const xref = largo;
    poner("xref\n0 6\n0000000000 65535 f \n");
    for (let i = 1; i <= 5; i++) poner(String(pos[i]).padStart(10, "0") + " 00000 n \n");
    poner(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(partes, { type: "application/pdf" });
  }

  // Abre la ventana "Guardar como…" (Chrome/Edge) para elegir carpeta o disco; si el navegador no la
  // tiene, descarga normal (en Firefox/Safari se puede activar "Preguntar dónde guardar" en sus ajustes).
  async function guardarArchivo(blob, nombre, descripcion, mime, extension) {
    if (window.showSaveFilePicker && window.isSecureContext) {
      try {
        const manejador = await window.showSaveFilePicker({
          suggestedName: nombre,
          types: [{ description: descripcion, accept: { [mime]: [extension] } }],
        });
        const flujo = await manejador.createWritable();
        await flujo.write(blob);
        await flujo.close();
        return "guardado";
      } catch (e) {
        if (e && e.name === "AbortError") return "cancelado";
        /* cualquier otro error: se usa la descarga normal */
      }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = nombre;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return "descargado";
  }

  async function descargarRecibo(formato) {
    if (!ultimoRecibo) return;
    const msg = $("#mensaje-recibo");
    const botones = [$("#descargar-recibo-pdf"), $("#descargar-recibo-img")];
    botones.forEach((b) => { b.disabled = true; });
    msg.textContent = "Preparando tu recibo…";
    try {
      let dibujo = await dibujarRecibo(true);
      let esc = 2;
      const recortar = (d) => {
        // recorta el lienzo al alto real usado
        const r = document.createElement("canvas");
        r.width = d.canvas.width; r.height = Math.round(d.altoUtil * esc);
        r.getContext("2d").drawImage(d.canvas, 0, 0);
        return r;
      };
      let lienzo = recortar(dibujo);
      const tipo = formato === "pdf" ? "image/jpeg" : "image/png";
      let blob;
      try { blob = await canvasABlob(lienzo, tipo, 0.92); }
      catch (e) {   // páginas abiertas como archivo local: el navegador no deja leer las fotos; se genera sin ellas
        dibujo = await dibujarRecibo(false); lienzo = recortar(dibujo); blob = await canvasABlob(lienzo, tipo, 0.92);
      }
      const base = "Recibo-" + ultimoRecibo.referencia;
      let resultado;
      if (formato === "pdf") {
        const pdf = await blobAPdf(blob, lienzo.width, lienzo.height);
        resultado = await guardarArchivo(pdf, base + ".pdf", "Documento PDF", "application/pdf", ".pdf");
      } else {
        resultado = await guardarArchivo(blob, base + ".png", "Imagen PNG", "image/png", ".png");
      }
      msg.textContent = resultado === "cancelado" ? "Descarga cancelada. Puedes intentarlo de nuevo."
        : resultado === "guardado" ? "Recibo guardado correctamente."
        : "Recibo descargado. Búscalo en tu carpeta de Descargas.";
    } catch (e) {
      msg.textContent = "No pudimos generar el recibo. Intenta de nuevo.";
    } finally {
      botones.forEach((b) => { b.disabled = false; });
    }
  }

  /* ---------- Campos: formato y método de pago ---------- */
  function alternarMetodo() {
    const metodo = $('input[name="metodo"]:checked').value;
    $("#pago-tarjeta").hidden = metodo !== "tarjeta";
    $("#pago-pse").hidden = metodo !== "pse";
  }

  function activarFormatos() {
    $("#c-tarjeta").addEventListener("input", (e) => {
      const d = e.target.value.replace(/\D/g, "").slice(0, 19);
      e.target.value = d.replace(/(.{4})/g, "$1 ").trim();
    });
    $("#c-vence").addEventListener("input", (e) => {
      let d = e.target.value.replace(/\D/g, "").slice(0, 4);
      if (d.length >= 3) d = d.slice(0, 2) + "/" + d.slice(2);
      e.target.value = d;
    });
    ["#c-cvv", "#c-documento"].forEach((s) =>
      $(s).addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, ""); }));
    $("#c-celular").addEventListener("input", (e) => {
      e.target.value = e.target.value.replace(/[^\d\s]/g, "").slice(0, 13);
    });
    // Al corregir un campo, se borra su aviso de error
    $("#form-compra").addEventListener("input", (e) => {
      const nombre = e.target.name;
      if (!nombre) return;
      const aviso = $(`[data-error="${nombre}"]`);
      if (aviso) aviso.textContent = "";
      e.target.removeAttribute("aria-invalid");
    });
    document.querySelectorAll('input[name="metodo"]').forEach((r) => r.addEventListener("change", alternarMetodo));
  }

  /* ---------- Aviso breve al añadir ---------- */
  let temporizadorAviso;
  function avisar(texto) {
    const aviso = $("#aviso-carrito");
    aviso.textContent = texto;
    aviso.classList.add("visible");
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(() => aviso.classList.remove("visible"), 2200);
  }

  /* ---------- Teclado: Esc y foco dentro de la ventana ---------- */
  function manejarTeclado(e) {
    if (e.key === "Escape") {
      if (modalAbierto()) cerrarCompra();
      else if (carritoAbierto()) cerrarCarrito();
      return;
    }
    if (e.key !== "Tab") return;
    const contenedor = modalAbierto() ? $("#modal-compra") : carritoAbierto() ? $("#panel-carrito") : null;
    if (!contenedor) return;
    const foco = [...contenedor.querySelectorAll("button, input, select, a[href]")]
      .filter((el) => !el.disabled && el.offsetParent !== null);
    if (!foco.length) return;
    const primero = foco[0], ultimo = foco[foco.length - 1];
    if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
  }

  /* ---------- Arranque ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    construirInterfaz();
    pintarEtiquetasIva();
    activarFormatos();
    actualizar();

    const botonCarrito = $(".boton-carrito");
    if (botonCarrito) botonCarrito.addEventListener("click", abrirCarrito);

    $("#cerrar-carrito").addEventListener("click", () => cerrarCarrito());
    $("#capa-carrito").addEventListener("click", () => {
      if (modalAbierto()) cerrarCompra(); else cerrarCarrito();
    });
    $("#cerrar-compra").addEventListener("click", cerrarCompra);
    $("#ir-a-pagar").addEventListener("click", abrirCompra);
    $("#vaciar-carrito").addEventListener("click", vaciar);
    $("#form-compra").addEventListener("submit", procesarCompra);
    $("#seguir-comprando").addEventListener("click", () => {
      cerrarCompra();
      const catalogo = (document.getElementById("catalogo") && !document.getElementById("catalogo").hidden) ? document.getElementById("catalogo") : document.getElementById("categorias");
      if (catalogo) catalogo.scrollIntoView();
    });

    $("#descargar-recibo-pdf").addEventListener("click", () => descargarRecibo("pdf"));
    $("#descargar-recibo-img").addEventListener("click", () => descargarRecibo("img"));

    $("#lista-carrito").addEventListener("click", (e) => {
      if (e.target.id === "ver-catalogo") {
        cerrarCarrito(false);
        const catalogo = (document.getElementById("catalogo") && !document.getElementById("catalogo").hidden) ? document.getElementById("catalogo") : document.getElementById("categorias");
        if (catalogo) catalogo.scrollIntoView();
        return;
      }
      const boton = e.target.closest("[data-accion]");
      const fila = e.target.closest(".item-carrito");
      if (!boton || !fila) return;
      const clave = fila.dataset.clave;
      if (boton.dataset.accion === "mas") cambiarCantidad(clave, 1);
      else if (boton.dataset.accion === "menos") cambiarCantidad(clave, -1);
      else if (boton.dataset.accion === "quitar") quitar(clave);
    });

    document.addEventListener("keydown", manejarTeclado);
  });

  window.Carrito = { agregar, bancos: BANCOS_PSE };
})();
