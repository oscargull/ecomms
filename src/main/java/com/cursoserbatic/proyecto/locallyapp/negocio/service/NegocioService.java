package com.cursoserbatic.proyecto.locallyapp.negocio.service;

import com.cursoserbatic.proyecto.locallyapp.localizacion.model.LocalizacionEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.SetupRequest;
import com.cursoserbatic.proyecto.locallyapp.negocio.repository.NegocioRepository;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.RoleEntity;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioEntity;
import com.cursoserbatic.proyecto.locallyapp.usuario.repository.RoleRepository;
import com.cursoserbatic.proyecto.locallyapp.usuario.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import com.cursoserbatic.proyecto.locallyapp.admin.service.DashboardEventService;

import java.math.BigDecimal;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class NegocioService implements NegocioServiceInterface {

    private final NegocioRepository repository;
    private final UserRepository userRepository;
    private final DashboardEventService dashboardEventService;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public NegocioEntity crearNegocio(NegocioEntity negocio) {
        return repository.save(negocio);
    }

    @Override
    public List<NegocioEntity> listarNegocios() {
        return repository.findAll();
    }

    @Override
    public Optional<NegocioEntity> obtenerPorId(Long id) {
        return repository.findById(id);
    }

    @Override
    public void eliminarNegocio(Long id) {
        repository.deleteById(id);
    }

    @Override
    public NegocioEntity crearNegocioDesdePOI(String username, Map<String, Object> poiData) {
        // Get user entity if username is provided (optional - for pending negocios)
        UsuarioEntity usuario = null;
        if (username != null && !username.trim().isEmpty()) {
            usuario = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("Usuario no encontrado: " + username));
        }

        String nombre = (String) poiData.get("nombre");
        if (nombre == null || nombre.trim().isEmpty()) {
            throw new RuntimeException("El nombre del negocio es requerido");
        }

        // Check if negocio with this name already exists
        if (repository.findByNombre(nombre).isPresent()) {
            throw new RuntimeException("Ya existe un negocio con el nombre: " + nombre);
        }

        // Create negocio from POI data
        NegocioEntity negocio = new NegocioEntity();
        negocio.setUsuario(usuario); // Puede ser null para negocios pendientes
        negocio.setNombre(nombre);
        
        // Map tipo
        String tipoStr = (String) poiData.get("tipo");
        try {
            negocio.setTipo(NegocioEntity.TipoNegocio.valueOf(tipoStr));
        } catch (IllegalArgumentException e) {
            negocio.setTipo(NegocioEntity.TipoNegocio.other);
        }

        LocalizacionEntity localizacion = negocio.getLocalizacion();
        if (localizacion == null) {
            localizacion = new LocalizacionEntity();
        }
        localizacion.setLatitud(toBigDecimal(poiData.get("latitud")));
        localizacion.setLongitud(toBigDecimal(poiData.get("longitud")));
        localizacion.setDireccionCompleta((String) poiData.getOrDefault("direccionCompleta", poiData.get("direccion")));
        localizacion.setCiudad((String) poiData.get("ciudad"));
        localizacion.setCodigoPostal((String) poiData.get("codigoPostal"));
        localizacion.setPais((String) poiData.get("pais"));
        localizacion.setBarrio((String) poiData.get("barrio"));
        localizacion.setReferencia((String) poiData.get("referencia"));
        negocio.setLocalizacion(localizacion);

        // Set contact info
        negocio.setTelefono((String) poiData.get("telefono"));
        negocio.setEmail((String) poiData.get("email"));
        negocio.setSitioWeb((String) poiData.get("sitioWeb"));

        // Set metadata
        String fuenteStr = (String) poiData.get("fuente");
        if (fuenteStr != null) {
            try {
                negocio.setFuente(NegocioEntity.Fuente.valueOf(fuenteStr));
            } catch (IllegalArgumentException e) {
                negocio.setFuente(NegocioEntity.Fuente.OSM);
            }
        } else {
            negocio.setFuente(NegocioEntity.Fuente.OSM);
        }

        negocio.setActivo(poiData.get("activo") != null ? (Boolean) poiData.get("activo") : true);
        negocio.setVerificado(poiData.get("verificado") != null ? (Boolean) poiData.get("verificado") : true);

        NegocioEntity savedNegocio = repository.save(negocio);
        
        // publicar evento de negocio pendiente si no está verificado
        if (Boolean.FALSE.equals(savedNegocio.getVerificado())) {
            try {
                dashboardEventService.businessPendingApproval(
                    savedNegocio.getNegocioId().toString(),
                    savedNegocio.getNombre()
                );
            } catch (Exception e) {
                log.warn("Error al publicar evento de negocio pendiente: {}", e.getMessage());
            }
        }
        
        return savedNegocio;
    }

    @Override
    public void asociarNegocioConUsuario(String username, Long negocioId) {
        // Get user entity
        UsuarioEntity usuario = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado: " + username));

        // Get negocio
        NegocioEntity negocio = repository.findById(negocioId)
            .orElseThrow(() -> new RuntimeException("Negocio no encontrado: " + negocioId));

        // Associate negocio with user
        negocio.setUsuario(usuario);
        repository.save(negocio);
    }

    @Override
    public Optional<NegocioEntity> obtenerNegocioPorUsuario(String username) {
        UsuarioEntity usuario = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("Usuario no encontrado: " + username));
        return repository.findByUsuario(usuario);
    }

    @Override
    public UsuarioEntity completarSetupUsuario(NegocioEntity negocio, SetupRequest request) {
        if (negocio == null) {
            throw new IllegalArgumentException("El negocio es obligatorio para completar el setup.");
        }
        UsuarioEntity existingUsuario = negocio.getUsuario();
        if (existingUsuario == null) {
            // Comentario en español: si el negocio no tiene usuario asociado, lo creamos en base al SetupRequest.
            userRepository.findByUsername(request.getUsername()).ifPresent(existing -> {
                throw new IllegalArgumentException("El nombre de usuario ya está en uso.");
            });

            if (StringUtils.hasText(request.getEmail())) {
                String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
                userRepository.findByEmail(normalizedEmail).ifPresent(existing -> {
                    throw new IllegalArgumentException("El email ya está en uso.");
                });
            }

            UsuarioEntity nuevoUsuario = new UsuarioEntity();
            nuevoUsuario.setUsername(request.getUsername());
            nuevoUsuario.setPassword(passwordEncoder.encode(request.getPassword()));
            nuevoUsuario.setActivo(Boolean.TRUE);

            if (StringUtils.hasText(request.getNombre())) {
                nuevoUsuario.setNombre(request.getNombre());
            }
            if (StringUtils.hasText(request.getEmail())) {
                nuevoUsuario.setEmail(request.getEmail().trim().toLowerCase(Locale.ROOT));
            }

            Set<RoleEntity> roles = new LinkedHashSet<>();
            // Rol por defecto para usuarios de negocio
            ensureRole(roles, "VENDEDOR");
            if (request.getRoles() != null) {
                request.getRoles().forEach(roleName -> ensureRole(roles, roleName));
            }
            nuevoUsuario.setRoles(roles);

            existingUsuario = userRepository.save(nuevoUsuario);
            negocio.setUsuario(existingUsuario);
            repository.save(negocio);
        }

        final UsuarioEntity usuario = existingUsuario;
        if (!usuario.getUsername().equalsIgnoreCase(request.getUsername())) {
            userRepository.findByUsername(request.getUsername()).ifPresent(existing -> {
                if (existing.getUsuario_id() != usuario.getUsuario_id()) {
                    throw new IllegalArgumentException("El nombre de usuario ya está en uso.");
                }
            });
            usuario.setUsername(request.getUsername());
        }

        if (StringUtils.hasText(request.getEmail())) {
            String normalizedEmail = request.getEmail().trim().toLowerCase(Locale.ROOT);
            String currentEmail = usuario.getEmail() != null ? usuario.getEmail().toLowerCase(Locale.ROOT) : null;
            if (currentEmail == null || !currentEmail.equals(normalizedEmail)) {
                userRepository.findByEmail(normalizedEmail).ifPresent(existing -> {
                    if (existing.getUsuario_id() != usuario.getUsuario_id()) {
                        throw new IllegalArgumentException("El email ya está en uso.");
                    }
                });
                usuario.setEmail(normalizedEmail);
            }
        }

        if (StringUtils.hasText(request.getNombre())) {
            usuario.setNombre(request.getNombre());
        }

        usuario.setPassword(passwordEncoder.encode(request.getPassword()));
        usuario.setActivo(Boolean.TRUE);

        Set<RoleEntity> roles = usuario.getRoles() != null ? usuario.getRoles() : new LinkedHashSet<>();
        ensureRole(roles, "VENDEDOR");
        if (request.getRoles() != null) {
            request.getRoles().forEach(roleName -> ensureRole(roles, roleName));
        }
        usuario.setRoles(roles);

        UsuarioEntity saved = userRepository.save(usuario);
        negocio.setUsuario(saved);
        repository.save(negocio);
        return saved;
    }

    private void ensureRole(Set<RoleEntity> roles, String roleName) {
        if (!StringUtils.hasText(roleName)) {
            return;
        }
        String normalized = roleName.trim().toUpperCase(Locale.ROOT);
        boolean alreadyPresent = roles.stream().anyMatch(role -> normalized.equalsIgnoreCase(role.getName()));
        if (alreadyPresent) {
            return;
        }
        RoleEntity roleEntity = roleRepository.findByName(normalized)
                .orElseThrow(() -> new IllegalArgumentException("Rol no encontrado: " + normalized));
        roles.add(roleEntity);
    }

    private BigDecimal toBigDecimal(Object value) {
        if (value == null) {
            return null;
        }
        try {
            return new BigDecimal(value.toString());
        } catch (NumberFormatException e) {
            return null;
        }
    }
}

