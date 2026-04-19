package com.estrela.gestaoservicos.controller;

import com.estrela.gestaoservicos.dto.endereco.EnderecoRequest;
import com.estrela.gestaoservicos.dto.endereco.EnderecoResponse;
import com.estrela.gestaoservicos.service.EnderecoService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/account/{userId}/enderecos")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
public class EnderecoController {

    private final EnderecoService enderecoService;

    @Operation(summary = "Listar enderecos da conta")
    @GetMapping
    @PreAuthorize("hasAnyRole('CLIENTE', 'PROFISSIONAL')")
    public ResponseEntity<List<EnderecoResponse>> listar(@PathVariable Long userId) {
        return ResponseEntity.ok(enderecoService.listarPorUsuario(userId));
    }

    @Operation(summary = "Criar endereco da conta")
    @PostMapping
    @PreAuthorize("hasAnyRole('CLIENTE', 'PROFISSIONAL')")
    public ResponseEntity<EnderecoResponse> criar(
            @PathVariable Long userId,
            @Valid @RequestBody EnderecoRequest request) {
        return ResponseEntity.ok(enderecoService.criar(userId, request));
    }

    @Operation(summary = "Atualizar endereco da conta")
    @PutMapping("/{enderecoId}")
    @PreAuthorize("hasAnyRole('CLIENTE', 'PROFISSIONAL')")
    public ResponseEntity<EnderecoResponse> atualizar(
            @PathVariable Long userId,
            @PathVariable Long enderecoId,
            @Valid @RequestBody EnderecoRequest request) {
        return ResponseEntity.ok(enderecoService.atualizar(userId, enderecoId, request));
    }
}
