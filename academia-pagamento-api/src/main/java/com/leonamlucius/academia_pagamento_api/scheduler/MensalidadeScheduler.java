package com.leonamlucius.academia_pagamento_api.scheduler;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import com.leonamlucius.academia_pagamento_api.service.MensalidadeService;
import com.leonamlucius.academia_pagamento_api.service.HistoryService;

import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class MensalidadeScheduler {

    private final MensalidadeService mensalidadeService;
    private final HistoryService historyService;

    @Scheduled(cron = "0 0 0 * * *")
    public void atualizarMensalidadesAtrasadas() {

        mensalidadeService.checarValidadesDeTodas();
    }

    @Scheduled(cron = "0 0 0 1 * *")
    public void atualizarHistory() {
        historyService.makeHistory();
    }

}
