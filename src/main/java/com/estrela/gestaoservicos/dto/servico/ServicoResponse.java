package com.estrela.gestaoservicos.dto.servico;

import java.math.BigDecimal;

public record ServicoResponse(
        Long id,
        String nome,
        String descricao,
        BigDecimal preco,
        Long profissionalId,
        String nomeProfissional
) {
}
