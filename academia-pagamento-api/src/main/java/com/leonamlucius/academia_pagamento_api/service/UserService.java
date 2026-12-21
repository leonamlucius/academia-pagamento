package com.leonamlucius.academia_pagamento_api.service;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.leonamlucius.academia_pagamento_api.repository.UserRepository;
import com.leonamlucius.academia_pagamento_api.model.User;
import com.leonamlucius.academia_pagamento_api.dto.UserResponse;
import com.leonamlucius.academia_pagamento_api.dto.UserRequest;

import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;

@RequiredArgsConstructor
@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;

    public UserResponse register(UserRequest user) {
        if (user.password().length() < 8) {
            throw new IllegalArgumentException("Senha deve ter pelo menos 8 caracteres");
        }
        if (userRepository.findByEmail(user.email()).isPresent()) {
            throw new IllegalArgumentException("Email já registrado");
        }
        User newUser = new User();
        newUser.setUsername(user.username());
        newUser.setPassword(passwordEncoder.encode(user.password()));
        newUser.setEmail(user.email());
        newUser.setCreated_At(java.time.LocalDateTime.now());
        newUser.setUpdated_At(null);
        User savedUser = userRepository.save(newUser);
        return new UserResponse(
                savedUser.getId(),
                savedUser.getUsername(),
                savedUser.getEmail(),
                savedUser.getCreated_At() == null ? null : savedUser.getCreated_At().toString(),
                savedUser.getUpdated_At() == null ? null : savedUser.getUpdated_At().toString());
    }

    public UserResponse login(UserRequest user) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        user.email(),
                        user.password()));
        User foundUser = userRepository.findByEmail(user.email()).orElseThrow();
        return new UserResponse(
                foundUser.getId(),
                foundUser.getUsername(),
                foundUser.getEmail(),
                foundUser.getCreated_At() == null ? null : foundUser.getCreated_At().toString(),
                foundUser.getUpdated_At() == null ? null : foundUser.getUpdated_At().toString());
    }

    public UserResponse getUser() {
        Long userId = Long.valueOf(
                SecurityContextHolder.getContext()
                        .getAuthentication()
                        .getName());

        return userRepository.findById(userId)
                .map(user -> new UserResponse(
                        user.getId(),
                        user.getUsername(),
                        user.getEmail(),
                        user.getCreated_At() == null ? null : user.getCreated_At().toString(),
                        user.getUpdated_At() == null ? null : user.getUpdated_At().toString()))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "Usuário não encontrado"));
    }
}
