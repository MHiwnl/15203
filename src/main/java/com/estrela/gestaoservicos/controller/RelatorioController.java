package com.estrela.gestaoservicos.controller;

import com.estrela.gestaoservicos.dto.relatorio.RelatorioResponse;
import com.estrela.gestaoservicos.service.RelatorioService;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/admin/relatorios")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
public class RelatorioController {

    private final RelatorioService relatorioService;

    @Operation(summary = "Visualizar relatorios administrativos")
    @GetMapping
    public ResponseEntity<RelatorioResponse> gerar() {
        return ResponseEntity.ok(relatorioService.gerar());
    }
}
