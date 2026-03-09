package com.cursoserbatic.proyecto.locallyapp.negocio.service;

import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioInventarioEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.repository.NegocioInventarioRepository;
import com.cursoserbatic.proyecto.locallyapp.negocio.repository.NegocioRepository;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoEntity;
import com.cursoserbatic.proyecto.locallyapp.producto.service.ProductoService;
import com.cursoserbatic.proyecto.locallyapp.producto.repository.ProductoRepository;

import java.util.List;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NegocioInventarioService {

    private static final Logger logger = LoggerFactory.getLogger(NegocioInventarioService.class);

    private final NegocioRepository negocioRepository;
    private final ProductoRepository productoRepository;
    private final NegocioInventarioRepository negocioInventarioRepository;
    private final ProductoService productoService;

    public NegocioInventarioService(NegocioRepository negocioRepository,
                                    ProductoRepository productoRepository,
                                    NegocioInventarioRepository negocioInventarioRepository,
                                    ProductoService productoService) {
        this.negocioRepository = negocioRepository;
        this.productoRepository = productoRepository;
        this.negocioInventarioRepository = negocioInventarioRepository;
        this.productoService = productoService;
    }

    public List<ProductoEntity> obtenerInventarioPorNegocio(Long negocioId) {
        NegocioEntity negocio = obtenerNegocio(negocioId);
        return negocioInventarioRepository.findByNegocio(negocio).stream()
                .map(NegocioInventarioEntity::getProducto)
                .collect(Collectors.toList());
    }

    public List<ProductoEntity> obtenerInventarioEnVentaPorNegocio(Long negocioId) {
        NegocioEntity negocio = obtenerNegocio(negocioId);
        return negocioInventarioRepository.findByNegocioAndEnVentaTrue(negocio).stream()
                .map(NegocioInventarioEntity::getProducto)
                .collect(Collectors.toList());
    }

    @Transactional
    public void agregarProductoANegocio(Long negocioId, ProductoEntity productoEntityFromDto) {
        NegocioEntity negocio = obtenerNegocio(negocioId);

        // verificar o crear producto por código (barcode)
        if (productoEntityFromDto.getCodigo() == null || productoEntityFromDto.getCodigo().isBlank()) {
            throw new IllegalArgumentException("El código del producto es requerido");
        }

        ProductoEntity productoEntity = productoRepository.findByCodigo(productoEntityFromDto.getCodigo())
                .orElseGet(() -> productoRepository.save(productoEntityFromDto));

        NegocioInventarioEntity inventario = obtenerOCrearInventario(negocio, productoEntity);
        inventario.setCantidad(inventario.getCantidad() + 1);
        negocioInventarioRepository.save(inventario);
    }

    @Transactional
    public void eliminarProductoDeNegocio(Long negocioId, Long productoId) {
        NegocioEntity negocio = obtenerNegocio(negocioId);
        ProductoEntity productoEntity = productoRepository.findById(productoId)
                .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado"));

        NegocioInventarioEntity inventario = negocioInventarioRepository.findByNegocioAndProducto(negocio, productoEntity);
        if (inventario != null) {
            if (inventario.getCantidad() > 1) {
                inventario.setCantidad(inventario.getCantidad() - 1);
                negocioInventarioRepository.save(inventario);
            } else {
                negocioInventarioRepository.deleteByNegocioAndProducto(negocio, productoEntity);
            }
        }

        // eliminar producto solo si ningún negocio lo tiene en inventario
        long remaining = negocioInventarioRepository.countByProducto(productoEntity);
        if (remaining == 0) {
            productoRepository.deleteById(productoId);
        }
    }

    @Transactional
    public void actualizarCantidadProducto(Long negocioId, Long productoId, Integer cantidad) {
        NegocioEntity negocio = obtenerNegocio(negocioId);
        ProductoEntity productoEntity = productoRepository.findById(productoId)
                .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado"));

        NegocioInventarioEntity inventario = obtenerOCrearInventario(negocio, productoEntity);
        inventario.setCantidad(cantidad);
        negocioInventarioRepository.save(inventario);
    }

    @Transactional
    public void setProductosEnVenta(Long negocioId, List<Long> productoIds, java.math.BigDecimal precioVenta) {
        NegocioEntity negocio = obtenerNegocio(negocioId);

        for (Long productoId : productoIds) {
            ProductoEntity productoEntity = productoRepository.findById(productoId)
                    .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado: " + productoId));

            NegocioInventarioEntity inventario = obtenerOCrearInventario(negocio, productoEntity);
            inventario.setEnVenta(true);
            if (precioVenta != null) {
                inventario.setPrecioVenta(precioVenta);
            }
            negocioInventarioRepository.save(inventario);
        }
    }

    @Transactional
    public void setProductoEnVenta(Long negocioId, Long productoId, boolean enVenta, java.math.BigDecimal precioVenta) {
        NegocioEntity negocio = obtenerNegocio(negocioId);
        ProductoEntity productoEntity = productoRepository.findById(productoId)
                .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado"));

        NegocioInventarioEntity inventario = obtenerOCrearInventario(negocio, productoEntity);
        inventario.setEnVenta(enVenta);
        if (precioVenta != null) {
            inventario.setPrecioVenta(precioVenta);
        }

        if (enVenta) {
            productoService.ensureEmbeddingForActivation(productoEntity);
        } else {
            logger.debug("Producto {} removido de venta para negocio {}", productoId, negocioId);
        }
        negocioInventarioRepository.save(inventario);
    }

    @Transactional
    public void setProductoEnOferta(Long negocioId, Long productoId, boolean enOferta, java.math.BigDecimal precioRebajado) {
        NegocioEntity negocio = obtenerNegocio(negocioId);
        ProductoEntity productoEntity = productoRepository.findById(productoId)
                .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado"));

        NegocioInventarioEntity inventario = obtenerOCrearInventario(negocio, productoEntity);
        inventario.setEnOferta(enOferta);
        if (enOferta) {
            if (precioRebajado == null) {
                throw new IllegalArgumentException("precioRebajado es requerido cuando el producto está en oferta");
            }
            inventario.setPrecioRebajado(precioRebajado);
        } else {
            inventario.setPrecioRebajado(null);
        }

        negocioInventarioRepository.save(inventario);
    }

    // método helper para obtener negocio por ID
    private NegocioEntity obtenerNegocio(Long negocioId) {
        return negocioRepository.findById(negocioId)
                .orElseThrow(() -> new IllegalArgumentException("Negocio no encontrado"));
    }

    // método helper para obtener o crear inventario
    private NegocioInventarioEntity obtenerOCrearInventario(NegocioEntity negocio, ProductoEntity producto) {
        NegocioInventarioEntity inventario = negocioInventarioRepository.findByNegocioAndProducto(negocio, producto);
        if (inventario == null) {
            inventario = new NegocioInventarioEntity();
            inventario.setNegocio(negocio);
            inventario.setProducto(producto);
            inventario.setCantidad(0);
        }
        return inventario;
    }
}

