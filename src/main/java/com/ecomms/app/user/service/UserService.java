package com.ecomms.app.user.service;

import java.util.Optional;

import com.ecomms.app.user.model.UserEntity;
import com.ecomms.app.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public Optional<UserEntity> searchByUsername(String username){
        return userRepository.findByUsername(username);
    }

}
