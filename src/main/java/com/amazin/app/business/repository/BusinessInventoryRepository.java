package com.amazin.app.negocio.repository;

import com.amazin.app.negocio.model.NegocioEntity;
import com.amazin.app.negocio.model.NegocioInventarioEntity;
import com.amazin.app.producto.model.ProductoEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NegocioInventarioRepository extends JpaRepository<NegocioInventarioEntity, Long> {
    boolean existsByNegocioAndProducto(NegocioEntity negocio, ProductoEntity producto);
    void deleteByNegocioAndProducto(NegocioEntity negocio, ProductoEntity producto);
    long countByProducto(ProductoEntity producto);
    List<NegocioInventarioEntity> findByNegocio(NegocioEntity negocio);
    List<NegocioInventarioEntity> findByProducto(ProductoEntity producto);
    NegocioInventarioEntity findByNegocioAndProducto(NegocioEntity negocio, ProductoEntity producto);
    List<NegocioInventarioEntity> findByNegocioAndEnVentaTrue(NegocioEntity negocio);
}

