package com.cursoserbatic.proyecto.locallyapp.usuario.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Component;

@Component
@Getter @Setter
@NoArgsConstructor
public class RoleDTO {
    @JsonProperty("id")
    private Long id;

    private String name;
}

