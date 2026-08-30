package com.amazin.app.negocio.service;

import com.amazin.app.negocio.model.NegocioEntity;
import com.amazin.app.negocio.dto.SetupRequest;
import com.amazin.app.usuario.model.UsuarioEntity;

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
