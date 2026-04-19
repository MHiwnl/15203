package com.estrela.gestaoservicos.dto.endereco;

public record EnderecoResponse(
        Long id,
        String tipo,
        String logradouro,
        String numero,
        String complemento,
        String bairro,
        String cidade,
        String estado,
        Boolean padrao
) {
}
