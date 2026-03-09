package com.cursoserbatic.proyecto.locallyapp.transaccion.compra.repository;

import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraEntity;
import com.cursoserbatic.proyecto.locallyapp.transaccion.compra.model.CompraItemEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CompraItemRepository extends JpaRepository<CompraItemEntity, Long> {
    
    List<CompraItemEntity> findByCompra_CompraId(Long compraId);

    List<CompraItemEntity> findByNegocio_NegocioId(Long negocioId);

    List<CompraItemEntity> findByNegocio_NegocioIdAndAprobadoFalse(Long negocioId);

    long countByCompra_CompraIdAndAprobadoFalse(Long compraId);

    long countByNegocio_NegocioId(Long negocioId);

    /**
     * Obtiene todas las líneas de compra asociadas a compras con un determinado estado.
     * Este método es útil para cálculos agregados de ingresos en el dashboard admin.
     */
    List<CompraItemEntity> findByCompra_Estado(CompraEntity.EstadoCompra estado);
}

