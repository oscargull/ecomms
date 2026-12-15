package com.ecomms.app.product.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;
import java.util.concurrent.CompletableFuture;

// service para enrich datos de products usando GPT-4o-mini vía microservice Python
// limpia, traduce al español y normaliza campos de products
@Service
public class ProductEnrichmentService {
    
    private static final Logger logger = LoggerFactory.getLogger(ProductEnrichmentService.class);

    @Value("${embedding.service.url:http://localhost:8002}")
    private String beautifyServiceUrl;

   // @Value("${app.features.data-beautifying.enabled:true}")
    //private boolean dataBeautifyingEnabled;

    private final RestTemplate restTemplate;

    public ProductEnrichmentService() {
        this.restTemplate = new RestTemplate();
    }

    /**
     * bandera de funcionalidad global del backend para enrichment de datos.
     * esto se lee de las propiedades de la aplicación y se puede activar/deactivate allí
     * o mediante endpoints de configuración de admin en time de ejecución.
     */
   /* public boolean isDataBeautifyingEnabled() {
        return dataBeautifyingEnabled;
    }

    public void setDataBeautifyingEnabled(boolean enabled) {
        this.dataBeautifyingEnabled = enabled;
        logger.info("Data beautifying feature flag set to: {}", enabled);
    }*/

    // embellece datos de products llamando al microservice Python
    public Map<String, Object> enrichProduct(String title, String description, String brand) {
        /*if (!dataBeautifyingEnabled) {
            logger.debug("Data beautifying is disabled via configuration. Skipping call.");
            return null;
        }*/
        try {
            String url = beautifyServiceUrl + "/beautify-product";
            
            // build cuerpo de la petición - solo send campos no nulos
            Map<String, Object> requestBody = new HashMap<>();
            if (title != null && !title.trim().isEmpty()) {
                requestBody.put("title", title);
            }
            if (description != null && !description.trim().isEmpty()) {
                requestBody.put("description", description);
            }
            if (brand != null && !brand.trim().isEmpty()) {
                requestBody.put("brand", brand);
            }

            // si all los campos están vacíos, saltar enrichment
            if (requestBody.isEmpty()) {
                logger.warn("All product fields are empty, skipping beautification");
                return null;
            }

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Accept", MediaType.APPLICATION_JSON_VALUE);
            // add User-Agent para evitar posibles bloqueos
            headers.set("User-Agent", "LocallyApp-Java-Backend/1.0");
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

            logger.info("Calling beautify service for product: {} at URL: {}", 
                title != null ? title : "unknown", url);
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                url,
                HttpMethod.POST,
                request,
                new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map<String, Object> responseBody = response.getBody();
                logger.info("Successfully beautified product data for: {}", title != null ? title : "unknown");
                return responseBody;
            } else {
                logger.warn("Failed to beautify product: HTTP {} - Response: {}", 
                    response.getStatusCode(), response.getBody());
                return null;
            }

        } catch (org.springframework.web.client.HttpClientErrorException e) {
            // handle específicamente errores HTTP 4xx (403, 404, etc.)
            logger.error("HTTP error calling beautify service at {}: HTTP {} - {}", 
                beautifyServiceUrl + "/beautify-product", e.getStatusCode(), e.getMessage());
            if (e.getStatusCode().value() == 403) {
                logger.error("403 Forbidden - El service de beautificación en {} puede requerir autenticación, tener restricciones CORS, o no permitir requests desde este origen", 
                    beautifyServiceUrl);
                logger.error("Response body: {}", e.getResponseBodyAsString());
            }
            return null;
        } catch (org.springframework.web.client.ResourceAccessException e) {
            // error de conectividad (service no available, timeout, etc.)
            logger.error("No se pudo conectar al service de beautificación en {}: {}", 
                beautifyServiceUrl, e.getMessage());
            return null;
        } catch (Exception e) {
            logger.error("Error inesperado llamando al service de beautificación: {}", e.getMessage(), e);
            // retorna null para indicar fallo - el llamador debe usar los datos originales
            return null;
        }
    }

    // versión asíncrona para enrich datos del product sin bloquear el hilo
    @Async
    public CompletableFuture<Map<String, Object>> enrichProductAsync(
            String title,
            String description,
            String brand) {
        return CompletableFuture.completedFuture(enrichProduct(title, description, brand));
    }

    // extrae price BigDecimal de la response embellecida
    public BigDecimal extractPrice(Map<String, Object> beautifiedResponse) {
        if (beautifiedResponse == null) {
            return null;
        }
        
        Object priceObj = beautifiedResponse.get("price");
        if (priceObj != null) {
            try {
                if (priceObj instanceof Number) {
                    return BigDecimal.valueOf(((Number) priceObj).doubleValue());
                } else if (priceObj instanceof String) {
                    return new BigDecimal((String) priceObj);
                }
            } catch (Exception e) {
                logger.warn("Error parsing price from beautified response: {}", e.getMessage());
            }
        }
        return null;
    }
}

