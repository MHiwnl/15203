package com.estrela.gestaoservicos.controller;

import com.estrela.gestaoservicos.repository.AgendamentoRepository;
import com.estrela.gestaoservicos.repository.ServicoRepository;
import com.estrela.gestaoservicos.repository.UsuarioRepository;
import io.swagger.v3.oas.annotations.Operation;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UsuarioRepository usuarioRepository;
    private final ServicoRepository servicoRepository;
    private final AgendamentoRepository agendamentoRepository;

    @Operation(summary = "Limpar dados de teste (somente uma vez)")
    @DeleteMapping("/cleanup-test-data")
    public ResponseEntity<Map<String, Object>> limparDadosTeste() {
        Map<String, Object> resultado = new HashMap<>();
        
        try {
            // Deletar agendamentos dos usuários e serviços de teste
            var agendamentosDeleted = agendamentoRepository.findAll().stream()
                    .filter(a -> a.getServico() != null && a.getServico().getProfissional() != null &&
                            (a.getServico().getProfissional().getId() == 2L || 
                             a.getServico().getProfissional().getId() == 5L))
                    .toList();
            
            agendamentoRepository.deleteAll(agendamentosDeleted);
            resultado.put("agendamentos_deletados", agendamentosDeleted.size());
            
            // Deletar serviços de teste
            var servicosDeleted = servicoRepository.findAll().stream()
                    .filter(s -> s.getProfissional() != null && 
                            (s.getProfissional().getId() == 2L || s.getProfissional().getId() == 5L))
                    .toList();
            
            servicoRepository.deleteAll(servicosDeleted);
            resultado.put("servicos_deletados", servicosDeleted.size());
            
            // Deletar usuários de teste (IDs 2 e 5)
            var usuariosDeleted = usuarioRepository.findAll().stream()
                    .filter(u -> u.getId() == 2L || u.getId() == 5L)
                    .toList();
            
            usuarioRepository.deleteAll(usuariosDeleted);
            resultado.put("usuarios_deletados", usuariosDeleted.size());
            
            resultado.put("mensagem", "Dados de teste deletados com sucesso!");
            resultado.put("sucesso", true);
            
            return ResponseEntity.ok(resultado);
        } catch (Exception e) {
            resultado.put("erro", e.getMessage());
            resultado.put("sucesso", false);
            return ResponseEntity.badRequest().body(resultado);
        }
    }
}
