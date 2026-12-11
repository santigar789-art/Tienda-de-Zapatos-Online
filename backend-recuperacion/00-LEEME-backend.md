# Backend: recuperar y cambiar contraseña con Gmail

Orden para aplicarlo en tu servicio Spring Boot:

1. Ejecuta `01-base-de-datos.sql` en MySQL Workbench.
2. Aplica `02-pom-y-properties.txt` (dependencia de correo, datos SMTP de Gmail y clave de aplicación).
3. Copia los 4 archivos de `java/` a tu proyecto y ajusta el `package` y los `import` de `Usuario` / `UsuarioRepository`.
4. En `Usuario` agrega el campo `correo` (con getter/setter) y en `UsuarioRepository`:
   `Optional<Usuario> findByCorreo(String correo);` y `Optional<Usuario> findByUsuario(String usuario);`
5. En `POST /api/login/registrar` guarda también `correo` (en minúsculas) y rechaza correos repetidos.
6. Declara un bean `PasswordEncoder` (BCrypt) si no existe:
   `@Bean PasswordEncoder passwordEncoder() { return new BCryptPasswordEncoder(); }`
   Importante: `autenticar` debe comparar con `encoder.matches(...)`. Si hoy el login compara texto plano,
   hay que migrarlo a BCrypt, porque `restablecer` y `cambiar` guardan la contraseña cifrada.

Endpoints nuevos (los que ya llama el front):

| Método | Ruta | Cuerpo |
|---|---|---|
| POST | /api/login/recuperar | `{ "correo" }` |
| POST | /api/login/restablecer | `{ "token", "contrasena" }` |
| POST | /api/login/cambiar-contrasena | `{ "usuario", "actual", "nueva" }` |

Seguridad ya incluida: token aleatorio de 256 bits, en la BD solo se guarda su hash SHA-256, vence a los
30 minutos, es de un solo uso, y `/recuperar` responde igual exista o no el correo.
Pruebas sugeridas en Postman: las 3 rutas con datos válidos, token vencido, token reutilizado y contraseña actual incorrecta.
