package com.leonamlucius.academia_pagamento_api.dto;

import java.time.LocalDateTime;

import com.leonamlucius.academia_pagamento_api.model.StatusMensalidade;

public record HistoryResponse(
                Long id,
                Long userId,
                LocalDateTime createdAt,
                int quantPendente,
                int quantAtrasada,
                int quantPaga

) {

}
