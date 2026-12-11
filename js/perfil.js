/* ===========================================================
   perfil.js — Panel "Mi perfil" que se abre desde el ícono/nombre
   de usuario del encabezado.
   - Datos de envío: nombre, celular, departamento, ciudad, dirección
   - Pago preferido: tarjeta (tipo, titular, número y vencimiento) o PSE (con banco)
   - Cerrar sesión
   Tras guardar, los campos quedan bloqueados y el botón pasa a "Editar".
   Se guarda en localStorage, una entrada por usuario ("perfilTienda:<usuario>").
   Del número de tarjeta SOLO se guardan la marca y los últimos 4 dígitos
   (el número completo se valida y se descarta). El CVV nunca se guarda.
   Al abrir "Finalizar compra", el formulario se rellena con estos datos.
   =========================================================== */
(function () {
  "use strict";

  const PREFIJO = "perfilTienda:";
  const VACIO = {
    nombre: "", celular: "", departamento: "", ciudad: "", direccion: "", indicaciones: "",
    metodo: "tarjeta", banco: "", titular: "",
    tipoTarjeta: "credito", vence: "", tarjetaUltimos: "", marca: "", guardado: false,
  };
  // Campos que vienen del formulario (los demás se calculan al guardar)
  const CAMPOS = ["nombre", "celular", "departamento", "ciudad", "direccion", "indicaciones",
                  "metodo", "banco", "titular", "tipoTarjeta", "vence"];

  const $ = (s, r = document) => r.querySelector(s);
  const esc = (t) => String(t).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  const usuario = () => (typeof obtenerSesion === "function" ? obtenerSesion() : null);

  /* ---------- Guardar / leer ---------- */
  function leerPerfil() {
    const u = usuario();
    if (!u) return { ...VACIO };
    try {
      const datos = JSON.parse(localStorage.getItem(PREFIJO + u));
      return { ...VACIO, ...(datos && typeof datos === "object" ? datos : {}) };
    } catch (e) { return { ...VACIO }; }
  }

  function guardarPerfil(datos) {
    const u = usuario();
    if (!u) return false;
    try { localStorage.setItem(PREFIJO + u, JSON.stringify(datos)); return true; }
    catch (e) { return false; }
  }

  /* ---------- Tarjeta: Luhn y marca ---------- */
  function luhn(numero) {
    let suma = 0, doble = false;
    for (let i = numero.length - 1; i >= 0; i--) {
      let d = parseInt(numero[i], 10);
      if (doble) { d *= 2; if (d > 9) d -= 9; }
      suma += d; doble = !doble;
    }
    return suma % 10 === 0;
  }

  function marcaDe(numero) {
    if (/^4/.test(numero)) return "Visa";
    if (/^(5[1-5]|2[2-7])/.test(numero)) return "Mastercard";
    if (/^3[47]/.test(numero)) return "American Express";
    if (/^3(0[0-5]|[68])/.test(numero)) return "Diners Club";
    return "Tarjeta";
  }

  /* ---------- Validación (solo de lo que el usuario escribió) ---------- */
  function validar(d, numero, previo) {
    const e = {};
    if (d.nombre && d.nombre.trim().length < 3) e.nombre = "Escribe tu nombre completo.";
    if (d.celular && !/^3\d{9}$/.test(d.celular.replace(/\s/g, ""))) e.celular = "Celular de 10 dígitos que empiece por 3.";
    if (d.departamento && d.departamento.trim().length < 3) e.departamento = "Indica el departamento.";
    if (d.ciudad && d.ciudad.trim().length < 3) e.ciudad = "Indica la ciudad.";
    if (d.direccion && d.direccion.trim().length < 6) e.direccion = "Escribe la dirección completa.";
    if (d.titular && d.titular.trim().length < 3) e.titular = "Escribe el nombre del titular.";

    if (numero && (!/^\d{13,19}$/.test(numero) || !luhn(numero))) e.tarjeta = "Número de tarjeta no válido.";
    if (!numero && d.vence && !previo.tarjetaUltimos) e.tarjeta = "Escribe el número de tarjeta.";

    if (numero || d.vence) {
      const m = /^(\d{2})\/(\d{2})$/.exec(d.vence);
      if (!m || +m[1] < 1 || +m[1] > 12) {
        e.vence = "Usa el formato MM/AA.";
      } else if (new Date(2000 + +m[2], +m[1], 0, 23, 59, 59) < new Date()) {
        e.vence = "La tarjeta está vencida.";
      }
    }
    return e;
  }

  /* ---------- Interfaz ---------- */
  function bancos() {
    return (window.Carrito && window.Carrito.bancos) || [];
  }

  function construir() {
    if ($("#panel-perfil")) return;
    const html = `
      <div class="capa" id="capa-perfil" hidden></div>
      <aside class="panel-carrito panel-perfil" id="panel-perfil" role="dialog" aria-modal="true"
             aria-labelledby="titulo-perfil" aria-hidden="true">
        <div class="panel-carrito-cabecera">
          <h2 id="titulo-perfil">Mi perfil</h2>
          <button type="button" class="boton-cerrar" id="cerrar-perfil" aria-label="Cerrar perfil">&times;</button>
        </div>

        <div class="perfil-usuario">
          <div class="perfil-avatar" aria-hidden="true">${typeof plantillaSiluetaUsuario === "function" ? plantillaSiluetaUsuario() : ""}</div>
          <div>
            <strong id="perfil-nombre-usuario"></strong>
            <small>Guarda tus datos para comprar más rápido</small>
          </div>
        </div>

        <div class="perfil-pestanas" role="tablist">
          <button type="button" role="tab" class="perfil-pestana activa" id="tab-envio" aria-selected="true" aria-controls="seccion-envio">Datos de envío</button>
          <button type="button" role="tab" class="perfil-pestana" id="tab-pago" aria-selected="false" aria-controls="seccion-pago">Pago preferido</button>
        </div>

        <form id="form-perfil" class="perfil-cuerpo" novalidate>
          <section id="seccion-envio" role="tabpanel" aria-labelledby="tab-envio">
            <div class="campo"><label for="p-nombre">Nombre completo</label>
              <input id="p-nombre" name="nombre" type="text" autocomplete="name" placeholder="Ej. María Pérez">
              <small class="error-campo" data-error-perfil="nombre"></small></div>
            <div class="campo"><label for="p-celular">Celular</label>
              <input id="p-celular" name="celular" type="tel" inputmode="numeric" autocomplete="tel" placeholder="3001234567">
              <small class="error-campo" data-error-perfil="celular"></small></div>
            <div class="fila-campos">
              <div class="campo"><label for="p-departamento">Departamento</label>
                <input id="p-departamento" name="departamento" type="text" placeholder="Ej. Caldas">
                <small class="error-campo" data-error-perfil="departamento"></small></div>
              <div class="campo"><label for="p-ciudad">Ciudad</label>
                <input id="p-ciudad" name="ciudad" type="text" autocomplete="address-level2" placeholder="Ej. Manizales">
                <small class="error-campo" data-error-perfil="ciudad"></small></div>
            </div>
            <div class="campo"><label for="p-direccion">Dirección</label>
              <input id="p-direccion" name="direccion" type="text" autocomplete="street-address" placeholder="Calle / carrera, número, barrio">
              <small class="error-campo" data-error-perfil="direccion"></small></div>
            <div class="campo"><label for="p-indicaciones">Indicaciones adicionales (opcional)</label>
              <input id="p-indicaciones" name="indicaciones" type="text" placeholder="Apartamento, torre, punto de referencia…"></div>
          </section>

          <section id="seccion-pago" role="tabpanel" aria-labelledby="tab-pago" hidden>
            <p class="perfil-nota">Elige con qué prefieres pagar. Quedará seleccionado al finalizar tu compra.</p>
            <div class="opciones-pago">
              <label class="opcion-pago"><input type="radio" name="metodo" value="tarjeta" checked> Tarjeta crédito / débito</label>
              <label class="opcion-pago"><input type="radio" name="metodo" value="pse"> PSE (transferencia bancaria)</label>
            </div>
            <div id="perfil-pago-tarjeta">
              <div class="opciones-pago" aria-label="Tipo de tarjeta">
                <label class="opcion-pago"><input type="radio" name="tipoTarjeta" value="credito" checked> Crédito</label>
                <label class="opcion-pago"><input type="radio" name="tipoTarjeta" value="debito"> Débito</label>
              </div>
              <p class="perfil-tarjeta-guardada" id="perfil-tarjeta-guardada" hidden></p>
              <div class="campo"><label for="p-titular">Nombre del titular</label>
                <input id="p-titular" name="titular" type="text" autocomplete="cc-name" placeholder="Como aparece en la tarjeta">
                <small class="error-campo" data-error-perfil="titular"></small></div>
              <div class="campo"><label for="p-tarjeta">Número de tarjeta</label>
                <input id="p-tarjeta" name="tarjeta" type="text" inputmode="numeric" autocomplete="cc-number" placeholder="0000 0000 0000 0000" maxlength="23">
                <small class="error-campo" data-error-perfil="tarjeta"></small></div>
              <div class="campo"><label for="p-vence">Vencimiento (MM/AA)</label>
                <input id="p-vence" name="vence" type="text" inputmode="numeric" autocomplete="cc-exp" placeholder="MM/AA" maxlength="5">
                <small class="error-campo" data-error-perfil="vence"></small></div>
            </div>
            <div id="perfil-pago-pse" hidden>
              <div class="campo"><label for="p-banco">Banco preferido</label>
                <select id="p-banco" name="banco">
                  <option value="">Elige un banco…</option>
                  ${bancos().map((b) => `<option value="${esc(b)}">${esc(b)}</option>`).join("")}
                </select></div>
            </div>
            <p class="perfil-nota">Por seguridad, del número solo se guardan la marca y los <strong>últimos 4 dígitos</strong>, y el CVV <strong>nunca</strong> se guarda: los escribes completos cada vez que pagas.</p>
          </section>

          <div class="mensaje-auth" id="mensaje-perfil" role="status"></div>
          <button type="submit" class="boton-auth" id="perfil-accion">Guardar cambios</button>
          <button type="button" class="boton-texto" id="perfil-cancelar" hidden>Cancelar</button>
          <a class="boton-texto" href="historial.html" id="perfil-historial">Historial de ventas</a>
          <a class="boton-texto" href="cuenta.html" id="perfil-cambiar-clave">Cambiar contraseña</a>
          <button type="button" class="boton-texto" id="perfil-salir">Cerrar sesión</button>
        </form>
      </aside>`;
    document.body.insertAdjacentHTML("beforeend", html);
  }

  const form = () => $("#form-perfil");
  let ultimoFoco = null;

  let editando = true;

  function pintar() {
    const p = leerPerfil();
    $("#perfil-nombre-usuario").textContent = usuario() || "";
    ["nombre", "celular", "departamento", "ciudad", "direccion", "indicaciones", "banco", "titular", "vence"].forEach((k) => {
      const campo = form().elements[k];
      if (campo) campo.value = p[k] || "";
    });
    form().elements.metodo.value = p.metodo === "pse" ? "pse" : "tarjeta";
    form().elements.tipoTarjeta.value = p.tipoTarjeta === "debito" ? "debito" : "credito";
    $("#p-tarjeta").value = ""; // el número completo nunca se guarda ni se vuelve a mostrar
    alternarMetodo();
    limpiarErrores();
    fijarModo(!p.guardado, p);
  }

  /* Modo edición (campos habilitados, botón "Guardar cambios") o consulta (campos bloqueados, botón "Editar") */
  function fijarModo(editar, perfil) {
    const p = perfil || leerPerfil();
    editando = editar;
    form().querySelectorAll("input, select").forEach((el) => { el.disabled = !editar; });
    $("#perfil-accion").textContent = editar ? "Guardar cambios" : "Editar";
    $("#perfil-cancelar").hidden = !(editar && p.guardado);

    const aviso = $("#perfil-tarjeta-guardada");
    const campoNumero = $("#p-tarjeta");
    if (p.tarjetaUltimos) {
      aviso.hidden = false;
      const tipo = p.tipoTarjeta === "debito" ? "débito" : "crédito";
      aviso.textContent = `Tarjeta guardada: ${p.marca || "Tarjeta"} ${tipo} terminada en ${p.tarjetaUltimos}` +
        (editar ? ". Deja el número vacío para conservarla o escribe uno nuevo para cambiarla." : ".");
      campoNumero.placeholder = "•••• •••• •••• " + p.tarjetaUltimos;
    } else {
      aviso.hidden = true;
      campoNumero.placeholder = "0000 0000 0000 0000";
    }
  }

  function alternarMetodo() {
    const m = form().querySelector('input[name="metodo"]:checked').value;
    $("#perfil-pago-tarjeta").hidden = m !== "tarjeta";
    $("#perfil-pago-pse").hidden = m !== "pse";
  }

  function limpiarErrores() {
    document.querySelectorAll("[data-error-perfil]").forEach((s) => { s.textContent = ""; });
    form().querySelectorAll("[aria-invalid]").forEach((i) => i.removeAttribute("aria-invalid"));
    const msg = $("#mensaje-perfil");
    msg.className = "mensaje-auth";
    msg.textContent = "";
  }

  function seleccionarPestana(nombre) {
    const envio = nombre === "envio";
    $("#seccion-envio").hidden = !envio;
    $("#seccion-pago").hidden = envio;
    $("#tab-envio").classList.toggle("activa", envio);
    $("#tab-pago").classList.toggle("activa", !envio);
    $("#tab-envio").setAttribute("aria-selected", String(envio));
    $("#tab-pago").setAttribute("aria-selected", String(!envio));
  }

  function abrir() {
    if (!usuario()) return;
    construir();
    enlazarEventos();
    ultimoFoco = document.activeElement;
    pintar();
    seleccionarPestana("envio");
    $("#capa-perfil").hidden = false;
    const panel = $("#panel-perfil");
    // forzar el cálculo de estilos para que la animación de entrada se vea
    void panel.offsetWidth;
    panel.classList.add("abierto");
    panel.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    $("#cerrar-perfil").focus();
  }

  function cerrar(devolverFoco = true) {
    const panel = $("#panel-perfil");
    if (!panel) return;
    panel.classList.remove("abierto");
    panel.setAttribute("aria-hidden", "true");
    $("#capa-perfil").hidden = true;
    document.body.style.overflow = "";
    if (devolverFoco && ultimoFoco) ultimoFoco.focus();
  }

  const abierto = () => { const p = $("#panel-perfil"); return !!p && p.classList.contains("abierto"); };

  function guardarDesdeFormulario(ev) {
    ev.preventDefault();
    // En modo consulta el botón dice "Editar": solo habilita los campos
    if (!editando) {
      limpiarErrores();
      fijarModo(true);
      const primero = form().querySelector("input:not([type=radio]):not([hidden])");
      const visible = [...form().querySelectorAll("input:not([type=radio]), select")].find((el) => el.offsetParent !== null);
      (visible || primero).focus();
      return;
    }

    limpiarErrores();
    const previo = leerPerfil();
    const f = new FormData(form());
    const datos = {};
    CAMPOS.forEach((k) => { datos[k] = String(f.get(k) ?? "").trim(); });
    datos.celular = datos.celular.replace(/\s/g, "");
    const numero = String(f.get("tarjeta") ?? "").replace(/\s/g, "");

    const errores = validar(datos, numero, previo);
    const msg = $("#mensaje-perfil");
    if (Object.keys(errores).length) {
      Object.entries(errores).forEach(([campo, texto]) => {
        const aviso = $(`[data-error-perfil="${campo}"]`);
        if (aviso) aviso.textContent = texto;
        const input = form().elements[campo];
        if (input) input.setAttribute("aria-invalid", "true");
      });
      const primero = Object.keys(errores)[0];
      const enPago = ["titular", "tarjeta", "vence"].includes(primero);
      seleccionarPestana(enPago ? "pago" : "envio");
      const el = form().elements[primero];
      if (el) el.focus();
      msg.textContent = "Revisa los campos marcados.";
      msg.className = "mensaje-auth visible error";
      return;
    }

    // Del número solo se conservan la marca y los 4 últimos dígitos; el CVV no existe aquí.
    if (numero) { datos.tarjetaUltimos = numero.slice(-4); datos.marca = marcaDe(numero); }
    else { datos.tarjetaUltimos = previo.tarjetaUltimos; datos.marca = previo.marca; }
    datos.guardado = true;

    const ok = guardarPerfil(datos);
    if (ok) {
      pintar(); // vuelve a mostrar los datos guardados, con campos bloqueados y botón "Editar"
      msg.textContent = "Tus datos se guardaron. Los usaremos al finalizar tu compra.";
      msg.className = "mensaje-auth visible exito";
    } else {
      msg.textContent = "No se pudo guardar en este navegador.";
      msg.className = "mensaje-auth visible error";
    }
  }

  /* ---------- Usado por el formulario de compra (carrito.js) ---------- */
  function aplicarAlFormulario() {
    const p = leerPerfil();
    const campos = { nombre: "#c-nombre", celular: "#c-celular", departamento: "#c-departamento",
                     ciudad: "#c-ciudad", direccion: "#c-direccion", indicaciones: "#c-indicaciones",
                     titular: "#c-titular" };
    Object.entries(campos).forEach(([k, sel]) => {
      const el = $(sel);
      if (el && !el.value && p[k]) el.value = p[k];
    });
    const radio = document.querySelector(`#form-compra input[name="metodo"][value="${p.metodo === "pse" ? "pse" : "tarjeta"}"]`);
    if (radio && !radio.checked) { radio.checked = true; radio.dispatchEvent(new Event("change", { bubbles: true })); }
    const vence = $("#c-vence");
    if (vence && !vence.value && p.vence) vence.value = p.vence;
    const num = $("#c-tarjeta");
    if (num) num.placeholder = p.tarjetaUltimos ? "•••• •••• •••• " + p.tarjetaUltimos : "0000 0000 0000 0000";
    const banco = $("#c-banco");
    if (banco && !banco.value && p.banco) banco.value = p.banco;
  }

  /* ---------- Eventos ---------- */
  let enlazado = false;
  function enlazarEventos() {
    if (enlazado) return;
    enlazado = true;
    $("#cerrar-perfil").addEventListener("click", () => cerrar());
    $("#capa-perfil").addEventListener("click", () => cerrar());
    $("#tab-envio").addEventListener("click", () => seleccionarPestana("envio"));
    $("#tab-pago").addEventListener("click", () => seleccionarPestana("pago"));
    form().addEventListener("submit", guardarDesdeFormulario);
    form().querySelectorAll('input[name="metodo"]').forEach((r) => r.addEventListener("change", alternarMetodo));
    form().addEventListener("input", (e) => {
      const n = e.target.name;
      if (!n) return;
      const aviso = $(`[data-error-perfil="${n}"]`);
      if (aviso) aviso.textContent = "";
      e.target.removeAttribute("aria-invalid");
    });
    $("#perfil-cancelar").addEventListener("click", () => pintar());
    $("#p-tarjeta").addEventListener("input", (e) => {
      const d = e.target.value.replace(/\D/g, "").slice(0, 19);
      e.target.value = d.replace(/(.{4})/g, "$1 ").trim();
    });
    $("#p-vence").addEventListener("input", (e) => {
      let d = e.target.value.replace(/\D/g, "").slice(0, 4);
      if (d.length >= 3) d = d.slice(0, 2) + "/" + d.slice(2);
      e.target.value = d;
    });
    $("#p-celular").addEventListener("input", (e) => { e.target.value = e.target.value.replace(/[^\d\s]/g, "").slice(0, 13); });
    $("#perfil-salir").addEventListener("click", () => { cerrar(false); if (typeof cerrarSesion === "function") cerrarSesion(); });
  }

  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-abrir-perfil]")) { e.preventDefault(); abrir(); }
  });

  document.addEventListener("keydown", (e) => {
    if (!abierto()) return;
    if (e.key === "Escape") { cerrar(); return; }
    if (e.key !== "Tab") return;
    const foco = [...$("#panel-perfil").querySelectorAll("button, input, select, a[href]")]
      .filter((el) => !el.disabled && el.offsetParent !== null);
    if (!foco.length) return;
    const primero = foco[0], ultimo = foco[foco.length - 1];
    if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
  });

  window.Perfil = { abrir, cerrar, leerPerfil, aplicarAlFormulario };
})();
