package com.amazin.app.usuario.service;

import java.util.Optional;

import com.amazin.app.usuario.model.UsuarioEntity;
import com.amazin.app.usuario.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UsuarioService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public Optional<UsuarioEntity> buscarPorUsername(String username){
        return userRepository.findByUsername(username);
    }

}
