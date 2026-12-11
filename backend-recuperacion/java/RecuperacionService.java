package com.tienda.login.recuperacion;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.HexFormat;

// ===== PUNTOS A ADAPTAR a tu proyecto =====
// Usuario, UsuarioRepository: tu entidad y repositorio actuales.
// Se asume: Usuario#getId(), getUsuario(), getContrasena(), getCorreo(), setContrasena(String)
// y UsuarioRepository#findByCorreo(String) / findByUsuario(String).
import com.tienda.login.Usuario;
import com.tienda.login.UsuarioRepository;

@Service
public class RecuperacionService {

    private final UsuarioRepository usuarios;
    private final TokenRecuperacionRepository tokens;
    private final JavaMailSender correo;
    private final PasswordEncoder encoder;          // BCryptPasswordEncoder (ver README)
    private final SecureRandom random = new SecureRandom();

    @Value("${spring.mail.username}")            private String remitente;
    @Value("${tienda.frontend-url}")             private String frontendUrl;
    @Value("${tienda.recuperacion.minutos:30}")  private long minutos;

    public RecuperacionService(UsuarioRepository usuarios, TokenRecuperacionRepository tokens,
                               JavaMailSender correo, PasswordEncoder encoder) {
        this.usuarios = usuarios; this.tokens = tokens; this.correo = correo; this.encoder = encoder;
    }

    /** Genera el token y envía el correo. Si el correo no existe no hace nada (y no lo revela). */
    @Transactional
    public void solicitar(String email) {
        usuarios.findByCorreo(email.trim().toLowerCase()).ifPresent(u -> {
            tokens.deleteByUsuarioId(u.getId());

            byte[] bytes = new byte[32];
            random.nextBytes(bytes);
            String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

            tokens.save(new TokenRecuperacion(u.getId(), sha256(token), LocalDateTime.now().plusMinutes(minutos)));

            SimpleMailMessage m = new SimpleMailMessage();
            m.setFrom(remitente);
            m.setTo(u.getCorreo());
            m.setSubject("Recupera tu contraseña — Tienda de Zapatos Online");
            m.setText("Hola " + u.getUsuario() + ",\n\n"
                    + "Recibimos una solicitud para cambiar tu contraseña. Entra a este enlace (vale "
                    + minutos + " minutos y se puede usar una sola vez):\n\n"
                    + frontendUrl + "/restablecer-contrasena.html?token=" + token + "\n\n"
                    + "Si no fuiste tú, ignora este mensaje: tu contraseña sigue igual.");
            correo.send(m);
        });
    }

    /** Valida el token y guarda la nueva contraseña. Devuelve false si venció, no existe o ya se usó. */
    @Transactional
    public boolean restablecer(String token, String nuevaContrasena) {
        var t = tokens.findByTokenHash(sha256(token)).orElse(null);
        if (t == null || t.isUsado() || t.getExpiraEn().isBefore(LocalDateTime.now())) return false;

        Usuario u = usuarios.findById(t.getUsuarioId()).orElse(null);
        if (u == null) return false;

        u.setContrasena(encoder.encode(nuevaContrasena));
        usuarios.save(u);
        t.setUsado(true);
        tokens.save(t);
        return true;
    }

    /** Cambio con sesión iniciada: exige la contraseña actual. */
    @Transactional
    public boolean cambiar(String usuario, String actual, String nueva) {
        Usuario u = usuarios.findByUsuario(usuario).orElse(null);
        if (u == null || !encoder.matches(actual, u.getContrasena())) return false;
        u.setContrasena(encoder.encode(nueva));
        usuarios.save(u);
        return true;
    }

    private static String sha256(String texto) {
        try {
            return HexFormat.of().formatHex(
                MessageDigest.getInstance("SHA-256").digest(texto.getBytes(StandardCharsets.UTF_8)));
        } catch (Exception e) { throw new IllegalStateException(e); }
    }
}
