package com.leonamlucius.academia_pagamento_api.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.leonamlucius.academia_pagamento_api.model.Mensalidade;

public interface MensalidadeRepository extends JpaRepository<Mensalidade, Long> {
}
