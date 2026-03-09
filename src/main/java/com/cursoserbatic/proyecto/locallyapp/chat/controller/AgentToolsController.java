package com.cursoserbatic.proyecto.locallyapp.chat.controller;

import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoDTO;
import com.cursoserbatic.proyecto.locallyapp.producto.service.ProductoService;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.service.CompraService;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.model.PedidoEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.pedido.service.PedidoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

// endpoints de herramientas para que el agente LangChain los llame
@RestController
@RequestMapping("/api/tools")
@CrossOrigin(origins = "*")
public class AgentToolsController {

    @Autowired
    private ProductoService productoService;

    @Autowired
    private CompraService compraService;

    @Autowired
    private PedidoService pedidoService;

    // busca productos por consulta, categoría o rango de precio
    // interfaz simple - no se necesita QuerySpecification
    @GetMapping(value = "/buscar-productos", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<List<ProductoDTO>> buscarProductos(
            @RequestParam(required = false) String query,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) Double maxPrice,
            @RequestParam(required = false) Integer limit
    ) {
        try {
            List<ProductoDTO> products;

            // manejar "*" como "obtener todos"
            if (query != null && "*".equals(query)) {
                products = productoService.obtenerProductosDesdeBase();
            } else if (query != null && !query.trim().isEmpty()) {
                // búsqueda simple de texto - filtrar por título
                products = productoService.obtenerProductosDesdeBase().stream()
                        .filter(p -> p.getTitulo() != null && 
                                p.getTitulo().toLowerCase().contains(query.toLowerCase()))
                        .collect(Collectors.toList());
            } else {
                // sin consulta - devolver todos
                products = productoService.obtenerProductosDesdeBase();
            }

            // aplicar filtro de categoría
            if (category != null && !category.trim().isEmpty()) {
                products = products.stream()
                        .filter(p -> p.getCategoria() != null && 
                                p.getCategoria().equalsIgnoreCase(category))
                        .collect(Collectors.toList());
            }

            // aplicar filtro de precio máximo
            if (maxPrice != null) {
                products = products.stream()
                        .filter(p -> p.getPrecio() != null && 
                                p.getPrecio().doubleValue() <= maxPrice)
                        .collect(Collectors.toList());
            }

            // aplicar límite
            if (limit != null && limit > 0) {
                products = products.stream()
                        .limit(limit)
                        .collect(Collectors.toList());
            }

            return ResponseEntity.ok(products);
        } catch (Exception e) {
            // devolver lista vacía en caso de error (según contrato de herramienta LangChain)
            return ResponseEntity.ok(List.of());
        }
    }

    // obtiene pedidos de usuario (compras) por ID de usuario
    // nota: userId debe ser clienteId en este sistema
    @GetMapping(value = "/obtener-pedidos-usuario", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<List<Map<String, Object>>> obtenerPedidosUsuario(
            @RequestParam String userId
    ) {
        try {
            Long clienteId = Long.parseLong(userId);
            List<CompraEntity> compras = compraService.listarPorCliente(clienteId);
            
            // convertir a formato de mapa simple para LangChain
            List<Map<String, Object>> orders = compras.stream()
                    .map(compra -> {
                        Map<String, Object> order = new HashMap<>();
                        order.put("id", compra.getCompraId());
                        order.put("pedidoId", compra.getCompraId()); // para compatibilidad
                        order.put("estado", compra.getEstado() != null ? compra.getEstado().name() : "PENDIENTE");
                        order.put("fecha", compra.getFechaCompra());
                        order.put("total", compra.getPrecioTotal());
                        order.put("descripcion", compra.getDescripcion());
                        return order;
                    })
                    .collect(Collectors.toList());
            
            return ResponseEntity.ok(orders);
        } catch (Exception e) {
            // devolver lista vacía en caso de error
            return ResponseEntity.ok(List.of());
        }
    }

    // obtiene estadísticas de negocio para un vendedor
    // nota: sellerId debe ser negocioId en este sistema
    @GetMapping(value = "/obtener-estadisticas-negocio", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<Map<String, Object>> obtenerEstadisticasNegocio(
            @RequestParam String sellerId
    ) {
        try {
            Long negocioId = Long.parseLong(sellerId);
            
            // obtener todos los pedidos para este negocio
            List<PedidoEntity> pedidos = pedidoService.listarPorNegocio(negocioId);
            
            // calcular estadísticas
            long totalPedidos = pedidos.size();
            double totalSales = pedidos.stream()
                    .filter(p -> p.getPrecioTotal() != null)
                    .mapToDouble(p -> p.getPrecioTotal().doubleValue())
                    .sum();
            
            double averageOrderValue = totalPedidos > 0 ? totalSales / totalPedidos : 0.0;
            
            // contar por estado
            long pedidosRecibidos = pedidos.stream()
                    .filter(p -> p.getEstado() != null && 
                            (p.getEstado().name().equals("RECIBIDO") || 
                             p.getEstado().name().equals("FINALIZADO")))
                    .count();
            
            Map<String, Object> stats = new HashMap<>();
            stats.put("totalSales", totalSales);
            stats.put("totalOrders", totalPedidos);
            stats.put("averageOrderValue", averageOrderValue);
            stats.put("completedOrders", pedidosRecibidos);
            stats.put("pendingOrders", totalPedidos - pedidosRecibidos);
            
            return ResponseEntity.ok(stats);
        } catch (Exception e) {
            // devolver estadísticas vacías en caso de error
            return ResponseEntity.ok(new HashMap<>());
        }
    }

    // obtiene información detallada sobre un producto específico por ID
    @GetMapping(value = "/obtener-detalles-producto", produces = MediaType.APPLICATION_JSON_VALUE)
    public ResponseEntity<ProductoDTO> obtenerDetallesProducto(
            @RequestParam Integer productId
    ) {
        try {
            return productoService.obtenerProductoPorId(productId.longValue())
                    .map(producto -> {
                        ProductoDTO dto = new ProductoDTO();
                        dto.setProductoId(producto.getProductoId());
                        dto.setTitulo(producto.getTitulo());
                        dto.setPrecio(producto.getPrecio());
                        dto.setDescripcion(producto.getDescripcion());
                        dto.setCategoria(producto.getCategoria());
                        dto.setUrlImagen(producto.getUrlImagen());
                        dto.setCodigo(producto.getCodigo());
                        dto.setMarca(producto.getMarca());
                        return dto;
                    })
                    .map(ResponseEntity::ok)
                    .orElse(ResponseEntity.ok(new ProductoDTO()));
        } catch (Exception e) {
            // devolver DTO vacío en caso de error
            return ResponseEntity.ok(new ProductoDTO());
        }
    }
}

