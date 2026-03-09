package com.cursoserbatic.proyecto.locallyapp.proveedor.service;

import com.cursoserbatic.proyecto.locallyapp.proveedor.model.ProveedorEntity;

import java.util.List;
import java.util.Optional;

public interface ProveedorServiceInterface {
    
    ProveedorEntity crearProveedor(ProveedorEntity proveedor);
    
    ProveedorEntity actualizarProveedor(Long id, ProveedorEntity proveedorActualizado);
    
    void eliminarProveedor(Long id);
    
    List<ProveedorEntity> listarProveedores();
    
    List<ProveedorEntity> listarProveedoresActivos();
    
    List<ProveedorEntity> listarPorCiudad(String ciudad);
    
    Optional<ProveedorEntity> obtenerPorId(Long id);
    
    Optional<ProveedorEntity> obtenerPorNombre(String nombre);
}

