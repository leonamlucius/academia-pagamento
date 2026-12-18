package com.leonamlucius.academia_pagamento_api.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.leonamlucius.academia_pagamento_api.model.StatusMensalidade;

public record MensalidadeResponse(
                Long id,
                String aluno,
                LocalDate vencimento,
                BigDecimal valor,
                String contato,
                StatusMensalidade status,
                LocalDateTime createdAt,
                Long userId
            ) {

}
