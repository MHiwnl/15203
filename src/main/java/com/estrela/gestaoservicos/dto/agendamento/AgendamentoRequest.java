package com.estrela.gestaoservicos.dto.agendamento;

import jakarta.validation.constraints.Future;
import jakarta.validation.constraints.NotNull;
import java.time.LocalDateTime;

public record AgendamentoRequest(
        @NotNull Long clienteId,
        @NotNull Long servicoId,
        @NotNull @Future LocalDateTime dataHora
) {
}
