package com.amazin.app.product.service;

import com.amazin.app.product.model.ProductDTO;
import com.amazin.app.product.model.ProductCategory;
import com.amazin.app.common.exception.ProductNotFoundException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpServerErrorException;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;

// service para interactuar con la API de OpenFoodFacts
@Service
@Slf4j
public class OpenFoodFactsService {

    private static final String OPENFOODFACTS_API_BASE = "https://world.openfoodfacts.org/api/v0";
    private static final String OPENFOODFACTS_SEARCH_BASE = "https://world.openfoodfacts.org/cgi/search.pl";

    private final OpenPricesService openPricesService;

    public OpenFoodFactsService(OpenPricesService openPricesService) {
        this.openPricesService = openPricesService;
    }

    // gets products desde OpenFoodFacts API por término de search
    // si searchTerm está vacío, gets products aleatorios
    public List<ProductDTO> getAllFromOpenFoodFacts(String searchTerm, int pageSize) {
        try {
            RestTemplate restTemplate = new RestTemplate();
            String encodedSearch = searchTerm != null && !searchTerm.trim().isEmpty()
                    ? URLEncoder.encode(searchTerm, StandardCharsets.UTF_8) : "";

            // si no hay término de search, usamos directamente pageSize para
            // evitar process cientos de products innecesariamente
            int fetchSize = pageSize;

            String url = OPENFOODFACTS_SEARCH_BASE + "?action=process" +
                    "&search_terms=" + encodedSearch +
                    "&tagtype_0=countries" +
                    "&tag_contains_0=contains" +
                    "&tag_0=spain" +
                    "&page_size=" + fetchSize +
                    "&json=true";
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    null,
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                Map<String, Object> responseData = response.getBody();
                Object productsObj = responseData.get("products");
                if (productsObj instanceof List) {
                    List<CompletableFuture<ProductDTO>> productFutures = new ArrayList<>();
                    for (Object item : (List<?>) productsObj) {
                        Map<String, Object> productData = normalizeProductMap(item);
                        if (!productData.isEmpty()) {
                            CompletableFuture<ProductDTO> dtoFuture = mapOpenFoodFactsResponseToDTO(productData);
                            if (dtoFuture != null) {
                                productFutures.add(dtoFuture);
                            }
                        }
                    }

                    List<ProductDTO> products = openPricesService.retainWithLatestPrice(
                            resolveProductFutures(productFutures));

                    // si no hay término de search, aleatorizar los products para get results variados
                    if (encodedSearch.isEmpty() && products.size() > pageSize) {
                        Collections.shuffle(products);
                        return products.subList(0, Math.min(pageSize, products.size()));
                    }

                    return products;
                }
            }
        } catch (HttpServerErrorException | ResourceAccessException e) {
            HttpStatus status = e instanceof HttpServerErrorException serverError
                    ? HttpStatus.valueOf(serverError.getStatusCode().value())
                    : HttpStatus.SERVICE_UNAVAILABLE;
            throw new ResponseStatusException(status, "OpenFoodFacts API unavailable", e);
        } catch (Exception e) {
            log.error("Error inesperado al search products en OpenFoodFacts. Devolviendo lista vacía", e);
            return Collections.emptyList();
        }
        return Collections.emptyList();
    }

    // gets un product desde OpenFoodFacts API por código de barras
    public ProductDTO getFromOpenFoodFacts(String barcode) {
        try {
            RestTemplate restTemplate = new RestTemplate();
            String url = OPENFOODFACTS_API_BASE + "/product/" + barcode + ".json";
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    null,
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                Map<String, Object> responseData = response.getBody();
                Integer status = (Integer) responseData.get("status");
                if (status != null && status == 1) {
                    Map<String, Object> productData = normalizeProductMap(responseData.get("product"));
                    if (!productData.isEmpty()) {
                        CompletableFuture<ProductDTO> productFuture = mapOpenFoodFactsResponseToDTO(productData);
                        if (productFuture != null) {
                            try {
                                return productFuture.join();
                            } catch (CompletionException e) {
                                log.warn("Error completando product asincrónico: {}", e.getMessage());
                            }
                        }
                    }
                }
            }
        } catch (Exception e) {
            throw new ProductNotFoundException("Failed to search product en OpenFoodFacts: " + e.getMessage());
        }
        throw new ProductNotFoundException("Product not found en OpenFoodFacts");
    }

    // gets products por categoría desde OpenFoodFacts API
    public List<ProductDTO> getByCategoryFromOpenFoodFacts(String category, int pageSize) {
        try {
            RestTemplate restTemplate = new RestTemplate();
            String encodedCategory = URLEncoder.encode(category, StandardCharsets.UTF_8);
            String url = OPENFOODFACTS_SEARCH_BASE + "?action=process" +
                    "&tagtype_0=categories" +
                    "&tag_contains_0=contains" +
                    "&tag_0=" + encodedCategory +
                    "&page_size=" + pageSize +
                    "&json=true";
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    null,
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                Map<String, Object> responseData = response.getBody();
                Object productsObj = responseData.get("products");
                if (productsObj instanceof List) {
                    List<CompletableFuture<ProductDTO>> productFutures = new ArrayList<>();
                    for (Object item : (List<?>) productsObj) {
                        Map<String, Object> productData = normalizeProductMap(item);
                        if (!productData.isEmpty()) {
                            CompletableFuture<ProductDTO> dtoFuture = mapOpenFoodFactsResponseToDTO(productData);
                            if (dtoFuture != null) {
                                productFutures.add(dtoFuture);
                            }
                        }
                    }
                    return resolveProductFutures(productFutures);
                }
            }
        } catch (Exception e) {
            throw new ProductNotFoundException("Failed to search products por categoría en OpenFoodFacts: " + e.getMessage());
        }
        return Collections.emptyList();
    }

    // gets categorías desde OpenFoodFacts API
    public List<String> getCategoriesFromOpenFoodFacts() {
        return Arrays.stream(ProductCategory.values()).map(ProductCategory::key).toList();
    }

    // convierte un objeto genérico en un mapa tipado para evitar casts inseguros
    private Map<String, Object> normalizeProductMap(Object source) {
        if (!(source instanceof Map<?, ?> rawMap)) {
            return Collections.emptyMap();
        }

        Map<String, Object> typedMap = new HashMap<>();
        for (Map.Entry<?, ?> entry : rawMap.entrySet()) {
            if (entry.getKey() != null) {
                typedMap.put(entry.getKey().toString(), entry.getValue());
            }
        }
        return typedMap;
    }

    // resuelve los futuros generados para cada product y filtra los nulos
    private List<ProductDTO> resolveProductFutures(List<CompletableFuture<ProductDTO>> futures) {
        if (futures == null || futures.isEmpty()) {
            return Collections.emptyList();
        }

        CompletableFuture<?>[] futureArray = futures.toArray(new CompletableFuture[0]);
        try {
            CompletableFuture.allOf(futureArray).join();
        } catch (CompletionException e) {
            log.warn("Error esperando products asíncronos: {}", e.getMessage());
        }

        List<ProductDTO> results = new ArrayList<>();
        for (CompletableFuture<ProductDTO> future : futures) {
            try {
                ProductDTO dto = future.join();
                if (dto != null && dto.getCode() != null) {
                    results.add(dto);
                }
            } catch (CompletionException e) {
                log.warn("Error completando product asíncrono: {}", e.getMessage());
            }
        }

        return results;
    }

    private CompletableFuture<ProductDTO> mapOpenFoodFactsResponseToDTO(Map<String, Object> productData) {
        ProductDTO dto = new ProductDTO();
        OffNormalizer.NormalizedOffProduct normalized = OffNormalizer.normalize(productData);
        
        // map campos básicos desde OpenFoodFacts
        if (productData.get("code") != null) {
            dto.setCode(productData.get("code").toString());
        }
        
        dto.setTitle(sanitizeText(normalized.title(), 500));
        
        // price - OpenFoodFacts no proporciona price, así que usamos un valor por defecto
        dto.setPrice(new BigDecimal("0.00")); // price por defecto, debe ser establecido por lógica de business
        
        // descripción - usar ingredients_text o generic_description
        Object ingredientsObj = productData.get("ingredients_text");
        if (ingredientsObj != null) {
            String desc = sanitizeDescription(ingredientsObj.toString());
            dto.setDescription(desc);
        } else {
            Object genericDescObj = productData.get("generic_description");
            if (genericDescObj != null) {
                String desc = sanitizeDescription(genericDescObj.toString());
                dto.setDescription(desc);
            }
        }
        
        dto.setCategory(normalized.category().key());
        
        // URL de image - preferir image_url, fallback a image_small_url
        Object imageUrlObj = productData.get("image_url");
        if (imageUrlObj != null) {
            dto.setImageUrl(imageUrlObj.toString());
        } else {
            Object imageSmallObj = productData.get("image_small_url");
            if (imageSmallObj != null) {
                dto.setImageUrl(imageSmallObj.toString());
            } else {
                Object imageFrontObj = productData.get("image_front_url");
                if (imageFrontObj != null) {
                    dto.setImageUrl(imageFrontObj.toString());
                }
            }
        }
        
        dto.setBrand(sanitizeText(normalized.brand(), 255));
        if (normalized.quantity() != null) {
            dto.setQuantityValue(normalized.quantity().value());
            dto.setQuantityUnit(normalized.quantity().unit());
        }
        
        // comment: ya no embellecemos products en esta fase de carga desde OpenFoodFacts
        // el enrichment solo se aplica al save el product definitivo en database
        return CompletableFuture.completedFuture(dto);
    }

    // sanitiza texto para handle problemas de codificación UTF-8
    // elimina o reemplaza caracteres problemáticos y limita la longitude
    private String sanitizeText(String text, int maxLength) {
        if (text == null || text.isEmpty()) {
            return null;
        }
        
        // limitar longitude
        if (text.length() > maxLength) {
            text = text.substring(0, maxLength);
        }
        
        // delete bytes nulos y other caracteres de control problemáticos
        text = text.replace("\u0000", "");
        
        // delete o reemplazar caracteres problemáticos preservando Uniquede
        // usar codificación UTF-8 para ensure manejo correcto
        try {
            // convertir a bytes y de vuelta para ensure UTF-8 válido
            byte[] bytes = text.getBytes("UTF-8");
            String sanitized = new String(bytes, "UTF-8");
            return sanitized.trim();
        } catch (Exception e) {
            // fallback: delete caracteres no imprimibles
            StringBuilder sanitized = new StringBuilder();
            for (char c : text.toCharArray()) {
                if (Character.isLetterOrDigit(c) || 
                    Character.isWhitespace(c) || 
                    (c >= 32 && c <= 126) || // ASCII imprimible
                    (c >= 0x00A0 && c <= 0xFFFF)) { // caracteres Uniquede
                    sanitized.append(c);
                } else if (c < 0x20) {
                    sanitized.append(' ');
                }
            }
            return sanitized.toString().trim();
        }
    }

    // sanitiza descripción para handle problemas de codificación UTF-8
    private String sanitizeDescription(String description) {
        return sanitizeText(description, 10000);
    }
}
