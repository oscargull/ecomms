package com.cursoserbatic.proyecto.locallyapp.proveedor.controller;

import com.cursoserbatic.proyecto.locallyapp.proveedor.model.ProveedorEntity;
import com.cursoserbatic.proyecto.locallyapp.proveedor.model.ProveedorDTO;
import com.cursoserbatic.proyecto.locallyapp.proveedor.model.ProveedorMapper;
import com.cursoserbatic.proyecto.locallyapp.proveedor.service.ProveedorService;
import com.cursoserbatic.proyecto.locallyapp.negocio.service.NegocioProveedoresService;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoDTO;
import com.cursoserbatic.proyecto.locallyapp.producto.service.OpenFoodFactsService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import lombok.extern.slf4j.Slf4j;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@Slf4j
@RestController
@RequestMapping("/api/proveedores")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class ProveedorController {

    @Autowired
    private ProveedorService proveedorService;

    @Autowired
    private ProveedorMapper proveedorMapper;

    @Autowired
    private OpenFoodFactsService openFoodFactsService;

    @Autowired
    private NegocioProveedoresService negocioProveedoresService;

    @PostMapping
    public ResponseEntity<?> guardarProveedor(@Valid @RequestBody ProveedorDTO proveedorDTO) {
        try {
            ProveedorDTO proveedorGuardado = proveedorService.guardarProveedor(proveedorDTO);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("proveedor", proveedorGuardado);
            response.put("mensaje", "Proveedor guardado exitosamente");
            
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
    public ResponseEntity<List<ProveedorDTO>> listarProveedores() {
        List<ProveedorEntity> proveedores = proveedorService.listarProveedores();
        log.info("Proveedores: {}", proveedores);
        List<ProveedorDTO> proveedoresDTO = proveedores.stream()
            .map(proveedorMapper::toDTO)
            .collect(Collectors.toList());
        return ResponseEntity.ok(proveedoresDTO);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerProveedor(@PathVariable Long id) {
        Optional<ProveedorEntity> proveedor = proveedorService.obtenerPorId(id);
        if (proveedor.isPresent()) {
            return ResponseEntity.ok(proveedorMapper.toDTO(proveedor.get()));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "mensaje", "Proveedor no encontrado"
            ));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> actualizarProveedor(@PathVariable Long id, @Valid @RequestBody ProveedorDTO proveedorDTO) {
        Optional<ProveedorEntity> proveedorExistente = proveedorService.obtenerPorId(id);
        if (proveedorExistente.isPresent()) {
            ProveedorEntity proveedorEntity = proveedorMapper.toEntity(proveedorDTO);
            ProveedorEntity actualizado = proveedorService.actualizarProveedor(id, proveedorEntity);
            return ResponseEntity.ok(proveedorMapper.toDTO(actualizado));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "mensaje", "Proveedor no encontrado"
            ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> eliminarProveedor(@PathVariable Long id) {
        Optional<ProveedorEntity> proveedor = proveedorService.obtenerPorId(id);
        if (proveedor.isPresent()) {
            proveedorService.eliminarProveedor(id);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "mensaje", "Proveedor eliminado exitosamente"
            ));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "mensaje", "Proveedor no encontrado"
            ));
    }

    @GetMapping("/ciudad/{ciudad}")
    public ResponseEntity<List<ProveedorDTO>> listarPorCiudad(@PathVariable String ciudad) {
        List<ProveedorEntity> proveedores = proveedorService.listarPorCiudad(ciudad);
        List<ProveedorDTO> proveedoresDTO = proveedores.stream()
            .map(proveedorMapper::toDTO)
            .collect(Collectors.toList());
        return ResponseEntity.ok(proveedoresDTO);
    }

    @GetMapping("/negocio/{negocioId}")
    public ResponseEntity<List<ProveedorDTO>> listarPorNegocio(@PathVariable Long negocioId) {
        List<ProveedorEntity> proveedores = negocioProveedoresService.obtenerProveedoresPorNegocio(negocioId);
        List<ProveedorDTO> proveedoresDTO = proveedores.stream()
            .map(proveedorMapper::toDTO)
            .collect(Collectors.toList());
        return ResponseEntity.ok(proveedoresDTO);
    }

    /**
     * Get provider catalog from OpenFoodFacts based on provider tipo
     */
    @GetMapping("/{id}/catalogo")
    public ResponseEntity<?> obtenerCatalogo(@PathVariable Long id,
                                              @RequestParam(required = false, defaultValue = "50") int pageSize) {
        try {
            Optional<ProveedorEntity> proveedorOpt = proveedorService.obtenerPorId(id);
            if (proveedorOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                        "success", false,
                        "mensaje", "Proveedor no encontrado"
                    ));
            }

            ProveedorEntity proveedor = proveedorOpt.get();
            String categoriaOpenFoodFacts = mapTipoToOpenFoodFactsCategory(proveedor.getTipo());
            
            List<ProductoDTO> productos = openFoodFactsService.obtenerPorCategoriaDeOpenFoodFacts(categoriaOpenFoodFacts, pageSize);
            
            return ResponseEntity.ok(Map.of(
                "success", true,
                "proveedor", proveedorMapper.toDTO(proveedor),
                "productos", productos
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error al obtener catálogo",
                    "mensaje", e.getMessage()
                ));
        }
    }

    /**
     * Map proveedor tipo to OpenFoodFacts category tags
     */
    private String mapTipoToOpenFoodFactsCategory(ProveedorEntity.TipoProveedor tipo) {
        return switch (tipo) {
            case alimentacion -> "food";
            case bebidas -> "beverages";
            case limpieza -> "cleaning-products";
            case farmacia -> "pharmaceuticals";
            case perfumeria -> "personal-care";
            case electronica -> "electronics";
            case hogar -> "home";
            case jardin -> "garden";
            case ropa -> "clothing";
            case juguetes -> "toys";
            case otros -> "food"; // Default to food for "otros"
        };
    }
}

