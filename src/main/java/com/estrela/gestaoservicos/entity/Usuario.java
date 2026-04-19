package com.estrela.gestaoservicos.entity;

import com.estrela.gestaoservicos.enums.TipoUsuario;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Entity
@Table(name = "usuarios")
public class Usuario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String nome;

    @Column(nullable = false, unique = true)
    private String email;

    @Column(nullable = false)
    private String senha;

    @Column(length = 14)
    private String cpf;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private TipoUsuario tipo;

    private String telefone;

    @Column(length = 1000)
    private String descricao;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal saldoCarteira;

    // Dados Pessoais
    private String dataNascimento;

    // Área de Atendimento
    private String cep;
    private String cidade;
    private String estado;
    private Integer raioAtendimento; // em km

    // Preferências de Recebimento (PIX)
    private String tipoChavePix; // cpf, email, telefone, aleatoria
    private String chavePix;

    @PrePersist
    public void prePersist() {
        if (saldoCarteira == null) {
            saldoCarteira = BigDecimal.ZERO;
        }
    }
}
