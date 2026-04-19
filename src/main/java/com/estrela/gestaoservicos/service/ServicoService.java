package com.estrela.gestaoservicos.service;

import com.estrela.gestaoservicos.dto.servico.ServicoRequest;
import com.estrela.gestaoservicos.dto.servico.ServicoResponse;
import com.estrela.gestaoservicos.entity.Servico;
import com.estrela.gestaoservicos.entity.Usuario;
import com.estrela.gestaoservicos.enums.TipoUsuario;
import com.estrela.gestaoservicos.exception.BusinessException;
import com.estrela.gestaoservicos.exception.ResourceNotFoundException;
import com.estrela.gestaoservicos.repository.ServicoRepository;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ServicoService {

    private final ServicoRepository servicoRepository;
    private final UsuarioService usuarioService;
    private final ServicoMapper servicoMapper;

    @Transactional
    public ServicoResponse criar(ServicoRequest request) {
        Usuario profissional = validarProfissional(request.profissionalId());

        Servico servico = Servico.builder()
                .nome(request.nome())
                .descricao(request.descricao())
                .preco(request.preco())
                .profissional(profissional)
                .build();

        return servicoMapper.toResponse(servicoRepository.save(servico));
    }

    @Transactional(readOnly = true)
    public List<ServicoResponse> listarTodos() {
        return servicoRepository.findAll().stream()
                .map(servicoMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ServicoResponse buscarPorId(Long id) {
        return servicoMapper.toResponse(buscarEntidade(id));
    }

    @Transactional(readOnly = true)
    public List<ServicoResponse> buscar(String nome, BigDecimal precoMin, BigDecimal precoMax, Long profissionalId) {
        return servicoRepository.buscarComFiltros(nome, precoMin, precoMax, profissionalId).stream()
                .map(servicoMapper::toResponse)
                .toList();
    }

    @Transactional
    public ServicoResponse atualizar(Long id, ServicoRequest request) {
        Servico servico = buscarEntidade(id);
        Usuario profissional = validarProfissional(request.profissionalId());

        servico.setNome(request.nome());
        servico.setDescricao(request.descricao());
        servico.setPreco(request.preco());
        servico.setProfissional(profissional);

        return servicoMapper.toResponse(servicoRepository.save(servico));
    }

    @Transactional
    public void deletar(Long id) {
        servicoRepository.delete(buscarEntidade(id));
    }

    @Transactional(readOnly = true)
    public Servico buscarEntidade(Long id) {
        return servicoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Servico nao encontrado."));
    }

    private Usuario validarProfissional(Long profissionalId) {
        Usuario profissional = usuarioService.buscarEntidade(profissionalId);
        if (profissional.getTipo() != TipoUsuario.PROFISSIONAL && profissional.getTipo() != TipoUsuario.ADMIN) {
            throw new BusinessException("O usuario informado nao pode ser vinculado como profissional.");
        }
        return profissional;
    }
}
