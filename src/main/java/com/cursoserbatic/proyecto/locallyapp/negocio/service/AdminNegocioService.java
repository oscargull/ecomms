package com.cursoserbatic.proyecto.locallyapp.negocio.service;

import com.cursoserbatic.proyecto.locallyapp.admin.model.PlataformaConfigEntity;
import com.cursoserbatic.proyecto.locallyapp.admin.repository.PlataformaConfigRepository;
import com.cursoserbatic.proyecto.locallyapp.admin.service.DashboardEventService;
import com.cursoserbatic.proyecto.locallyapp.common.toast.ToastService;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.NegocioPendienteDTO;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.NegocioSimpleDTO;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioMapper;
import com.cursoserbatic.proyecto.locallyapp.negocio.repository.NegocioInventarioRepository;
import com.cursoserbatic.proyecto.locallyapp.negocio.repository.NegocioRepository;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.repository.CompraItemRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminNegocioService {

    private final NegocioRepository negocioRepository;
    private final NegocioInventarioRepository negocioInventarioRepository;
    private final CompraItemRepository compraItemRepository;
    private final PlataformaConfigRepository plataformaConfigRepository;
    private final DashboardEventService dashboardEventService;
    private final ToastService toastService;
    private final NegocioMapper negocioMapper;

    public List<NegocioSimpleDTO> listarResumenNegocios() {
        BigDecimal baseCommission = obtenerOCrearConfiguracion().getBaseCommissionPercent();

        return negocioRepository.findAll()
                .stream()
                .map(negocio -> toResumenDTO(negocio, baseCommission))
                .collect(Collectors.toList());
    }

    public List<NegocioPendienteDTO> listarPendientes() {
        // Listar negocios pendientes: aquellos que no están activos O no están verificados
        // Un negocio está pendiente si no está completamente activo y verificado
        return negocioRepository.findAll()
                .stream()
                .filter(negocio -> {
                    Boolean activo = negocio.getActivo();
                    Boolean verificado = negocio.getVerificado();
                    // Considerar pendiente si activo es false/null O verificado es false/null
                    boolean noActivo = activo == null || Boolean.FALSE.equals(activo);
                    boolean noVerificado = verificado == null || Boolean.FALSE.equals(verificado);
                    // Pendiente si no está activo O no está verificado
                    return noActivo || noVerificado;
                })
                .map(negocioMapper::toPendienteDTO)
                .collect(Collectors.toList());
    }

    /**
     * Marca un negocio pendiente como aprobado, activándolo y marcándolo como verificado.
     * Si el negocio no tiene un usuario asociado, crea uno automáticamente con rol VENDEDOR.
     * Se utiliza desde el panel de administración cuando se aprueba una solicitud de tienda.
     */
    public void aprobarNegocioPendiente(Long negocioId) {
        NegocioEntity negocio = negocioRepository.findById(negocioId)
                .orElseThrow(() -> new IllegalArgumentException("Negocio no encontrado"));
        
        negocio.setActivo(true);
        negocio.setVerificado(true);
        negocioRepository.save(negocio);
        log.info("Negocio pendiente aprobado: id={}, nombre={}", negocio.getNegocioId(), negocio.getNombre());
        
        // Publicar evento de negocio aprobado para el dashboard
        try {
            dashboardEventService.businessApproved(
                negocio.getNegocioId().toString(),
                negocio.getNombre()
            );
        } catch (Exception e) {
            log.warn("Error al publicar evento de negocio aprobado en dashboard", e);
        }

        // Enviar toast al dueño del negocio con credenciales si se creó el usuario
        try {
            if (negocio.getUsuario() != null && negocio.getUsuario().getUsername() != null) {
                String message = String.format(
                    "¡Tu negocio '%s' ha sido aprobado! Ya está activo en la plataforma.",
                    negocio.getNombre()
                );
                toastService.success(negocio.getUsuario().getUsername(), message);
            }
        } catch (Exception e) {
            log.warn("Error al enviar toast de aprobación de negocio", e);
        }
    }

    /**
     * Rechaza un negocio pendiente. Por ahora se desactiva el negocio pero se conserva
     * el registro para poder auditar más adelante.
     */
    public void rechazarNegocioPendiente(Long negocioId) {
        NegocioEntity negocio = negocioRepository.findById(negocioId)
                .orElseThrow(() -> new IllegalArgumentException("Negocio no encontrado"));
        negocio.setActivo(false);
        negocio.setVerificado(false);
        negocioRepository.save(negocio);
        log.info("Negocio pendiente rechazado: id={}, nombre={}", negocio.getNegocioId(), negocio.getNombre());
    }

    public void actualizarComisionNegocio(Long negocioId, BigDecimal commissionPercent) {
        NegocioEntity negocio = negocioRepository.findById(negocioId)
                .orElseThrow(() -> new IllegalArgumentException("Negocio no encontrado"));
        negocio.setCommissionPercent(commissionPercent);
        negocioRepository.save(negocio);
    }

    public PlataformaConfigEntity obtenerOCrearConfiguracion() {
        return plataformaConfigRepository.findAll()
                .stream()
                .findFirst()
                .orElseGet(() -> {
                    PlataformaConfigEntity cfg = new PlataformaConfigEntity();
                    PlataformaConfigEntity saved = plataformaConfigRepository.save(cfg);
                    log.info("Configuración de plataforma creada con valores por defecto, id={}", saved.getId());
                    return saved;
                });
    }

    public PlataformaConfigEntity actualizarConfig(PlataformaConfigEntity nueva) {
        PlataformaConfigEntity actual = obtenerOCrearConfiguracion();
        if (nueva.getBaseCommissionPercent() != null) {
            actual.setBaseCommissionPercent(nueva.getBaseCommissionPercent());
        }
        if (nueva.getPlusPricePerMinute() != null) {
            actual.setPlusPricePerMinute(nueva.getPlusPricePerMinute());
        }
        return plataformaConfigRepository.save(actual);
    }

    private NegocioSimpleDTO toResumenDTO(NegocioEntity negocio, BigDecimal baseCommission) {
        long productosActivos = negocioInventarioRepository.findByNegocioAndEnVentaTrue(negocio).size();
        long totalPedidos = compraItemRepository.countByNegocio_NegocioId(negocio.getNegocioId());
        return negocioMapper.toSimpleDTO(negocio, productosActivos, totalPedidos, baseCommission);
    }

}

