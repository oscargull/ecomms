package com.cursoserbatic.proyecto.locallyapp.negocio.controller;

import com.cursoserbatic.proyecto.locallyapp.localizacion.service.GeoService;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.NegocioDTO;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioMapper;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.NegocioPendienteDTO;
import com.cursoserbatic.proyecto.locallyapp.negocio.service.AdminNegocioService;
import com.cursoserbatic.proyecto.locallyapp.negocio.service.NegocioInventarioService;
import com.cursoserbatic.proyecto.locallyapp.negocio.service.NegocioProveedoresService;
import com.cursoserbatic.proyecto.locallyapp.negocio.service.NegocioService;
import com.cursoserbatic.proyecto.locallyapp.negocio.service.NegocioClientesService;
import com.cursoserbatic.proyecto.locallyapp.negocio.service.NegocioEstadisticasService;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.NegocioClienteDTO;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.NegocioStatsDTO;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoEntity;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoMapper;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoDTO;
import com.cursoserbatic.proyecto.locallyapp.producto.service.ProductoService;
import com.cursoserbatic.proyecto.locallyapp.producto.service.OpenFoodFactsService;

import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

import lombok.extern.slf4j.Slf4j;

@Slf4j
@RestController
@RequestMapping("/api/negocios")
@RequiredArgsConstructor
public class NegocioController {
    
    private final NegocioService negocioService;
    private final NegocioMapper negocioMapper;
    private final ProductoMapper productoMapper;
    private final NegocioProveedoresService negocioProveedoresService;
    private final NegocioInventarioService negocioInventarioService;
    private final GeoService geoService;
    private final NegocioClientesService negocioClientesService;
    private final NegocioEstadisticasService negocioEstadisticasService;
    private final ProductoService productoService;
    private final OpenFoodFactsService openFoodFactsService;
    private final AdminNegocioService adminNegocioService;

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    public List<NegocioDTO> listarNegocios(){
        return negocioService.listarNegocios().stream()
                .map(negocioMapper::toDTO)
                .collect(Collectors.toList());
    }

