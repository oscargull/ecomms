package com.cursoserbatic.proyecto.locallyapp.common.auth;

import com.cursoserbatic.proyecto.locallyapp.common.auth.dto.LoginRequest;
import com.cursoserbatic.proyecto.locallyapp.common.auth.dto.SignupRequest;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioDetails;
import com.cursoserbatic.proyecto.locallyapp.common.auth.dto.JwtResponse;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.RoleEntity;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioEntity;
import com.cursoserbatic.proyecto.locallyapp.usuario.repository.RoleRepository;
import com.cursoserbatic.proyecto.locallyapp.usuario.repository.UserRepository;
import com.cursoserbatic.proyecto.locallyapp.cliente.service.ClienteService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestBody;
import jakarta.validation.Valid;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import java.util.*;
import java.util.stream.Collectors;
import lombok.AllArgsConstructor;
import com.cursoserbatic.proyecto.locallyapp.admin.service.DashboardEventService;
import com.cursoserbatic.proyecto.locallyapp.common.toast.ToastService;
import jakarta.servlet.http.HttpServletRequest;

@Service
@AllArgsConstructor
public class AuthService {
    private final AuthenticationManager authenticationManager;
    private final JwtUtils jwtUtils;
    private final UserRepository userRepository;

    private static final Logger logger = LoggerFactory.getLogger(AuthService.class);

    private final PasswordEncoder passwordEncoder;
    private final RoleRepository roleRepository;
    private final ClienteService clienteService;
    private final DashboardEventService dashboardEventService;
    private final ToastService toastService;


    public ResponseEntity<?> autenticarUsuario (@RequestBody LoginRequest loginRequest){
        try {
            // validaciones
            if (loginRequest.getUsername() == null || loginRequest.getUsername().trim().isEmpty()) {
                return construirRespuestaError(HttpStatus.BAD_REQUEST, "Username is required");
            }
            if (loginRequest.getPassword() == null || loginRequest.getPassword().isEmpty()) {
                return construirRespuestaError(HttpStatus.BAD_REQUEST, "Password is required");
            }

            // autenticacion
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword())
            );

            SecurityContextHolder.getContext().setAuthentication(authentication);

            // generar token JWT
            String jwt = jwtUtils.generarTokenJwt(authentication);

            UsuarioDetails userDetails = (UsuarioDetails) authentication.getPrincipal();

            Set<String> roles = userDetails.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .collect(Collectors.toSet());

            // Publicar evento de inicio de sesión para el dashboard
            try {
                String userId = String.valueOf(userDetails.getUsuarioId());
                dashboardEventService.userLoggedIn(userId, userDetails.getUsername(), "unknown");
            } catch (Exception e) {
                logger.warn("Error al publicar evento de login en dashboard", e);
            }

            return ResponseEntity.ok(new JwtResponse(jwt,
                        userDetails.getUsername(),
                        userDetails.getEmail(),
                        roles));

        } catch (BadCredentialsException bcex) {
            return construirRespuestaError(HttpStatus.UNAUTHORIZED, "Invalid username or password");
        } catch (UsernameNotFoundException ufex) {
            return construirRespuestaError(HttpStatus.UNAUTHORIZED, "User not found");
        } catch (Exception e) {
            return construirRespuestaError(HttpStatus.INTERNAL_SERVER_ERROR, "Authentication failed: " + e.getMessage());
        }
    }

    public ResponseEntity<?> registrarUsuario(@Valid @RequestBody SignupRequest signupRequest) {
        try {
            // Validate input
            if (signupRequest.getUsername() == null || signupRequest.getUsername().trim().isEmpty()) {
                return construirRespuestaError(HttpStatus.BAD_REQUEST, "Username is required");
            }
            if (signupRequest.getPassword() == null || signupRequest.getPassword().isEmpty()) {
                return construirRespuestaError(HttpStatus.BAD_REQUEST, "Password is required");
            }
            if (signupRequest.getPassword().length() < 6) {
                return construirRespuestaError(HttpStatus.BAD_REQUEST, "Password must be at least 6 characters");
            }

            // Check if username already exists
            if (userRepository.findByUsername(signupRequest.getUsername()).isPresent()) {
                return construirRespuestaError(HttpStatus.BAD_REQUEST, "Username already exists");
            }

            // Create new user
            UsuarioEntity usuario = new UsuarioEntity();
            usuario.setUsername(signupRequest.getUsername());
            usuario.setPassword(passwordEncoder.encode(signupRequest.getPassword())); // Encode password
            usuario.setNombre(signupRequest.getNombre());
            usuario.setEmail(signupRequest.getEmail());

            // Set roles from signup request (default to USER if no roles provided)
            List<String> requestedRoles = signupRequest.getRoles();
            if (requestedRoles == null || requestedRoles.isEmpty()) {
                requestedRoles = java.util.Arrays.asList("USER");
            }

            // Find and add roles
            Set<RoleEntity> rolesToAdd = new HashSet<>();
            for (String roleName : requestedRoles) {
                RoleEntity role = roleRepository.findByName(roleName.toUpperCase())
                    .orElseThrow(() -> new RuntimeException("Role " + roleName + " not found. Available roles: ADMIN, USER, CLIENTE, VENDEDOR"));
                rolesToAdd.add(role);
            }
            usuario.setRoles(rolesToAdd);

            // Save user
            UsuarioEntity savedUsuario = userRepository.save(usuario);

            // Automatically create Cliente profile if user has CLIENTE role
            boolean hasClienteRole = savedUsuario.getRoles().stream()
                .anyMatch(role -> "CLIENTE".equalsIgnoreCase(role.getName()));
            
            if (hasClienteRole) {
                logger.info("Creating cliente profile for user: {}", savedUsuario.getUsername());
                clienteService.crearClienteDesdeUsuario(savedUsuario);
            }

            // Publicar evento de registro para el dashboard
            try {
                String userId = String.valueOf(savedUsuario.getUsuario_id());
                dashboardEventService.userRegistered(userId, savedUsuario.getUsername());
            } catch (Exception e) {
                logger.warn("Error al publicar evento de registro en dashboard", e);
            }

            // Enviar toast de bienvenida al usuario
            try {
                toastService.success(
                    savedUsuario.getUsername(),
                    "¡Bienvenido a LocallyApp! Tu cuenta ha sido creada exitosamente."
                );
            } catch (Exception e) {
                logger.warn("Error al enviar toast de registro", e);
            }

            // Build roles list for response
            List<String> roleNames = savedUsuario.getRoles().stream()
                .map(RoleEntity::getName)
                .collect(Collectors.toList());

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "User registered successfully");
            response.put("user", Map.of(
                "id", savedUsuario.getUsuario_id(),
                "username", savedUsuario.getUsername(),
                "email", savedUsuario.getEmail() != null ? savedUsuario.getEmail() : "",
                "nombre", savedUsuario.getNombre() != null ? savedUsuario.getNombre() : "",
                "roles", roleNames
            ));

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            return construirRespuestaError(HttpStatus.BAD_REQUEST, e.getMessage());
        } catch (Exception e) {
            return construirRespuestaError(HttpStatus.INTERNAL_SERVER_ERROR, "Registration failed: " + e.getMessage());
        }
    }

    private ResponseEntity<Map<String, Object>> construirRespuestaError(HttpStatus status, String message) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("success", false);
        errorResponse.put("error", status.getReasonPhrase());
        errorResponse.put("message", message);
        errorResponse.put("status", status.value());
        return ResponseEntity.status(status).body(errorResponse);
    }

}
