package com.cursoserbatic.proyecto.locallyapp.producto.repository;

import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductoRepository extends JpaRepository<ProductoEntity, Long> {
    
    List<ProductoEntity> findByActivoTrue();
    
    boolean existsByCodigo(String codigo);
    
    Optional<ProductoEntity> findByCodigo(String codigo);
    
    // ignorar "error" de sintaxis sql, postgres lo interpreta correctamente
    @Query(value = "SELECT * FROM buscar_productos(:queryEmbedding, :limite, :umbral)", nativeQuery = true)
    List<Object[]> buscarProductosSemanticamente(
        @Param("queryEmbedding") String queryEmbedding, 
        @Param("limite") Integer limite, 
        @Param("umbral") Double umbral);
}
