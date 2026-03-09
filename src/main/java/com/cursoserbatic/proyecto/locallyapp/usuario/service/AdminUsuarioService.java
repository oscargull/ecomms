package com.cursoserbatic.proyecto.locallyapp.usuario.service;

import com.cursoserbatic.proyecto.locallyapp.cliente.repository.ClienteRepository;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.RoleEntity;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioDTO;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioEntity;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioMapper;
import com.cursoserbatic.proyecto.locallyapp.usuario.repository.RoleRepository;
import com.cursoserbatic.proyecto.locallyapp.usuario.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

// servicio de utilidades de administración sobre usuarios
// se apoya en UserRepository y RoleRepository pero expone DTOs adaptados al panel de admin
@Service
@RequiredArgsConstructor
@Slf4j
public class AdminUsuarioService {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final UsuarioMapper usuarioMapper;
    private final PasswordEncoder passwordEncoder;
    private final ClienteRepository clienteRepository;

    // lista usuarios con filtros opcionales
    public List<UsuarioDTO> listarUsuarios(String role, String status, String search) {
        List<UsuarioEntity> all = userRepository.findAll();

        return all.stream()
                .filter(u -> filtrarPorRol(u, role))
                .filter(u -> filtrarPorEstado(u, status))
                .filter(u -> filtrarPorBusqueda(u, search))
                .map(usuarioMapper::toDTO)
                .collect(Collectors.toList());
    }

    private boolean filtrarPorRol(UsuarioEntity u, String role) {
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

    private boolean filtrarPorEstado(UsuarioEntity u, String status) {
        if (!StringUtils.hasText(status) || "ALL".equalsIgnoreCase(status)) {
            return true;
        }
        Boolean activo = u.getActivo();
        if ("ACTIVE".equalsIgnoreCase(status)) {
            return !Boolean.FALSE.equals(activo);
        }
        if ("INACTIVE".equalsIgnoreCase(status)) {
            return Boolean.FALSE.equals(activo);
        }
        return true;
    }

    private boolean filtrarPorBusqueda(UsuarioEntity u, String search) {
        if (!StringUtils.hasText(search)) {
            return true;
        }
        String q = search.toLowerCase(Locale.ROOT).trim();
        return (u.getUsername() != null && u.getUsername().toLowerCase(Locale.ROOT).contains(q))
                || (u.getNombre() != null && u.getNombre().toLowerCase(Locale.ROOT).contains(q))
                || (u.getEmail() != null && u.getEmail().toLowerCase(Locale.ROOT).contains(q));
    }

    public UsuarioDTO crearUsuario(UsuarioDTO dto) {
        UsuarioEntity entity = usuarioMapper.toEntity(dto);
        if (!StringUtils.hasText(entity.getPassword())) {
            throw new IllegalArgumentException("La contraseña es obligatoria para crear un usuario");
        }
        entity.setPassword(passwordEncoder.encode(entity.getPassword()));
        aplicarRolesDesdeDto(entity, dto);

        boolean isVendedor = dto.getRoles() != null
                && dto.getRoles().stream().anyMatch(role -> "VENDEDOR".equalsIgnoreCase(role));
        if (isVendedor && dto.getActivo() == null) {
            // Comentario en español: dejamos al vendedor inactivo hasta que la tienda complete su onboarding.
            entity.setActivo(Boolean.FALSE);
        } else if (entity.getActivo() == null) {
            entity.setActivo(Boolean.TRUE);
        }
        if (entity.getIsPremium() == null) {
            entity.setIsPremium(Boolean.FALSE);
        }

        UsuarioEntity saved = userRepository.save(entity);
        return usuarioMapper.toDTO(saved);
    }

    public UsuarioDTO actualizarUsuario(Integer id, UsuarioDTO dto) {
        UsuarioEntity entity = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con id " + id));

        if (StringUtils.hasText(dto.getUsername())) {
            entity.setUsername(dto.getUsername());
        }
        if (StringUtils.hasText(dto.getNombre())) {
            entity.setNombre(dto.getNombre());
        }
        if (StringUtils.hasText(dto.getEmail())) {
            entity.setEmail(dto.getEmail());
        }

        if (dto.getActivo() != null) {
            entity.setActivo(dto.getActivo());
        }
        if (dto.getIsPremium() != null) {
            entity.setIsPremium(dto.getIsPremium());
        }

        if (StringUtils.hasText(dto.getPassword())) {
            // re-cifrar la contraseña si llega una nueva no vacía.
            entity.setPassword(passwordEncoder.encode(dto.getPassword()));
        }

        aplicarRolesDesdeDto(entity, dto);

        UsuarioEntity saved = userRepository.save(entity);
        return usuarioMapper.toDTO(saved);
    }

    public void eliminarUsuario(Integer id) {
        UsuarioEntity usuario = userRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado con id " + id));

        try {
            clienteRepository.findByUsuario(usuario).ifPresent(cliente -> {
                clienteRepository.delete(cliente);
                clienteRepository.flush();
            });

            userRepository.deleteById(id);
            userRepository.flush();
        } catch (DataIntegrityViolationException e) {
            // propagar una excepción controlada para informar relaciones activas.
            throw new IllegalStateException(
                    "No se puede eliminar el usuario porque está vinculado a otras entidades (cliente/proveedor/pedidos).",
                    e
            );
        }
    }

    private void aplicarRolesDesdeDto(UsuarioEntity entity, UsuarioDTO dto) {
        if (dto.getRoles() == null || dto.getRoles().isEmpty()) {
            return;
        }
        LinkedHashSet<RoleEntity> roles = dto.getRoles().stream()
                .map(name -> roleRepository.findByName(name)
                        .orElseThrow(() -> new IllegalArgumentException("Rol no encontrado: " + name)))
                .collect(Collectors.toCollection(LinkedHashSet::new));
        entity.setRoles(roles);
    }
}

