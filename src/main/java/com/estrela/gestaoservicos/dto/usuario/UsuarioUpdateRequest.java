package com.estrela.gestaoservicos.dto.usuario;

import com.estrela.gestaoservicos.enums.TipoUsuario;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record UsuarioUpdateRequest(
        @NotBlank String nome,
        @Email @NotBlank String email,
        @NotNull TipoUsuario tipo,
        String cpf,
        String telefone,
        String descricao,
        String dataNascimento,
        String cep,
        String cidade,
        String estado,
        Integer raioAtendimento,
        String tipoChavePix,
        String chavePix
) {
}
