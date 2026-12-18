package com.leonamlucius.academia_pagamento_api.service;

import java.util.List;
import com.leonamlucius.academia_pagamento_api.model.StatusMensalidade;
import com.leonamlucius.academia_pagamento_api.model.User;
import com.leonamlucius.academia_pagamento_api.repository.UserRepository;

import java.util.List;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.leonamlucius.academia_pagamento_api.model.Mensalidade;
import com.leonamlucius.academia_pagamento_api.repository.MensalidadeRepository;
import com.leonamlucius.academia_pagamento_api.dto.MensalidadeResponse;
import com.leonamlucius.academia_pagamento_api.dto.MensalidadeRequest;

@Service
public class MensalidadeService {
        private final MensalidadeRepository repository;
        private final UserRepository repositoryUsuario;

        public MensalidadeService(MensalidadeRepository repository, UserRepository repositoryUsuario) {
                this.repository = repository;
                this.repositoryUsuario = repositoryUsuario;
        }

        public User getUser() {
                Long userId = Long.valueOf(
                                SecurityContextHolder.getContext()
                                                .getAuthentication()
                                                .getName());

                return repositoryUsuario.findById(userId)
                                .orElseThrow(() -> new ResponseStatusException(
                                                HttpStatus.UNAUTHORIZED,
                                                "Usuário não encontrado"));
        }

        public List<MensalidadeResponse> listar() {
                return repository.findAll(Sort.by("vencimento", "id")).stream()
                                .map(m -> new MensalidadeResponse(
                                                m.getId(), m.getAluno(), m.getVencimento(),
                                                m.getValor(), m.getContato(), m.getStatus(), m.getCreatedAt(),
                                                m.getUser().getId()))
                                .toList();
        }

        public MensalidadeResponse criar(MensalidadeRequest input) {
                if (input.aluno() == null || input.aluno().isBlank() || input.aluno().trim().length() > 120
                                || input.vencimento() == null || !valorValido(input.valor())
                                || (input.contato() != null && input.contato().length() > 255)) {
                        throw new ResponseStatusException(HttpStatus.BAD_REQUEST,
                                        "Informe aluno, vencimento e valor positivo com até 2 casas decimais; contato deve ter até 255 caracteres.");
                }

                if (input.vencimento().isBefore(LocalDate.now())) {
                        Mensalidade mensalidade = repository
                                        .save(new Mensalidade(null, input.aluno().trim(), input.vencimento(),
                                                        input.valor(), input.contato(), StatusMensalidade.ATRASADA,
                                                        LocalDateTime.now(), getUser()));
                        return new MensalidadeResponse(mensalidade.getId(), mensalidade.getAluno(),
                                        mensalidade.getVencimento(),
                                        mensalidade.getValor(), mensalidade.getContato(), mensalidade.getStatus(),
                                        mensalidade.getCreatedAt(), mensalidade.getUser().getId());
                }
                Mensalidade mensalidade = repository
                                .save(new Mensalidade(null, input.aluno().trim(), input.vencimento(),
                                                input.valor(), input.contato(), StatusMensalidade.PENDENTE,
                                                LocalDateTime.now(), getUser()));
                return new MensalidadeResponse(mensalidade.getId(), mensalidade.getAluno(), mensalidade.getVencimento(),
                                mensalidade.getValor(), mensalidade.getContato(), mensalidade.getStatus(),
                                mensalidade.getCreatedAt(), mensalidade.getUser().getId());
        }

        private boolean valorValido(BigDecimal valor) {
                return valor != null && valor.signum() > 0 && valor.scale() <= 2
                                && valor.compareTo(new BigDecimal("9999999999.99")) <= 0;
        }

        public void checarValidadesDeTodas() {
                List<Mensalidade> mensalidades = repository.findAll();
                for (Mensalidade m : mensalidades) {
                        if (m.getVencimento().isBefore(LocalDate.now())
                                        && m.getStatus() == StatusMensalidade.PENDENTE) {
                                m.setStatus(StatusMensalidade.ATRASADA);
                                repository.save(m);
                        }
                }
        }

        public List<MensalidadeResponse> todasForaDaValidade() {
                List<Mensalidade> mensalidadesForaDaValidade = repository.findAll().stream()
                                .filter(m -> m.getStatus() == StatusMensalidade.ATRASADA)
                                .toList();

                return mensalidadesForaDaValidade.stream()
                                .map(m -> new MensalidadeResponse(m.getId(), m.getAluno(), m.getVencimento(),
                                                m.getValor(), m.getContato(), m.getStatus(), m.getCreatedAt(),
                                                m.getUser().getId()))
                                .toList();
        }

        public void deleteMensalidade(Long id) {
                repository.deleteById(id);
        }

        public MensalidadeResponse patchMensalidade(Long id, MensalidadeRequest input) {
                Mensalidade mensalidade = repository.findById(id)
                                .orElseThrow(() -> new RuntimeException("Mensalidade not found"));
                if (input.aluno() != null) {
                        mensalidade.setAluno(input.aluno().trim());
                }
                if (input.vencimento() != null) {

                        if (input.vencimento().isBefore(LocalDate.now())) {

                                mensalidade.setStatus(StatusMensalidade.ATRASADA);
                        }

                        mensalidade.setVencimento(input.vencimento());
                }
                if (input.valor() != null) {
                        mensalidade.setValor(input.valor());
                }
                if (input.contato() != null) {
                        mensalidade.setContato(input.contato());
                }
                repository.save(mensalidade);

                return new MensalidadeResponse(mensalidade.getId(), mensalidade.getAluno(), mensalidade.getVencimento(),
                                mensalidade.getValor(), mensalidade.getContato(), mensalidade.getStatus(),
                                mensalidade.getCreatedAt(), mensalidade.getUser().getId());
        }
}
