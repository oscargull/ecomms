package com.ecomms.app.user.service;

import com.ecomms.app.customer.repository.CustomerRepository;
import com.ecomms.app.user.model.RoleEntity;
import com.ecomms.app.user.model.UserDTO;
import com.ecomms.app.user.model.UserEntity;
import com.ecomms.app.user.model.UserMapper;
import com.ecomms.app.user.repository.RoleRepository;
import com.ecomms.app.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

// service de utilidades de administración sobre users
// se apoya en UserRepository y RoleRepository pero expone DTOs adaptados al panel de admin
@Service
@RequiredArgsConstructor
@Slf4j
public class AdminUserService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UserMapper userMapper;
    private final PasswordEncoder passwordEncoder;
    private final CustomerRepository customerRepository;

    // lista users con filtros opcionales
    public List<UserDTO> listUsers(String role, String status, String search) {
        List<UserEntity> all = userRepository.findAll();

        return all.stream()
                .filter(u -> filterByRole(u, role))
                .filter(u -> filterByStatus(u, status))
                .filter(u -> filterBySearch(u, search))
                .map(userMapper::toDTO)
                .collect(Collectors.toList());
    }

    private boolean filterByRole(UserEntity u, String role) {
        if (!StringUtils.hasText(role) || "ALL".equalsIgnoreCase(role)) {
            return true;
        }
        if (u.getRoles() == null || u.getRoles().isEmpty()) {
            return false;
        }
        return u.getRoles().stream()
                .map(RoleEntity::getName)
                .anyMatch(r -> role.equalsIgnoreCase(r));
    }

    private boolean filterByStatus(UserEntity u, String status) {
        if (!StringUtils.hasText(status) || "ALL".equalsIgnoreCase(status)) {
            return true;
        }
        Boolean active = u.getActive();
        if ("ACTIVE".equalsIgnoreCase(status)) {
            return !Boolean.FALSE.equals(active);
        }
        if ("INACTIVE".equalsIgnoreCase(status)) {
            return Boolean.FALSE.equals(active);
        }
        return true;
    }

    private boolean filterBySearch(UserEntity u, String search) {
        if (!StringUtils.hasText(search)) {
            return true;
        }
        String q = search.toLowerCase(Locale.ROOT).trim();
        return (u.getUsername() != null && u.getUsername().toLowerCase(Locale.ROOT).contains(q))
                || (u.getName() != null && u.getName().toLowerCase(Locale.ROOT).contains(q))
                || (u.getEmail() != null && u.getEmail().toLowerCase(Locale.ROOT).contains(q));
    }

    public UserDTO createUser(UserDTO dto) {
        UserEntity entity = userMapper.toEntity(dto);
        if (!StringUtils.hasText(entity.getPassword())) {
            throw new IllegalArgumentException("La contraseña es obligatoria para create un user");
        }
        entity.setPassword(passwordEncoder.encode(entity.getPassword()));
        applyRolesFromDto(entity, dto);

        if (entity.getActive() == null) {
            entity.setActive(Boolean.TRUE);
        }
        if (entity.getIsPremium() == null) {
            entity.setIsPremium(Boolean.FALSE);
        }

        UserEntity saved = userRepository.save(entity);
        return userMapper.toDTO(saved);
    }

    public UserDTO updateUser(Integer id, UserDTO dto) {
        UserEntity entity = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User no found con id " + id));

        if (StringUtils.hasText(dto.getUsername())) {
            entity.setUsername(dto.getUsername());
        }
        if (StringUtils.hasText(dto.getName())) {
            entity.setName(dto.getName());
        }
        if (StringUtils.hasText(dto.getEmail())) {
            entity.setEmail(dto.getEmail());
        }

        if (dto.getActive() != null) {
            entity.setActive(dto.getActive());
        }
        if (dto.getIsPremium() != null) {
            entity.setIsPremium(dto.getIsPremium());
        }

        if (StringUtils.hasText(dto.getPassword())) {
            // re-cifrar la contraseña si llega una nueva no vacía.
            entity.setPassword(passwordEncoder.encode(dto.getPassword()));
        }

        applyRolesFromDto(entity, dto);

        UserEntity saved = userRepository.save(entity);
        return userMapper.toDTO(saved);
    }

    public void deleteUser(Integer id) {
        UserEntity user = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("User no found con id " + id));

        try {
            customerRepository.findByUser(user).ifPresent(customer -> {
                customerRepository.delete(customer);
                customerRepository.flush();
            });

            userRepository.deleteById(id);
            userRepository.flush();
        } catch (DataIntegrityViolationException e) {
            // pclothinggar una excepción controlada para informar relaciones activas.
            throw new IllegalStateException(
                    "No se puede delete el user porque está vinculado a otras entityes (customer/supplier/orders).",
                    e
            );
        }
    }

    private void applyRolesFromDto(UserEntity entity, UserDTO dto) {
        if (dto.getRoles() == null || dto.getRoles().isEmpty()) {
            RoleEntity userRole = roleRepository.findByName("USER")
                    .orElseThrow(() -> new IllegalArgumentException("Rol no found: USER"));
            entity.setRoles(new LinkedHashSet<>(Set.of(userRole)));
            return;
        }
        LinkedHashSet<RoleEntity> roles = dto.getRoles().stream()
                .map(String::trim)
                .map(String::toUpperCase)
                .filter(name -> name.equals("USER") || name.equals("ADMIN"))
                .map(name -> roleRepository.findByName(name)
                        .orElseThrow(() -> new IllegalArgumentException("Rol no found: " + name)))
                .collect(Collectors.toCollection(LinkedHashSet::new));
        if (roles.isEmpty()) {
            throw new IllegalArgumentException("Roles permitidos: USER, ADMIN");
        }
        entity.setRoles(roles);
    }
}
