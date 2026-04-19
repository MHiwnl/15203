package com.estrela.gestaoservicos.service;

import com.estrela.gestaoservicos.dto.usuario.UsuarioResponse;
import com.estrela.gestaoservicos.entity.Usuario;
import org.springframework.stereotype.Component;

@Component
public class UsuarioMapper {

    public UsuarioResponse toResponse(Usuario usuario) {
        return new UsuarioResponse(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getTipo(),
                usuario.getCpf(),
                usuario.getTelefone(),
                usuario.getDescricao(),
                usuario.getSaldoCarteira(),
                usuario.getDataNascimento(),
                usuario.getCep(),
                usuario.getCidade(),
                usuario.getEstado(),
                usuario.getRaioAtendimento(),
                usuario.getTipoChavePix(),
                usuario.getChavePix()
        );
    }
}
