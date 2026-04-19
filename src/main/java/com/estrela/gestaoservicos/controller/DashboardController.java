package com.estrela.gestaoservicos.controller;

import com.estrela.gestaoservicos.dto.dashboard.DashboardResponse;
import com.estrela.gestaoservicos.service.DashboardService;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @Operation(summary = "Resumo do dashboard")
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'PROFISSIONAL')")
    public ResponseEntity<DashboardResponse> obterResumo() {
        return ResponseEntity.ok(dashboardService.obterResumo());
    }
}
