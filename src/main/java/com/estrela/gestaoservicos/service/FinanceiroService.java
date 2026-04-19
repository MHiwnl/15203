package com.estrela.gestaoservicos.service;

import com.estrela.gestaoservicos.dto.financeiro.FinanceiroResponse;
import com.estrela.gestaoservicos.entity.Usuario;
import com.estrela.gestaoservicos.enums.TipoUsuario;
import com.estrela.gestaoservicos.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class FinanceiroService {

    private final UsuarioRepository usuarioRepository;

    @Transactional(readOnly = true)
    public FinanceiroResponse obterDadosFinanceiros() {
        Usuario usuarioLogado = obterUsuarioLogado();
        
        if (usuarioLogado == null || !usuarioLogado.getTipo().equals(TipoUsuario.PROFISSIONAL)) {
            return new FinanceiroResponse(
                    BigDecimal.ZERO,
                    BigDecimal.ZERO,
                    BigDecimal.ZERO,
                    BigDecimal.ZERO,
                    0
            );
        }

        BigDecimal saldoDisponivel = usuarioLogado.getSaldoCarteira() != null 
                ? usuarioLogado.getSaldoCarteira() 
                : BigDecimal.ZERO;

        // Valores de exemplo - você pode adicionar mais lógica aqui
        BigDecimal lancamentosFuturos = new BigDecimal("800.00");
        BigDecimal ganhosTotaisAno = new BigDecimal("14890.00");
        BigDecimal ganhosTotaisMes = new BigDecimal("2340.50");

        return new FinanceiroResponse(
                saldoDisponivel,
                lancamentosFuturos,
                ganhosTotaisAno,
                ganhosTotaisMes,
                0
        );
    }

    @Transactional
    public FinanceiroResponse atualizarSaldo(BigDecimal novoSaldo) {
        Usuario usuarioLogado = obterUsuarioLogado();
        
        if (usuarioLogado == null) {
            throw new RuntimeException("Usuário não autenticado");
        }

        usuarioLogado.setSaldoCarteira(novoSaldo);
        usuarioRepository.save(usuarioLogado);

        return obterDadosFinanceiros();
    }

    private Usuario obterUsuarioLogado() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        
        if (authentication == null || !authentication.isAuthenticated()) {
            return null;
        }

        String email = authentication.getName();
        Optional<Usuario> usuario = usuarioRepository.findByEmail(email);
        
        return usuario.orElse(null);
    }
}
