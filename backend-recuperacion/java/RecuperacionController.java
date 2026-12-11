package com.tienda.login.recuperacion;

import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/login")
@CrossOrigin(origins = "*")
public class RecuperacionController {

    private final RecuperacionService servicio;
    public RecuperacionController(RecuperacionService servicio) { this.servicio = servicio; }

    // POST /api/login/recuperar   { "correo": "..." }
    @PostMapping("/recuperar")
    public Map<String, Object> recuperar(@RequestBody Map<String, String> body) {
        String correo = body.getOrDefault("correo", "");
        if (!correo.isBlank()) {
            try { servicio.solicitar(correo); } catch (Exception e) { /* se registra en log; no se revela al cliente */ }
        }
        return Map.of("exito", true, "mensaje", "Si el correo está registrado, te enviamos un enlace.");
    }

    // POST /api/login/restablecer   { "token": "...", "contrasena": "..." }
    @PostMapping("/restablecer")
    public Map<String, Object> restablecer(@RequestBody Map<String, String> body) {
        String nueva = body.getOrDefault("contrasena", "");
        if (nueva.length() < 6)
            return Map.of("exito", false, "mensaje", "La contraseña debe tener mínimo 6 caracteres.");
        boolean ok = servicio.restablecer(body.getOrDefault("token", ""), nueva);
        return ok ? Map.of("exito", true, "mensaje", "Contraseña actualizada.")
                  : Map.of("exito", false, "mensaje", "El enlace venció o ya fue usado. Solicita uno nuevo.");
    }

    // POST /api/login/cambiar-contrasena   { "usuario": "...", "actual": "...", "nueva": "..." }
    @PostMapping("/cambiar-contrasena")
    public Map<String, Object> cambiar(@RequestBody Map<String, String> body) {
        String nueva = body.getOrDefault("nueva", "");
        if (nueva.length() < 6)
            return Map.of("exito", false, "mensaje", "La nueva contraseña debe tener mínimo 6 caracteres.");
        boolean ok = servicio.cambiar(body.getOrDefault("usuario", ""), body.getOrDefault("actual", ""), nueva);
        return ok ? Map.of("exito", true, "mensaje", "Contraseña cambiada.")
                  : Map.of("exito", false, "mensaje", "La contraseña actual no es correcta.");
    }
}
