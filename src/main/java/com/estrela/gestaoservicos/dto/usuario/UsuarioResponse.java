package com.estrela.gestaoservicos.dto.usuario;

import com.estrela.gestaoservicos.enums.TipoUsuario;
import java.math.BigDecimal;

public record UsuarioResponse(
        Long id,
        String nome,
        String email,
        TipoUsuario tipo,
        String cpf,
        String telefone,
        String descricao,
        BigDecimal saldoCarteira,
        String dataNascimento,
        String cep,
        String cidade,
        String estado,
        Integer raioAtendimento,
        String tipoChavePix,
        String chavePix
) {
}
