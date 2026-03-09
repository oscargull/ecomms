package com.cursoserbatic.proyecto.locallyapp.negocio.service;

import com.cursoserbatic.proyecto.locallyapp.cliente.model.ClienteEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioClienteEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.NegocioClienteDTO;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.repository.NegocioClienteRepository;
import com.cursoserbatic.proyecto.locallyapp.negocio.repository.NegocioRepository;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraItemEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.repository.CompraItemRepository;
import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;

@Service
@Transactional
public class NegocioClientesService {

    private final NegocioRepository negocioRepository;
    private final CompraItemRepository compraItemRepository;
    private final NegocioClienteRepository negocioClienteRepository;

    public NegocioClientesService(
            NegocioRepository negocioRepository,
            CompraItemRepository compraItemRepository,
            NegocioClienteRepository negocioClienteRepository
    ) {
        this.negocioRepository = negocioRepository;
        this.compraItemRepository = compraItemRepository;
        this.negocioClienteRepository = negocioClienteRepository;
    }

    /**
     * Obtiene un resumen de clientes para un negocio concreto a partir de los
     * items de compra asociados a ese negocio.
     *
     * Nota: se agregan compras históricas, sin rango temporal de momento.
     */
    public List<NegocioClienteDTO> obtenerClientesPorNegocio(Long negocioId) {
        NegocioEntity negocio = negocioRepository.findById(negocioId)
                .orElseThrow(() -> new IllegalArgumentException("Negocio no encontrado: " + negocioId));

        List<CompraItemEntity> items = compraItemRepository.findByNegocio_NegocioId(negocioId);

        Map<Long, ClienteStats> statsPorCliente = new HashMap<>();

        for (CompraItemEntity item : items) {
            CompraEntity compra = item.getCompra();
            if (compra == null || compra.getCliente() == null) {
                continue;
            }
            ClienteEntity cliente = compra.getCliente();
            Long clienteId = cliente.getClienteId();

            ClienteStats stats = statsPorCliente.computeIfAbsent(clienteId, id -> new ClienteStats(cliente));
            // Incrementar contador de pedidos únicos por compra
            stats.comprasIds.add(compra.getCompraId());
            // Sumar total de la compra (incluye ya el delivery_cost)
            if (compra.getPrecioTotal() != null) {
                stats.totalGastado = stats.totalGastado.add(compra.getPrecioTotal());
            }
        }

        // Cargar info VIP en bloque para evitar muchas queries
        List<NegocioClienteEntity> relacionesVip = negocioClienteRepository.findByNegocio(negocio);
        Set<Long> clientesVip = relacionesVip.stream()
                .filter(rel -> Boolean.TRUE.equals(rel.getEsVip()) && rel.getCliente() != null)
                .map(rel -> rel.getCliente().getClienteId())
                .collect(Collectors.toSet());

        return statsPorCliente.values().stream()
                .map(stats -> {
                    NegocioClienteDTO dto = new NegocioClienteDTO();
                    dto.setClienteId(stats.cliente.getClienteId());
                    dto.setNombre(stats.cliente.getNombre());
                    dto.setApellidos(stats.cliente.getApellidos());
                    dto.setTelefono(stats.cliente.getTelefono());
                    dto.setTotalPedidos((long) stats.comprasIds.size());
                    dto.setTotalGastado(stats.totalGastado);
                    dto.setVip(clientesVip.contains(stats.cliente.getClienteId()));
                    return dto;
                })
                // Ordenar por dinero gastado descendente
                .sorted(Comparator.comparing(NegocioClienteDTO::getTotalGastado,
                        Comparator.nullsFirst(Comparator.reverseOrder())))
                .toList();
    }

    /**
     * Marca o desmarca a un cliente como VIP para un negocio concreto.
     */
    public void establecerVip(Long negocioId, Long clienteId, boolean vip) {
        NegocioEntity negocio = negocioRepository.findById(negocioId)
                .orElseThrow(() -> new IllegalArgumentException("Negocio no encontrado: " + negocioId));
        ClienteEntity cliente = new ClienteEntity();
        cliente.setClienteId(clienteId);

        Optional<NegocioClienteEntity> existingOpt = negocioClienteRepository.findByNegocioAndCliente(negocio, cliente);
        NegocioClienteEntity entity = existingOpt.orElseGet(() -> {
            NegocioClienteEntity nuevo = new NegocioClienteEntity();
            nuevo.setNegocio(negocio);
            nuevo.setCliente(cliente);
            return nuevo;
        });
        entity.setEsVip(vip);
        negocioClienteRepository.save(entity);
    }

    /**
     * Indica si un cliente es VIP para un negocio. Devuelve false si no hay relación.
     */
    public boolean esVip(Long negocioId, Long clienteId) {
        if (negocioId == null || clienteId == null) {
            return false;
        }
        NegocioEntity negocio = negocioRepository.findById(negocioId)
                .orElseThrow(() -> new IllegalArgumentException("Negocio no encontrado: " + negocioId));
        ClienteEntity cliente = new ClienteEntity();
        cliente.setClienteId(clienteId);
        return negocioClienteRepository.findByNegocioAndCliente(negocio, cliente)
                .map(NegocioClienteEntity::getEsVip)
                .orElse(Boolean.FALSE);
    }

    private static class ClienteStats {
        final ClienteEntity cliente;
        final Set<Long> comprasIds = new HashSet<>();
        BigDecimal totalGastado = BigDecimal.ZERO;

        ClienteStats(ClienteEntity cliente) {
            this.cliente = cliente;
        }
    }
}
