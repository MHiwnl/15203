package com.estrela.gestaoservicos.dto.agendamento;

import com.estrela.gestaoservicos.enums.StatusAgendamento;
import java.time.LocalDateTime;

public record AgendamentoResponse(
        Long id,
        Long clienteId,
        String nomeCliente,
        Long profissionalId,
        String nomeProfissional,
        Long servicoId,
        String nomeServico,
        LocalDateTime dataHora,
        StatusAgendamento status
) {
}
