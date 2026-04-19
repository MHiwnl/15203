package com.estrela.gestaoservicos.dto.relatorio;

import java.util.List;

public record RelatorioResponse(
        long quantidadeAgendamentos,
        long quantidadeCancelamentos,
        List<ServicoMaisUtilizadoResponse> servicosMaisUtilizados
) {
}
