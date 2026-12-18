package com.leonamlucius.academia_pagamento_api.service;

import org.springframework.context.event.EventListener;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.server.ResponseStatusException;
import lombok.RequiredArgsConstructor;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.stereotype.Service;

import com.leonamlucius.academia_pagamento_api.repository.HistoryRepository;
import com.leonamlucius.academia_pagamento_api.repository.MensalidadeRepository;
import com.leonamlucius.academia_pagamento_api.repository.UserRepository;
import com.leonamlucius.academia_pagamento_api.dto.HistoryResponse;
import com.leonamlucius.academia_pagamento_api.dto.StatusHistory;
import com.leonamlucius.academia_pagamento_api.model.Mensalidade;
import com.leonamlucius.academia_pagamento_api.model.StatusMensalidade;
import com.leonamlucius.academia_pagamento_api.model.User;
import com.leonamlucius.academia_pagamento_api.model.History;
import java.time.YearMonth;

@Service
@RequiredArgsConstructor
public class HistoryService {

        private final HistoryRepository historyRepository;
        private final MensalidadeRepository mensalidadeRepository;
        private final UserRepository userRepository;

        public User getUser() {
                Long userId = Long.valueOf(
                                SecurityContextHolder.getContext()
                                                .getAuthentication()
                                                .getName());

                return userRepository.findById(userId)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.UNAUTHORIZED,
                                                "Usuário não encontrado"));
        }

        private int count(List<Mensalidade> lista, StatusMensalidade status) {
                return (int) lista.stream().filter(m -> m.getStatus() == status).count();
        }

        @EventListener(ApplicationReadyEvent.class)
        public void makeHistory() {

                List<Mensalidade> mensalidades = mensalidadeRepository.findAll();
                List<User> users = userRepository.findAll();
                List<History> histories = historyRepository.findAll();

                YearMonth mesAtual = YearMonth.now();

                if (mensalidades.isEmpty() || users.isEmpty()) {
                        return;
                }

                users.forEach(user -> {

                        boolean JaRegistrado = histories.stream()
                                        .anyMatch(history -> history.getUserId().equals(user.getId())
                                                        && YearMonth.from(history.getCreatedAt()).equals(mesAtual));
                        if (JaRegistrado)
                                return;

                        List<Mensalidade> mensalidadesDoUsuario = mensalidades.stream()
                                        .filter(m -> m.getUser().getId().equals(user.getId()))
                                        .filter(m -> YearMonth.from(m.getCreatedAt()).equals(mesAtual))
                                        .toList();

                        History history = new History();
                        history.setUserId(user.getId());
                        history.setCreatedAt(LocalDateTime.now());
                        history.setQuantPendente(count(mensalidadesDoUsuario, StatusMensalidade.PENDENTE));
                        history.setQuantAtrasada(count(mensalidadesDoUsuario, StatusMensalidade.ATRASADA));
                        history.setQuantPaga(count(mensalidadesDoUsuario, StatusMensalidade.PAGA));
                        historyRepository.save(history);

                });

        }

        public List<HistoryResponse> getHistoryResponses() {
                List<History> histories = historyRepository.findAll();
                return histories.stream()
                                .filter(history -> history.getUserId().equals(getUser().getId()))
                                .map(history -> new HistoryResponse(
                                                history.getId(),
                                                history.getUserId(),
                                                history.getCreatedAt(),
                                                history.getQuantPendente(),
                                                history.getQuantAtrasada(),
                                                history.getQuantPaga()))
                                .toList();
        }
}
