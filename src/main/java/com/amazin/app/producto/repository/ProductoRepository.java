package com.amazin.app.product.repository;

import com.amazin.app.product.model.ProductEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProductRepository extends JpaRepository<ProductEntity, Long> {
    
    List<ProductEntity> findByActiveTrue();
    
    boolean existsByCode(String code);
    
    Optional<ProductEntity> findByCode(String code);
    
    // ignorar "error" de sintaxis sql, postgres lo interpreta correctamente
    @Query(value = "SELECT * FROM search_products(:queryEmbedding, :limit, :threshold)", nativeQuery = true)
    List<Object[]> searchProductsSemantically(
        @Param("queryEmbedding") String queryEmbedding, 
        @Param("limit") Integer limit, 
        @Param("threshold") Double threshold);
}
