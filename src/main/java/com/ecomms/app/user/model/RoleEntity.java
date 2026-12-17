package com.ecomms.app.user.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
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

    @JsonIgnore // otherwise any user in a response drags along everyone with the same role
    @ManyToMany(mappedBy = "roles")
    private Set<UserEntity> users = new LinkedHashSet<>();

}
