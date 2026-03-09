package com.cursoserbatic.proyecto.locallyapp.transaccion.compra.controller;

import com.cursoserbatic.proyecto.locallyapp.cliente.model.ClienteEntity;
import com.cursoserbatic.proyecto.locallyapp.cliente.repository.ClienteRepository;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.service.NegocioService;
import com.cursoserbatic.proyecto.locallyapp.negocio.repository.NegocioInventarioRepository;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoEntity;
import com.cursoserbatic.proyecto.locallyapp.producto.repository.ProductoRepository;
import com.cursoserbatic.proyecto.locallyapp.localizacion.model.LocalizacionEntity;
import com.cursoserbatic.proyecto.locallyapp.localizacion.service.GeoService;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.dto.CheckoutItemRequest;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.dto.CheckoutRequest;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.dto.CompraEntregaResumenDTO;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.dto.CompraItemApprovalRequest;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraItemDTO;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraItemEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraItemMapper;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.repository.CompraItemRepository;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.service.CompraService;
import com.cursoserbatic.proyecto.locallyapp.transaccion.factura.model.FacturaEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.factura.service.FacturaService;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioEntity;
import com.cursoserbatic.proyecto.locallyapp.usuario.repository.UserRepository;
import com.cursoserbatic.proyecto.locallyapp.negocio.service.NegocioClientesService;
import com.cursoserbatic.proyecto.locallyapp.common.toast.ToastService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import lombok.extern.slf4j.Slf4j;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/compras")
@Slf4j
public class CompraController {

    @Autowired
    private CompraService compraService;

    @Autowired
    private NegocioService negocioService;

    @Autowired
    private NegocioInventarioRepository negocioInventarioRepository;

    @Autowired
    private CompraItemRepository compraItemRepository;

    @Autowired
    private CompraItemMapper compraItemMapper;

    @Autowired
    private ProductoRepository productoRepository;

    @Autowired
    private ClienteRepository clienteRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GeoService geoService;

    @Autowired
    private NegocioClientesService negocioClientesService;

    @Autowired
    private FacturaService facturaService;

    @Autowired
    private ToastService toastService;

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    public List<CompraEntity> listarCompras() {
        return compraService.listarCompras();
    }

    @GetMapping("/{id}")
    public ResponseEntity<CompraEntity> obtenerCompra(@PathVariable Long id) {
        CompraEntity compra = compraService.buscarComprasPorId(id);
        return (compra != null) ? ResponseEntity.ok(compra) : ResponseEntity.notFound().build();
    }

    /**
     * Devuelve un pequeño resumen de la entrega para una compra concreta:
     * número de tiendas implicadas, cuántas han aprobado todos sus items,
     * número total de líneas y cuántas están aprobadas. Si existe una ruta
     * de reparto calculada, también incluye distancia total y geometría
     * simplificada para poder pintar un mapa en el frontend.
     */
    @GetMapping("/{id}/resumen-entrega")
    public ResponseEntity<?> obtenerResumenEntrega(@PathVariable Long id) {
        try {
            CompraEntregaResumenDTO resumen = compraService.construirResumenEntrega(id);
            return ResponseEntity.ok(resumen);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Error al obtener el resumen de entrega para la compra {}", id, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "No se pudo obtener el resumen de entrega de la compra"));
        }
    }

