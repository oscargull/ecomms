package com.cursoserbatic.proyecto.locallyapp.producto.service;

import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoEmbeddingDTO;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Service to generate embeddings by calling the Python microservice.
 */
@Service
public class EmbeddingService {
    
    private static final Logger logger = LoggerFactory.getLogger(EmbeddingService.class);

    @Value("${embedding.service.url}")
    private String embeddingServiceUrl;

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public EmbeddingService() {
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
    }

    /**
     * Generate embedding for a product by calling the Python microservice.
     * 
     * @param productoEmbeddingDTO Product data for embedding generation
     * @return List of floats representing the embedding (1536 dimensions)
     * @throws RuntimeException if the embedding generation fails
     */
    public List<Double> generarEmbedding(ProductoEmbeddingDTO productoEmbeddingDTO) {
        try {
            String url = embeddingServiceUrl + "/generate-embedding";
            
            // Build request body matching ProductRequest structure
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("titulo", productoEmbeddingDTO.getTitulo());
            if (productoEmbeddingDTO.getDescripcion() != null) {
                requestBody.put("descripcion", productoEmbeddingDTO.getDescripcion());
            }
            if (productoEmbeddingDTO.getCategoria() != null) {
                requestBody.put("categoria", productoEmbeddingDTO.getCategoria());
            }
            if (productoEmbeddingDTO.getMarca() != null) {
                requestBody.put("marca", productoEmbeddingDTO.getMarca());
            }
            if (productoEmbeddingDTO.getPrecio() != null) {
                requestBody.put("precio", productoEmbeddingDTO.getPrecio().doubleValue());
            }

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

            logger.info("Calling embedding service for product: {}", productoEmbeddingDTO.getTitulo());
            ResponseEntity<Map> response = restTemplate.postForEntity(
                url, 
                request, 
                Map.class
            );
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map<String, Object> responseBody = response.getBody();
                Object embeddingObj = responseBody.get("embedding");
                
                if (embeddingObj instanceof List) {
                    @SuppressWarnings("unchecked")
                    List<Double> embedding = (List<Double>) embeddingObj;
                    logger.info("Successfully generated embedding with {} dimensions", embedding.size());
                    return embedding;
                } else {
                    throw new RuntimeException("Invalid embedding format in response");
                }
            } else {
                throw new RuntimeException("Failed to generate embedding: " + response.getStatusCode());
            }

        } catch (Exception e) {
            logger.error("Error calling embedding service: {}", e.getMessage(), e);
            throw new RuntimeException("Error generating embedding: " + e.getMessage(), e);
        }
    }

    /**
     * Generate embedding from a text query by calling the Python microservice.
     * 
     * @param queryText Text query to generate embedding for
     * @return double array representing the embedding (1536 dimensions)
     * @throws RuntimeException if the embedding generation fails
     */
    public double[] generarEmbeddingDesdeTexto(String queryText) {
        try {
            String url = embeddingServiceUrl + "/generate-embedding";
            
            // Build request body for text query
            Map<String, Object> requestBody = new HashMap<>();
            requestBody.put("titulo", queryText);
            // For text queries, we use the query as the title
            
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

            logger.info("Calling embedding service for query: {}", queryText);
            ResponseEntity<Map> response = restTemplate.postForEntity(
                url, 
                request, 
                Map.class
            );
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map<String, Object> responseBody = response.getBody();
                Object embeddingObj = responseBody.get("embedding");
                
                if (embeddingObj instanceof List) {
                    @SuppressWarnings("unchecked")
                    List<Double> embedding = (List<Double>) embeddingObj;
                    logger.info("Successfully generated embedding with {} dimensions", embedding.size());
                    return convertirEmbeddingAArrayDouble(embedding);
                } else {
                    throw new RuntimeException("Invalid embedding format in response");
                }
            } else {
                throw new RuntimeException("Failed to generate embedding: " + response.getStatusCode());
            }

        } catch (Exception e) {
            logger.error("Error calling embedding service for query: {}", e.getMessage(), e);
            throw new RuntimeException("Error generating embedding: " + e.getMessage(), e);
        }
    }

    /**
     * Convert embedding list to float array for storage in database as VECTOR type.
     * Float is preferred for embeddings (32-bit) as it's more memory efficient and
     * sufficient precision for ML embeddings.
     * 
     * @param embedding List of doubles representing the embedding
     * @return float array representation
     */
    public float[] convertirEmbeddingAArrayFloat(List<Double> embedding) {
        if (embedding == null || embedding.isEmpty()) {
            return null;
        }
        try {
            float[] result = new float[embedding.size()];
            for (int i = 0; i < embedding.size(); i++) {
                result[i] = embedding.get(i).floatValue();
            }
            return result;
        } catch (Exception e) {
            logger.error("Error converting embedding to float array: {}", e.getMessage(), e);
            throw new RuntimeException("Error converting embedding to float array", e);
        }
    }

    /**
     * Convert embedding list to double array (for query embeddings).
     * Kept for backward compatibility and query operations.
     * 
     * @param embedding List of doubles representing the embedding
     * @return double array representation
     */
    public double[] convertirEmbeddingAArrayDouble(List<Double> embedding) {
        if (embedding == null || embedding.isEmpty()) {
            return null;
        }
        try {
            double[] result = new double[embedding.size()];
            for (int i = 0; i < embedding.size(); i++) {
                result[i] = embedding.get(i);
            }
            return result;
        } catch (Exception e) {
            logger.error("Error converting embedding to double array: {}", e.getMessage(), e);
            throw new RuntimeException("Error converting embedding to double array", e);
        }
    }
}

