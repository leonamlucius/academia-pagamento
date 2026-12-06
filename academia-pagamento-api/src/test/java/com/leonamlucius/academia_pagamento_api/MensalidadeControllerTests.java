package com.leonamlucius.academia_pagamento_api;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.math.BigDecimal;
import java.time.LocalDate;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.leonamlucius.academia_pagamento_api.controller.MensalidadeController;
import com.leonamlucius.academia_pagamento_api.model.Mensalidade;

@SpringBootTest
@Transactional
class MensalidadeControllerTests {
    @Autowired MensalidadeController controller;

    @Test
    void criaEListaMensalidade() {
        LocalDate vencimento = LocalDate.now().plusDays(1);
        controller.criar(new Mensalidade(123L, " Aluno teste ", vencimento, new BigDecimal("100.00"), "contato teste"));
        var mensalidade = controller.listar().get(0);
        assertEquals("Aluno teste", mensalidade.getAluno());
        assertEquals(vencimento, mensalidade.getVencimento());
        assertEquals(0, mensalidade.getValor().compareTo(new BigDecimal("100.00")));
        assertEquals("contato teste", mensalidade.getContato());
        org.junit.jupiter.api.Assertions.assertNotEquals(123L, mensalidade.getId());
    }

    @Test
    void rejeitaValoresInvalidos() {
        assertThrows(ResponseStatusException.class, () -> controller.criar(
                new Mensalidade(null, " ", LocalDate.now(), BigDecimal.ONE, null)));
        assertThrows(ResponseStatusException.class, () -> controller.criar(
                new Mensalidade(null, "Aluno", LocalDate.now(), new BigDecimal("1.234"), null)));
    }
}
