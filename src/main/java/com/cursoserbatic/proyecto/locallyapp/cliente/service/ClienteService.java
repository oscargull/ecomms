package com.cursoserbatic.proyecto.locallyapp.cliente.service;

import com.cursoserbatic.proyecto.locallyapp.cliente.model.ClienteDTO;
import com.cursoserbatic.proyecto.locallyapp.cliente.model.ClienteEntity;
import com.cursoserbatic.proyecto.locallyapp.localizacion.dto.LocalizacionDTO;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoEntity;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioEntity;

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
