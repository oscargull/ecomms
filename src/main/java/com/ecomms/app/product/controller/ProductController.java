package com.ecomms.app.product.controller;

import com.ecomms.app.product.model.ProductEntity;
import com.ecomms.app.product.model.ProductDTO;
import com.ecomms.app.product.model.ProductResult;
import com.ecomms.app.product.model.ProductMapper;
import com.ecomms.app.product.service.ProductService;
import com.ecomms.app.product.service.OpenFoodFactsService;
import com.ecomms.app.common.exception.DuplicateProductException;
import com.ecomms.app.common.exception.ProductNotFoundException;
import jakarta.validation.Valid;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.*;
import java.util.stream.Collectors;


// controller de products - API de OpenFoodFacts
@Slf4j
@RestController
@RequestMapping("/api/products")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
public class ProductController {

    @Autowired
    private ProductService productService;

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private OpenFoodFactsService openFoodFactsService;
    
    // Save 
    @PostMapping
    public ResponseEntity<?> saveProduct(@Valid @RequestBody ProductDTO productDTO) {
        try {
            ProductEntity productEntitySaved = productService.saveProduct(productDTO);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("product", productMapper.toDTO(productEntitySaved));
            response.put("message", "Product saved successfully");
            
            return ResponseEntity.ok(response);
            
        } catch (DuplicateProductException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                .body(Map.of(
                    "success", false,
                    "error", "Duplicate product", 
                    "message", e.getMessage()
                ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Internal server error",
                    "message", e.getMessage()
                ));
        }
    }

   
    
    // get products de la API de OpenFoodFacts por query de search
    @GetMapping("/openfoodfacts")
    public ResponseEntity<?> getAllFromOpenFoodFacts(
            @RequestParam(required = false, defaultValue = "") String search,
            @RequestParam(required = false, defaultValue = "20") int pageSize) {
        try {
            List<ProductDTO> products = openFoodFactsService.getAllFromOpenFoodFacts(search, pageSize);
            return ResponseEntity.ok(products);
        } catch (ResponseStatusException e) {
            return ResponseEntity.status(e.getStatusCode())
                .body(Map.of(
                    "success", false,
                    "error", "OpenFoodFacts API unavailable",
                    "message", e.getReason()
                ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Failed to get OpenFoodFacts",
                    "message", e.getMessage()
                ));
        }
    }

