package com.estrela.gestaoservicos.dto.dashboard;

public record DashboardResponse(
        long totalUsuarios,
        long totalClientes,
        long totalProfissionais,
        long totalAgendamentos
) {
}
