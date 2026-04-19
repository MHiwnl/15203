package com.estrela.gestaoservicos.repository;

import com.estrela.gestaoservicos.entity.Endereco;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface EnderecoRepository extends JpaRepository<Endereco, Long> {

    List<Endereco> findByUsuarioIdOrderByPadraoDescIdAsc(Long usuarioId);
}
