package com.leonamlucius.academia_pagamento_api;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;

import org.springframework.http.HttpStatus;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/mensalidades")
class MensalidadeController {
    private final JdbcTemplate jdbc;

    MensalidadeController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    record Criacao(String aluno, LocalDate vencimento, BigDecimal valor) {}
    record Evento(UUID id, String tipo, BigDecimal valor) {}
    record Mensalidade(long id, String aluno, LocalDate vencimento, BigDecimal valor,
                       BigDecimal recebido, String status) {}

    @GetMapping
    List<Mensalidade> listar() {
        return jdbc.query("""
                SELECT m.id, m.aluno, m.vencimento, m.valor,
                       COALESCE(SUM(CASE WHEN e.tipo = 'PAGAMENTO' THEN e.valor ELSE -e.valor END), 0) recebido
                FROM mensalidade m LEFT JOIN evento_simulado e ON e.mensalidade_id = m.id
                GROUP BY m.id, m.aluno, m.vencimento, m.valor ORDER BY m.vencimento, m.id
                """, (rs, row) -> {
            BigDecimal valor = rs.getBigDecimal("valor");
            BigDecimal recebido = rs.getBigDecimal("recebido");
            String status = recebido.compareTo(valor) >= 0 ? "PAGA"
                    : recebido.signum() > 0 ? "PARCIAL"
                    : rs.getObject("vencimento", LocalDate.class).isBefore(LocalDate.now()) ? "ATRASADA" : "PENDENTE";
            return new Mensalidade(rs.getLong("id"), rs.getString("aluno"),
                    rs.getObject("vencimento", LocalDate.class), valor, recebido, status);
        });
    }

    @PostMapping
    @org.springframework.web.bind.annotation.ResponseStatus(HttpStatus.CREATED)
    void criar(@RequestBody Criacao input) {
        if (input.aluno() == null || input.aluno().isBlank() || input.aluno().trim().length() > 120
                || input.vencimento() == null || !valorValido(input.valor())) {
            throw erro(HttpStatus.BAD_REQUEST, "Informe aluno, vencimento e valor positivo com até 2 casas decimais.");
        }
        jdbc.update("INSERT INTO mensalidade (aluno, vencimento, valor) VALUES (?, ?, ?)",
                input.aluno().trim(), input.vencimento(), input.valor());
    }

    @PostMapping("/{id}/eventos-simulados")
    @Transactional
    void evento(@PathVariable long id, @RequestBody Evento input) {
        if (input.id() == null || !("PAGAMENTO".equals(input.tipo()) || "ESTORNO".equals(input.tipo()))
                || !valorValido(input.valor())) {
            throw erro(HttpStatus.BAD_REQUEST, "Informe ID, tipo e valor válidos.");
        }
        List<Long> mensalidades = jdbc.query("SELECT id FROM mensalidade WHERE id = ? FOR UPDATE",
                (rs, row) -> rs.getLong(1), id);
        if (mensalidades.isEmpty()) throw erro(HttpStatus.NOT_FOUND, "Mensalidade não encontrada.");

        List<EventoExistente> existentes = jdbc.query(
                "SELECT mensalidade_id, tipo, valor FROM evento_simulado WHERE id = ?",
                (rs, row) -> new EventoExistente(rs.getLong(1), rs.getString(2), rs.getBigDecimal(3)),
                input.id().toString());
        if (!existentes.isEmpty()) {
            EventoExistente existente = existentes.get(0);
            if (existente.mensalidadeId() != id || !existente.tipo().equals(input.tipo())
                    || existente.valor().compareTo(input.valor()) != 0) {
                throw erro(HttpStatus.CONFLICT, "ID do evento já utilizado com outros dados.");
            }
            return;
        }
        if ("ESTORNO".equals(input.tipo())) {
            BigDecimal recebido = jdbc.queryForObject("""
                    SELECT COALESCE(SUM(CASE WHEN tipo = 'PAGAMENTO' THEN valor ELSE -valor END), 0)
                    FROM evento_simulado WHERE mensalidade_id = ?
                    """, BigDecimal.class, id);
            if (recebido == null || recebido.compareTo(input.valor()) < 0) {
                throw erro(HttpStatus.BAD_REQUEST, "O estorno não pode superar o valor recebido.");
            }
        }
        try {
            jdbc.update("INSERT INTO evento_simulado (id, mensalidade_id, tipo, valor, criado_em) VALUES (?, ?, ?, ?, ?)",
                    input.id().toString(), id, input.tipo(), input.valor(), OffsetDateTime.now());
        } catch (DuplicateKeyException ex) {
            throw erro(HttpStatus.CONFLICT, "ID do evento já utilizado com outros dados.");
        }
    }

    private record EventoExistente(long mensalidadeId, String tipo, BigDecimal valor) {}

    private boolean valorValido(BigDecimal valor) {
        return valor != null && valor.signum() > 0 && valor.scale() <= 2
                && valor.compareTo(new BigDecimal("9999999999.99")) <= 0;
    }

    private ResponseStatusException erro(HttpStatus status, String mensagem) {
        return new ResponseStatusException(status, mensagem);
    }
}
