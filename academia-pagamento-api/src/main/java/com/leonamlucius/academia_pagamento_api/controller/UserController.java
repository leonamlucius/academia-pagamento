package com.leonamlucius.academia_pagamento_api.controller;

import org.springframework.web.bind.annotation.RequestMapping;

import com.leonamlucius.academia_pagamento_api.dto.UserResponse;
import com.leonamlucius.academia_pagamento_api.dto.UserRequest;
import com.leonamlucius.academia_pagamento_api.service.JwtService;
import com.leonamlucius.academia_pagamento_api.service.UserService;

import jakarta.servlet.http.HttpServletResponse;

import org.springframework.web.bind.annotation.RestController;

import lombok.RequiredArgsConstructor;

import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;

import java.time.Duration;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;

@RestController
@RequestMapping("/users")
@RequiredArgsConstructor
public class UserController {

        private final UserService userService;

        private final JwtService jwtService;

        @PostMapping("/register")
        public ResponseEntity<UserResponse> register(@RequestBody UserRequest entity) {

                UserResponse usuario = userService.register(entity);
                String token = jwtService.gerarToken(usuario.id());

                ResponseCookie cookie = ResponseCookie.from("access_token", token)
                                .httpOnly(true)
                                .secure(true)
                                .sameSite("Lax")
                                .path("/")
                                .maxAge(Duration.ofMinutes(60))
                                .build();

                return ResponseEntity.status(HttpStatus.CREATED)
                                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                                .body(usuario);
        }

        @PostMapping("/login")
        public ResponseEntity<UserResponse> login(@RequestBody UserRequest request) {
                UserResponse usuario = userService.login(request);
                String token = jwtService.gerarToken(usuario.id());

                ResponseCookie cookie = ResponseCookie.from("access_token", token)
                                .httpOnly(true)
                                .secure(true)
                                .sameSite("Lax")
                                .path("/")
                                .maxAge(Duration.ofMinutes(60))
                                .build();

                return ResponseEntity.ok()
                                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                                .body(usuario);
        }

        @PostMapping("/logout")
        public ResponseEntity<Void> logout() {
                ResponseCookie cookie = ResponseCookie.from("access_token", "")
                                .httpOnly(true)
                                .secure(true)
                                .sameSite("Lax")
                                .path("/")
                                .maxAge(Duration.ZERO)
                                .build();

                return ResponseEntity.noContent()
                                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                                .build();
        }

        @GetMapping("/jwtTest")
        public ResponseEntity<Boolean> jwtTest() {
                return ResponseEntity.ok(true);
        }

        @GetMapping("/info")
        public ResponseEntity<UserResponse> info(HttpServletResponse httpResponse) {
                UserResponse usuario = userService.getUser();
                return ResponseEntity.ok(usuario);
        }

}
