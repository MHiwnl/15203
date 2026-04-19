package com.estrela.gestaoservicos.dto.financeiro;

import java.math.BigDecimal;

public record FinanceiroResponse(
        BigDecimal saldoDisponivel,
        BigDecimal lancamentosFuturos,
        BigDecimal ganhosTotaisAno,
        BigDecimal ganhosTotaisMes,
        int totalTransacoes
) {
}
