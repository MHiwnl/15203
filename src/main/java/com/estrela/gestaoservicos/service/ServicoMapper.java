package com.estrela.gestaoservicos.service;

import com.estrela.gestaoservicos.dto.servico.ServicoResponse;
import com.estrela.gestaoservicos.entity.Servico;
import org.springframework.stereotype.Component;

@Component
public class ServicoMapper {

    public ServicoResponse toResponse(Servico servico) {
        return new ServicoResponse(
                servico.getId(),
                servico.getNome(),
                servico.getDescricao(),
                servico.getPreco(),
                servico.getProfissional().getId(),
                servico.getProfissional().getNome()
        );
    }
}
