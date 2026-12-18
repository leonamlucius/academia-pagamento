package com.leonamlucius.academia_pagamento_api.controller;

import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.GetMapping;
import java.util.List;
import com.leonamlucius.academia_pagamento_api.dto.HistoryResponse;
import com.leonamlucius.academia_pagamento_api.service.HistoryService;

import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;

@RestController
@RequiredArgsConstructor
public class HistoryController {

    private final HistoryService historyService;

    @GetMapping("/history")
    public List<HistoryResponse> getHistory(HttpServletResponse httpResponse) {
        return historyService.getHistoryResponses();
    }
}
