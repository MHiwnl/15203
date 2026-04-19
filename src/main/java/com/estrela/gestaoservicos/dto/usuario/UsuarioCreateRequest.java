package com.estrela.gestaoservicos.dto.usuario;

import com.estrela.gestaoservicos.enums.TipoUsuario;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

public record UsuarioCreateRequest(
        @NotBlank String nome,
        @Email @NotBlank String email,
        @NotBlank String senha,
        @NotNull TipoUsuario tipo,
        String telefone,
        String descricao
) {
}
