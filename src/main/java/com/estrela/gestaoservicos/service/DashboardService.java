package com.estrela.gestaoservicos.service;

import com.estrela.gestaoservicos.dto.dashboard.DashboardResponse;
import com.estrela.gestaoservicos.enums.TipoUsuario;
import com.estrela.gestaoservicos.repository.AgendamentoRepository;
import com.estrela.gestaoservicos.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final UsuarioRepository usuarioRepository;
    private final AgendamentoRepository agendamentoRepository;

    @Transactional(readOnly = true)
    public DashboardResponse obterResumo() {
        return new DashboardResponse(
                usuarioRepository.count(),
                usuarioRepository.countByTipo(TipoUsuario.CLIENTE),
                usuarioRepository.countByTipo(TipoUsuario.PROFISSIONAL),
                agendamentoRepository.count()
        );
    }
}
