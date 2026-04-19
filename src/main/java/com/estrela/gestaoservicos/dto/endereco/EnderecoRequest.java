package com.estrela.gestaoservicos.dto.endereco;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record EnderecoRequest(
        @NotBlank String tipo,
        @NotBlank String logradouro,
        @NotBlank String numero,
        String complemento,
        String bairro,
        @NotBlank String cidade,
        @NotBlank String estado,
        @NotNull Boolean padrao
) {
}
