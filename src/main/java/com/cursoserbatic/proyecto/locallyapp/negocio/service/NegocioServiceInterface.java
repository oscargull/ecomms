package com.cursoserbatic.proyecto.locallyapp.negocio.service;

import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.dto.SetupRequest;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioEntity;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface NegocioServiceInterface {
    NegocioEntity crearNegocio(NegocioEntity negocio);

    List<NegocioEntity> listarNegocios();

    Optional<NegocioEntity> obtenerPorId(Long id);

    void eliminarNegocio(Long id);

    NegocioEntity crearNegocioDesdePOI(String username, Map<String, Object> poiData);

    void asociarNegocioConUsuario(String username, Long negocioId);

    Optional<NegocioEntity> obtenerNegocioPorUsuario(String username);

    UsuarioEntity completarSetupUsuario(NegocioEntity negocio, SetupRequest request);
}
