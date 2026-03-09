package com.cursoserbatic.proyecto.locallyapp.usuario.controller;

import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioEntity;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioMapper;
import com.cursoserbatic.proyecto.locallyapp.usuario.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class UsuarioController {

    private final UserRepository userRepository;
    private final UsuarioMapper usuarioMapper;

    public UsuarioController(UserRepository userRepository, UsuarioMapper usuarioMapper) {
        this.userRepository = userRepository;
        this.usuarioMapper = usuarioMapper;
    }

    @GetMapping("/me")
    public ResponseEntity<?> obtenerMiUsuario() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            return ResponseEntity.status(401).build();
        }

        String username = auth.getName();
        return userRepository.findByUsername(username)
                .<ResponseEntity<?>>map(u -> ResponseEntity.ok(usuarioMapper.toDTO(u)))
                .orElse(ResponseEntity.status(404).body("Usuario no encontrado"));
    }

}


