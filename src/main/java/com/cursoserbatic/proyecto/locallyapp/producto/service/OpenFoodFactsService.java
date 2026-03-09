package com.cursoserbatic.proyecto.locallyapp.producto.service;

import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoDTO;
import com.cursoserbatic.proyecto.locallyapp.common.exception.ProductoNoEncontradoException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.ResourceAccessException;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.CompletionException;

// servicio para interactuar con la API de OpenFoodFacts
@Service
@Slf4j
public class OpenFoodFactsService {

    private static final String OPENFOODFACTS_API_BASE = "https://world.openfoodfacts.org/api/v0";
    private static final String OPENFOODFACTS_SEARCH_BASE = "https://world.openfoodfacts.org/cgi/search.pl";

    // obtiene productos desde OpenFoodFacts API por término de búsqueda
    // si searchTerm está vacío, obtiene productos aleatorios
    public List<ProductoDTO> obtenerTodosDeOpenFoodFacts(String searchTerm, int pageSize) {
        try {
            RestTemplate restTemplate = new RestTemplate();
            String encodedSearch = searchTerm != null && !searchTerm.trim().isEmpty()
                    ? URLEncoder.encode(searchTerm, StandardCharsets.UTF_8) : "";

            // si no hay término de búsqueda, usamos directamente pageSize para
            // evitar procesar cientos de productos innecesariamente
            int fetchSize = pageSize;

            String url = OPENFOODFACTS_SEARCH_BASE + "?action=process" +
                    "&search_terms=" + encodedSearch +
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
                    List<CompletableFuture<ProductoDTO>> productoFutures = new ArrayList<>();
                    for (Object item : (List<?>) productsObj) {
                        Map<String, Object> productData = normalizeProductMap(item);
                        if (!productData.isEmpty()) {
                            CompletableFuture<ProductoDTO> dtoFuture = mapOpenFoodFactsResponseToDTO(productData);
                            if (dtoFuture != null) {
                                productoFutures.add(dtoFuture);
                            }
                        }
                    }

                    List<ProductoDTO> productos = resolveProductoFutures(productoFutures);

                    // si no hay término de búsqueda, aleatorizar los productos para obtener resultados variados
                    if (encodedSearch.isEmpty() && productos.size() > pageSize) {
                        Collections.shuffle(productos);
                        return productos.subList(0, Math.min(pageSize, productos.size()));
                    }

                    return productos;
                }
            }
        } catch (ResourceAccessException e) {
            // host no accesible (sin internet, DNS, proxy, etc.): registrar y devolver lista vacía
            log.warn("No se pudo acceder a OpenFoodFacts (conectividad). Devolviendo lista vacía: {}", e.getMessage());
            return Collections.emptyList();
        } catch (Exception e) {
            log.error("Error inesperado al buscar productos en OpenFoodFacts. Devolviendo lista vacía", e);
            return Collections.emptyList();
        }
        return Collections.emptyList();
    }

    // obtiene un producto desde OpenFoodFacts API por código de barras
    public ProductoDTO obtenerDeOpenFoodFacts(String barcode) {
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
                        CompletableFuture<ProductoDTO> productoFuture = mapOpenFoodFactsResponseToDTO(productData);
                        if (productoFuture != null) {
                            try {
                                return productoFuture.join();
                            } catch (CompletionException e) {
                                log.warn("Error completando producto asincrónico: {}", e.getMessage());
                            }
                        }
                    }
                }
            }
        } catch (Exception e) {
            throw new ProductoNoEncontradoException("Error al buscar producto en OpenFoodFacts: " + e.getMessage());
        }
        throw new ProductoNoEncontradoException("Producto no encontrado en OpenFoodFacts");
    }

    // obtiene productos por categoría desde OpenFoodFacts API
    public List<ProductoDTO> obtenerPorCategoriaDeOpenFoodFacts(String categoria, int pageSize) {
        try {
            RestTemplate restTemplate = new RestTemplate();
            String encodedCategoria = URLEncoder.encode(categoria, StandardCharsets.UTF_8);
            String url = OPENFOODFACTS_SEARCH_BASE + "?action=process" +
                    "&tagtype_0=categories" +
                    "&tag_contains_0=contains" +
                    "&tag_0=" + encodedCategoria +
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
                    List<CompletableFuture<ProductoDTO>> productoFutures = new ArrayList<>();
                    for (Object item : (List<?>) productsObj) {
                        Map<String, Object> productData = normalizeProductMap(item);
                        if (!productData.isEmpty()) {
                            CompletableFuture<ProductoDTO> dtoFuture = mapOpenFoodFactsResponseToDTO(productData);
                            if (dtoFuture != null) {
                                productoFutures.add(dtoFuture);
                            }
                        }
                    }
                    return resolveProductoFutures(productoFutures);
                }
            }
        } catch (Exception e) {
            throw new ProductoNoEncontradoException("Error al buscar productos por categoría en OpenFoodFacts: " + e.getMessage());
        }
        return Collections.emptyList();
    }

    // obtiene categorías desde OpenFoodFacts API
    public List<String> obtenerCategoriasDeOpenFoodFacts() {
        try {
            RestTemplate restTemplate = new RestTemplate();
            String url = OPENFOODFACTS_SEARCH_BASE + "?action=process" +
                    "&tagtype_0=categories" +
                    "&page_size=1" +
                    "&json=true";
            ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                    url,
                    HttpMethod.GET,
                    null,
                    new ParameterizedTypeReference<Map<String, Object>>() {}
            );
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                // OpenFoodFacts no tiene un endpoint directo de categorías
                // podemos extraer categorías de resultados de búsqueda o usar una lista predefinida
                // por ahora, devolvemos categorías comunes
                return Arrays.asList(
                    "Beverages", "Snacks", "Dairy", "Meat", "Fruits", "Vegetables",
                    "Bakery", "Cereals", "Sauces", "Sweets", "Frozen foods", "Canned foods"
                );
            }
        } catch (Exception e) {
            // devolver categorías por defecto si falla la llamada a la API
            return Arrays.asList(
                "Beverages", "Snacks", "Dairy", "Meat", "Fruits", "Vegetables",
                "Bakery", "Cereals", "Sauces", "Sweets", "Frozen foods", "Canned foods"
            );
        }
        return Collections.emptyList();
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

    // resuelve los futuros generados para cada producto y filtra los nulos
    private List<ProductoDTO> resolveProductoFutures(List<CompletableFuture<ProductoDTO>> futures) {
        if (futures == null || futures.isEmpty()) {
            return Collections.emptyList();
        }

        CompletableFuture<?>[] futureArray = futures.toArray(new CompletableFuture[0]);
        try {
            CompletableFuture.allOf(futureArray).join();
        } catch (CompletionException e) {
            log.warn("Error esperando productos asíncronos: {}", e.getMessage());
        }

        List<ProductoDTO> resultados = new ArrayList<>();
        for (CompletableFuture<ProductoDTO> future : futures) {
            try {
                ProductoDTO dto = future.join();
                if (dto != null && dto.getCodigo() != null) {
                    resultados.add(dto);
                }
            } catch (CompletionException e) {
                log.warn("Error completando producto asíncrono: {}", e.getMessage());
            }
        }

        return resultados;
    }

    private CompletableFuture<ProductoDTO> mapOpenFoodFactsResponseToDTO(Map<String, Object> productData) {
        ProductoDTO dto = new ProductoDTO();
        
        // mapear campos básicos desde OpenFoodFacts
        if (productData.get("code") != null) {
            dto.setCodigo(productData.get("code").toString());
        }
        
        // nombre del producto
        Object productNameObj = productData.get("product_name");
        if (productNameObj != null) {
            String title = sanitizeText(productNameObj.toString(), 500);
            dto.setTitulo(title);
        } else {
            // intentar nombres alternativos
            Object genericNameObj = productData.get("generic_name");
            if (genericNameObj != null) {
                String title = sanitizeText(genericNameObj.toString(), 500);
                dto.setTitulo(title);
            }
        }
        
        // precio - OpenFoodFacts no proporciona precio, así que usamos un valor por defecto
        dto.setPrecio(new BigDecimal("0.00")); // precio por defecto, debe ser establecido por lógica de negocio
        
        // descripción - usar ingredients_text o generic_description
        Object ingredientsObj = productData.get("ingredients_text");
        if (ingredientsObj != null) {
            String desc = sanitizeDescription(ingredientsObj.toString());
            dto.setDescripcion(desc);
        } else {
            Object genericDescObj = productData.get("generic_description");
            if (genericDescObj != null) {
                String desc = sanitizeDescription(genericDescObj.toString());
                dto.setDescripcion(desc);
            }
        }
        
        // categorías - obtener primera categoría o unirlas
        Object categoriesObj = productData.get("categories");
        if (categoriesObj != null) {
            String categoria;
            if (categoriesObj instanceof String) {
                String categoriesStr = (String) categoriesObj;
                // las categorías están separadas por comas, tomar la primera o usar todas
                String[] categories = categoriesStr.split(",");
                categoria = categories.length > 0 ? categories[0].trim() : categoriesStr;
            } else if (categoriesObj instanceof List) {
                List<?> categoriesList = (List<?>) categoriesObj;
                if (!categoriesList.isEmpty()) {
                    categoria = categoriesList.get(0).toString();
                } else {
                    categoria = null;
                }
            } else {
                categoria = categoriesObj.toString();
            }
            dto.setCategoria(sanitizeText(categoria, 255));
        }
        
        // URL de imagen - preferir image_url, fallback a image_small_url
        Object imageUrlObj = productData.get("image_url");
        if (imageUrlObj != null) {
            dto.setUrlImagen(imageUrlObj.toString());
        } else {
            Object imageSmallObj = productData.get("image_small_url");
            if (imageSmallObj != null) {
                dto.setUrlImagen(imageSmallObj.toString());
            } else {
                Object imageFrontObj = productData.get("image_front_url");
                if (imageFrontObj != null) {
                    dto.setUrlImagen(imageFrontObj.toString());
                }
            }
        }
        
        // marcas
        Object brandsObj = productData.get("brands");
        if (brandsObj != null) {
            String marca;
            if (brandsObj instanceof String) {
                marca = (String) brandsObj;
            } else if (brandsObj instanceof List) {
                List<?> brandsList = (List<?>) brandsObj;
                marca = String.join(", ", brandsList.stream().map(Object::toString).toList());
            } else {
                marca = brandsObj.toString();
            }
            dto.setMarca(sanitizeText(marca, 255));
        }
        
        // comentario: ya no embellecemos productos en esta fase de carga desde OpenFoodFacts
        // el embellecimiento solo se aplica al guardar el producto definitivo en base de datos
        return CompletableFuture.completedFuture(dto);
    }

    // sanitiza texto para manejar problemas de codificación UTF-8
    // elimina o reemplaza caracteres problemáticos y limita la longitud
    private String sanitizeText(String text, int maxLength) {
        if (text == null || text.isEmpty()) {
            return null;
        }
        
        // limitar longitud
        if (text.length() > maxLength) {
            text = text.substring(0, maxLength);
        }
        
        // eliminar bytes nulos y otros caracteres de control problemáticos
        text = text.replace("\u0000", "");
        
        // eliminar o reemplazar caracteres problemáticos preservando Unicode
        // usar codificación UTF-8 para asegurar manejo correcto
        try {
            // convertir a bytes y de vuelta para asegurar UTF-8 válido
            byte[] bytes = text.getBytes("UTF-8");
            String sanitized = new String(bytes, "UTF-8");
            return sanitized.trim();
        } catch (Exception e) {
            // fallback: eliminar caracteres no imprimibles
            StringBuilder sanitized = new StringBuilder();
            for (char c : text.toCharArray()) {
                if (Character.isLetterOrDigit(c) || 
                    Character.isWhitespace(c) || 
                    (c >= 32 && c <= 126) || // ASCII imprimible
                    (c >= 0x00A0 && c <= 0xFFFF)) { // caracteres Unicode
                    sanitized.append(c);
                } else if (c < 0x20) {
                    sanitized.append(' ');
                }
            }
            return sanitized.toString().trim();
        }
    }

    // sanitiza descripción para manejar problemas de codificación UTF-8
    private String sanitizeDescription(String description) {
        return sanitizeText(description, 10000);
    }
}
