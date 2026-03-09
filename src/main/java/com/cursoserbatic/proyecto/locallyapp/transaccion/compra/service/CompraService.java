package com.cursoserbatic.proyecto.locallyapp.transaccion.compra.service;

import com.cursoserbatic.proyecto.locallyapp.delivery.dto.RutaDTO;
import com.cursoserbatic.proyecto.locallyapp.delivery.dto.DeliveryDTO;
import com.cursoserbatic.proyecto.locallyapp.delivery.service.DeliveryRedisService;
import com.cursoserbatic.proyecto.locallyapp.delivery.service.RutasService;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.dto.CompraEntregaResumenDTO;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraItemEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.repository.CompraItemRepository;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.repository.CompraRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@Slf4j
public class CompraService implements CompraServiceInterface {

    @Autowired
    private CompraRepository repository;

    @Autowired
    private CompraItemRepository compraItemRepository;

    @Autowired
    private RutasService rutasService;

    @Autowired
    private DeliveryRedisService deliveryRedisService;

    @Override
    public CompraEntity crearCompra(CompraEntity compra) {
        return repository.save(compra);
    }

    @Override
    public CompraEntity actualizarCompra(Long id, CompraEntity compraActualizado) {
        return repository.findById(id).map(compra ->{
            compra.setEstado(compraActualizado.getEstado());
            compra.setDescripcion(compraActualizado.getDescripcion());
            compra.setFechaCompra(compraActualizado.getFechaCompra());
            compra.setFechaEntregaEsperada(compraActualizado.getFechaEntregaEsperada());
            compra.setFechaEntregaReal(compraActualizado.getFechaEntregaReal());
            compra.setPrecioTotal(compraActualizado.getPrecioTotal());
            compra.setDireccionEntrega(compraActualizado.getDireccionEntrega());
            return repository.save(compra);
        }).orElse(null);
    }

    @Override
    public void eliminarCompra(Long id) {
        repository.deleteById(id);
    }

    @Override
    public List<CompraEntity> listarCompras() {
        return repository.findAll();
    }

    @Override
    public List<CompraEntity> listarPorEstado(CompraEntity.EstadoCompra estado) {
        return repository.findByEstado(estado);
    }

    @Override
    public List<CompraEntity> listarPorCliente(Long clienteId) {
        return repository.findByCliente_ClienteId(clienteId);
    }

    @Override
    public Optional<CompraEntity> obtenerPorId(Long id) {
        return repository.findById(id);
    }

    public CompraEntity buscarComprasPorId(Long compraId) {
        CompraEntity compra;
        if (compraId != null) {
            compra = repository.findById(compraId).orElse(null);
        } else {
             compra = null;
        }
        return compra;
    }

    //UNUSED - método duplicado de obtenerPorId, no se usa en ninguna parte, considerar eliminar
    public CompraEntity findCompraById(Long compra_id) {
        return repository.findById(compra_id).orElse(null);
    }

    // Método wrapper simple usado en múltiples lugares del controlador
    public void guardar(CompraEntity compra) {
        repository.save(compra);
    }

    //USED_ONCE - método wrapper simple, considerar usar repository.deleteById directamente
    public void eliminar(Long id) {
        repository.deleteById(id);
    }

    /**
     * Construye un pequeño resumen de entrega para una compra concreta,
     * incluyendo tiendas implicadas, items aprobados y, si existe,
     * algunos datos de la ruta de reparto calculada.
     */
    public CompraEntregaResumenDTO construirResumenEntrega(Long compraId) {
        if (compraId == null) {
            throw new IllegalArgumentException("El identificador de la compra es obligatorio");
        }

        List<CompraItemEntity> items = compraItemRepository.findByCompra_CompraId(compraId);
        if (items == null || items.isEmpty()) {
            throw new IllegalArgumentException("No se encontraron líneas de compra para la compra " + compraId);
        }

        int totalItems = items.size();
        int itemsAprobados = (int) items.stream()
                .filter(i -> Boolean.TRUE.equals(i.getAprobado()))
                .count();

        Map<Long, List<CompraItemEntity>> itemsPorNegocio = items.stream()
                .filter(i -> i.getNegocio() != null && i.getNegocio().getNegocioId() != null)
                .collect(Collectors.groupingBy(i -> i.getNegocio().getNegocioId()));

        int totalTiendas = itemsPorNegocio.size();
        int tiendasCompletamenteAprobadas = (int) itemsPorNegocio.values().stream()
                .filter(lista -> lista.stream().allMatch(i -> Boolean.TRUE.equals(i.getAprobado())))
                .count();

        Double distanciaTotalKm = null;
        List<List<Double>> routeGeometry = null;

        try {
            Optional<RutaDTO> routeOpt = rutasService.obtenerUltimaRuta(compraId);
            if (routeOpt.isPresent() && routeOpt.get().getMetrics() != null) {
                RutaDTO.RutaMetrics metrics = routeOpt.get().getMetrics();
                distanciaTotalKm = metrics.getTotalDistanceMeters() > 0
                        ? metrics.getTotalDistanceMeters() / 1000.0
                        : null;
                routeGeometry = metrics.getRouteGeometry();
            }
        } catch (Exception e) {
            log.warn("No se pudo obtener la ruta de entrega para la compra {}: {}", compraId, e.getMessage());
        }

        return CompraEntregaResumenDTO.builder()
                .compraId(compraId)
                .totalTiendas(totalTiendas)
                .tiendasCompletamenteAprobadas(tiendasCompletamenteAprobadas)
                .totalItems(totalItems)
                .itemsAprobados(itemsAprobados)
                .distanciaTotalKm(distanciaTotalKm)
                .routeGeometry(routeGeometry)
                .build();
    }