    /**
     * Devuelve las compras asociadas al cliente autenticado.
     * Útil para la vista "Mis Pedidos" del rol CLIENTE.
     */
    @GetMapping("/mis-compras")
    public ResponseEntity<?> obtenerMisCompras(Authentication authentication) {
        try {
            Authentication auth = authentication != null ? authentication : SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || auth.getName() == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Usuario no autenticado"));
            }

            UsuarioEntity usuario = userRepository.findByUsername(auth.getName())
                    .orElseThrow(() -> new IllegalStateException("Usuario no encontrado"));

            ClienteEntity cliente = clienteRepository.findByUsuario(usuario)
                    .orElseThrow(() -> new IllegalStateException("El usuario no tiene un perfil de cliente asociado"));

            List<CompraEntity> compras = compraService.listarPorCliente(cliente.getClienteId());

            // Se devuelve la entidad completa por simplicidad. Si se necesitara,
            // se podría crear un DTO específico para exponer sólo los campos de UI.
            return ResponseEntity.ok(compras);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "No se pudieron obtener las compras del cliente"));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminarCompraAPI(@PathVariable Long id) {
        compraService.eliminarCompra(id);
        return ResponseEntity.noContent().build();
    }

    // Obtener compra por ID
    @GetMapping("/search")
    public String buscarCompra(
            @RequestParam(required = false) Long compraId,
            Model model) {
        CompraEntity compra = compraService.buscarComprasPorId(compraId);
        model.addAttribute("compra", compra);
        model.addAttribute("compraId", compraId);
        return "search_pedido";
    }

    // Edit Compra
    @GetMapping("/compra/edit/{id}")
    public String editarCompra(@PathVariable Long id, Model model) {
        CompraEntity compra = compraService.buscarComprasPorId(id);
        if (compra != null) {
            model.addAttribute("compra", compra);
            return "edit_pedido";
        } else {
            model.addAttribute("message", "Compra not found.");
            return "search_pedido";
        }
    }

    // Update Compra
    @PostMapping("/compra/edit/{id}")
    public String actualizarCompra(@PathVariable Long id, @ModelAttribute CompraEntity updatedCompra, Model model) {
        CompraEntity compra = compraService.buscarComprasPorId(id);
        if (compra != null) {
            compra.setEstado(updatedCompra.getEstado());
            compra.setFechaCompra(updatedCompra.getFechaCompra());
            compra.setFechaEntregaEsperada(updatedCompra.getFechaEntregaEsperada());
            compra.setFechaEntregaReal(updatedCompra.getFechaEntregaReal());
            compra.setDescripcion(updatedCompra.getDescripcion());
            compra.setPrecioTotal(updatedCompra.getPrecioTotal());
            compra.setDireccionEntrega(updatedCompra.getDireccionEntrega());
            compraService.guardar(compra);
            model.addAttribute("message", "Compra updated successfully!");
        } else {
            model.addAttribute("message", "Compra not found.");
        }
        return "search_pedido";
    }

    // Delete Compra
    @GetMapping("/compra/delete/{id}")
    public String eliminarCompraVista(@PathVariable Long id, Model model) {
        CompraEntity compra = compraService.buscarComprasPorId(id);
        if (compra != null) {
            compraService.eliminar(id);
            model.addAttribute("message", "Compra deleted successfully.");
        } else {
            model.addAttribute("message", "Compra not found.");
        }
        return "search_pedido";
    }

    @GetMapping("/hacercompra/form")
    public ResponseEntity<Map<String, Object>> obtenerFormularioHacerCompra() {
        Map<String, Object> formData = new HashMap<>();
        formData.put("negocios", negocioService.listarNegocios());
        return ResponseEntity.ok(formData);
    }

    @PostMapping("/hacercompra")
    public ResponseEntity<CompraEntity> hacerCompra(@RequestBody CompraEntity compra) {
        CompraEntity nuevaCompra = compraService.crearCompra(compra);
        return ResponseEntity.ok(nuevaCompra);
    }

    @PostMapping("/checkout")
    @Transactional
    public ResponseEntity<?> checkout(@Valid @RequestBody CheckoutRequest request, Authentication authentication) {
        try {
            Authentication auth = authentication != null ? authentication : SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || auth.getName() == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "Usuario no autenticado"));
            }

            UsuarioEntity usuario = userRepository.findByUsername(auth.getName())
                    .orElseThrow(() -> new IllegalStateException("Usuario no encontrado"));

            ClienteEntity cliente = clienteRepository.findByUsuario(usuario)
                    .orElseThrow(() -> new IllegalStateException("El usuario no tiene un perfil de cliente asociado"));

            List<CheckoutItemRequest> itemRequests = request.getItems();
            if (itemRequests == null || itemRequests.isEmpty()) {
                throw new IllegalArgumentException("La compra debe incluir al menos un producto");
            }

            CompraEntity compra = new CompraEntity();
            compra.setCliente(cliente);
            compra.setEstado(CompraEntity.EstadoCompra.PENDIENTE);
            compra.setFechaCompra(LocalDateTime.now());
            compra.setDireccionEntrega(request.getDireccionEntrega());
            compra.setDescripcion(request.getNotas());
            compra.setMetodoPago(request.getMetodoPago());
            if (request.getContacto() != null) {
                compra.setContactoNombre(request.getContacto().getNombre());
                compra.setContactoEmail(request.getContacto().getEmail());
                compra.setContactoTelefono(request.getContacto().getTelefono());
            }

            BigDecimal total = BigDecimal.ZERO;
            BigDecimal deliveryCost = BigDecimal.ZERO;
            List<CompraItemEntity> items = new ArrayList<>();
            // Mapa para agrupar por negocio y evitar aplicar varias veces el mismo suplemento
            Map<Long, NegocioEntity> negociosPorId = new HashMap<>();

            for (CheckoutItemRequest itemRequest : itemRequests) {
                ProductoEntity producto = resolverProducto(itemRequest);
                Long negocioId = itemRequest.getNegocioId();
                if (negocioId == null) {
                    throw new IllegalArgumentException("Cada producto debe indicar la tienda donde se comprará");
                }

                NegocioEntity negocio = negocioService.obtenerPorId(negocioId)
                        .orElseThrow(() -> new IllegalArgumentException("Negocio no encontrado con id: " + negocioId));
                negociosPorId.putIfAbsent(negocioId, negocio);

                if (!negocioInventarioRepository.existsByNegocioAndProducto(negocio, producto)) {
                    throw new IllegalArgumentException(
                            String.format("El producto %s no está disponible en la tienda seleccionada", producto.getTitulo()));
                }

                Integer cantidad = itemRequest.getCantidad() != null ? itemRequest.getCantidad() : 1;
                BigDecimal unitPrice = itemRequest.getPrecioUnitario() != null
                        ? itemRequest.getPrecioUnitario()
                        : (producto.getPrecio() != null ? producto.getPrecio() : BigDecimal.ZERO);
                BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(cantidad));

                total = total.add(subtotal);

                CompraItemEntity item = new CompraItemEntity();
                item.setCompra(compra);
                item.setProducto(producto);
                item.setNegocio(negocio);
                item.setCantidad(cantidad);
                item.setPrecioUnitario(unitPrice);
                item.setPrecioSubtotal(subtotal);
                item.setAprobado(Boolean.FALSE);
                items.add(item);
            }

            // Calcular suplementos de entrega en función del radio configurado por cada negocio
            // y la localización del cliente.
            LocalizacionEntity localizacionCliente = cliente.getLocalizacion();
            if (localizacionCliente != null
                    && localizacionCliente.getLatitud() != null
                    && localizacionCliente.getLongitud() != null) {
                double latCliente = localizacionCliente.getLatitud().doubleValue();
                double lonCliente = localizacionCliente.getLongitud().doubleValue();

                for (NegocioEntity negocio : negociosPorId.values()) {
                    if (negocio == null || negocio.getLocalizacion() == null) {
                        continue;
                    }
                    if (negocio.getLocalizacion().getLatitud() == null
                            || negocio.getLocalizacion().getLongitud() == null) {
                        continue;
                    }

                    // Si no hay radio configurado, interpretamos que no hay límite explícito
                    // de precios y no aplicamos suplemento.
                    if (negocio.getDeliveryRadiusKm() == null
                            || negocio.getDeliveryRadiusKm().compareTo(BigDecimal.ZERO) <= 0) {
                        continue;
                    }

                    // Si el cliente es VIP para este negocio, no aplicamos suplemento
                    if (negocioClientesService.esVip(negocio.getNegocioId(), cliente.getClienteId())) {
                        continue;
                    }

                    double latNegocio = negocio.getLocalizacion().getLatitud().doubleValue();
                    double lonNegocio = negocio.getLocalizacion().getLongitud().doubleValue();

                    Double distanciaKm = geoService.calcularDistancia(
                            latNegocio,
                            lonNegocio,
                            latCliente,
                            lonCliente
                    );

                    if (distanciaKm != null
                            && BigDecimal.valueOf(distanciaKm).compareTo(negocio.getDeliveryRadiusKm()) > 0) {
                        BigDecimal extra = negocio.getDeliveryExtraCostOutsideRadius();
                        if (extra != null && extra.compareTo(BigDecimal.ZERO) > 0) {
                            deliveryCost = deliveryCost.add(extra);
                        }
                    }
                }
            }

            compra.setDeliveryCost(deliveryCost);
            compra.setPrecioTotal(total.add(deliveryCost));
            CompraEntity savedCompra = compraService.crearCompra(compra);
            items.forEach(item -> item.setCompra(savedCompra));
            List<CompraItemEntity> savedItems = compraItemRepository.saveAll(items);

            // Generar factura con el detalle económico congelado
            FacturaEntity factura = facturaService.generarFactura(savedCompra, savedItems, request);

            // Enviar toast de confirmación al cliente
            try {
                String username = usuario.getUsername();
                String message = String.format(
                    "¡Pedido confirmado! Código #%d. Te avisaremos cuando la tienda lo procese.",
                    savedCompra.getCompraId()
                );
                toastService.success(username, message);
            } catch (Exception e) {
                log.warn("Error al enviar toast de checkout", e);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("compraId", savedCompra.getCompraId());
            response.put("estado", savedCompra.getEstado());
            response.put("total", savedCompra.getPrecioTotal());
            response.put("deliveryCost", savedCompra.getDeliveryCost());
            response.put("facturaId", factura.getFacturaId());
            response.put("facturaNumero", factura.getNumero());
            response.put("items", items.stream()
                    .map(item -> Map.of(
                            "productoId", item.getProducto().getProductoId(),
                            "cantidad", item.getCantidad(),
                            "subtotal", item.getPrecioSubtotal(),
                            "negocioId", item.getNegocio().getNegocioId(),
                            "aprobado", item.getAprobado()))
                    .collect(Collectors.toList()));

            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "No se pudo completar la compra", "details", e.getMessage()));
        }
    }

    @GetMapping("/negocios/{negocioId}/items")
    public ResponseEntity<List<CompraItemDTO>> listarItemsPorNegocio(
            @PathVariable Long negocioId,
            @RequestParam(name = "soloPendientes", defaultValue = "true") boolean soloPendientes) {
        List<CompraItemEntity> items = soloPendientes
                ? compraItemRepository.findByNegocio_NegocioIdAndAprobadoFalse(negocioId)
                : compraItemRepository.findByNegocio_NegocioId(negocioId);
        List<CompraItemDTO> dtoList = items.stream()
                .map(compraItemMapper::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtoList);
    }

    @PostMapping("/items/{itemId}/aprobar")
    public ResponseEntity<?> actualizarAprobacionItem(@PathVariable Long itemId, @RequestBody(required = false) CompraItemApprovalRequest request) {
        log.info("📦 [Aprobación] Aprobación de item {} solicitada. Request: {}", itemId, request);
        
        CompraItemEntity item = compraItemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Item no encontrado"));

        boolean aprobado = request == null || request.getAprobado() == null ? true : request.getAprobado();
        item.setAprobado(aprobado);
        compraItemRepository.save(item);
        log.info("📦 [Aprobación] Item {} {} por tienda", itemId, aprobado ? "aprobado" : "rechazado");

        CompraEntity compra = item.getCompra();
        if (compra == null) {
            log.warn("📦 [Aprobación] Item {} no tiene compra asociada", itemId);
            return ResponseEntity.ok(compraItemMapper.toDTO(item));
        }
        
        log.info("📦 [Aprobación] Item {} pertenece a compra {} (estado actual: {})", 
                itemId, compra.getCompraId(), compra.getEstado());
        
        if (!aprobado && compra.getEstado() != CompraEntity.EstadoCompra.PENDIENTE) {
            compra.setEstado(CompraEntity.EstadoCompra.PENDIENTE);
            compraService.guardar(compra);
            log.info("📦 [Aprobación] Estado de compra {} revertido a PENDIENTE debido a rechazo de item", compra.getCompraId());
        }

        if (aprobado) {
            log.info("📦 [Aprobación] Item {} aprobado. Verificando si compra {} está lista para iniciar entrega en Redis...", 
                    itemId, compra.getCompraId());
            compraService.iniciarEntregaSiCompraLista(compra.getCompraId());
            log.info("📦 [Aprobación] Verificación de entrega completada para compra {}", compra.getCompraId());
        }

        return ResponseEntity.ok(compraItemMapper.toDTO(item));
    }

    /*@PostMapping("/{id}/delete")
    public String eliminarCompra(@PathVariable Long id, Model model){
        compraService.eliminarCompra(id);
        List<CompraEntity> compras = compraService.listarCompras();
        model.addAttribute("compras", compras);
        return "listado_pedidos";
    }*/

    @SuppressWarnings({"null", "ConstantConditions"})
    private ProductoEntity resolverProducto(CheckoutItemRequest itemRequest) {
        if (itemRequest.getProductoId() != null) {
            Long productoId = itemRequest.getProductoId();
            return productoRepository.findById(Objects.requireNonNull(productoId))
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Producto no encontrado con id: " + productoId));
        }

        if (itemRequest.getCodigo() != null && !itemRequest.getCodigo().isBlank()) {
            Optional<ProductoEntity> existing = productoRepository.findByCodigo(itemRequest.getCodigo());
            if (existing.isPresent()) {
                return existing.orElseThrow();
            }
        }
        //TODO IMPORTANTE aqui me quedé
        ProductoEntity nuevoProducto = productoRepository.save(construirProductoDesdeRequest(itemRequest));
        return nuevoProducto;
    }

    private ProductoEntity construirProductoDesdeRequest(CheckoutItemRequest itemRequest) {
        ProductoEntity producto = new ProductoEntity();
        producto.setTitulo(itemRequest.getTitulo());
        producto.setPrecio(itemRequest.getPrecioUnitario());
        producto.setDescripcion(itemRequest.getDescripcion());
        producto.setCategoria(itemRequest.getCategoria());
        producto.setUrlImagen(itemRequest.getUrlImagen());
        producto.setMarca(itemRequest.getMarca());
        producto.setCodigo(itemRequest.getCodigo());
        //producto.setCantidad(itemRequest.getCantidad().toString());
        return producto;
    }

   /* private String generateProductoCodigo(CheckoutItemRequest itemRequest) {
        if (itemRequest.getCodigo() != null && !itemRequest.getCodigo().isBlank()) {
            return itemRequest.getCodigo();
        }
        return "CHK-" + UUID.randomUUID();
    }*/
}

