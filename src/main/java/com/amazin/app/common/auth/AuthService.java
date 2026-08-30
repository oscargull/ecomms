package com.amazin.app.common.auth;

import com.amazin.app.common.auth.dto.LoginRequest;
import com.amazin.app.common.auth.dto.SignupRequest;
import com.amazin.app.user.model.AppUserDetails;
import com.amazin.app.common.auth.dto.JwtResponse;
import com.amazin.app.user.model.RoleEntity;
import com.amazin.app.user.model.UserEntity;
import com.amazin.app.user.repository.RoleRepository;
import com.amazin.app.user.repository.UserRepository;
import com.amazin.app.customer.service.CustomerService;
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
import com.amazin.app.admin.service.DashboardEventService;
import com.amazin.app.common.toast.ToastService;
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
    private final CustomerService customerService;
    private final DashboardEventService dashboardEventService;
    private final ToastService toastService;


    public ResponseEntity<?> authenticateUser (@RequestBody LoginRequest loginRequest){
        try {
            // validaciones
            if (loginRequest.getUsername() == null || loginRequest.getUsername().trim().isEmpty()) {
                return buildResponseError(HttpStatus.BAD_REQUEST, "Username is required");
            }
            if (loginRequest.getPassword() == null || loginRequest.getPassword().isEmpty()) {
                return buildResponseError(HttpStatus.BAD_REQUEST, "Password is required");
            }

            // autenticacion
            Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword())
            );

            SecurityContextHolder.getContext().setAuthentication(authentication);

            // generate token JWT
            String jwt = jwtUtils.generateTokenJwt(authentication);

            AppUserDetails userDetails = (AppUserDetails) authentication.getPrincipal();

            Set<String> roles = userDetails.getAuthorities().stream()
                    .map(GrantedAuthority::getAuthority)
                    .collect(Collectors.toSet());

            // Publish evento de inicio de sesión para el dashboard
            try {
                String userId = String.valueOf(userDetails.getUserId());
                dashboardEventService.userLoggedIn(userId, userDetails.getUsername(), "unknown");
            } catch (Exception e) {
                logger.warn("Failed to publish evento de login en dashboard", e);
            }

            return ResponseEntity.ok(new JwtResponse(jwt,
                        userDetails.getUsername(),
                        userDetails.getEmail(),
                        roles));

        } catch (BadCredentialsException bcex) {
            return buildResponseError(HttpStatus.UNAUTHORIZED, "Invalid username or password");
        } catch (UsernameNotFoundException ufex) {
            return buildResponseError(HttpStatus.UNAUTHORIZED, "User not found");
        } catch (Exception e) {
            return buildResponseError(HttpStatus.INTERNAL_SERVER_ERROR, "Authentication failed: " + e.getMessage());
        }
    }

    public ResponseEntity<?> registerUser(@Valid @RequestBody SignupRequest signupRequest) {
        try {
            // Validate input
            if (signupRequest.getUsername() == null || signupRequest.getUsername().trim().isEmpty()) {
                return buildResponseError(HttpStatus.BAD_REQUEST, "Username is required");
            }
            if (signupRequest.getPassword() == null || signupRequest.getPassword().isEmpty()) {
                return buildResponseError(HttpStatus.BAD_REQUEST, "Password is required");
            }
            if (signupRequest.getPassword().length() < 6) {
                return buildResponseError(HttpStatus.BAD_REQUEST, "Password must be at least 6 characters");
            }

            // Check if username already exists
            if (userRepository.findByUsername(signupRequest.getUsername()).isPresent()) {
                return buildResponseError(HttpStatus.BAD_REQUEST, "Username already exists");
            }

            // Create new user
            UserEntity user = new UserEntity();
            user.setUsername(signupRequest.getUsername());
            user.setPassword(passwordEncoder.encode(signupRequest.getPassword())); // Encode password
            user.setName(signupRequest.getName());
            user.setEmail(signupRequest.getEmail());

            // Set roles from signup request (default to USER if no roles provided)
            List<String> requestedRoles = signupRequest.getRoles();
            if (requestedRoles == null || requestedRoles.isEmpty()) {
                requestedRoles = java.util.Arrays.asList("USER");
            }

            // Find and add roles
            Set<RoleEntity> rolesToAdd = new HashSet<>();
            for (String roleName : requestedRoles) {
                RoleEntity role = roleRepository.findByName(roleName.toUpperCase())
                    .orElseThrow(() -> new RuntimeException("Role " + roleName + " not found. Available roles: ADMIN, USER, CUSTOMER, SELLER"));
                rolesToAdd.add(role);
            }
            user.setRoles(rolesToAdd);

            // Save user
            UserEntity savedUser = userRepository.save(user);

            // Automatically create Customer profile if user has CUSTOMER role
            boolean hasCustomerRole = savedUser.getRoles().stream()
                .anyMatch(role -> "CUSTOMER".equalsIgnoreCase(role.getName()));
            
            if (hasCustomerRole) {
                logger.info("Creating customer profile for user: {}", savedUser.getUsername());
                customerService.createCustomerFromUser(savedUser);
            }

            // Publish evento de registration para el dashboard
            try {
                String userId = String.valueOf(savedUser.getUser_id());
                dashboardEventService.userRegistered(userId, savedUser.getUsername());
            } catch (Exception e) {
                logger.warn("Failed to publish evento de registration en dashboard", e);
            }

            // Send toast de bienvenida al user
            try {
                toastService.success(
                    savedUser.getUsername(),
                    "¡Bienvenido a LocallyApp! Tu cuenta ha sido created successfully."
                );
            } catch (Exception e) {
                logger.warn("Failed to send toast de registration", e);
            }

            // Build roles list for response
            List<String> roleNames = savedUser.getRoles().stream()
                .map(RoleEntity::getName)
                .collect(Collectors.toList());

            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("message", "User registered successfully");
            response.put("user", Map.of(
                "id", savedUser.getUser_id(),
                "username", savedUser.getUsername(),
                "email", savedUser.getEmail() != null ? savedUser.getEmail() : "",
                "name", savedUser.getName() != null ? savedUser.getName() : "",
                "roles", roleNames
            ));

            return ResponseEntity.ok(response);

        } catch (RuntimeException e) {
            return buildResponseError(HttpStatus.BAD_REQUEST, e.getMessage());
        } catch (Exception e) {
            return buildResponseError(HttpStatus.INTERNAL_SERVER_ERROR, "Registration failed: " + e.getMessage());
        }
    }

    private ResponseEntity<Map<String, Object>> buildResponseError(HttpStatus status, String message) {
        Map<String, Object> errorResponse = new HashMap<>();
        errorResponse.put("success", false);
        errorResponse.put("error", status.getReasonPhrase());
        errorResponse.put("message", message);
        errorResponse.put("status", status.value());
        return ResponseEntity.status(status).body(errorResponse);
    }

}
