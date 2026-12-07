package com.leonamlucius.academia_pagamento_api.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

public record MensalidadeRequest(
        String aluno,
        LocalDate vencimento,
        BigDecimal valor,
        String contato
) {

}
