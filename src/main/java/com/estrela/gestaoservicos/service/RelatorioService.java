package com.estrela.gestaoservicos.service;

import com.estrela.gestaoservicos.dto.relatorio.RelatorioResponse;
import com.estrela.gestaoservicos.dto.relatorio.ServicoMaisUtilizadoResponse;
import com.estrela.gestaoservicos.enums.StatusAgendamento;
import com.estrela.gestaoservicos.repository.AgendamentoRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class RelatorioService {

    private final AgendamentoRepository agendamentoRepository;

    @Transactional(readOnly = true)
    public RelatorioResponse gerar() {
        List<ServicoMaisUtilizadoResponse> servicos = agendamentoRepository.contarServicosMaisUtilizados().stream()
                .map(item -> new ServicoMaisUtilizadoResponse((String) item[0], (Long) item[1]))
                .toList();

        return new RelatorioResponse(
                agendamentoRepository.count(),
                agendamentoRepository.countByStatus(StatusAgendamento.CANCELADO),
                servicos
        );
    }
}
