package com.cursoserbatic.proyecto.locallyapp.producto.controller;

import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoEntity;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoDTO;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoResultado;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoMapper;
import com.cursoserbatic.proyecto.locallyapp.producto.service.ProductoService;
import com.cursoserbatic.proyecto.locallyapp.producto.service.OpenFoodFactsService;
import com.cursoserbatic.proyecto.locallyapp.common.exception.ProductoDuplicadoException;
import com.cursoserbatic.proyecto.locallyapp.common.exception.ProductoNoEncontradoException;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;


// controlador de productos - API de OpenFoodFacts
@Slf4j
@RestController
@RequestMapping("/api/productos")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class ProductoController {

    @Autowired
    private ProductoService productoService;

    @Autowired
    private ProductoMapper productoMapper;

    @Autowired
    private OpenFoodFactsService openFoodFactsService;
    
    // Save 
    @PostMapping
    public ResponseEntity<?> guardarProducto(@Valid @RequestBody ProductoDTO productoDTO) {
        try {
            ProductoEntity productoEntityGuardado = productoService.guardarProducto(productoDTO);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("producto", productoMapper.toDTO(productoEntityGuardado));
            response.put("mensaje", "Producto guardado exitosamente");
            
            return ResponseEntity.ok(response);
            
        } catch (ProductoDuplicadoException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of(
                    "success", false,
                    "error", "Producto duplicado", 
                    "mensaje", e.getMessage()
                ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error interno del servidor",
                    "mensaje", e.getMessage()
                ));
        }
    }

   
    
    // obtener productos de la API de OpenFoodFacts por consulta de búsqueda
    @GetMapping("/openfoodfacts")
    public ResponseEntity<?> obtenerTodosDeOpenFoodFacts(
            @RequestParam(required = false, defaultValue = "") String search,
            @RequestParam(required = false, defaultValue = "20") int pageSize) {
        try {
            List<ProductoDTO> productos = openFoodFactsService.obtenerTodosDeOpenFoodFacts(search, pageSize);
            return ResponseEntity.ok(productos);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error al consultar OpenFoodFacts",
                    "mensaje", e.getMessage()
                ));
        }
    }

    // obtener producto de la API de OpenFoodFacts por código de barras
    @GetMapping("/openfoodfacts/{barcode}")
    public ResponseEntity<?> obtenerDeOpenFoodFacts(@PathVariable String barcode) {
        try {
            ProductoDTO producto = openFoodFactsService.obtenerDeOpenFoodFacts(barcode);
            return ResponseEntity.ok(producto);
        } catch (ProductoNoEncontradoException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "success", false,
                    "error", "Producto no encontrado",
                    "mensaje", e.getMessage()
                ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error al consultar OpenFoodFacts",
                    "mensaje", e.getMessage()
                ));
        }
    }
    
    // obtener productos por categoría de la API de OpenFoodFacts
    @GetMapping("/openfoodfacts/categoria/{categoria}")
    public ResponseEntity<?> obtenerPorCategoriaDeOpenFoodFacts(
            @PathVariable String categoria,
            @RequestParam(required = false, defaultValue = "20") int pageSize) {
        try {
            List<ProductoDTO> productos = openFoodFactsService.obtenerPorCategoriaDeOpenFoodFacts(categoria, pageSize);
            return ResponseEntity.ok(productos);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error al consultar OpenFoodFacts",
                    "mensaje", e.getMessage()
                ));
        }
    }
    
    // obtener categorías de la API de OpenFoodFacts
    @GetMapping("/openfoodfacts/categorias")
    public ResponseEntity<?> obtenerCategoriasDeOpenFoodFacts() {
        try {
            List<String> categorias = openFoodFactsService.obtenerCategoriasDeOpenFoodFacts();
            return ResponseEntity.ok(categorias);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error al consultar categorías de OpenFoodFacts",
                    "mensaje", e.getMessage()
                ));
        }
    }
    
    // obtener todos los productos activos de nuestra base de datos
    @GetMapping
    public ResponseEntity<List<ProductoDTO>> obtenerTodosProductos() {
        List<ProductoEntity> productoEntities = productoService.buscarEnBaseDeDatos();
        List<ProductoDTO> productosDTO = productoEntities.stream()
            .map(productoMapper::toDTO)
            .collect(Collectors.toList());
            
        return ResponseEntity.ok(productosDTO);
    }
    
   

   @GetMapping("/activos")
   public ResponseEntity<List<ProductoDTO>> getProductosActivos() {
    List<ProductoEntity> productoEntities = productoService.buscarEnBaseDeDatos();
    List<ProductoDTO> productosDTO = productoEntities.stream()
    .map(productoMapper::toDTO)
    .collect(Collectors.toList());
    return ResponseEntity.ok(productosDTO);
   }
    
    // obtener producto por codigo de nuestra base de datos
    @GetMapping("/{codigo}")
    public ResponseEntity<?> obtenerProducto(@PathVariable String codigo) {
        Optional<ProductoEntity> producto = productoService.obtenerProductoPorCodigo(codigo);
        
        if (producto.isPresent()) {
            return ResponseEntity.ok(productoMapper.toDTO(producto.get()));
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "success", false,
                    "error", "Producto no encontrado",
                    "mensaje", "El producto con código " + codigo + " no existe en la base de datos"
                ));
        }
    }

    @GetMapping("/{codigo}/tiendas")
    public ResponseEntity<?> getTiendasDisponiblesFromProducto(@PathVariable String codigo) {
        try {
            return ResponseEntity.ok(productoService.obtenerTiendasDisponiblesPorCodigo(codigo));
        } catch (ProductoNoEncontradoException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "success", false,
                    "error", "Producto no encontrado",
                    "mensaje", e.getMessage()
                ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error al obtener tiendas disponibles",
                    "mensaje", e.getMessage()
                ));
        }
    }
    
    // actualizar producto
    @PutMapping("/{codigo}")
    public ResponseEntity<?> actualizarProducto(
            @PathVariable String codigo, 
            @Valid @RequestBody ProductoDTO productoDTO) {
        
        try {
            // verificar que el producto existe
            if (!productoService.obtenerProductoPorCodigo(codigo).isPresent()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                        "success", false,
                        "error", "Producto no encontrado",
                        "mensaje", "No se puede actualizar un producto que no existe"
                    ));
            }
            
            // asegurar que el código en la ruta coincide con el DTO
            if (!codigo.equals(productoDTO.getCodigo())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of(
                        "success", false,
                        "error", "Código inconsistente",
                        "mensaje", "El código en la URL no coincide con el código del producto"
                    ));
            }
            
            ProductoEntity productoEntityActualizado = productoService.guardarProducto(productoDTO);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("producto", productoMapper.toDTO(productoEntityActualizado));
            response.put("mensaje", "Producto actualizado exitosamente");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error al actualizar producto",
                    "mensaje", e.getMessage()
                ));
        }
    }
    
    // eliminación suave de producto (establecer activo = false)
    @DeleteMapping("/{codigo}")
    public ResponseEntity<?> eliminarProducto(@PathVariable String codigo) {
        try {
            Optional<ProductoEntity> productoOpt = productoService.obtenerProductoPorCodigo(codigo);
            
            if (productoOpt.isPresent()) {
                ProductoEntity productoEntity = productoOpt.get();
                productoEntity.setActivo(false);
                // guardar la entidad actualizada
                productoService.guardarProducto(productoMapper.toDTO(productoEntity));
                
                return ResponseEntity.ok(Map.of(
                    "success", true,
                    "mensaje", "Producto eliminado exitosamente"
                ));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                        "success", false,
                        "error", "Producto no encontrado",
                        "mensaje", "El producto con código " + codigo + " no existe"
                    ));
            }
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error al eliminar producto",
                    "mensaje", e.getMessage()
                ));
        }
    }
    
    // mapToDTO eliminado - ahora se usa ProductoMapper.toDTO()

    /**
     * Búsqueda semántica de productos usando embeddings.
     * 
     * @param consulta Texto de búsqueda
     * @param limite Número máximo de resultados (default: 10)
     * @param umbral Umbral de similitud 0.0-1.0 (default: 0.7)
     * @return Lista de productos con scores de similitud
     */
    @GetMapping("/buscar-embedings")
    public ResponseEntity<?> buscarProductosSemanticamente(
            @RequestParam String consulta,
            @RequestParam(required = false, defaultValue = "10") Integer limite,
            @RequestParam(required = false, defaultValue = "0.7") Double umbral) {
        try {
            if (consulta == null || consulta.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of(
                        "success", false,
                        "error", "La consulta no puede estar vacía"
                    ));
            }

            List<ProductoResultado> resultados = productoService.buscarProductos(
                consulta.trim(), limite, umbral);
            log.info("Resultados encontrados: {}", resultados);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "resultados", resultados,
                "total", resultados.size()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error en búsqueda semántica",
                    "mensaje", e.getMessage()
                ));
        }
    }
}
