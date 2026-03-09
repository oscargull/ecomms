package com.cursoserbatic.proyecto.locallyapp.transaccion.factura.service;

import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.dto.CheckoutRequest;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraItemEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.factura.model.FacturaEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.factura.model.FacturaLineaEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.factura.repository.FacturaLineaRepository;
import com.cursoserbatic.proyecto.locallyapp.transaccion.factura.repository.FacturaRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class FacturaService {

    private final FacturaRepository facturaRepository;
    private final FacturaLineaRepository facturaLineaRepository;

    /**
     * Genera una factura y sus líneas a partir de una compra confirmada.
     * Se invoca justo después de persistir la compra y sus items para
     * asegurar que la información económica queda congelada en la factura.
     */
    @Transactional
    public FacturaEntity generarFactura(CompraEntity compra,
                                        List<CompraItemEntity> items,
                                        CheckoutRequest request) {
        if (compra == null) {
            throw new IllegalArgumentException("No se puede generar la factura sin una compra válida");
        }
        log.debug("Generando factura para compra {}", compra.getCompraId());

        FacturaEntity factura = new FacturaEntity();
        factura.setCompra(compra);
        factura.setNumero(construirNumeroFactura(compra.getCompraId()));
        factura.setFechaEmision(LocalDateTime.now());
        factura.setMetodoPago(compra.getMetodoPago());
        factura.setSubtotal(calcularSubtotal(items));
        factura.setDeliveryCost(compra.getDeliveryCost());
        factura.setTotal(compra.getPrecioTotal());
        factura.setDireccionFacturacion(compra.getDireccionEntrega());
        factura.setNotas(request.getNotas());
        factura.setContactoNombre(compra.getContactoNombre());
        factura.setContactoEmail(compra.getContactoEmail());
        factura.setContactoTelefono(compra.getContactoTelefono());

        FacturaEntity savedFactura = facturaRepository.save(factura);

        List<FacturaLineaEntity> lineas = items.stream()
                .map(item -> construirLinea(savedFactura, item))
                .collect(Collectors.toList());

        facturaLineaRepository.saveAll(lineas);
        savedFactura.setLineas(lineas);

        return savedFactura;
    }

    private BigDecimal calcularSubtotal(List<CompraItemEntity> items) {
        return items.stream()
                .map(CompraItemEntity::getPrecioSubtotal)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    /**
     * Se genera un número legible que combina la fecha y el id de compra
     * para simplificar la trazabilidad entre factura y pedido.
     */
    private String construirNumeroFactura(Long compraId) {
        String timestamp = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss", Locale.ROOT));
        long referencia = compraId != null ? compraId : 0L;
        return String.format(Locale.ROOT, "FAC-%s-%04d", timestamp, referencia);
    }

    private FacturaLineaEntity construirLinea(FacturaEntity factura, CompraItemEntity item) {
        FacturaLineaEntity linea = new FacturaLineaEntity();
        linea.setFactura(factura);
        linea.setProducto(item.getProducto());
        linea.setNegocio(item.getNegocio());
        linea.setDescripcion(item.getProducto().getTitulo());
        linea.setCantidad(item.getCantidad());
        linea.setPrecioUnitario(item.getPrecioUnitario());
        linea.setSubtotal(item.getPrecioSubtotal());
        return linea;
    }
}


