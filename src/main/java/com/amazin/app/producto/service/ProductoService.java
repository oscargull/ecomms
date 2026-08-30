package com.amazin.app.product.service;

import com.amazin.app.product.model.ProductDTO;
import com.amazin.app.product.model.ProductEmbeddingDTO;
import com.amazin.app.product.model.ProductMapper;
import com.amazin.app.common.exception.DuplicateProductException;
import com.amazin.app.common.exception.ProductNotFoundException;
import com.amazin.app.product.model.ProductEntity;
import com.amazin.app.product.repository.ProductRepository;
import com.amazin.app.business.repository.BusinessInventoryRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.amazin.app.product.model.ProductResult;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;
import com.amazin.app.product.util.PgVectorUtils;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class ProductService {

    private static final Logger logger = LoggerFactory.getLogger(ProductService.class);

    @Autowired
    private ProductRepository productRepository;
    @Autowired
    private BusinessInventoryRepository businessInventoryRepository;
    @Autowired
    private EmbeddingService embeddingService;
    @Autowired
    private ProductEnrichmentService productEnrichService;
    @Autowired
    private ProductMapper productMapper;

    public ProductEntity saveProduct(ProductDTO productDTO) {
        // verifica si el product existe por code (si se proporciona) o por title
        if (productDTO.getCode() != null && productRepository.existsByCode(productDTO.getCode())) {
            throw new DuplicateProductException("El product ya existe en la database");
        }
        
        // Beautify product data before saving (sin check flag isDataBeautifyingEnabled, que ya does not exist)
        Map<String, Object> beautified = productEnrichService.enrichProduct(
            productDTO.getTitle(),
            productDTO.getDescription(),
            productDTO.getBrand()
        );
        
        if (beautified != null) {
            if (beautified.get("title") != null) {
                productDTO.setTitle(beautified.get("title").toString());
            }
            if (beautified.get("description") != null) {
                productDTO.setDescription(beautified.get("description").toString());
            }
            if (beautified.get("brand") != null) {
                productDTO.setBrand(beautified.get("brand").toString());
            }
            
            // Extract and set price from beautified response
            BigDecimal beautifiedPrice = productEnrichService.extractPrice(beautified);
            if (beautifiedPrice != null && beautifiedPrice.compareTo(BigDecimal.ZERO) > 0) {
                productDTO.setPrice(beautifiedPrice);
            }
            
            logger.info("Product embellecido antes de save: {}", productDTO.getTitle());
        }
        
        ProductEntity productEntity = productMapper.toEntity(productDTO);
        // Generate code if not provided
        if (productEntity.getCode() == null || productEntity.getCode().isEmpty()) {
            productEntity.setCode("OFF-" + System.currentTimeMillis());
        }
        
        return productRepository.save(productEntity);
    }
    
    /**
     * Generate and persist an embedding for the provided product if it does not have one yet.
     */
    public void ensureEmbeddingForActivation(ProductEntity productEntity) {
        if (productEntity == null) {
            return;
        }

        double[] existingEmbedding = productEntity.getEmbedding();
        if (existingEmbedding != null && existingEmbedding.length > 0) {
            return;
        }

        try {
            ProductEmbeddingDTO embeddingDTO = productMapper.toEmbeddingDTO(productEntity);
            var embeddingList = embeddingService.generateEmbedding(embeddingDTO);
            double[] embeddingArray = embeddingService.convertirEmbeddingAArrayDouble(embeddingList);
            productEntity.setEmbedding(embeddingArray);
            productRepository.save(productEntity);
            logger.info("Generated embedding during activation for product: {}", productEntity.getTitle());
        } catch (Exception e) {
            logger.warn("Failed to generate embedding during activation for product: {}. Product will stay without embedding. Error: {}",
                    productEntity.getTitle(), e.getMessage());
        }
    }

    /**
     * Create ProductEmbeddingDTO from ProductEntity for embedding generation.
     */
    public List<ProductEntity> searchInDatabase() {
        List<ProductEntity> actives = productRepository.findByActiveTrue();
        return actives;
    }

    // mapToDTO deleted - ahora se usa ProductMapper.toDTO()

    public Optional<ProductEntity> getProductByCode(String code) {
        return productRepository.findByCode(code);
    }

    public Optional<ProductEntity> getProductById(Long id) {
        return productRepository.findById(id);
    }

    public List<ProductDTO> getProductsFromBase() {
        return productRepository.findByActiveTrue().stream()
                .map(productMapper::toDTO)
                .toList();
    }

    public List<Map<String, Object>> getAvailableStoresByCode(String code) {
        ProductEntity productEntity = productRepository.findByCode(code)
                .orElseThrow(() -> new ProductNotFoundException("Product con código " + code + " no found"));

        return businessInventoryRepository.findByProduct(productEntity).stream()
                .filter(inventory -> inventory.getBusiness() != null && Boolean.TRUE.equals(inventory.getBusiness().getActive()))
                .map(productMapper::toDisponibilidadData)
                .toList();
    }




    /**
     * Búsqueda semántica de products usando embeddings.
     * 
     * @param query Texto de search
     * @param limit Número máximo de results
     * @param threshold Threshold de similarity (0.0 - 1.0)
     * @return Lista de products con su score de similarity
     */
    public List<ProductResult> searchProducts(String query, int limit, double threshold) {
        try {
            // verifica cuántos products tienen embeddings
            long productsWithEmbedding = productRepository.findByActiveTrue().stream()
                .filter(p -> p.getEmbedding() != null && p.getEmbedding().length > 0)
                .count();
            log.info("Products actives con embedding: {}", productsWithEmbedding);
            
            // 1. Generate embedding para la query
            double[] queryEmbedding = embeddingService.generateEmbeddingFromText(query);
            log.info("Embedding generado para la query '{}' con {} dimensiones", query, queryEmbedding.length);
            
            // 2. Convertir a formato PostgreSQL vector (sin espacios)
            String pgVector = PgVectorUtils.toPgVector(queryEmbedding);
            log.info("Vector PostgreSQL (primeros 100 chars): {}", 
                pgVector.length() > 100 ? pgVector.substring(0, 100) + "..." : pgVector);
            
            // 3. Llamar función via Repository
            log.info("Buscando products con threshold: {}, limit: {}", threshold, limit);
            List<Object[]> results = productRepository.searchProductsSemantically(
                pgVector, limit, threshold);
            log.info("Results founds (raw): {} filas", results.size());
            
            // 4. Map results
            List<ProductResult> mapped = results.stream()
                .map(productMapper::toResult)
                .collect(Collectors.toList());
            log.info("Results mapeados: {}", mapped.size());
            return mapped;
        } catch (Exception e) {
            logger.error("Error in semantic search para query '{}': {}", query, e.getMessage(), e);
            return Collections.emptyList();
        }
    }

    /**
     * Mapea un result de Object[] a ProductResult.
     * El orden esperado es: product_id, title, description, category, price, 
     * image_url, brand, code, similarity
     */
}
