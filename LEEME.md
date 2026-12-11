# Tienda de Zapatos Online

Sitio web para la tienda, conectado al servicio de login que enviaste (Spring Boot).

## Estructura

```
tienda-zapatos/
├── index.html      → Página principal / catálogo
├── login.html       → Inicio de sesión (llama a POST /api/login/autenticar)
├── registro.html     → Registro de usuario (llama a POST /api/login/registrar)
├── cuenta.html       → Página simple de cuenta / cerrar sesión
├── css/estilos.css   → Todos los estilos del sitio
├── js/auth.js       → Conexión con el backend + ícono de usuario
└── js/main.js       → Catálogo de productos y carrito (front-end)
```

## Cómo probarlo

1. Levanta tu backend de Spring Boot (el que me enviaste) — corre por defecto en
   `http://localhost:8080`, según tu `application.properties`.
2. Abre `index.html` en el navegador (doble clic, o con una extensión tipo
   "Live Server").
3. Ve a **Iniciar sesión** o **Crear cuenta**: el formulario llama directamente
   a tu servicio Java. El backend ya tiene `@CrossOrigin(origins = "*")`, así
   que no deberías tener problemas de CORS.

Si más adelante despliegas el backend en un servidor real, solo cambia esta
línea en `js/auth.js`:

```js
const API_BASE_URL = "http://localhost:8080";
```

por la URL pública de tu servicio (por ejemplo `https://api.tudominio.com`).

## Sobre el dominio

Pediste que la URL fuera "tienda de zapatos online" con alguna variación si
ya estaba tomado. Verifiqué y **`tiendadezapatosonline.com` ya está en uso**
por otra tienda, así que no está disponible. Variantes que probablemente sí
puedes registrar (debes confirmarlo en un registrador como GoDaddy, Namecheap
o NIC.co al momento de comprarlo, porque la disponibilidad cambia todo el
tiempo):

- `tiendadezapatosonline.co`
- `tiendazapatos-online.com`
- `mitiendadezapatosonline.com`
- `tzonline.shop`

No tengo forma de comprar o reservar el dominio por ti — eso se hace desde un
registrador de dominios — pero cualquiera de estos nombres funciona bien con
la marca "Tienda de Zapatos Online" que usé en todo el sitio.

## Sobre el diseño

- Fondo de toda la página: rosa empolvado suave (`#E6BBC9`), no rosa neón.
- Texto principal en blanco, como pediste. Para que el blanco se lea bien
  sobre el rosa, usé un rosa más profundo (`#C97D95`) en el header, las
  tarjetas y el footer — sigue siendo parte de la misma paleta rosa, solo un
  tono más oscuro para dar contraste.
- El ícono de usuario es una silueta de persona en gris, sin fondo, igual al
  ícono de perfil por defecto de WhatsApp. Cambia automáticamente: si no hay
  sesión, lleva a "Iniciar sesión"; si ya iniciaste sesión, muestra tu nombre
  de usuario junto al ícono.
- Los campos de usuario/contraseña usan fondo claro con texto oscuro (no
  blanco) únicamente para que puedas leer lo que escribes — el blanco sobre
  blanco sería invisible.

## Carrito y compra (js/carrito.js)

- **Ícono del carrito**: abre un panel lateral con los productos añadidos, su
  cantidad, precio y subtotal. Desde ahí se puede **añadir o quitar unidades**,
  **eliminar** un producto o **vaciar** el carrito. Se guarda en el navegador
  (localStorage), así que no se pierde al recargar la página.
- **Finalizar compra**: abre una ventana con (1) datos del cliente, (2) dirección
  de envío y (3) método de pago: tarjeta crédito/débito o PSE. Todos los campos se
  validan (correo, celular colombiano, número de tarjeta con algoritmo de Luhn,
  fecha de vencimiento, CVV, etc.) y se muestra el resumen del pedido al lado.
