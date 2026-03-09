package com.cursoserbatic.proyecto.locallyapp.localizacion.service;

import com.cursoserbatic.proyecto.locallyapp.cliente.model.ClienteEntity;
import com.cursoserbatic.proyecto.locallyapp.cliente.repository.ClienteRepository;
import com.cursoserbatic.proyecto.locallyapp.localizacion.model.LocalizacionEntity;
import com.cursoserbatic.proyecto.locallyapp.localizacion.repository.LocalizacionRepository;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.NegocioDTO;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class GeoService {

    private final LocalizacionRepository localizacionRepository;
    private final NegocioMapper negocioMapper;
    private final ClienteRepository clienteRepository;

    public GeoService(LocalizacionRepository localizacionRepository,
                      NegocioMapper negocioMapper,
                      ClienteRepository clienteRepository) {
        this.localizacionRepository = localizacionRepository;
        this.negocioMapper = negocioMapper;
        this.clienteRepository = clienteRepository;
    }

    public List<NegocioDTO> encontrarNegociosCercanos(Double latitud, Double longitud, Double radioKm) {
        List<NegocioEntity> negocios = localizacionRepository.findNegociosWithinRadius(latitud, longitud, radioKm);
        return negocios.stream()
                .map(negocio -> construirNegocioDTOConDistancia(negocio, latitud, longitud))
                .sorted(Comparator.comparing(NegocioDTO::getDistanciaKm, Comparator.nullsLast(Double::compare)))
                .collect(Collectors.toList());
    }

    public List<NegocioDTO> encontrarNegociosCercaDeCliente(Long clienteId, Double radioKm) {
        ClienteEntity cliente = clienteRepository.findById(clienteId)
                .orElseThrow(() -> new IllegalArgumentException("Cliente no encontrado: " + clienteId));
        LocalizacionEntity localizacionCliente = cliente.getLocalizacion();
        Double latCliente = localizacionCliente != null && localizacionCliente.getLatitud() != null
                ? localizacionCliente.getLatitud().doubleValue() : null;
        Double lonCliente = localizacionCliente != null && localizacionCliente.getLongitud() != null
                ? localizacionCliente.getLongitud().doubleValue() : null;

        List<NegocioEntity> negocios = localizacionRepository.findNegociosCercaDeCliente(clienteId, radioKm);
        return negocios.stream()
                .map(negocio -> construirNegocioDTOConDistancia(negocio, latCliente, lonCliente))
                .collect(Collectors.toList());
    }

    public Double calcularDistancia(Double lat1, Double lon1, Double lat2, Double lon2) {
        final int R = 6371; // Kilómetros
        double latDistance = Math.toRadians(lat2 - lat1);
        double lonDistance = Math.toRadians(lon2 - lon1);
        double a = Math.sin(latDistance / 2) * Math.sin(latDistance / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(lonDistance / 2) * Math.sin(lonDistance / 2);
        double c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    private NegocioDTO construirNegocioDTOConDistancia(NegocioEntity negocio, Double latitud, Double longitud) {
        NegocioDTO dto = negocioMapper.toDTO(negocio);
        LocalizacionEntity loc = negocio.getLocalizacion();
        if (loc != null && loc.getLatitud() != null && loc.getLongitud() != null && latitud != null && longitud != null) {
            dto.setDistanciaKm(calcularDistancia(
                    latitud,
                    longitud,
                    loc.getLatitud().doubleValue(),
                    loc.getLongitud().doubleValue()
            ));
        }
        return dto;
    }
}