    // get product de la API de OpenFoodFacts por código de barras
    @GetMapping("/openfoodfacts/{barcode}")
    public ResponseEntity<?> getFromOpenFoodFacts(@PathVariable String barcode) {
        try {
            ProductDTO product = openFoodFactsService.getFromOpenFoodFacts(barcode);
            return ResponseEntity.ok(product);
        } catch (ProductNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "success", false,
                    "error", "Product not found",
                    "message", e.getMessage()
                ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Failed to get OpenFoodFacts",
                    "message", e.getMessage()
                ));
        }
    }
    
    // get products por categoría de la API de OpenFoodFacts
    @GetMapping("/openfoodfacts/category/{category}")
    public ResponseEntity<?> getByCategoryFromOpenFoodFacts(
            @PathVariable String category,
            @RequestParam(required = false, defaultValue = "20") int pageSize) {
        try {
            List<ProductDTO> products = openFoodFactsService.getByCategoryFromOpenFoodFacts(category, pageSize);
            return ResponseEntity.ok(products);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Failed to get OpenFoodFacts",
                    "message", e.getMessage()
                ));
        }
    }
    
    // get categorías de la API de OpenFoodFacts
    @GetMapping("/openfoodfacts/categories")
    public ResponseEntity<?> getCategoriesFromOpenFoodFacts() {
        try {
            List<String> categories = openFoodFactsService.getCategoriesFromOpenFoodFacts();
            return ResponseEntity.ok(categories);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Failed to get categorías de OpenFoodFacts",
                    "message", e.getMessage()
                ));
        }
    }
    
    // get all los products actives de our database
    @GetMapping
    public ResponseEntity<List<ProductDTO>> getAllProducts() {
        List<ProductEntity> productEntities = productService.searchInDatabase();
        List<ProductDTO> productsDTO = productEntities.stream()
            .map(productMapper::toDTO)
            .collect(Collectors.toList());
            
        return ResponseEntity.ok(productsDTO);
    }
    
   

   @GetMapping("/active")
   public ResponseEntity<List<ProductDTO>> getActiveProducts() {
    List<ProductEntity> productEntities = productService.searchInDatabase();
    List<ProductDTO> productsDTO = productEntities.stream()
    .map(productMapper::toDTO)
    .collect(Collectors.toList());
    return ResponseEntity.ok(productsDTO);
   }
    
    // get product por code de our database
    @GetMapping("/{code}")
    public ResponseEntity<?> getProduct(@PathVariable String code) {
        Optional<ProductEntity> product = productService.getProductByCode(code);
        
        if (product.isPresent()) {
            return ResponseEntity.ok(productMapper.toDTO(product.get()));
        } else {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "success", false,
                    "error", "Product not found",
                    "message", "The product with code " + code + " does not exist in the database"
                ));
        }
    }

    @GetMapping("/{code}/stores")
    public ResponseEntity<?> getAvailableStoresFromProduct(@PathVariable String code) {
        try {
            return ResponseEntity.ok(productService.getAvailableStoresByCode(code));
        } catch (ProductNotFoundException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(Map.of(
                    "success", false,
                    "error", "Product not found",
                    "message", e.getMessage()
                ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Failed to get stores availables",
                    "message", e.getMessage()
                ));
        }
    }
    
    // update product
    @PutMapping("/{code}")
    public ResponseEntity<?> updateProduct(
            @PathVariable String code, 
            @Valid @RequestBody ProductDTO productDTO) {
        
        try {
            // verify que el product existe
            if (!productService.getProductByCode(code).isPresent()) {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                        "success", false,
                        "error", "Product not found",
                        "message", "Cannot update a product that does not exist"
                    ));
            }
            
            // ensure que el código en la route coincide con el DTO
            if (!code.equals(productDTO.getCode())) {
                return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of(
                        "success", false,
                        "error", "Código inconsistente",
                        "message", "El código en la URL no coincide con el código del product"
                    ));
            }
            
            ProductEntity productEntityUpdated = productService.saveProduct(productDTO);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("product", productMapper.toDTO(productEntityUpdated));
            response.put("message", "Product updated successfully");
            
            return ResponseEntity.ok(response);
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Failed to update product",
                    "message", e.getMessage()
                ));
        }
    }
    
    // eliminación suave de product (establecer active = false)
    @DeleteMapping("/{code}")
    public ResponseEntity<?> deleteProduct(@PathVariable String code) {
        try {
            Optional<ProductEntity> productOpt = productService.getProductByCode(code);
            
            if (productOpt.isPresent()) {
                ProductEntity productEntity = productOpt.get();
                productEntity.setActive(false);
                // save la entity updated
                productService.saveProduct(productMapper.toDTO(productEntity));
                
                return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Product deleted successfully"
                ));
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of(
                        "success", false,
                        "error", "Product not found",
                        "message", "The product with code " + code + " does not exist"
                    ));
            }
            
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Failed to delete product",
                    "message", e.getMessage()
                ));
        }
    }
    
    // mapToDTO deleted - ahora se usa ProductMapper.toDTO()

    /**
     * Búsqueda semántica de products usando embeddings.
     * 
     * @param query Texto de search
     * @param limit Número máximo de results (default: 10)
     * @param threshold Threshold de similarity 0.0-1.0 (default: 0.7)
     * @return Lista de products con scores de similarity
     */
    @GetMapping("/search-embeddings")
    public ResponseEntity<?> searchProductsSemantically(
            @RequestParam String query,
            @RequestParam(required = false, defaultValue = "10") Integer limit,
            @RequestParam(required = false, defaultValue = "0.7") Double threshold) {
        try {
            if (query == null || query.trim().isEmpty()) {
                return ResponseEntity.badRequest()
                    .body(Map.of(
                        "success", false,
                        "error", "La query no puede estar vacía"
                    ));
            }

            List<ProductResult> results = productService.searchProducts(
                query.trim(), limit, threshold);
            log.info("Results founds: {}", results);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "results", results,
                "total", results.size()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Error in semantic search",
                    "message", e.getMessage()
                ));
        }
    }
}
