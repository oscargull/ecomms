package com.cursoserbatic.proyecto.locallyapp.common.auth;


import com.cursoserbatic.proyecto.locallyapp.common.auth.dto.LoginRequest;
import com.cursoserbatic.proyecto.locallyapp.common.auth.dto.SignupRequest;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import lombok.extern.log4j.Log4j2;

@RestController
@Log4j2
@RequestMapping("/api")
public class AuthController {

    private final AuthService authService;

    @Autowired
    public AuthController(AuthService authService) {
            this.authService = authService;
        }


    @PostMapping("/login")
    private ResponseEntity<?> autenticarUsuario(@RequestBody LoginRequest loginRequest) {
        log.info("Authenticating user: {}", loginRequest);
        return authService.autenticarUsuario(loginRequest);
    }

    @PostMapping("/register")
    public ResponseEntity<?> registrarUsuario(@Valid @RequestBody SignupRequest signupRequest) {
        log.info("Registering user: {}", signupRequest);
        return authService.registrarUsuario(signupRequest);
    }

}