package com.cursoserbatic.proyecto.locallyapp.producto.service;

import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoEntity;

import java.util.List;
import java.util.Optional;

public interface ProductoServiceInterface {

    public ProductoEntity crearProducto(ProductoEntity productoEntity);
    public ProductoEntity actualizarProducto(Long id, ProductoEntity productoEntityActualizado);
    public void eliminarProducto(Long id);

    public List<ProductoEntity> listarProductos();
    public List<ProductoEntity> listarPorCategoria(String categoria);
    public List<ProductoEntity> listarPorPrecioMayorQue(Double precio);


    public Optional<ProductoEntity> obtenerPorId(Long id);

}