- **Pago**: aparece "Verificando tu pago…" y, cuando el pago queda aprobado, un
  mensaje de **felicitación** con el número de pedido, total, método de pago y
  tiempo de entrega. Luego el carrito queda vacío.
- Constantes editables al inicio de `carrito.js`: `COSTO_ENVIO` ($12.000),
  `ENVIO_GRATIS_DESDE` ($300.000) y la lista de bancos PSE.

### Importante: el pago es una simulación

No se cobra dinero real. La función `verificarPago()` en `js/carrito.js` espera
unos segundos y responde "aprobado". Para cobrar de verdad hay que conectar una
pasarela de pagos (Wompi, PayU, Mercado Pago, etc.) desde el backend y devolver
`{ aprobado, referencia, mensaje }` desde esa función. Nunca envíes ni guardes
datos de tarjeta en tu propio servidor sin cumplir PCI-DSS; las pasarelas
ofrecen formularios propios para eso.

## Imágenes y catálogo

- Hay **68 zapatos**: 17 por categoría (Tenis, Botas, Sandalias, Tacones). La lista de categorías está una sola vez en `js/main.js` (`CATEGORIAS`); el filtro, las tarjetas de categoría y la validación usan esa lista.
- **Solo se usan fotos de la carpeta `img/fotos/`**, una por zapato, con el nombre `<id>.jpg` (el `id` está en `js/main.js`, por ejemplo `nike-dunk-low.jpg`). Ya no hay ilustraciones dibujadas, ni búsqueda automática de fotos al abrir la página, ni fotos guardadas en el navegador. Si falta una foto se muestra "Foto pendiente" (nunca una imagen equivocada).
- La portada y las tarjetas de categoría usan la foto del primer zapato de cada categoría.
- **Descargar las fotos**: en un computador con internet ejecuta `python descargar-imagenes.py` (o `python descargar-imagenes.py --borrar` para borrar todo y empezar de cero). Prefiere fotos de lado y descarta suelas, cajas y vitrinas. Luego abre `img/fotos/revisar.html` para ver todas juntas y cambia a mano las que no se vean bien (tu foto, de lado, como `img/fotos/<id>.jpg`).
- Si cambias una foto y el navegador sigue mostrando la anterior, sube el número `VERSION_FOTOS` en `js/main.js`.
- Para agregar un zapato: añade una línea en `productos` de `js/main.js` y en `descargar-imagenes.lista.json`, y su foto en `img/fotos/`.
- Nombres y marcas son de sus dueños; usa fotos propias o con licencia si vas a vender de verdad.

## Estado de las fotos (actualización)

- Ya están en `img/fotos/` las fotos de los 68 zapatos (17 por categoría).
- Tacón #13 cambiado: ahora es **Jessica Simpson Women's Roelyn Heeled Sandal** (`jessica-simpson-roelyn-heeled-sandal.jpg`), antes era "Jessica Simpson Cherrill".


## Mi perfil (js/perfil.js)

- Al iniciar sesión, el **nombre de usuario del encabezado** (junto al ícono) es un botón que abre el panel lateral **Mi perfil**.
- **Datos de envío**: nombre completo, celular, departamento, ciudad, dirección e indicaciones.
- **Pago preferido**: tarjeta (tipo crédito/débito, titular, número y vencimiento) o PSE (banco preferido). El número se valida con Luhn y se detecta la marca (Visa, Mastercard, American Express, Diners).
- Se guarda en el navegador (localStorage), una entrada por usuario: `perfilTienda:<usuario>`. Del número de tarjeta **solo se guardan la marca y los últimos 4 dígitos**; el número completo se descarta y el **CVV nunca** se guarda.
- Al abrir **Finalizar compra**, el formulario se rellena con esos datos y deja marcado el método de pago preferido (lo que ya esté escrito en el formulario no se pisa).
- El panel también tiene el botón **Cerrar sesión**.
- Además, el nombre de usuario del encabezado ahora se escapa antes de mostrarse (`escaparHtml` en `js/auth.js`).
- Limitación: como el backend solo tiene login y registro, estos datos viven en cada navegador; si cambias de equipo no se llevan. Para eso habría que agregar endpoints en el servicio Spring Boot.
- Tras **Guardar cambios**, los campos quedan bloqueados y el botón pasa a **Editar**; al pulsarlo se vuelven a habilitar (con opción **Cancelar**).
- En Finalizar compra se rellenan titular y vencimiento, y el campo del número muestra los últimos 4 dígitos como pista; el número completo y el CVV se escriben en cada compra.


