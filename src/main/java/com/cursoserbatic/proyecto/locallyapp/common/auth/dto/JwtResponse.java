package com.cursoserbatic.proyecto.locallyapp.common.auth.dto;

import java.util.Set;
import lombok.Getter;
import lombok.Setter;
import lombok.AllArgsConstructor;

@Getter @Setter
@AllArgsConstructor
public class JwtResponse {
    private final String token;
    private final String username;
    private final String email;
    private final Set<String> roles;

}

