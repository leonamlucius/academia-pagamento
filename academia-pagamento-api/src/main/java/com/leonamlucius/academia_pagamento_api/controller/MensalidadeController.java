package com.leonamlucius.academia_pagamento_api.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.leonamlucius.academia_pagamento_api.dto.MensalidadeRequest;
import com.leonamlucius.academia_pagamento_api.dto.MensalidadeResponse;
import com.leonamlucius.academia_pagamento_api.model.Mensalidade;
import com.leonamlucius.academia_pagamento_api.service.MensalidadeService;

import lombok.RequiredArgsConstructor;

@RestController
@RequestMapping("/api/mensalidades")
@RequiredArgsConstructor
public class MensalidadeController {
    private final MensalidadeService service;

    @GetMapping
    public List<MensalidadeResponse> listar() {
        return service.listar();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public MensalidadeResponse criar(@RequestBody MensalidadeRequest input) {
        MensalidadeResponse response = service.criar(input);
        return response; // You may want to return the created MensalidadeResponse instead of null
    }

    @GetMapping("/fora-da-validade")
    public List<MensalidadeResponse> todasForaDaValidade() {
        return service.todasForaDaValidade();
    }

    @DeleteMapping("/{id}")
    public void deleteMensalidade(@PathVariable Long id) {
        service.deleteMensalidade(id);
    }

    @PatchMapping("/{id}")
    public MensalidadeResponse patchMensalidade(@PathVariable Long id, @RequestBody MensalidadeRequest input) {
        return service.patchMensalidade(id, input);
    }
}
