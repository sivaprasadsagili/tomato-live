package com.tomato.live.auth.service;

import com.tomato.live.auth.dto.RegisterRequest;
import com.tomato.live.auth.dto.LoginRequest;
import com.tomato.live.auth.entity.AppUser;
import com.tomato.live.auth.repository.AppUserRepository;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Set;

@Service
public class AuthService {

    private final AppUserRepository repository;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;

    public AuthService(
        AppUserRepository repository,
        PasswordEncoder passwordEncoder,
        AuthenticationManager authenticationManager,
        JwtService jwtService
    ) {
        this.repository = repository;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
    }

    public Map<String, Object> register(RegisterRequest request) {

        if (repository.existsByUsername(request.getUsername())) {
            throw new IllegalArgumentException("Username already exists");
        }

        if (repository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email already exists");
        }

        String role = request.getRole().toUpperCase();

        if (!Set.of("CUSTOMER", "RESTAURANT", "RIDER").contains(role)) {
            throw new IllegalArgumentException("Invalid registration role");
        }

        AppUser user = new AppUser();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(role);

        repository.save(user);

        String token = jwtService.generateToken(user.getUsername(), role);

        return Map.of(
            "message", "Registration successful",
            "token", token,
            "username", user.getUsername(),
            "role", role
        );
    }

    public Map<String, Object> login(LoginRequest request) {

        authenticationManager.authenticate(
            new UsernamePasswordAuthenticationToken(
                request.getUsername(),
                request.getPassword()
            )
        );

        AppUser user = repository.findByUsername(request.getUsername())
            .orElseThrow(() -> new IllegalArgumentException("User not found"));

        String token = jwtService.generateToken(
            user.getUsername(),
            user.getRole()
        );

        return Map.of(
            "message", "Login successful",
            "token", token,
            "username", user.getUsername(),
            "role", user.getRole()
        );
    }
}