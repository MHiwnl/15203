package com.estrela.gestaoservicos.repository;

import com.estrela.gestaoservicos.entity.Usuario;
import com.estrela.gestaoservicos.enums.TipoUsuario;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findByEmail(String email);

    boolean existsByEmail(String email);

    long countByTipo(TipoUsuario tipo);

    List<Usuario> findByTipo(TipoUsuario tipo);
}
