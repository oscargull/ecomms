package com.cursoserbatic.proyecto.locallyapp.usuario.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name="roles")
@Getter @Setter
@NoArgsConstructor
public class RoleEntity/* implements GrantedAuthority */{

    @Id
    @GeneratedValue(strategy= GenerationType.IDENTITY)
    @Column(name="id")
    private Long id;

    @Column(name="name")
    private String name;

    @ManyToMany(mappedBy = "roles")
    private Set<UsuarioEntity> usuarios = new LinkedHashSet<>();

}
