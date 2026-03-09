package com.cursoserbatic.proyecto.locallyapp.localizacion.service;

import com.cursoserbatic.proyecto.locallyapp.localizacion.dto.LocalizacionDTO;
import com.cursoserbatic.proyecto.locallyapp.localizacion.dto.LocalizacionMapper;
import com.cursoserbatic.proyecto.locallyapp.localizacion.model.LocalizacionEntity;
import com.cursoserbatic.proyecto.locallyapp.localizacion.repository.LocalizacionRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional
public class LocalizacionService {

    private final LocalizacionRepository localizacionRepository;
    private final LocalizacionMapper localizacionMapper;

    public LocalizacionService(LocalizacionRepository localizacionRepository,
                               LocalizacionMapper localizacionMapper) {
        this.localizacionRepository = localizacionRepository;
        this.localizacionMapper = localizacionMapper;
    }

    public LocalizacionEntity crearLocalizacion(LocalizacionDTO dto) {
        LocalizacionEntity entity = localizacionMapper.toEntity(dto);
        return localizacionRepository.save(entity);
    }

    public LocalizacionEntity actualizarLocalizacion(LocalizacionEntity existente, LocalizacionDTO dto) {
        if (existente == null) {
            existente = new LocalizacionEntity();
        }
        localizacionMapper.copy(dto, existente);
        return localizacionRepository.save(existente);
    }

    public LocalizacionEntity asignarDesdeDTO(LocalizacionDTO dto, LocalizacionEntity existente) {
        if (dto == null) {
            return existente;
        }
        if (existente == null) {
            existente = new LocalizacionEntity();
        }
        localizacionMapper.copy(dto, existente);
        return existente;
    }

    public LocalizacionEntity merge(LocalizacionEntity destino, LocalizacionEntity origen) {
        if (origen == null) {
            return destino;
        }
        if (destino == null) {
            destino = new LocalizacionEntity();
        }
        destino.setLatitud(origen.getLatitud());
        destino.setLongitud(origen.getLongitud());
        destino.setDireccionCompleta(origen.getDireccionCompleta());
        destino.setCiudad(origen.getCiudad());
        destino.setEstado(origen.getEstado());
        destino.setCodigoPostal(origen.getCodigoPostal());
        destino.setPais(origen.getPais());
        destino.setBarrio(origen.getBarrio());
        destino.setReferencia(origen.getReferencia());
        return destino;
    }
}

