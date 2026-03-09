package com.cursoserbatic.proyecto.locallyapp.usuario.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "usuarios")
@Getter @Setter
@NoArgsConstructor
public class UsuarioEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name="usuario_id")
    private int usuario_id;

    @Column(name="nom_usuario", unique = true)
    @NotNull(message = "EL nombre de usuario no puede ser nulo")
    @Size(min = 5, max = 20, message = "El nombre de usuario solo puede tener entre 2 y 20 caracteres")
    private String username;
    
    @Column(name="password")
    @NotNull(message = "La contraseña no puede ser nula")
    @Size(min = 6, max = 255, message = "La contraseña solo puede tener entre  y 255 caracteres.")
    private String password;
    
    @Column(name="nombre")
    @Size(max = 100, message = "Nombre máximo 255 caracteres.")
    private String nombre;
    
    @Column(name="email")
    @Size(max = 100, message = "Descripción máximo 255 caracteres.")
    private String email;

    /**
     * Indica si el usuario está activo a efectos operativos (puede iniciar sesión, aparecer en listados, etc.).
     * Este campo se utiliza en la vista de administración para filtrar por estado.
     */
    @Column(name = "activo")
    private Boolean activo = Boolean.TRUE;

    /**
     * Indica si el usuario dispone de suscripción Amazin Plus.
     * Este flag se usa para estimar ingresos recurrentes en el panel de administración.
     */
    @Column(name = "is_premium")
    private Boolean isPremium = Boolean.FALSE;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "usuario_roles",
        joinColumns = @JoinColumn(name = "usuario_id"),
        inverseJoinColumns = @JoinColumn(name = "role_id")
    )
    private Set<RoleEntity> roles = new LinkedHashSet<>();

}

