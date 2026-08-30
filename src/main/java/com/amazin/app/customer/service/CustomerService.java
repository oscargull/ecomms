package com.amazin.app.cliente.service;

import com.amazin.app.cliente.model.ClienteDTO;
import com.amazin.app.cliente.model.ClienteEntity;
import com.amazin.app.localizacion.dto.LocalizacionDTO;
import com.amazin.app.producto.model.ProductoEntity;
import com.amazin.app.usuario.model.UsuarioEntity;

import java.util.List;
import java.util.Optional;

public interface ClienteService {
    List<ClienteDTO> listarTodosLosClientes();
    ClienteDTO guardarCliente(ClienteDTO clienteDTO);
    ClienteDTO actualizarLocalizacionCliente(Long clienteId, LocalizacionDTO localizacionDTO);
    ClienteDTO obtenerClientePorUsername(String username);
    Optional<ClienteEntity> obtenerPorId(Long id);
    ClienteEntity actualizarCliente(Long id, ClienteEntity clienteActualizado);
    void eliminarCliente(Long id);
    List<ProductoEntity> obtenerFavoritosPorUsername(String username);
    void agregarProductoAFavoritos(String username, Long productoId);
    void eliminarProductoDeFavoritos(String username, Long productoId);
    boolean esProductoFavorito(String username, Long productoId);
    void crearClienteDesdeUsuario(UsuarioEntity usuario);
}
