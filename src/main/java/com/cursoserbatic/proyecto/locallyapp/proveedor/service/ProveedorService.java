package com.cursoserbatic.proyecto.locallyapp.proveedor.service;

import com.cursoserbatic.proyecto.locallyapp.proveedor.model.ProveedorEntity;
import com.cursoserbatic.proyecto.locallyapp.proveedor.model.ProveedorDTO;
import com.cursoserbatic.proyecto.locallyapp.proveedor.model.ProveedorMapper;
import com.cursoserbatic.proyecto.locallyapp.proveedor.repository.ProveedorRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class ProveedorService implements ProveedorServiceInterface {

    @Autowired
    private ProveedorRepository proveedorRepository;

    @Autowired
    private ProveedorMapper proveedorMapper;

    @Override
    public ProveedorEntity crearProveedor(ProveedorEntity proveedor) {
        return proveedorRepository.save(proveedor);
    }

    @Override
    public ProveedorEntity actualizarProveedor(Long id, ProveedorEntity proveedorActualizado) {
        Optional<ProveedorEntity> proveedorExistente = proveedorRepository.findById(id);
        if (proveedorExistente.isPresent()) {
            ProveedorEntity proveedor = proveedorExistente.get();
            proveedorMapper.actualizarEntidad(proveedor, proveedorActualizado);
            return proveedorRepository.save(proveedor);
        }
        return null;
    }

    @Override
    public void eliminarProveedor(Long id) {
        proveedorRepository.deleteById(id);
    }

    @Override
    public List<ProveedorEntity> listarProveedores() {
        return proveedorRepository.findAll();
    }

    @Override
    public List<ProveedorEntity> listarProveedoresActivos() {
        return proveedorRepository.findByActivoTrue();
    }

    @Override
    public List<ProveedorEntity> listarPorCiudad(String ciudad) {
        return proveedorRepository.findByCiudad(ciudad);
    }

    @Override
    public Optional<ProveedorEntity> obtenerPorId(Long id) {
        return proveedorRepository.findById(id);
    }

    @Override
    public Optional<ProveedorEntity> obtenerPorNombre(String nombre) {
        return proveedorRepository.findByNombre(nombre);
    }

    public ProveedorDTO guardarProveedor(ProveedorDTO proveedorDTO) {
        ProveedorEntity proveedorEntity = proveedorMapper.toEntity(proveedorDTO);
        ProveedorEntity saved = proveedorRepository.save(proveedorEntity);
        return proveedorMapper.toDTO(saved);
    }
}

