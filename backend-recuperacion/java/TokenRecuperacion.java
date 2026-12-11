package com.tienda.login.recuperacion;   // <-- ajusta al paquete de tu proyecto

import jakarta.persistence.*;           // si tu Spring Boot es 2.x, usa javax.persistence.*
import java.time.LocalDateTime;

@Entity
@Table(name = "tokens_recuperacion")
public class TokenRecuperacion {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "usuario_id", nullable = false)
    private Long usuarioId;

    @Column(name = "token_hash", nullable = false, unique = true, length = 64)
    private String tokenHash;

    @Column(name = "expira_en", nullable = false)
    private LocalDateTime expiraEn;

    @Column(nullable = false)
    private boolean usado = false;

    public TokenRecuperacion() {}
    public TokenRecuperacion(Long usuarioId, String tokenHash, LocalDateTime expiraEn) {
        this.usuarioId = usuarioId; this.tokenHash = tokenHash; this.expiraEn = expiraEn;
    }

    public Long getId() { return id; }
    public Long getUsuarioId() { return usuarioId; }
    public String getTokenHash() { return tokenHash; }
    public LocalDateTime getExpiraEn() { return expiraEn; }
    public boolean isUsado() { return usado; }
    public void setUsado(boolean usado) { this.usado = usado; }
}
