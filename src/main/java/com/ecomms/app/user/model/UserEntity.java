package com.ecomms.app.user.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "users")
@Getter @Setter
@NoArgsConstructor
public class UserEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name="user_id")
    private int user_id;

    @Column(name="username", unique = true)
    @NotNull(message = "EL name de user no puede ser nulo")
    @Size(min = 5, max = 20, message = "El name de user solo puede tener entre 2 y 20 caracteres")
    private String username;
    
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY) // the hash never goes out in a response
    @Column(name="password")
    @NotNull(message = "La contraseña no puede ser nula")
    @Size(min = 6, max = 255, message = "La contraseña solo puede tener entre  y 255 caracteres.")
    private String password;
    
    @Column(name="name")
    @Size(max = 100, message = "Name máximo 255 caracteres.")
    private String name;
    
    @Column(name="email")
    @Size(max = 100, message = "Descripción máximo 255 caracteres.")
    private String email;

    /**
     * Indica si el user está active a efectos operativos (puede start sesión, aparecer en listados, etc.).
     * Este campo se utiliza en la vista de administración para filter por status.
     */
    @Column(name = "active")
    private Boolean active = Boolean.TRUE;

    /**
     * Indica si el user dispone de suscripción E-COMMS Plus.
     * Este flag se usa para estimar recurring revenue en el panel de administración.
     */
    @Column(name = "is_premium")
    private Boolean isPremium = Boolean.FALSE;

    @ManyToMany(fetch = FetchType.EAGER)
    @JoinTable(
        name = "user_roles",
        joinColumns = @JoinColumn(name = "user_id"),
        inverseJoinColumns = @JoinColumn(name = "role_id")
    )
    private Set<RoleEntity> roles = new LinkedHashSet<>();

}

