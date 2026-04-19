package com.estrela.gestaoservicos.controller;

import com.estrela.gestaoservicos.dto.usuario.UsuarioResponse;
import com.estrela.gestaoservicos.dto.usuario.UsuarioUpdateRequest;
import com.estrela.gestaoservicos.service.UsuarioService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/account")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class AccountController {

    private final UsuarioService usuarioService;

    @Operation(summary = "Atualizar perfil da conta do usuário autenticado")
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLIENTE', 'PROFISSIONAL')")
    public ResponseEntity<UsuarioResponse> atualizarPerfil(
            @PathVariable Long id,
            @Valid @RequestBody UsuarioUpdateRequest request) {
        return ResponseEntity.ok(usuarioService.atualizar(id, request));
    }

    @Operation(summary = "Obter perfil do usuário autenticado")
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('CLIENTE', 'PROFISSIONAL')")
    public ResponseEntity<UsuarioResponse> obterPerfil(@PathVariable Long id) {
        return ResponseEntity.ok(usuarioService.buscarPorId(id));
    }
}
