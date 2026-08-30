package com.amazin.app.user.controller;

import com.amazin.app.user.model.UserEntity;
import com.amazin.app.user.model.UserMapper;
import com.amazin.app.user.repository.UserRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class UserController {

    private final UserRepository userRepository;
    private final UserMapper userMapper;

    public UserController(UserRepository userRepository, UserMapper userMapper) {
        this.userRepository = userRepository;
        this.userMapper = userMapper;
    }

    @GetMapping("/me")
    public ResponseEntity<?> getMyUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            return ResponseEntity.status(401).build();
        }

        String username = auth.getName();
        return userRepository.findByUsername(username)
                .<ResponseEntity<?>>map(u -> ResponseEntity.ok(userMapper.toDTO(u)))
                .orElse(ResponseEntity.status(404).body("User no found"));
    }

}