## Cambiar y recuperar contraseña (Gmail)

- **Registro** (`registro.html`): ahora pide **correo electrónico** y lo envía al backend en `POST /api/login/registrar` (`{ usuario, contrasena, correo }`).
- **¿Olvidaste tu contraseña?** (enlace en `login.html`) → `olvide-contrasena.html`: el usuario escribe su correo y el backend le envía por Gmail un enlace que vale 30 minutos → `restablecer-contrasena.html?token=...` donde crea la nueva contraseña.
- **Cambiar contraseña con sesión iniciada**: formulario en `cuenta.html` (pide la contraseña actual). Se llega desde el enlace "Cambiar contraseña" del panel Mi perfil.
- `js/auth.js` tiene las funciones nuevas: `solicitarRecuperacion`, `restablecerContrasena`, `cambiarContrasena`.
- El correo **no se puede enviar desde el navegador** (expondría la clave de Gmail). Lo envía el backend: ver la carpeta `backend-recuperacion/` (SQL, configuración SMTP de Gmail con clave de aplicación y 4 clases Java).
- Las cuentas creadas antes de este cambio no tienen correo: no podrán recuperar la contraseña hasta que se les agregue uno en la BD.


## Tallas y colores (js/main.js)

- Cada tarjeta de zapato tiene selector de **talla** (obligatoria) y de **color** (el primero viene marcado). Si pulsas **Añadir** sin talla aparece "Elige tu talla".
- Las opciones se definen una sola vez por categoría en `js/main.js`: `TALLAS_POR_CATEGORIA` (Tenis y Botas 36–44, Sandalias 35–42, Tacones 35–40) y `COLORES_POR_CATEGORIA` / `COLORES` (nombre y color de la muestra). Para un zapato con opciones propias agrega `tallas: [...]` y/o `colores: [...]` en su línea de `productos`.
- En el carrito, el mismo zapato con otra talla u otro color es **una línea distinta**; la talla y el color se muestran en el carrito y en el resumen de compra, y viajan en `pedido.productos` (`talla`, `color`).
- Limitación: hay una sola foto por zapato, así que al cambiar de color **la foto no cambia**; solo cambia el color elegido para el pedido.


## IVA e historial de ventas

- **IVA:** el carrito y la ventana "Finalizar compra" muestran Subtotal, Envío, **IVA (19 %)** y Total. Se configura al inicio de `js/carrito.js`: `TASA_IVA` y `PRECIOS_INCLUYEN_IVA` (`false` = el IVA se suma al subtotal; `true` = el precio ya lo incluye y solo se desglosa en el resumen). El pedido guarda `iva`, `tasaIva` e `ivaIncluido`, y la pantalla de éxito también muestra el IVA.
- **Historial de ventas:** cada compra aprobada se guarda y se ve en `historial.html` (enlace "Historial de ventas" en el panel Mi perfil y en `cuenta.html`): pedidos, unidades, IVA acumulado, total vendido y, al abrir cada pedido, productos con talla y color, subtotal, envío, IVA y total.
- Limitación: el historial vive en el `localStorage` del navegador (como el carrito), por usuario con sesión. Para un historial compartido de toda la tienda hace falta una tabla `ventas` y endpoints en el backend.
