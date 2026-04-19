package com.estrela.gestaoservicos.dto.relatorio;

public record ServicoMaisUtilizadoResponse(
        String nomeServico,
        long quantidade
) {
}
