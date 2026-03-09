package com.cursoserbatic.proyecto.locallyapp.negocio.model;

import com.cursoserbatic.proyecto.locallyapp.localizacion.dto.LocalizacionMapper;
import com.cursoserbatic.proyecto.locallyapp.localizacion.model.LocalizacionEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.NegocioDTO;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.NegocioPendienteDTO;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.NegocioSimpleDTO;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.format.DateTimeFormatter;
import java.util.Locale;

@Component
public class NegocioMapper {

    private final LocalizacionMapper localizacionMapper;

    public NegocioMapper(LocalizacionMapper localizacionMapper) {
        this.localizacionMapper = localizacionMapper;
    }

    public NegocioDTO toDTO(NegocioEntity entity) {
        if (entity == null) {
            return null;
        }

        NegocioDTO dto = new NegocioDTO();
        dto.setNegocioId(entity.getNegocioId());
        dto.setUsuarioId(entity.getUsuario() != null ? (long) entity.getUsuario().getUsuario_id() : null);
        dto.setNombre(entity.getNombre());
        dto.setTipo(entity.getTipo());
        dto.setImagenUrl(entity.getImagenUrl());
        dto.setRating(entity.getRating());
        dto.setTotalRatings(entity.getTotalRatings());
        dto.setPrecioNivel(entity.getPrecioNivel());
        dto.setHorario(entity.getHorario());
        dto.setTelefono(entity.getTelefono());
        dto.setSitioWeb(entity.getSitioWeb());
        dto.setEmail(entity.getEmail());
        dto.setFuente(entity.getFuente());
        dto.setActivo(entity.getActivo());
        dto.setVerificado(entity.getVerificado());
        dto.setDeliveryRadiusKm(entity.getDeliveryRadiusKm());
        dto.setDeliveryExtraCostOutsideRadius(entity.getDeliveryExtraCostOutsideRadius());

        LocalizacionEntity localizacion = entity.getLocalizacion();
        dto.setLocalizacion(localizacionMapper.toDTO(localizacion));
        if (localizacion != null) {
            dto.setLatitud(localizacion.getLatitud());
            dto.setLongitud(localizacion.getLongitud());
            dto.setDireccion(localizacion.getDireccionCompleta());
            dto.setCiudad(localizacion.getCiudad());
            dto.setCodigoPostal(localizacion.getCodigoPostal());
            dto.setPais(localizacion.getPais());
        }

        return dto;
    }

    public NegocioEntity toEntity(NegocioDTO dto) {
        if (dto == null) {
            return null;
        }

        NegocioEntity entity = new NegocioEntity();
        entity.setNegocioId(dto.getNegocioId());
        entity.setNombre(dto.getNombre());
        entity.setTipo(dto.getTipo());
        entity.setImagenUrl(dto.getImagenUrl());
        entity.setRating(dto.getRating());
        entity.setTotalRatings(dto.getTotalRatings());
        entity.setPrecioNivel(dto.getPrecioNivel());
        entity.setHorario(dto.getHorario());
        entity.setTelefono(dto.getTelefono());
        entity.setSitioWeb(dto.getSitioWeb());
        entity.setEmail(dto.getEmail());
        entity.setFuente(dto.getFuente());
        entity.setDeliveryRadiusKm(dto.getDeliveryRadiusKm());
        entity.setDeliveryExtraCostOutsideRadius(dto.getDeliveryExtraCostOutsideRadius());

        LocalizacionEntity localizacion = buildLocalizacionFromDTO(dto);
        entity.setLocalizacion(localizacion);

        return entity;
    }

    private LocalizacionEntity buildLocalizacionFromDTO(NegocioDTO dto) {
        // si hay LocalizacionDTO, usarlo directamente
        if (dto.getLocalizacion() != null) {
            return localizacionMapper.toEntity(dto.getLocalizacion());
        }
        
        // si no hay LocalizacionDTO pero hay campos, crear entidad desde ellos
        if (dto.getLatitud() != null || dto.getLongitud() != null || dto.getDireccion() != null 
                || dto.getCiudad() != null || dto.getCodigoPostal() != null || dto.getPais() != null) {
            LocalizacionEntity localizacion = new LocalizacionEntity();
            if (dto.getLatitud() != null) localizacion.setLatitud(dto.getLatitud());
            if (dto.getLongitud() != null) localizacion.setLongitud(dto.getLongitud());
            if (dto.getDireccion() != null) localizacion.setDireccionCompleta(dto.getDireccion());
            if (dto.getCiudad() != null) localizacion.setCiudad(dto.getCiudad());
            if (dto.getCodigoPostal() != null) localizacion.setCodigoPostal(dto.getCodigoPostal());
            if (dto.getPais() != null) localizacion.setPais(dto.getPais());
            return localizacion;
        }
        
        return null;
    }

    public NegocioSimpleDTO toSimpleDTO(NegocioEntity negocio, long productosActivos, long totalPedidos, BigDecimal baseCommission) {
        String ciudad = negocio.getLocalizacion() != null ? negocio.getLocalizacion().getCiudad() : null;

        return NegocioSimpleDTO.builder()
                .negocioId(negocio.getNegocioId())
                .nombre(negocio.getNombre())
                .ciudad(ciudad)
                .activo(negocio.getActivo())
                .verificado(negocio.getVerificado())
                .rating(negocio.getRating())
                .totalRatings(negocio.getTotalRatings())
                .totalPedidos(totalPedidos)
                .productosActivos(productosActivos)
                .commissionPercent(negocio.getCommissionPercent())
                .baseCommissionPercent(baseCommission)
                .build();
    }

    public NegocioPendienteDTO toPendienteDTO(NegocioEntity negocio) {
        String ciudad = negocio.getLocalizacion() != null ? negocio.getLocalizacion().getCiudad() : null;
        String direccion = negocio.getLocalizacion() != null ? negocio.getLocalizacion().getDireccionCompleta() : null;
        String fecha = negocio.getFechaCreacion() != null
                ? negocio.getFechaCreacion().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm", Locale.ROOT))
                : null;

        Double commission = negocio.getCommissionPercent() != null
                ? negocio.getCommissionPercent().doubleValue()
                : null;

        return NegocioPendienteDTO.builder()
                .negocioId(negocio.getNegocioId())
                .nombre(negocio.getNombre())
                .tipo(negocio.getTipo() != null ? negocio.getTipo().name() : null)
                .ciudad(ciudad)
                .direccion(direccion)
                .email(negocio.getEmail())
                .telefono(negocio.getTelefono())
                .fechaRegistro(fecha)
                .commissionPercent(commission)
                .build();
    }
}

