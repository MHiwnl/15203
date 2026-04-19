package com.estrela.gestaoservicos.service;

import com.estrela.gestaoservicos.dto.agendamento.AgendamentoRequest;
import com.estrela.gestaoservicos.dto.agendamento.AgendamentoResponse;
import com.estrela.gestaoservicos.entity.Agendamento;
import com.estrela.gestaoservicos.entity.Servico;
import com.estrela.gestaoservicos.entity.Usuario;
import com.estrela.gestaoservicos.enums.StatusAgendamento;
import com.estrela.gestaoservicos.enums.TipoUsuario;
import com.estrela.gestaoservicos.exception.BusinessException;
import com.estrela.gestaoservicos.exception.ResourceNotFoundException;
import com.estrela.gestaoservicos.repository.AgendamentoRepository;
import java.time.LocalDateTime;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AgendamentoService {

    private final AgendamentoRepository agendamentoRepository;
    private final UsuarioService usuarioService;
    private final ServicoService servicoService;
    private final AgendamentoMapper agendamentoMapper;

    @Transactional
    public AgendamentoResponse criar(AgendamentoRequest request) {
        Usuario cliente = usuarioService.buscarEntidade(request.clienteId());
        if (cliente.getTipo() != TipoUsuario.CLIENTE) {
            throw new BusinessException("Apenas usuarios do tipo CLIENTE podem criar agendamentos.");
        }

        Servico servico = servicoService.buscarEntidade(request.servicoId());

        Agendamento agendamento = Agendamento.builder()
                .cliente(cliente)
                .profissional(servico.getProfissional())
                .servico(servico)
                .dataHora(request.dataHora())
                .status(StatusAgendamento.PENDENTE)
                .build();

        return agendamentoMapper.toResponse(agendamentoRepository.save(agendamento));
    }

    @Transactional
    public AgendamentoResponse confirmar(Long id) {
        Agendamento agendamento = buscarEntidade(id);
        validarAlteracaoStatus(agendamento);
        agendamento.setStatus(StatusAgendamento.CONFIRMADO);
        return agendamentoMapper.toResponse(agendamentoRepository.save(agendamento));
    }

    @Transactional
    public AgendamentoResponse cancelar(Long id) {
        Agendamento agendamento = buscarEntidade(id);
        validarAlteracaoStatus(agendamento);
        agendamento.setStatus(StatusAgendamento.CANCELADO);
        return agendamentoMapper.toResponse(agendamentoRepository.save(agendamento));
    }

    @Transactional(readOnly = true)
    public List<AgendamentoResponse> listarPorUsuario(Long usuarioId) {
        usuarioService.buscarEntidade(usuarioId);
        return agendamentoRepository.listarPorUsuario(usuarioId).stream()
                .map(agendamentoMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<AgendamentoResponse> historicoCliente(Long clienteId) {
        Usuario cliente = usuarioService.buscarEntidade(clienteId);
        if (cliente.getTipo() != TipoUsuario.CLIENTE) {
            throw new BusinessException("Historico disponivel apenas para clientes.");
        }
        return agendamentoRepository.historicoCliente(clienteId, StatusAgendamento.CONFIRMADO, LocalDateTime.now()).stream()
                .map(agendamentoMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public Agendamento buscarEntidade(Long id) {
        return agendamentoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Agendamento nao encontrado."));
    }

    private void validarAlteracaoStatus(Agendamento agendamento) {
        if (agendamento.getStatus() == StatusAgendamento.CANCELADO) {
            throw new BusinessException("Nao e possivel alterar um agendamento cancelado.");
        }
    }
}
