package com.amazin.app.negocio.repository;

import com.amazin.app.negocio.model.NegocioEntity;
import com.amazin.app.negocio.model.NegocioProveedoresEntity;
import com.amazin.app.proveedor.model.ProveedorEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NegocioProveedoresRepository extends JpaRepository<NegocioProveedoresEntity, Long> {

    boolean existsByNegocioAndProveedor(NegocioEntity negocio, ProveedorEntity proveedor);

    void deleteByNegocioAndProveedor(NegocioEntity negocio, ProveedorEntity proveedor);

    List<NegocioProveedoresEntity> findByNegocio(NegocioEntity negocio);
}


