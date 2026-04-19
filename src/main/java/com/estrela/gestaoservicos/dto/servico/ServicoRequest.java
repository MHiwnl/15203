package com.estrela.gestaoservicos.dto.servico;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record ServicoRequest(
        @NotBlank String nome,
        @NotBlank String descricao,
        @NotNull @DecimalMin("0.0") BigDecimal preco,
        @NotNull Long profissionalId
) {
}
