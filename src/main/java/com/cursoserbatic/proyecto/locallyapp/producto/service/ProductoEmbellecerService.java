package com.cursoserbatic.proyecto.locallyapp.producto.service;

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

// servicio para embellecer datos de productos usando GPT-4o-mini vía microservicio Python
// limpia, traduce al español y normaliza campos de productos
@Service
public class ProductoEmbellecerService {
    
    private static final Logger logger = LoggerFactory.getLogger(ProductoEmbellecerService.class);

    @Value("${embedding.service.url}")
    private String beautifyServiceUrl;

   // @Value("${app.features.data-beautifying.enabled:true}")
    //private boolean dataBeautifyingEnabled;

    private final RestTemplate restTemplate;

    public ProductoEmbellecerService() {
        this.restTemplate = new RestTemplate();
    }

    /**
     * bandera de funcionalidad global del backend para embellecimiento de datos.
     * esto se lee de las propiedades de la aplicación y se puede activar/desactivar allí
     * o mediante endpoints de configuración de admin en tiempo de ejecución.
     */
   /* public boolean isDataBeautifyingEnabled() {
        return dataBeautifyingEnabled;
    }

    public void setDataBeautifyingEnabled(boolean enabled) {
        this.dataBeautifyingEnabled = enabled;
        logger.info("Data beautifying feature flag set to: {}", enabled);
    }*/

    // embellece datos de productos llamando al microservicio Python
    public Map<String, Object> embellecerProducto(String titulo, String descripcion, String marca) {
        /*if (!dataBeautifyingEnabled) {
            logger.debug("Data beautifying is disabled via configuration. Skipping call.");
            return null;
        }*/
        try {
            String url = beautifyServiceUrl + "/beautify-product";
            
            // construir cuerpo de la petición - solo enviar campos no nulos
            Map<String, Object> requestBody = new HashMap<>();
            if (titulo != null && !titulo.trim().isEmpty()) {
                requestBody.put("titulo", titulo);
            }
            if (descripcion != null && !descripcion.trim().isEmpty()) {
                requestBody.put("descripcion", descripcion);
            }
            if (marca != null && !marca.trim().isEmpty()) {
                requestBody.put("marca", marca);
            }

            // si todos los campos están vacíos, saltar embellecimiento
            if (requestBody.isEmpty()) {
                logger.warn("All product fields are empty, skipping beautification");
                return null;
            }

            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.set("Accept", MediaType.APPLICATION_JSON_VALUE);
            // agregar User-Agent para evitar posibles bloqueos
            headers.set("User-Agent", "LocallyApp-Java-Backend/1.0");
            HttpEntity<Map<String, Object>> request = new HttpEntity<>(requestBody, headers);

            logger.info("Calling beautify service for product: {} at URL: {}", 
                titulo != null ? titulo : "unknown", url);
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                url,
                HttpMethod.POST,
                request,
                new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                Map<String, Object> responseBody = response.getBody();
                logger.info("Successfully beautified product data for: {}", titulo != null ? titulo : "unknown");
                return responseBody;
            } else {
                logger.warn("Failed to beautify product: HTTP {} - Response: {}", 
                    response.getStatusCode(), response.getBody());
                return null;
            }

        } catch (org.springframework.web.client.HttpClientErrorException e) {
            // manejar específicamente errores HTTP 4xx (403, 404, etc.)
            logger.error("HTTP error calling beautify service at {}: HTTP {} - {}", 
                beautifyServiceUrl + "/beautify-product", e.getStatusCode(), e.getMessage());
            if (e.getStatusCode().value() == 403) {
                logger.error("403 Forbidden - El servicio de beautificación en {} puede requerir autenticación, tener restricciones CORS, o no permitir requests desde este origen", 
                    beautifyServiceUrl);
                logger.error("Response body: {}", e.getResponseBodyAsString());
            }
            return null;
        } catch (org.springframework.web.client.ResourceAccessException e) {
            // error de conectividad (servicio no disponible, timeout, etc.)
            logger.error("No se pudo conectar al servicio de beautificación en {}: {}", 
                beautifyServiceUrl, e.getMessage());
            return null;
        } catch (Exception e) {
            logger.error("Error inesperado llamando al servicio de beautificación: {}", e.getMessage(), e);
            // retorna null para indicar fallo - el llamador debe usar los datos originales
            return null;
        }
    }

    // versión asíncrona para embellecer datos del producto sin bloquear el hilo
    @Async
    public CompletableFuture<Map<String, Object>> embellecerProductoAsync(
            String titulo,
            String descripcion,
            String marca) {
        return CompletableFuture.completedFuture(embellecerProducto(titulo, descripcion, marca));
    }

    // extrae precio BigDecimal de la respuesta embellecida
    public BigDecimal extraerPrecio(Map<String, Object> beautifiedResponse) {
        if (beautifiedResponse == null) {
            return null;
        }
        
        Object precioObj = beautifiedResponse.get("precio");
        if (precioObj != null) {
            try {
                if (precioObj instanceof Number) {
                    return BigDecimal.valueOf(((Number) precioObj).doubleValue());
                } else if (precioObj instanceof String) {
                    return new BigDecimal((String) precioObj);
                }
            } catch (Exception e) {
                logger.warn("Error parsing price from beautified response: {}", e.getMessage());
            }
        }
        return null;
    }
}

