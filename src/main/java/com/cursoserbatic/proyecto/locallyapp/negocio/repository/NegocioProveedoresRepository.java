package com.cursoserbatic.proyecto.locallyapp.negocio.repository;

import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioProveedoresEntity;
import com.cursoserbatic.proyecto.locallyapp.proveedor.model.ProveedorEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NegocioProveedoresRepository extends JpaRepository<NegocioProveedoresEntity, Long> {

    boolean existsByNegocioAndProveedor(NegocioEntity negocio, ProveedorEntity proveedor);

    void deleteByNegocioAndProveedor(NegocioEntity negocio, ProveedorEntity proveedor);

    List<NegocioProveedoresEntity> findByNegocio(NegocioEntity negocio);
}


