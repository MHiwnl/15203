package com.estrela.gestaoservicos.config;

import com.estrela.gestaoservicos.entity.Servico;
import com.estrela.gestaoservicos.entity.Usuario;
import com.estrela.gestaoservicos.enums.TipoUsuario;
import com.estrela.gestaoservicos.repository.ServicoRepository;
import com.estrela.gestaoservicos.repository.UsuarioRepository;
import java.math.BigDecimal;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
public class SampleDataLoader {

    private final UsuarioRepository usuarioRepository;
    private final ServicoRepository servicoRepository;
    private final PasswordEncoder passwordEncoder;

    @Bean
    CommandLineRunner seedSampleProfessionals() {
        return args -> {
            if (servicoRepository.count() > 0) {
                return;
            }

            Usuario eletricista = getOrCreateProfessional(
                    "Carlos Eletrica",
                    "carlos.eletrica@taskgo.local",
                    "111.222.333-44",
                    "Recife",
                    "PE",
                    "Especialista em instalacoes, manutencao residencial e pequenos reparos eletricos.",
                    "52071-180",
                    18
            );

            Usuario diarista = getOrCreateProfessional(
                    "Mariana Limpeza",
                    "mariana.limpeza@taskgo.local",
                    "222.333.444-55",
                    "Recife",
                    "PE",
                    "Atendimento caprichoso para limpezas residenciais, pos-obra e organizacao de ambientes.",
                    "52071-180",
                    12
            );

            Usuario climatizacao = getOrCreateProfessional(
                    "Joao Climatizacao",
                    "joao.clima@taskgo.local",
                    "333.444.555-66",
                    "Olinda",
                    "PE",
                    "Instalacao, higienizacao e manutencao preventiva de ar-condicionado split e janela.",
                    "53020-000",
                    20
            );

            servicoRepository.saveAll(List.of(
                    Servico.builder()
                            .nome("Eletricista Residencial")
                            .descricao("Troca de tomadas, disjuntores, chuveiro e pequenos reparos eletricos com atendimento rapido.")
                            .preco(new BigDecimal("120.00"))
                            .profissional(eletricista)
                            .build(),
                    Servico.builder()
                            .nome("Diarista")
                            .descricao("Limpeza completa de apartamento ou casa com produtos basicos e organizacao leve.")
                            .preco(new BigDecimal("180.00"))
                            .profissional(diarista)
                            .build(),
                    Servico.builder()
                            .nome("Climatizacao")
                            .descricao("Instalacao e manutencao de ar-condicionado com avaliacao tecnica e limpeza especializada.")
                            .preco(new BigDecimal("220.00"))
                            .profissional(climatizacao)
                            .build()
            ));
        };
    }

    private Usuario getOrCreateProfessional(
            String nome,
            String email,
            String cpf,
            String cidade,
            String estado,
            String descricao,
            String cep,
            Integer raioAtendimento
    ) {
        return usuarioRepository.findByEmail(email)
                .orElseGet(() -> usuarioRepository.save(
                        Usuario.builder()
                                .nome(nome)
                                .email(email)
                                .senha(passwordEncoder.encode("Taskgo@123"))
                                .cpf(cpf)
                                .tipo(TipoUsuario.PROFISSIONAL)
                                .telefone("(81) 99999-0000")
                                .descricao(descricao)
                                .saldoCarteira(BigDecimal.ZERO)
                                .dataNascimento("1990-01-01")
                                .cep(cep)
                                .cidade(cidade)
                                .estado(estado)
                                .raioAtendimento(raioAtendimento)
                                .tipoChavePix("email")
                                .chavePix(email)
                                .build()
                ));
    }
}
