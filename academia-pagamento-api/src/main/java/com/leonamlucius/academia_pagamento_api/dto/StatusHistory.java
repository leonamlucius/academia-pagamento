package com.leonamlucius.academia_pagamento_api.dto;
import com.leonamlucius.academia_pagamento_api.model.StatusMensalidade;
public record StatusHistory(
    StatusMensalidade status,
    String quantity
) {

}
