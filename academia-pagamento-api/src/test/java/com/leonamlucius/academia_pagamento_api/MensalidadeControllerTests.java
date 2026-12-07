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

}