    public boolean estanTodosLosItemsAprobados(Long compraId) {
        long pendingCount = compraItemRepository.countByCompra_CompraIdAndAprobadoFalse(compraId);
        List<CompraItemEntity> allItems = compraItemRepository.findByCompra_CompraId(compraId);
        long totalCount = allItems != null ? allItems.size() : 0;
        log.info("Compra {}: {} items pendientes de aprobación de {} totales", compraId, pendingCount, totalCount);
        return pendingCount == 0;
    }

    public void iniciarEntregaSiCompraLista(Long compraId) {
        log.info("🚚 [IniciarEntrega] Verificando si la compra {} está lista para iniciar entrega en Redis", compraId);
        
        if (!estanTodosLosItemsAprobados(compraId)) {
            log.info("🚚 [IniciarEntrega] Compra {} aún no tiene todos los items aprobados. No se iniciará la entrega todavía.", compraId);
            return;
        }
        
        log.info("🚚 [IniciarEntrega] ✓ Todos los items de la compra {} han sido aprobados. Procediendo a iniciar entrega...", compraId);
        
        Optional<CompraEntity> compraOpt = repository.findById(compraId);
        if (compraOpt.isEmpty()) {
            log.warn("Compra {} no encontrada al intentar iniciar entrega", compraId);
            return;
        }
        
        CompraEntity compra = compraOpt.get();
        log.info("Estado actual de compra {}: {}", compraId, compra.getEstado());
        
        // Update compra state to CONFIRMADA if all items are approved
        if (compra.getEstado() == CompraEntity.EstadoCompra.PENDIENTE) {
            compra.setEstado(CompraEntity.EstadoCompra.CONFIRMADA);
            repository.save(compra);
            log.info("Estado de compra {} actualizado a CONFIRMADA", compraId);
        }
        
        if (compra.getEstado() == CompraEntity.EstadoCompra.PENDIENTE ||
                compra.getEstado() == CompraEntity.EstadoCompra.CONFIRMADA) {
            try {
                log.info("🚛 [CompraService] Iniciando cálculo de ruta para compra {}", compraId);
                RutaDTO route = rutasService.calcularRutaOptima(compraId);
                String routeIdStr = route.getRouteId() != null ? route.getRouteId().toString() : null;
                log.info("🚛 [CompraService] Ruta calculada exitosamente para compra {}. RouteId: {}", compraId, routeIdStr);
                
                // Crear entrega en Redis para WebSocket
                try {
                    String deliveryId = routeIdStr != null ? routeIdStr : "delivery-" + compraId;
                    Long clienteId = compra.getCliente() != null ? compra.getCliente().getClienteId() : null;
                    
                    log.info("🚚 [CompraService] Preparando DeliveryDTO - deliveryId: {}, compraId: {}, clienteId: {}, routeId: {}", 
                            deliveryId, compraId, clienteId, routeIdStr);
                    
                    DeliveryDTO deliveryStatus = DeliveryDTO.builder()
                            .deliveryId(deliveryId)
                            .driverId(null) // Se puede asignar después
                            .compraId(compraId)
                            .clienteId(clienteId)
                            .route(route)
                            .build();
                    
                    log.info("🚚 [CompraService] Creando entrega en Redis para compra {} - deliveryId: {}, clienteId: {}, routeId: {}", 
                            compraId, deliveryId, clienteId, routeIdStr);
                    deliveryRedisService.iniciarEntrega(deliveryStatus);
                    log.info("🚚 [CompraService] ✓ Entrega creada exitosamente en Redis para compra {} - deliveryId: {}", 
                            compraId, deliveryId);
                } catch (Exception redisEx) {
                    log.error("🚚 [CompraService] ✗ Error al crear entrega en Redis para compra {}: {}", 
                            compraId, redisEx.getMessage(), redisEx);
                }
            } catch (Exception e) {
                log.error("Error al iniciar el proceso de entrega para compra {}", compraId, e);
                throw new RuntimeException("Error al iniciar el proceso de entrega", e);
            }
        } else {
            log.warn("Compra {} no puede iniciar entrega porque su estado es {} (debe ser PENDIENTE o CONFIRMADA)", 
                    compraId, compra.getEstado());
        }
    }
}

