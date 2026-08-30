package com.amazin.app.business.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

/**
 * DTO para la request de configuración inicial de un business.
 * Incluye los datos necesarios para create un user y associatelo al business.
 */
@Getter
@Setter
public class SetupRequest {
    
    @NotBlank(message = "El name de user es obligatorio")
    @Size(min = 5, max = 20, message = "El name de user debe tener entre 5 y 20 caracteres")
    private String username;
    
    @NotBlank(message = "La contraseña es obligatoria")
    @Size(min = 6, max = 255, message = "La contraseña debe tener al menos 6 caracteres")
    private String password;
    
    @Size(max = 100, message = "El name debe tener máximo 100 caracteres")
    private String name;
    
    @Email(message = "El email debe tener un formato válido")
    @Size(max = 100, message = "El email debe tener máximo 100 caracteres")
    private String email;

    private List<String> roles; // Opcional: lista de roles como ["SELLER", "USER"]
}

