package com.estrela.gestaoservicos.controller;

import com.estrela.gestaoservicos.dto.financeiro.FinanceiroResponse;
import com.estrela.gestaoservicos.dto.financeiro.FinanceiroRequest;
import com.estrela.gestaoservicos.service.FinanceiroService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/financeiro")
@RequiredArgsConstructor
@Tag(name = "Financeiro", description = "Gerenciamento de dados financeiros")
public class FinanceiroController {

    private final FinanceiroService financeiroService;

    @Operation(summary = "Obter dados financeiros do profissional")
    @GetMapping
    @PreAuthorize("hasRole('PROFISSIONAL')")
    public ResponseEntity<FinanceiroResponse> obterDadosFinanceiros() {
        return ResponseEntity.ok(financeiroService.obterDadosFinanceiros());
    }

    @Operation(summary = "Atualizar saldo disponível")
    @PutMapping("/saldo")
    @PreAuthorize("hasRole('PROFISSIONAL')")
    public ResponseEntity<FinanceiroResponse> atualizarSaldo(@Valid @RequestBody FinanceiroRequest request) {
        return ResponseEntity.ok(financeiroService.atualizarSaldo(request.saldoDisponivel()));
    }
}
