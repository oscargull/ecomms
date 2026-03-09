package com.cursoserbatic.proyecto.locallyapp.cliente.controller;

import com.cursoserbatic.proyecto.locallyapp.cliente.model.ClienteDTO;
import com.cursoserbatic.proyecto.locallyapp.cliente.model.ClienteEntity;
import com.cursoserbatic.proyecto.locallyapp.cliente.model.ClienteMapper;
import com.cursoserbatic.proyecto.locallyapp.cliente.service.ClienteService;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoMapper;
import com.cursoserbatic.proyecto.locallyapp.localizacion.dto.LocalizacionDTO;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoDTO;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoEntity;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/clientes")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
@RequiredArgsConstructor
public class ClienteController {

    private final ClienteService clienteService;
    private final ClienteMapper clienteMapper;
    private final ProductoMapper productoMapper;

    // obtiene el nombre de usuario del Authentication actual
    // reutilizado en múltiples métodos para evitar duplicación
    private String obtenerUsername(Authentication authentication) {
        Authentication auth = authentication != null ? authentication : SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            throw new IllegalStateException("Usuario no autenticado");
        }
        return auth.getName();
    }

    @PostMapping
    public ResponseEntity<?> guardarCliente(@Valid @RequestBody ClienteDTO clienteDTO) {
        try {
            ClienteDTO clienteGuardado = clienteService.guardarCliente(clienteDTO);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("cliente", clienteGuardado);
            response.put("mensaje", "Cliente guardado exitosamente");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error interno del servidor",
                    "mensaje", e.getMessage()
                ));
        }
    }

    @GetMapping
    public ResponseEntity<List<ClienteDTO>> listarTodosLosClientes() {
        List<ClienteDTO> clientes = clienteService.listarTodosLosClientes();
        return ResponseEntity.ok(clientes);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerCliente(@PathVariable Long id) {
        Optional<ClienteEntity> cliente = clienteService.obtenerPorId(id);
        if (cliente.isPresent()) {
            return ResponseEntity.ok(clienteMapper.toDTO(cliente.get()));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "mensaje", "Cliente no encontrado"
            ));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarCliente(@PathVariable Long id, @Valid @RequestBody ClienteDTO clienteDTO) {
        Optional<ClienteEntity> clienteExistente = clienteService.obtenerPorId(id);
        if (clienteExistente.isPresent()) {
            ClienteEntity clienteEntity = clienteMapper.toEntity(clienteDTO);
            ClienteEntity actualizado = clienteService.actualizarCliente(id, clienteEntity);
            return ResponseEntity.ok(clienteMapper.toDTO(actualizado));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "mensaje", "Cliente no encontrado"
            ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarCliente(@PathVariable Long id) {
        Optional<ClienteEntity> cliente = clienteService.obtenerPorId(id);
        if (cliente.isPresent()) {
            clienteService.eliminarCliente(id);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "mensaje", "Cliente eliminado exitosamente"
            ));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "mensaje", "Cliente no encontrado"
            ));
    }

    @PostMapping("/{id}/localizacion")
    public ResponseEntity<?> actualizarLocalizacionCliente(
            @PathVariable Long id,
            @Valid @RequestBody LocalizacionDTO localizacionDTO) {
        try {
            ClienteDTO updated = clienteService.actualizarLocalizacionCliente(id, localizacionDTO);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "cliente", updated,
                "mensaje", "Ubicación actualizada exitosamente"
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(Map.of(
                    "success", false,
                    "error", "Error de validación",
                    "mensaje", e.getMessage()
                ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error al actualizar ubicación",
                    "mensaje", e.getMessage()
                ));
        }
    }

    @GetMapping("/my-cliente")
    public ResponseEntity<?> getMyCliente(Authentication authentication) {
        try {
            String username = obtenerUsername(authentication);
            ClienteDTO cliente = clienteService.obtenerClientePorUsername(username);
            if (cliente != null) {
                return ResponseEntity.ok(cliente);
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "No se encontró un perfil de cliente para este usuario"));
            }
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al obtener cliente: " + e.getMessage()));
        }
    }

    // -------- Favoritos (wishlist) --------

    @GetMapping("/favoritos")
    public ResponseEntity<?> getFavoritos(Authentication authentication) {
        try {
            String username = obtenerUsername(authentication);
            List<ProductoEntity> favoritos = clienteService.obtenerFavoritosPorUsername(username);
            List<ProductoDTO> favoritosDTO = favoritos.stream()
                .map(productoMapper::toDTO)
                .collect(Collectors.toList());

            return ResponseEntity.ok(favoritosDTO);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al obtener favoritos: " + e.getMessage()));
        }
    }

    @PostMapping("/favoritos/{productoId}")
    public ResponseEntity<?> addProductoAFavoritos(@PathVariable Long productoId, Authentication authentication) {
        try {
            String username = obtenerUsername(authentication);
            clienteService.agregarProductoAFavoritos(username, productoId);
            return ResponseEntity.ok(Map.of("success", true, "mensaje", "Producto añadido a favoritos"));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al añadir a favoritos: " + e.getMessage()));
        }
    }

    @DeleteMapping("/favoritos/{productoId}")
    public ResponseEntity<?> removeProductoDeFavoritos(@PathVariable Long productoId, Authentication authentication) {
        try {
            String username = obtenerUsername(authentication);
            clienteService.eliminarProductoDeFavoritos(username, productoId);
            return ResponseEntity.ok(Map.of("success", true, "mensaje", "Producto eliminado de favoritos"));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al eliminar de favoritos: " + e.getMessage()));
        }
    }

    @GetMapping("/favoritos/{productoId}/exists")
    public ResponseEntity<?> isProductoFavorito(@PathVariable Long productoId, Authentication authentication) {
        try {
            String username = obtenerUsername(authentication);
            boolean favorito = clienteService.esProductoFavorito(username, productoId);
            return ResponseEntity.ok(Map.of("favorito", favorito));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al comprobar favorito: " + e.getMessage()));
        }
    }
}
