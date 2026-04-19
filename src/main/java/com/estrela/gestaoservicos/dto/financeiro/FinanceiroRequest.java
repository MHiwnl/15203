package com.estrela.gestaoservicos.dto.financeiro;

import java.math.BigDecimal;
import jakarta.validation.constraints.NotNull;

public record FinanceiroRequest(
        @NotNull(message = "Saldo disponível é obrigatório")
        BigDecimal saldoDisponivel,
        
        @NotNull(message = "Lançamentos futuros é obrigatório")
        BigDecimal lancamentosFuturos,
        
        String observacoes
) {
}
