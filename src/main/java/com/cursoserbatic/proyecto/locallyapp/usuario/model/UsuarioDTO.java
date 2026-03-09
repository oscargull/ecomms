package com.cursoserbatic.proyecto.locallyapp.usuario.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Component;

@Component
@Getter @Setter
@NoArgsConstructor
public class UsuarioDTO {
    @JsonProperty("usuario_id")
    private Integer usuarioId;

    @JsonProperty("nom_usuario")
    private String username;

    private String password;
    private String nombre;
    private String email;

    private java.util.List<String> roles;

    @JsonProperty("activo")
    private Boolean activo;

    @JsonProperty("is_premium")
    private Boolean isPremium;
}

