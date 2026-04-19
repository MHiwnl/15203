package com.estrela.gestaoservicos.repository;

import com.estrela.gestaoservicos.entity.Agendamento;
import com.estrela.gestaoservicos.enums.StatusAgendamento;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AgendamentoRepository extends JpaRepository<Agendamento, Long> {

    @Query("""
        select a from Agendamento a
        join fetch a.cliente c
        join fetch a.profissional p
        join fetch a.servico s
        where c.id = :usuarioId or p.id = :usuarioId
        order by a.dataHora desc
        """)
    List<Agendamento> listarPorUsuario(@Param("usuarioId") Long usuarioId);

    @Query("""
        select a from Agendamento a
        join fetch a.cliente c
        join fetch a.profissional p
        join fetch a.servico s
        where c.id = :clienteId
          and a.status = :status
          and a.dataHora < :agora
        order by a.dataHora desc
        """)
    List<Agendamento> historicoCliente(@Param("clienteId") Long clienteId,
                                       @Param("status") StatusAgendamento status,
                                       @Param("agora") LocalDateTime agora);

    long countByStatus(StatusAgendamento status);

    @Query("""
        select s.nome, count(a.id)
        from Agendamento a
        join a.servico s
        group by s.nome
        order by count(a.id) desc
        """)
    List<Object[]> contarServicosMaisUtilizados();
}
