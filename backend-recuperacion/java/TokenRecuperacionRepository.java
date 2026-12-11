package com.tienda.login.recuperacion;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface TokenRecuperacionRepository extends JpaRepository<TokenRecuperacion, Long> {
    Optional<TokenRecuperacion> findByTokenHash(String tokenHash);
    void deleteByUsuarioId(Long usuarioId);   // borra tokens anteriores al pedir uno nuevo
}
