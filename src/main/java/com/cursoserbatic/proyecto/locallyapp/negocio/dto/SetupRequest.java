package com.cursoserbatic.proyecto.locallyapp.negocio.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

import java.util.List;

/**
 * DTO para la solicitud de configuración inicial de un negocio.
 * Incluye los datos necesarios para crear un usuario y asociarlo al negocio.
 */
@Getter
@Setter
public class SetupRequest {
    
    @NotBlank(message = "El nombre de usuario es obligatorio")
    @Size(min = 5, max = 20, message = "El nombre de usuario debe tener entre 5 y 20 caracteres")
    private String username;
    
    @NotBlank(message = "La contraseña es obligatoria")
    @Size(min = 6, max = 255, message = "La contraseña debe tener al menos 6 caracteres")
    private String password;
    
    @Size(max = 100, message = "El nombre debe tener máximo 100 caracteres")
    private String nombre;
    
    @Email(message = "El email debe tener un formato válido")
    @Size(max = 100, message = "El email debe tener máximo 100 caracteres")
    private String email;

    private List<String> roles; // Opcional: lista de roles como ["VENDEDOR", "USER"]
}

