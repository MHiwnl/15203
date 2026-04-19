package com.estrela.gestaoservicos.dto.auth;

import com.estrela.gestaoservicos.dto.usuario.UsuarioResponse;

public record AuthResponse(
        String token,
        String tipoToken,
        UsuarioResponse usuario
) {
}
