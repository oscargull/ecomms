package com.cursoserbatic.proyecto.locallyapp.usuario.service;

import java.util.Optional;

import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioEntity;
import com.cursoserbatic.proyecto.locallyapp.usuario.repository.UserRepository;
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

    //UNUSED - método no se usa en ninguna parte del código, considerar eliminar o usar
    //Almacenamos la contraseña cifrada al guardar el usuario
    public UsuarioEntity guardar(UsuarioEntity usuario){
        usuario.setPassword(passwordEncoder.encode(usuario.getPassword()));
        return userRepository.save(usuario);
    }
}
