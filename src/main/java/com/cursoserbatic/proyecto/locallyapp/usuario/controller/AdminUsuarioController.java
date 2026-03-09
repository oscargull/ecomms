package com.cursoserbatic.proyecto.locallyapp.usuario.controller;

import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioDTO;
import com.cursoserbatic.proyecto.locallyapp.usuario.service.AdminUsuarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/usuarios")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
@RequiredArgsConstructor
@Slf4j
public class AdminUsuarioController {

    private final AdminUsuarioService adminUsuarioService;

    @GetMapping
    public List<UsuarioDTO> listarUsuarios(
            @RequestParam(required = false) String role,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String search
    ) {
        return adminUsuarioService.listarUsuarios(role, status, search);
    }

    @PostMapping
    public ResponseEntity<?> crearUsuario(@Valid @RequestBody UsuarioDTO dto) {
        try {
            UsuarioDTO creado = adminUsuarioService.crearUsuario(dto);
            return ResponseEntity.ok(creado);
        } catch (IllegalArgumentException ex) {
            // Comentario en español: devolvemos 400 cuando hay errores de validación de negocio.
            return ResponseEntity.badRequest().body(ex.getMessage());
        } catch (Exception e) {
            log.error("Error creando usuario admin", e);
            return ResponseEntity.internalServerError().body("No se pudo crear el usuario");
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarUsuario(
            @PathVariable Integer id,
            @Valid @RequestBody UsuarioDTO dto
    ) {
        try {
            UsuarioDTO actualizado = adminUsuarioService.actualizarUsuario(id, dto);
            return ResponseEntity.ok(actualizado);
        } catch (IllegalArgumentException ex) {
            return ResponseEntity.badRequest().body(ex.getMessage());
        } catch (Exception e) {
            log.error("Error actualizando usuario id={}", id, e);
            return ResponseEntity.internalServerError().body("No se pudo actualizar el usuario");
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarUsuario(@PathVariable Integer id) {
        try {
            adminUsuarioService.eliminarUsuario(id);
            return ResponseEntity.noContent().build();
        } catch (IllegalStateException ex) {
            // Comentario en español: devolvemos 409 cuando hay restricciones de integridad referencial.
            return ResponseEntity.status(HttpStatus.CONFLICT).body(ex.getMessage());
        } catch (Exception e) {
            log.error("Error eliminando usuario id={}", id, e);
            return ResponseEntity.internalServerError().body("No se pudo eliminar el usuario");
        }
    }
}

