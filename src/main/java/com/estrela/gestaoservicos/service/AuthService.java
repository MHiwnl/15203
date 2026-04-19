package com.estrela.gestaoservicos.service;

import com.estrela.gestaoservicos.dto.auth.AuthResponse;
import com.estrela.gestaoservicos.dto.auth.LoginRequest;
import com.estrela.gestaoservicos.dto.usuario.UsuarioCreateRequest;
import com.estrela.gestaoservicos.entity.Usuario;
import com.estrela.gestaoservicos.exception.BusinessException;
import com.estrela.gestaoservicos.repository.UsuarioRepository;
import com.estrela.gestaoservicos.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final UsuarioMapper usuarioMapper;

    public AuthResponse cadastrar(UsuarioCreateRequest request) {
        if (usuarioRepository.existsByEmail(request.email())) {
            throw new BusinessException("Ja existe um usuario cadastrado com este email.");
        }

        Usuario usuario = Usuario.builder()
                .nome(request.nome())
                .email(request.email())
                .senha(passwordEncoder.encode(request.senha()))
                .tipo(request.tipo())
                .telefone(request.telefone())
                .descricao(request.descricao())
                .build();

        Usuario salvo = usuarioRepository.save(usuario);
        String token = jwtService.generateToken(salvo);
        return new AuthResponse(token, "Bearer", usuarioMapper.toResponse(salvo));
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.senha())
        );

        Usuario usuario = usuarioRepository.findByEmail(request.email())
                .orElseThrow(() -> new BusinessException("Credenciais invalidas."));

        String token = jwtService.generateToken(usuario);
        return new AuthResponse(token, "Bearer", usuarioMapper.toResponse(usuario));
    }
}
