package com.estrela.gestaoservicos.repository;

import com.estrela.gestaoservicos.entity.Servico;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ServicoRepository extends JpaRepository<Servico, Long> {

    @Query("""
        select s from Servico s
        join fetch s.profissional p
        where (:nome is null or lower(s.nome) like lower(concat('%', :nome, '%')))
          and (:precoMin is null or s.preco >= :precoMin)
          and (:precoMax is null or s.preco <= :precoMax)
          and (:profissionalId is null or p.id = :profissionalId)
        order by s.nome
        """)
    List<Servico> buscarComFiltros(@Param("nome") String nome,
                                   @Param("precoMin") BigDecimal precoMin,
                                   @Param("precoMax") BigDecimal precoMax,
                                   @Param("profissionalId") Long profissionalId);
}
