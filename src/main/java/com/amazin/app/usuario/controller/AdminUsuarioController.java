package com.amazin.app.user.controller;

import com.amazin.app.user.model.UserDTO;
import com.amazin.app.user.service.AdminUserService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/users")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
@RequiredArgsConstructor
@Slf4j
public class AdminUserController {

    private final AdminUserService adminUserService;

    @GetMapping
    public List<UserDTO> listUsers(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search
    ) {
        return adminUserService.listUsers(role, status, search);
    }

    @PostMapping
    public ResponseEntity<?> createUser(@Valid @RequestBody UserDTO dto) {
        try {
            UserDTO created = adminUserService.createUser(dto);
            return ResponseEntity.ok(created);
        } catch (IllegalArgumentException ex) {
            // Comment en español: devolvemos 400 cuando hay errores de validation de business.
            return ResponseEntity.badRequest().body(ex.getMessage());
        } catch (Exception e) {
            log.error("Error creando user admin", e);
            return ResponseEntity.internalServerError().body("No se pudo create el user");
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateUser(
            @PathVariable Integer id,
            @Valid @RequestBody UserDTO dto
    ) {
        try {
            UserDTO updated = adminUserService.updateUser(id, dto);
            return ResponseEntity.ok(updated);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        } catch (Exception e) {
            log.error("Error actualizando user id={}", id, e);
            return ResponseEntity.internalServerError().body("No se pudo update el user");
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Integer id) {
        try {
            adminUserService.deleteUser(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalStateException ex) {
            // Comment en español: devolvemos 409 cuando hay restricciones de integridad referencel.
            return ResponseEntity.status(HttpStatus.CONFLICT).body(ex.getMessage());
        } catch (Exception e) {
            log.error("Error eliminando user id={}", id, e);
            return ResponseEntity.internalServerError().body("No se pudo delete el user");
        }
    }
}