    @GetMapping("/pendientes")
    public ResponseEntity<List<NegocioPendienteDTO>> listarNegociosPendientes() {
        return ResponseEntity.ok(adminNegocioService.listarPendientes());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> obtenerNegocio(@PathVariable Long id) {
        Optional<NegocioEntity> negocio = negocioService.obtenerPorId(id);
        if (negocio.isPresent()) {
            // convertir a DTO para evitar problemas de referencias circulares
            NegocioDTO dto = negocioMapper.toDTO(negocio.get());
            return ResponseEntity.ok(dto);
        } else {
            return ResponseEntity.notFound().build();
        }
    }

    @GetMapping(value = "/cercanos", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<List<NegocioDTO>> obtenerNegociosCercanos(@RequestParam Double latitud,
                                                                @RequestParam Double longitud,
                                                                @RequestParam(defaultValue = "5") Double radioKm) {
        return ResponseEntity.ok(geoService.encontrarNegociosCercanos(latitud, longitud, radioKm));
    }

    @GetMapping(value = "/cercanos/cliente/{clienteId}", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<List<NegocioDTO>> obtenerNegociosCercaDeCliente(@PathVariable Long clienteId,
                                                                      @RequestParam(defaultValue = "5") Double radioKm) {
        log.info("GET /negocios/cercanos/cliente/{} - Buscando negocios cercanos para cliente {} con radio {} km", 
                 clienteId, clienteId, radioKm);
        try {
            List<NegocioDTO> negocios = geoService.encontrarNegociosCercaDeCliente(clienteId, radioKm);
            log.info("GET /negocios/cercanos/cliente/{} - Encontrados {} negocios cercanos", 
                     clienteId, negocios != null ? negocios.size() : 0);
            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(negocios);
        } catch (Exception e) {
            log.error("GET /negocios/cercanos/cliente/{} - Error al buscar negocios cercanos: {}", 
                      clienteId, e.getMessage(), e);
            throw e;
        }
    }

    @GetMapping("/{id}/inventario")
    public ResponseEntity<?> obtenerInventarioPorNegocio(@PathVariable Long id) {
        List<ProductoEntity> inventario = negocioInventarioService.obtenerInventarioPorNegocio(id);
        List<ProductoDTO> inventarioDTO = inventario.stream()
                .map(productoMapper::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(inventarioDTO);
    }

    /**
     * Devuelve un resumen de clientes que han comprado en este negocio
     * (histórico), con número de pedidos, total gastado y flag VIP.
     */
    @GetMapping("/{id}/clientes")
    public ResponseEntity<List<NegocioClienteDTO>> obtenerClientesPorNegocio(@PathVariable Long id) {
        List<NegocioClienteDTO> clientes = negocioClientesService.obtenerClientesPorNegocio(id);
        return ResponseEntity.ok(clientes);
    }

    /**
     * Marca o desmarca un cliente como VIP para este negocio.
     */
    @PostMapping("/{negocioId}/clientes/{clienteId}/vip")
    public ResponseEntity<?> setClienteVip(@PathVariable Long negocioId,
                                           @PathVariable Long clienteId,
                                           @RequestBody Map<String, Object> payload) {
        try {
            Object vipValue = payload.get("vip");
            boolean vip = vipValue != null && Boolean.parseBoolean(vipValue.toString());
            negocioClientesService.establecerVip(negocioId, clienteId, vip);
            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "vip", vip
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "Error al actualizar el estado VIP del cliente"));
        }
    }

    /**
     * Devuelve métricas básicas de ventas/pedidos/top productos del negocio.
     */
    @GetMapping("/{id}/estadisticas")
    public ResponseEntity<NegocioStatsDTO> obtenerEstadisticasNegocio(@PathVariable Long id) {
        NegocioStatsDTO stats = negocioEstadisticasService.obtenerEstadisticas(id);
        return ResponseEntity.ok(stats);
    }

    @GetMapping("/{id}/inventario/en-venta")
    public ResponseEntity<?> obtenerInventarioEnVentaPorNegocio(@PathVariable Long id) {
        List<ProductoEntity> productos = negocioInventarioService.obtenerInventarioEnVentaPorNegocio(id);
        List<ProductoDTO> productosDTO = productos.stream()
                .map(productoMapper::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(productosDTO);
    }

    @PostMapping("/{negocioId}/inventario/en-venta")
    public ResponseEntity<?> setProductosEnVenta(@PathVariable Long negocioId, @RequestBody Map<String, Object> request) {
        try {
            @SuppressWarnings("unchecked")
            List<Map<String, Object>> productos = (List<Map<String, Object>>) request.get("productos");
            if (productos == null || productos.isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of("error", "Lista de productos requerida"));
            }

            for (Map<String, Object> productoData : productos) {
                Long productoId = Long.parseLong(productoData.get("productoId").toString());
                java.math.BigDecimal precioVenta = null;
                if (productoData.get("precioVenta") != null) {
                    precioVenta = new java.math.BigDecimal(productoData.get("precioVenta").toString());
                }
                negocioInventarioService.setProductoEnVenta(negocioId, productoId, true, precioVenta);
            }

            return ResponseEntity.ok(Map.of("success", true, "message", "Productos añadidos a la venta exitosamente"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al actualizar productos en venta: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{negocioId}/inventario/en-venta/{productoId}")
    public ResponseEntity<?> eliminarProductoDeVenta(@PathVariable Long negocioId, @PathVariable Long productoId) {
        try {
            negocioInventarioService.setProductoEnVenta(negocioId, productoId, false, null);
            return ResponseEntity.ok(Map.of("success", true, "message", "Producto eliminado de la venta exitosamente"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al eliminar producto de la venta: " + e.getMessage()));
        }
    }

    @PostMapping("/{negocioId}/inventario/oferta/{productoId}")
    public ResponseEntity<?> setProductoEnOferta(@PathVariable Long negocioId,
                                                 @PathVariable Long productoId,
                                                 @RequestBody Map<String, Object> request) {
        try {
            boolean enOferta = request.get("enOferta") != null && Boolean.parseBoolean(request.get("enOferta").toString());
            java.math.BigDecimal precioRebajado = null;
            if (request.get("precioRebajado") != null) {
                precioRebajado = new java.math.BigDecimal(request.get("precioRebajado").toString());
            }
            negocioInventarioService.setProductoEnOferta(negocioId, productoId, enOferta, precioRebajado);
            return ResponseEntity.ok(Map.of("success", true, "message", "Estado de oferta actualizado correctamente"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al actualizar oferta: " + e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarNegocioAPI(@PathVariable Long id) {
        negocioService.eliminarNegocio(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{negocioId}/proveedores/{proveedorId}")
    public ResponseEntity<?> agregarProveedorANegocio(@PathVariable Long negocioId,
                                                   @PathVariable Long proveedorId) {
        try {
            negocioProveedoresService.agregarProveedorANegocio(negocioId, proveedorId);
            return ResponseEntity.ok(Map.of("success", true, "message", "Proveedor añadido al negocio exitosamente"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al añadir proveedor al negocio: " + e.getMessage()));
        }
    }

    /**
     * registra un POI de OpenStreetMap como negocio.
     * si el usuario está autenticado, lo vincula a ese usuario. de lo contrario, crea un negocio pendiente sin usuario.
     * el usuario se creará y vinculará cuando el admin apruebe el negocio.
     */
    @PostMapping("/register-negocio")
    public ResponseEntity<?> registrarPOI(@RequestBody Map<String, Object> poiData) {
        try {
            String username = obtenerUsername();

            NegocioEntity negocio = negocioService.crearNegocioDesdePOI(username, poiData);
            // convertir a DTO para evitar problemas de referencias circulares
            NegocioDTO dto = negocioMapper.toDTO(negocio);
            return ResponseEntity.status(HttpStatus.CREATED).body(dto);
        } catch (DataIntegrityViolationException e) {
            // maneja violaciones de restricciones de base de datos (ej., restricción única en nombre)
            String errorMessage = "Ya existe un negocio con ese nombre";
            if (e.getMessage() != null && e.getMessage().contains("nombre")) {
                errorMessage = "Ya existe un negocio con ese nombre";
            }
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", errorMessage));
        } catch (RuntimeException e) {
            // maneja nombre duplicado o errores de validación
            if (e.getMessage() != null && 
                (e.getMessage().contains("Ya existe un negocio") || 
                 e.getMessage().contains("nombre del negocio es requerido"))) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
            }
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al registrar POI: " + e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al registrar POI: " + e.getMessage()));
        }
    }

    /**
     * selecciona/asocia un negocio con el usuario actual
     */
    @PostMapping("/select")
    public ResponseEntity<?> seleccionarNegocio(@RequestBody Map<String, Object> request) {
        try {
            String username = obtenerUsername();
            if (username == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Usuario no autenticado"));
            }

            Long negocioId = Long.parseLong(request.get("negocio_id").toString());
            negocioService.asociarNegocioConUsuario(username, negocioId);
            return ResponseEntity.ok(Map.of("success", true, "message", "Negocio seleccionado exitosamente"));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al seleccionar negocio: " + e.getMessage()));
        }
    }

    /**
     * obtiene el negocio del usuario actual (si tiene uno asignado)
     */
    @GetMapping("/my-negocio")
    public ResponseEntity<?> obtenerMiNegocio() {
        try {
            String username = obtenerUsername();
            if (username == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Usuario no autenticado"));
            }

            Optional<NegocioEntity> negocio = negocioService.obtenerNegocioPorUsuario(username);
            if (negocio.isPresent()) {
                // convertir a DTO para evitar problemas de referencias circulares
                NegocioDTO dto = negocioMapper.toDTO(negocio.get());
                return ResponseEntity.ok(dto);
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "No se encontró un negocio asignado a este usuario"));
            }
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al obtener negocio: " + e.getMessage()));
        }
    }

    /**
     * Agrega un producto al inventario del negocio del usuario autenticado usando un código de barras.
     * Obtiene el producto desde OpenFoodFacts si no existe en la base de datos.
     */
    @PostMapping("/my-negocio/inventario/scan")
    public ResponseEntity<?> agregarProductoPorCodigoBarras(@RequestBody Map<String, Object> request) {
        try {
            String username = obtenerUsername();
            if (username == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Usuario no autenticado"));
            }

            // obtener el negocio del usuario autenticado
            Optional<NegocioEntity> negocioOpt = negocioService.obtenerNegocioPorUsuario(username);
            if (negocioOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "No se encontró un negocio asignado a este usuario"));
            }

            NegocioEntity negocio = negocioOpt.get();
            String barcode = request.get("barcode") != null ? request.get("barcode").toString() : null;
            
            if (barcode == null || barcode.trim().isEmpty()) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", "El código de barras es requerido"));
            }

            // Obtener el producto: primero de la BD local, luego de OpenFoodFacts
            ProductoDTO productoDTO;
            try {
                // Intentamos obtener el producto por código de barras de la BD local
                Optional<ProductoEntity> productoLocal = productoService.obtenerProductoPorCodigo(barcode);
                if (productoLocal.isPresent()) {
                    productoDTO = productoMapper.toDTO(productoLocal.get());
                } else {
                    // Si no existe localmente, buscamos en OpenFoodFacts
                    productoDTO = openFoodFactsService.obtenerDeOpenFoodFacts(barcode);
                }
            } catch (Exception e) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "Producto no encontrado (ni local ni OpenFoodFacts): " + e.getMessage()));
            }

            // Convertir DTO a Entity
            ProductoEntity productoEntity = productoMapper.toEntity(productoDTO);
            
            // Agregar el producto al inventario del negocio
            negocioInventarioService.agregarProductoANegocio(negocio.getNegocioId(), productoEntity);

            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Producto agregado al inventario exitosamente",
                "producto", productoDTO
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error al agregar producto por código de barras: {}", e.getMessage(), e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al agregar producto: " + e.getMessage()));
        }
    }

    /**
     * Actualiza datos básicos de configuración del negocio del usuario autenticado,
     * como horario o parámetros de entrega (radio y suplemento fuera de radio).
     */
    @PutMapping("/my-negocio/config")
    public ResponseEntity<?> actualizarConfiguracionMiNegocio(@RequestBody Map<String, Object> payload) {
        try {
            String username = obtenerUsername();
            if (username == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Usuario no autenticado"));
            }

            Optional<NegocioEntity> negocioOpt = negocioService.obtenerNegocioPorUsuario(username);
            if (negocioOpt.isEmpty()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "No se encontró un negocio asignado a este usuario"));
            }

            NegocioEntity negocio = negocioOpt.get();

            // Nota: parsing defensivo para evitar NumberFormatException con null/strings raras
            if (payload.containsKey("horario")) {
                Object horario = payload.get("horario");
                negocio.setHorario(horario != null ? horario.toString() : null);
            }

            if (payload.containsKey("delivery_radius_km")) {
                Object radius = payload.get("delivery_radius_km");
                if (radius == null || radius.toString().trim().isEmpty()) {
                    negocio.setDeliveryRadiusKm(null);
                } else {
                    try {
                        negocio.setDeliveryRadiusKm(new java.math.BigDecimal(radius.toString()));
                    } catch (NumberFormatException ex) {
                        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body(Map.of("error", "Valor inválido para delivery_radius_km"));
                    }
                }
            }

            if (payload.containsKey("delivery_extra_cost_outside_radius")) {
                Object extra = payload.get("delivery_extra_cost_outside_radius");
                if (extra == null || extra.toString().trim().isEmpty()) {
                    negocio.setDeliveryExtraCostOutsideRadius(java.math.BigDecimal.ZERO);
                } else {
                    try {
                        negocio.setDeliveryExtraCostOutsideRadius(new java.math.BigDecimal(extra.toString()));
                    } catch (NumberFormatException ex) {
                        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                            .body(Map.of("error", "Valor inválido para delivery_extra_cost_outside_radius"));
                    }
                }
            }

            NegocioEntity actualizado = negocioService.crearNegocio(negocio);
            NegocioDTO dto = negocioMapper.toDTO(actualizado);
            return ResponseEntity.ok(dto);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Error al actualizar configuración de negocio: " + e.getMessage()));
        }
    }

    // método helper para obtener el username del usuario autenticado
    private String obtenerUsername() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getName() != null && !"anonymousUser".equals(auth.getName())) {
            return auth.getName();
        }
        return null;
    }
}

