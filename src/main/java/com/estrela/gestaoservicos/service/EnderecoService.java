package com.estrela.gestaoservicos.service;

import com.estrela.gestaoservicos.dto.endereco.EnderecoRequest;
import com.estrela.gestaoservicos.dto.endereco.EnderecoResponse;
import com.estrela.gestaoservicos.entity.Endereco;
import com.estrela.gestaoservicos.entity.Usuario;
import com.estrela.gestaoservicos.exception.ResourceNotFoundException;
import com.estrela.gestaoservicos.repository.EnderecoRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class EnderecoService {

    private final EnderecoRepository enderecoRepository;
    private final UsuarioService usuarioService;

    @Transactional(readOnly = true)
    public List<EnderecoResponse> listarPorUsuario(Long usuarioId) {
        usuarioService.buscarEntidade(usuarioId);
        return enderecoRepository.findByUsuarioIdOrderByPadraoDescIdAsc(usuarioId).stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public EnderecoResponse criar(Long usuarioId, EnderecoRequest request) {
        Usuario usuario = usuarioService.buscarEntidade(usuarioId);
        if (Boolean.TRUE.equals(request.padrao())) {
            limparPadrao(usuarioId);
        }

        Endereco endereco = Endereco.builder()
                .usuario(usuario)
                .tipo(request.tipo())
                .logradouro(request.logradouro())
                .numero(request.numero())
                .complemento(request.complemento())
                .bairro(request.bairro())
                .cidade(request.cidade())
                .estado(request.estado())
                .padrao(request.padrao())
                .build();

        return toResponse(enderecoRepository.save(endereco));
    }

    @Transactional
    public EnderecoResponse atualizar(Long usuarioId, Long enderecoId, EnderecoRequest request) {
        usuarioService.buscarEntidade(usuarioId);
        Endereco endereco = buscarEntidade(enderecoId);
        if (!endereco.getUsuario().getId().equals(usuarioId)) {
            throw new ResourceNotFoundException("Endereco nao encontrado para o usuario.");
        }

        if (Boolean.TRUE.equals(request.padrao())) {
            limparPadrao(usuarioId);
        }

        endereco.setTipo(request.tipo());
        endereco.setLogradouro(request.logradouro());
        endereco.setNumero(request.numero());
        endereco.setComplemento(request.complemento());
        endereco.setBairro(request.bairro());
        endereco.setCidade(request.cidade());
        endereco.setEstado(request.estado());
        endereco.setPadrao(request.padrao());

        return toResponse(enderecoRepository.save(endereco));
    }

    private Endereco buscarEntidade(Long enderecoId) {
        return enderecoRepository.findById(enderecoId)
                .orElseThrow(() -> new ResourceNotFoundException("Endereco nao encontrado."));
    }

    private void limparPadrao(Long usuarioId) {
        List<Endereco> enderecos = enderecoRepository.findByUsuarioIdOrderByPadraoDescIdAsc(usuarioId);
        enderecos.forEach(endereco -> endereco.setPadrao(false));
        enderecoRepository.saveAll(enderecos);
    }

    private EnderecoResponse toResponse(Endereco endereco) {
        return new EnderecoResponse(
                endereco.getId(),
                endereco.getTipo(),
                endereco.getLogradouro(),
                endereco.getNumero(),
                endereco.getComplemento(),
                endereco.getBairro(),
                endereco.getCidade(),
                endereco.getEstado(),
                endereco.getPadrao()
        );
    }
}
