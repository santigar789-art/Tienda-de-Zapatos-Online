/* ===========================================================
   auth.js — Conexión con el servicio de login (Spring Boot)
   Endpoints reales del backend que enviaste:
     POST /api/login/autenticar   { usuario, contrasena }
     POST /api/login/registrar    { usuario, contrasena, correo }
     POST /api/login/recuperar    { correo }                      → envía el enlace por Gmail
     POST /api/login/restablecer  { token, contrasena }           → fija la nueva contraseña
     POST /api/login/cambiar-contrasena { usuario, actual, nueva } → cambio con sesión iniciada
   =========================================================== */

// Cambia esta URL cuando despliegues el backend en un servidor real.
// Mientras desarrollas en tu equipo, el backend corre en localhost:8080
// (server.port=8080 en application.properties).
const API_BASE_URL = "http://localhost:8080";

/**
 * Llama al endpoint de autenticación del backend.
 */
async function iniciarSesion(usuario, contrasena) {
  const respuesta = await fetch(`${API_BASE_URL}/api/login/autenticar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usuario, contrasena })
  });

  const datos = await respuesta.json();
  return { ok: respuesta.ok, ...datos };
}

/**
 * Llama al endpoint de registro del backend.
 */
async function registrarUsuario(usuario, contrasena, correo) {
  const respuesta = await fetch(`${API_BASE_URL}/api/login/registrar`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ usuario, contrasena, correo })
  });

  const datos = await respuesta.json();
  return { ok: respuesta.ok, ...datos };
}

/** Función auxiliar: POST con JSON y respuesta JSON. */
async function postJson(ruta, cuerpo) {
  const respuesta = await fetch(`${API_BASE_URL}${ruta}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(cuerpo)
  });
  const datos = await respuesta.json().catch(() => ({}));
  return { ok: respuesta.ok, ...datos };
}

/** Pide al backend que envíe por Gmail el enlace para crear una nueva contraseña. */
function solicitarRecuperacion(correo) {
  return postJson("/api/login/recuperar", { correo });
}

/** Fija la nueva contraseña usando el token que llegó en el enlace del correo. */
function restablecerContrasena(token, contrasena) {
  return postJson("/api/login/restablecer", { token, contrasena });
}

/** Cambia la contraseña de un usuario con sesión iniciada (pide la actual). */
function cambiarContrasena(usuario, actual, nueva) {
  return postJson("/api/login/cambiar-contrasena", { usuario, actual, nueva });
}

/** Guarda la sesión localmente tras un login exitoso. */
function guardarSesion(nombreUsuario) {
  localStorage.setItem("usuarioActivo", nombreUsuario);
}

function obtenerSesion() {
  return localStorage.getItem("usuarioActivo");
}

function cerrarSesion() {
  localStorage.removeItem("usuarioActivo");
  window.location.href = "index.html";
}

/**
 * Pinta en el header el ícono de usuario según haya o no sesión activa.
 * Se llama en todas las páginas al cargar.
 */
function pintarEstadoUsuario() {
  const contenedor = document.querySelector("[data-icono-usuario]");
  if (!contenedor) return;

  const usuario = obtenerSesion();

  if (usuario) {
    // Botón que abre el panel "Mi perfil" (js/perfil.js). El nombre se escapa para evitar inyección de HTML.
    contenedor.innerHTML = `
      <button type="button" class="icono-usuario" data-abrir-perfil aria-haspopup="dialog" title="Mi perfil">
        ${plantillaSiluetaUsuario()}
        <span class="texto-usuario">${escaparHtml(usuario)}</span>
      </button>
    `;
  } else {
    contenedor.innerHTML = `
      <a href="login.html" class="icono-usuario" title="Iniciar sesión">
        ${plantillaSiluetaUsuario()}
      </a>
    `;
  }
}

/** Escapa texto antes de ponerlo con innerHTML. */
function escaparHtml(texto) {
  return String(texto).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

/** SVG de silueta de persona, gris, sin fondo — estilo ícono de perfil de WhatsApp. */
function plantillaSiluetaUsuario() {
  return `
    <svg viewBox="0 0 40 40" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle class="silueta-fondo" cx="20" cy="20" r="19"></circle>
      <circle class="silueta-figura" cx="20" cy="15.5" r="7"></circle>
      <path class="silueta-figura" d="M6 34.5c0-8 6.3-12.5 14-12.5s14 4.5 14 12.5v1.2c0 1.4-1.1 2.3-2.4 2.3H8.4C7.1 38 6 37.1 6 35.7v-1.2z"></path>
    </svg>
  `;
}

document.addEventListener("DOMContentLoaded", pintarEstadoUsuario);
