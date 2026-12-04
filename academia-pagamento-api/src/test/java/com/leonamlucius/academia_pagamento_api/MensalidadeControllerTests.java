package com.leonamlucius.academia_pagamento_api;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@SpringBootTest
@Transactional
class MensalidadeControllerTests {
    @Autowired MensalidadeController controller;

    @Test
    void pagamentosIdempotentesEEstornosAtualizamSituacao() {
        controller.criar(new MensalidadeController.Criacao("Aluno teste", LocalDate.now().plusDays(1), new BigDecimal("100.00")));
        long id = controller.listar().get(0).id();
        UUID evento = UUID.randomUUID();
        var pagamento = new MensalidadeController.Evento(evento, "PAGAMENTO", new BigDecimal("40.00"));
        controller.evento(id, pagamento);
        controller.evento(id, pagamento);
        assertEquals(0, controller.listar().get(0).recebido().compareTo(new BigDecimal("40.00")));
        assertEquals("PARCIAL", controller.listar().get(0).status());

        assertThrows(ResponseStatusException.class, () -> controller.evento(id,
                new MensalidadeController.Evento(evento, "PAGAMENTO", new BigDecimal("50.00"))));
        controller.evento(id, new MensalidadeController.Evento(UUID.randomUUID(), "PAGAMENTO", new BigDecimal("70.00")));
        assertEquals("PAGA", controller.listar().get(0).status());
        controller.evento(id, new MensalidadeController.Evento(UUID.randomUUID(), "ESTORNO", new BigDecimal("20.00")));
        assertEquals("PARCIAL", controller.listar().get(0).status());
        assertThrows(ResponseStatusException.class, () -> controller.evento(id,
                new MensalidadeController.Evento(UUID.randomUUID(), "ESTORNO", new BigDecimal("100.00"))));
    }

    @Test
    void rejeitaValoresInvalidos() {
        assertThrows(ResponseStatusException.class, () -> controller.criar(
                new MensalidadeController.Criacao(" ", LocalDate.now(), BigDecimal.ONE)));
        assertThrows(ResponseStatusException.class, () -> controller.criar(
                new MensalidadeController.Criacao("Aluno", LocalDate.now(), new BigDecimal("1.234"))));
    }
}
