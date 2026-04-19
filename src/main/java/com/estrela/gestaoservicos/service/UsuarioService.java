package com.estrela.gestaoservicos.service;

import com.estrela.gestaoservicos.dto.usuario.UsuarioCreateRequest;
import com.estrela.gestaoservicos.dto.usuario.UsuarioResponse;
import com.estrela.gestaoservicos.dto.usuario.UsuarioUpdateRequest;
import com.estrela.gestaoservicos.entity.Usuario;
import com.estrela.gestaoservicos.exception.BusinessException;
import com.estrela.gestaoservicos.exception.ResourceNotFoundException;
import com.estrela.gestaoservicos.repository.UsuarioRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final UsuarioMapper usuarioMapper;
    private final PasswordEncoder passwordEncoder;

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listarTodos() {
        return usuarioRepository.findAll().stream()
                .map(usuarioMapper::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public UsuarioResponse buscarPorId(Long id) {
        return usuarioMapper.toResponse(buscarEntidade(id));
    }

    @Transactional
    public UsuarioResponse criar(UsuarioCreateRequest request) {
        if (usuarioRepository.existsByEmail(request.email())) {
            throw new BusinessException("Ja existe um usuario cadastrado com este email.");
        }

        Usuario usuario = Usuario.builder()
                .nome(request.nome())
                .email(request.email())
                .senha(passwordEncoder.encode(request.senha()))
                .tipo(request.tipo())
                .cpf(null)
                .telefone(request.telefone())
                .descricao(request.descricao())
                .build();

        return usuarioMapper.toResponse(usuarioRepository.save(usuario));
    }

    @Transactional
    public UsuarioResponse atualizar(Long id, UsuarioUpdateRequest request) {
        Usuario usuario = buscarEntidade(id);
        usuarioRepository.findByEmail(request.email())
                .filter(existente -> !existente.getId().equals(id))
                .ifPresent(existente -> {
                    throw new BusinessException("Ja existe um usuario cadastrado com este email.");
                });

        usuario.setNome(request.nome());
        usuario.setEmail(request.email());
        usuario.setTipo(request.tipo());
        usuario.setCpf(request.cpf());
        usuario.setTelefone(request.telefone());
        usuario.setDescricao(request.descricao());
        usuario.setDataNascimento(request.dataNascimento());
        usuario.setCep(request.cep());
        usuario.setCidade(request.cidade());
        usuario.setEstado(request.estado());
        usuario.setRaioAtendimento(request.raioAtendimento());
        usuario.setTipoChavePix(request.tipoChavePix());
        usuario.setChavePix(request.chavePix());

        return usuarioMapper.toResponse(usuarioRepository.save(usuario));
    }

    @Transactional
    public void deletar(Long id) {
        Usuario usuario = buscarEntidade(id);
        usuarioRepository.delete(usuario);
    }

    @Transactional(readOnly = true)
    public Usuario buscarEntidade(Long id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuario nao encontrado."));
    }
}
