package com.ecomms.app.customer.controller;

import com.ecomms.app.common.security.BusinessOwnershipGuard;
import com.ecomms.app.customer.model.CustomerDTO;
import com.ecomms.app.customer.model.CustomerEntity;
import com.ecomms.app.customer.model.CustomerMapper;
import com.ecomms.app.customer.service.CustomerService;
import com.ecomms.app.product.model.ProductMapper;
import com.ecomms.app.location.dto.LocationDTO;
import com.ecomms.app.product.model.ProductDTO;
import com.ecomms.app.product.model.ProductEntity;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/customers")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;
    private final CustomerMapper customerMapper;
    private final ProductMapper productMapper;
    private final BusinessOwnershipGuard ownershipGuard;

    // gets el name de user del Authentication actual
    // reutilizado en múltiples méall para evitar duplicación
    private String getUsername(Authentication authentication) {
        Authentication auth = authentication != null ? authentication : SecurityContextHolder.getContext().getAuthentication();
        if (auth == null || auth.getName() == null) {
            throw new IllegalStateException("User no authenticated");
        }
        return auth.getName();
    }

    @PostMapping
    public ResponseEntity<?> saveCustomer(@Valid @RequestBody CustomerDTO customerDTO) {
        try {
            CustomerDTO customerSaved = customerService.saveCustomer(customerDTO);
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("customer", customerSaved);
            response.put("message", "Customer saved successfully");
            
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Internal server error",
                    "message", e.getMessage()
                ));
        }
    }

    @GetMapping
    public ResponseEntity<List<CustomerDTO>> listAllCustomers() {
        List<CustomerDTO> customers = customerService.listAllCustomers();
        return ResponseEntity.ok(customers);
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getCustomer(@PathVariable Long id) {
        Optional<CustomerEntity> customer = customerService.getById(id);
        if (customer.isPresent()) {
            return ResponseEntity.ok(customerMapper.toDTO(customer.get()));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "message", "Customer not found"
            ));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateCustomer(@PathVariable Long id, @Valid @RequestBody CustomerDTO customerDTO) {
        Optional<CustomerEntity> customerExisting = customerService.getById(id);
        if (customerExisting.isPresent()) {
            CustomerEntity customerEntity = customerMapper.toEntity(customerDTO);
            CustomerEntity updated = customerService.updateCustomer(id, customerEntity);
            return ResponseEntity.ok(customerMapper.toDTO(updated));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "message", "Customer not found"
            ));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteCustomer(@PathVariable Long id) {
        Optional<CustomerEntity> customer = customerService.getById(id);
        if (customer.isPresent()) {
            customerService.deleteCustomer(id);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Customer deleted successfully"
            ));
        }
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(Map.of(
                "success", false,
                "message", "Customer not found"
            ));
    }

    @PostMapping("/{id}/location")
    public ResponseEntity<?> updateCustomerLocation(
            @PathVariable Long id,
            @Valid @RequestBody LocationDTO locationDTO) {
        ownershipGuard.requireCustomer(id);
        try {
            CustomerDTO updated = customerService.updateCustomerLocation(id, locationDTO);
            return ResponseEntity.ok(Map.of(
                "success", true,
                "customer", updated,
                "message", "Ubicación updated successfully"
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(Map.of(
                    "success", false,
                    "error", "Validation error",
                    "message", e.getMessage()
                ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of(
                    "success", false,
                    "error", "Failed to update location",
                    "message", e.getMessage()
                ));
        }
    }

    @GetMapping("/my-customer")
    public ResponseEntity<?> getMyCustomer(Authentication authentication) {
        try {
            String username = getUsername(authentication);
            CustomerDTO customer = customerService.getCustomerByUsername(username);
            if (customer != null) {
                return ResponseEntity.ok(customer);
            } else {
                return ResponseEntity.status(HttpStatus.NOT_FOUND)
                    .body(Map.of("error", "No customer profile found for this user"));
            }
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to get customer: " + e.getMessage()));
        }
    }

    // -------- Favorites (wishlist) --------

    @GetMapping("/favorites")
    public ResponseEntity<?> getFavorites(Authentication authentication) {
        try {
            String username = getUsername(authentication);
            List<ProductEntity> favorites = customerService.getFavoritesByUsername(username);
            List<ProductDTO> favoritesDTO = favorites.stream()
                .map(productMapper::toDTO)
                .collect(Collectors.toList());

            return ResponseEntity.ok(favoritesDTO);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to get favorites: " + e.getMessage()));
        }
    }

    @PostMapping("/favorites/{productId}")
    public ResponseEntity<?> addProductToFavorites(@PathVariable Long productId, Authentication authentication) {
        try {
            String username = getUsername(authentication);
            customerService.addProductToFavorites(username, productId);
            return ResponseEntity.ok(Map.of("success", true, "message", "Product added a favorites"));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to add a favorites: " + e.getMessage()));
        }
    }

    @DeleteMapping("/favorites/{productId}")
    public ResponseEntity<?> removeProductFromFavorites(@PathVariable Long productId, Authentication authentication) {
        try {
            String username = getUsername(authentication);
            customerService.deleteProductFromFavorites(username, productId);
            return ResponseEntity.ok(Map.of("success", true, "message", "Product deleted de favorites"));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to delete de favorites: " + e.getMessage()));
        }
    }

    @GetMapping("/favorites/{productId}/exists")
    public ResponseEntity<?> isProductFavorite(@PathVariable Long productId, Authentication authentication) {
        try {
            String username = getUsername(authentication);
            boolean favorite = customerService.isProductFavorite(username, productId);
            return ResponseEntity.ok(Map.of("favorite", favorite));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                .body(Map.of("error", e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest()
                .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(Map.of("error", "Failed to check favorite: " + e.getMessage()));
        }
    }
}
