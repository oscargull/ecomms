package com.ecomms.app.transaction.purchase.controller;

import com.ecomms.app.customer.model.CustomerEntity;
import com.ecomms.app.customer.repository.CustomerRepository;
import com.ecomms.app.business.model.BusinessEntity;
import com.ecomms.app.business.service.BusinessService;
import com.ecomms.app.business.repository.BusinessInventoryRepository;
import com.ecomms.app.product.model.ProductEntity;
import com.ecomms.app.product.model.ProductCategory;
import com.ecomms.app.product.repository.ProductRepository;
import com.ecomms.app.location.model.LocationEntity;
import com.ecomms.app.location.service.GeoService;
import com.ecomms.app.transaction.purchase.dto.CheckoutItemRequest;
import com.ecomms.app.transaction.purchase.dto.CheckoutRequest;
import com.ecomms.app.transaction.purchase.dto.PurchaseDeliverySummaryDTO;
import com.ecomms.app.transaction.purchase.dto.PurchaseItemApprovalRequest;
import com.ecomms.app.transaction.purchase.model.PurchaseEntity;
import com.ecomms.app.transaction.purchase.model.PurchaseItemDTO;
import com.ecomms.app.transaction.purchase.model.PurchaseItemEntity;
import com.ecomms.app.transaction.purchase.model.PurchaseItemMapper;
import com.ecomms.app.transaction.purchase.repository.PurchaseItemRepository;
import com.ecomms.app.transaction.purchase.service.PurchaseService;
import com.ecomms.app.transaction.invoice.model.InvoiceEntity;
import com.ecomms.app.transaction.invoice.service.InvoiceService;
import com.ecomms.app.user.model.UserEntity;
import com.ecomms.app.user.repository.UserRepository;
import com.ecomms.app.business.service.BusinessCustomersService;
import com.ecomms.app.common.toast.ToastService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;
import lombok.extern.slf4j.Slf4j;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/purchases")
@Slf4j
public class PurchaseController {

    @Autowired
    private PurchaseService purchaseService;

    @Autowired
    private BusinessService businessService;

    @Autowired
    private BusinessInventoryRepository businessInventoryRepository;

    @Autowired
    private PurchaseItemRepository purchaseItemRepository;

    @Autowired
    private PurchaseItemMapper purchaseItemMapper;

    @Autowired
    private ProductRepository productRepository;

    @Autowired
    private CustomerRepository customerRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private GeoService geoService;

    @Autowired
    private BusinessCustomersService businessCustomersService;

    @Autowired
    private InvoiceService invoiceService;

    @Autowired
    private ToastService toastService;

    @GetMapping(produces = MediaType.APPLICATION_JSON_VALUE)
    public List<PurchaseEntity> listPurchases() {
        return purchaseService.listPurchases();
    }

    @GetMapping("/{id}")
    public ResponseEntity<PurchaseEntity> getPurchase(@PathVariable Long id) {
        PurchaseEntity purchase = purchaseService.searchPurchasesById(id);
        return (purchase != null) ? ResponseEntity.ok(purchase) : ResponseEntity.notFound().build();
    }

    /**
     * Returns a small delivery summary for a specific purchase:
     * number of stores involved, how many have approved all their items,
     * total number of lines and how many are approved. If a calculated
     * delivery route exists, it also includes total distance and simplified
     * geometry for drawing a map on the frontend.
     */
    @GetMapping("/{id}/summary-delivery")
    public ResponseEntity<?> getSummaryDelivery(@PathVariable Long id) {
        try {
            PurchaseDeliverySummaryDTO summary = purchaseService.buildSummaryDelivery(id);
            return ResponseEntity.ok(summary);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            log.error("Failed to get el summary de delivery para la purchase {}", id, e);
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "No se pudo get el summary de delivery de la purchase"));
        }
    }

    /**
     * Devuelve las purchases asociadas al customer authenticated.
     * Útil para la vista "Mis Orders" de cualquier usuario autenticado.
     */
    @GetMapping("/my-purchases")
    public ResponseEntity<?> getMyPurchases(Authentication authentication) {
        try {
            Authentication auth = authentication != null ? authentication : SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || auth.getName() == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "User no authenticated"));
            }

            UserEntity user = userRepository.findByUsername(auth.getName())
                    .orElseThrow(() -> new IllegalStateException("User no found"));

            CustomerEntity customer = customerRepository.findByUser(user)
                    .orElseThrow(() -> new IllegalStateException("El user no tiene un perfil de customer asociado"));

            List<PurchaseEntity> purchases = purchaseService.listByCustomer(customer.getCustomerId());

            // Se devuelve la entity completa por simplicidad. Si se necesitara,
            // se podría create un DTO específico para exponer sólo los campos de UI.
            return ResponseEntity.ok(purchases);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "No se pudieron get las purchases del customer"));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePurchaseAPI(@PathVariable Long id) {
        purchaseService.deletePurchase(id);
        return ResponseEntity.noContent().build();
    }

    // Get purchase por ID
    @GetMapping("/search")
    public String searchPurchase(
            @RequestParam(required = false) Long purchaseId,
            Model model) {
        PurchaseEntity purchase = purchaseService.searchPurchasesById(purchaseId);
        model.addAttribute("purchase", purchase);
        model.addAttribute("purchaseId", purchaseId);
        return "search_order";
    }

    // Edit Purchase
    @GetMapping("/purchase/edit/{id}")
    public String editPurchase(@PathVariable Long id, Model model) {
        PurchaseEntity purchase = purchaseService.searchPurchasesById(id);
        if (purchase != null) {
            model.addAttribute("purchase", purchase);
            return "edit_order";
        } else {
            model.addAttribute("message", "Purchase not found.");
            return "search_order";
        }
    }

    // Update Purchase
    @PostMapping("/purchase/edit/{id}")
    public String updatePurchase(@PathVariable Long id, @ModelAttribute PurchaseEntity updatedPurchase, Model model) {
        PurchaseEntity purchase = purchaseService.searchPurchasesById(id);
        if (purchase != null) {
            purchase.setStatus(updatedPurchase.getStatus());
            purchase.setPurchaseDate(updatedPurchase.getPurchaseDate());
            purchase.setExpectedDeliveryDate(updatedPurchase.getExpectedDeliveryDate());
            purchase.setActualDeliveryDate(updatedPurchase.getActualDeliveryDate());
            purchase.setDescription(updatedPurchase.getDescription());
            purchase.setTotalPrice(updatedPurchase.getTotalPrice());
            purchase.setDeliveryAddress(updatedPurchase.getDeliveryAddress());
            purchaseService.save(purchase);
            model.addAttribute("message", "Purchase updated successfully!");
        } else {
            model.addAttribute("message", "Purchase not found.");
        }
        return "search_order";
    }

    // Delete Purchase
    @GetMapping("/purchase/delete/{id}")
    public String deletePurchaseView(@PathVariable Long id, Model model) {
        PurchaseEntity purchase = purchaseService.searchPurchasesById(id);
        if (purchase != null) {
            purchaseService.deletePurchase(id);
            model.addAttribute("message", "Purchase deleted successfully.");
        } else {
            model.addAttribute("message", "Purchase not found.");
        }
        return "search_order";
    }

    @GetMapping("/make-purchase/form")
    public ResponseEntity<Map<String, Object>> getMakePurchaseForm() {
        Map<String, Object> formData = new HashMap<>();
        formData.put("businesses", businessService.listBusinesses());
        return ResponseEntity.ok(formData);
    }

    @PostMapping("/make-purchase")
    public ResponseEntity<PurchaseEntity> makePurchase(@RequestBody PurchaseEntity purchase) {
        PurchaseEntity newPurchase = purchaseService.createPurchase(purchase);
        return ResponseEntity.ok(newPurchase);
    }

    @PostMapping("/checkout")
    @Transactional
    public ResponseEntity<?> checkout(@Valid @RequestBody CheckoutRequest request, Authentication authentication) {
        try {
            Authentication auth = authentication != null ? authentication : SecurityContextHolder.getContext().getAuthentication();
            if (auth == null || auth.getName() == null) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                        .body(Map.of("error", "User no authenticated"));
            }

            UserEntity user = userRepository.findByUsername(auth.getName())
                    .orElseThrow(() -> new IllegalStateException("User no found"));

            CustomerEntity customer = customerRepository.findByUser(user)
                    .orElseThrow(() -> new IllegalStateException("El user no tiene un perfil de customer asociado"));

            List<CheckoutItemRequest> itemRequests = request.getItems();
            if (itemRequests == null || itemRequests.isEmpty()) {
                throw new IllegalArgumentException("La purchase debe include al menos un product");
            }

            PurchaseEntity purchase = new PurchaseEntity();
            purchase.setCustomer(customer);
            purchase.setStatus(PurchaseEntity.PurchaseStatus.PENDING);
            purchase.setPurchaseDate(LocalDateTime.now());
            purchase.setDeliveryAddress(request.getDeliveryAddress());
            purchase.setDescription(request.getNotes());
            purchase.setPaymentMethod(request.getPaymentMethod());
            if (request.getContact() != null) {
                purchase.setContactName(request.getContact().getName());
                purchase.setContactEmail(request.getContact().getEmail());
                purchase.setContactPhone(request.getContact().getPhone());
            }

            BigDecimal total = BigDecimal.ZERO;
            BigDecimal deliveryCost = BigDecimal.ZERO;
            List<PurchaseItemEntity> items = new ArrayList<>();
            // Mapa para agrupar por business y evitar apply varias veces el mismo suplemento
            Map<Long, BusinessEntity> businessesById = new HashMap<>();

            for (CheckoutItemRequest itemRequest : itemRequests) {
                ProductEntity product = resolveProduct(itemRequest);
                Long businessId = itemRequest.getBusinessId();
                if (businessId == null) {
                    throw new IllegalArgumentException("Cada product debe indicar la store donde se purchaserá");
                }

                BusinessEntity business = businessService.getById(businessId)
                        .orElseThrow(() -> new IllegalArgumentException("Business no found con id: " + businessId));
                businessesById.putIfAbsent(businessId, business);

                if (!businessInventoryRepository.existsByBusinessAndProduct(business, product)) {
                    throw new IllegalArgumentException(
                            String.format("El product %s no está available en la store seleccionada", product.getTitle()));
                }

                Integer quantity = itemRequest.getQuantity() != null ? itemRequest.getQuantity() : 1;
                BigDecimal unitPrice = itemRequest.getUnitPrice() != null
                        ? itemRequest.getUnitPrice()
                        : (product.getPrice() != null ? product.getPrice() : BigDecimal.ZERO);
                BigDecimal subtotal = unitPrice.multiply(BigDecimal.valueOf(quantity));

                total = total.add(subtotal);

                PurchaseItemEntity item = new PurchaseItemEntity();
                item.setPurchase(purchase);
                item.setProduct(product);
                item.setBusiness(business);
                item.setQuantity(quantity);
                item.setUnitPrice(unitPrice);
                item.setSubtotal(subtotal);
                item.setApproved(Boolean.FALSE);
                items.add(item);
            }

            // Calculate suplementos de delivery en función del radio configurado por cada business
            // y la localización del customer.
            LocationEntity customerLocation = customer.getLocation();
            if (customerLocation != null
                    && customerLocation.getLatitude() != null
                    && customerLocation.getLongitude() != null) {
                double customerLat = customerLocation.getLatitude().doubleValue();
                double customerLon = customerLocation.getLongitude().doubleValue();

                for (BusinessEntity business : businessesById.values()) {
                    if (business == null || business.getLocation() == null) {
                        continue;
                    }
                    if (business.getLocation().getLatitude() == null
                            || business.getLocation().getLongitude() == null) {
                        continue;
                    }

                    // Si no hay radio configurado, interpretamos que no hay límite explícito
                    // de prices y no aplicamos suplemento.
                    if (business.getDeliveryRadiusKm() == null
                            || business.getDeliveryRadiusKm().compareTo(BigDecimal.ZERO) <= 0) {
                        continue;
                    }

                    // Si el customer es VIP para este business, no aplicamos suplemento
                    if (businessCustomersService.esVip(business.getBusinessId(), customer.getCustomerId())) {
                        continue;
                    }

                    double businessLat = business.getLocation().getLatitude().doubleValue();
                    double businessLon = business.getLocation().getLongitude().doubleValue();

                    Double distanceKm = geoService.calculateDistance(
                            businessLat,
                            businessLon,
                            customerLat,
                            customerLon
                    );

                    if (distanceKm != null
                            && BigDecimal.valueOf(distanceKm).compareTo(business.getDeliveryRadiusKm()) > 0) {
                        BigDecimal extra = business.getDeliveryExtraCostOutsideRadius();
                        if (extra != null && extra.compareTo(BigDecimal.ZERO) > 0) {
                            deliveryCost = deliveryCost.add(extra);
                        }
                    }
                }
            }

            purchase.setDeliveryCost(deliveryCost);
            purchase.setTotalPrice(total.add(deliveryCost));
            PurchaseEntity savedPurchase = purchaseService.createPurchase(purchase);
            items.forEach(item -> item.setPurchase(savedPurchase));
            List<PurchaseItemEntity> savedItems = purchaseItemRepository.saveAll(items);

            // Generate invoice con el detalle económico congelado
            InvoiceEntity invoice = invoiceService.generateInvoice(savedPurchase, savedItems, request);

            // Send toast de confirmación al customer
            try {
                String username = user.getUsername();
                String message = String.format(
                    "¡Order confirmado! Código #%d. Te avisaremos cuando la store lo procese.",
                    savedPurchase.getPurchaseId()
                );
                toastService.success(username, message);
            } catch (Exception e) {
                log.warn("Failed to send toast de checkout", e);
            }

            Map<String, Object> response = new HashMap<>();
            response.put("purchaseId", savedPurchase.getPurchaseId());
            response.put("status", savedPurchase.getStatus());
            response.put("total", savedPurchase.getTotalPrice());
            response.put("deliveryCost", savedPurchase.getDeliveryCost());
            response.put("invoiceId", invoice.getInvoiceId());
            response.put("invoiceNumber", invoice.getNumber());
            response.put("items", items.stream()
                    .map(item -> Map.of(
                            "productId", item.getProduct().getProductId(),
                            "quantity", item.getQuantity(),
                            "subtotal", item.getSubtotal(),
                            "businessId", item.getBusiness().getBusinessId(),
                            "approved", item.getApproved()))
                    .collect(Collectors.toList()));

            return ResponseEntity.ok(response);
        } catch (IllegalArgumentException | IllegalStateException e) {
            return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                    .body(Map.of("error", e.getMessage()));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                    .body(Map.of("error", "No se pudo complete la purchase", "details", e.getMessage()));
        }
    }

    @GetMapping("/businesses/{businessId}/items")
    public ResponseEntity<List<PurchaseItemDTO>> listItemsByBusiness(
            @PathVariable Long businessId,
            @RequestParam(name = "onlyPending", defaultValue = "true") boolean onlyPending) {
        List<PurchaseItemEntity> items = onlyPending
                ? purchaseItemRepository.findByBusiness_BusinessIdAndApprovedFalse(businessId)
                : purchaseItemRepository.findByBusiness_BusinessId(businessId);
        List<PurchaseItemDTO> dtoList = items.stream()
                .map(purchaseItemMapper::toDTO)
                .collect(Collectors.toList());
        return ResponseEntity.ok(dtoList);
    }

    @PostMapping("/items/{itemId}/approve")
    public ResponseEntity<?> updateItemApproval(@PathVariable Long itemId, @RequestBody(required = false) PurchaseItemApprovalRequest request) {
        log.info("📦 [Approval] Approval de item {} solicitada. Request: {}", itemId, request);
        
        PurchaseItemEntity item = purchaseItemRepository.findById(itemId)
                .orElseThrow(() -> new IllegalArgumentException("Item no found"));

        boolean approved = request == null || request.getApproved() == null ? true : request.getApproved();
        item.setApproved(approved);
        purchaseItemRepository.save(item);
        log.info("📦 [Approval] Item {} {} por store", itemId, approved ? "approved" : "rejected");

        PurchaseEntity purchase = item.getPurchase();
        if (purchase == null) {
            log.warn("📦 [Approval] Item {} no tiene purchase asociada", itemId);
            return ResponseEntity.ok(purchaseItemMapper.toDTO(item));
        }
        
        log.info("📦 [Approval] Item {} pertenece a purchase {} (status actual: {})", 
                itemId, purchase.getPurchaseId(), purchase.getStatus());
        
        if (!approved && purchase.getStatus() != PurchaseEntity.PurchaseStatus.PENDING) {
            purchase.setStatus(PurchaseEntity.PurchaseStatus.PENDING);
            purchaseService.save(purchase);
            log.info("📦 [Approval] Status de purchase {} revertido a PENDING debido a rechazo de item", purchase.getPurchaseId());
        }

        if (approved) {
            log.info("📦 [Approval] Item {} approved. Verificando si purchase {} está lista para start delivery en Redis...", 
                    itemId, purchase.getPurchaseId());
            purchaseService.startDeliverySiPurchaseLista(purchase.getPurchaseId());
            log.info("📦 [Approval] Verificación de delivery completada para purchase {}", purchase.getPurchaseId());
        }

        return ResponseEntity.ok(purchaseItemMapper.toDTO(item));
    }

    /*@PostMapping("/{id}/delete")
    public String deletePurchase(@PathVariable Long id, Model model){
        purchaseService.deletePurchase(id);
        List<PurchaseEntity> purchases = purchaseService.listPurchases();
        model.addAttribute("purchases", purchases);
        return "order_list";
    }*/

    @SuppressWarnings({"null", "ConstantConditions"})
    private ProductEntity resolveProduct(CheckoutItemRequest itemRequest) {
        if (itemRequest.getProductId() != null) {
            Long productId = itemRequest.getProductId();
            return productRepository.findById(Objects.requireNonNull(productId))
                    .orElseThrow(() -> new IllegalArgumentException(
                            "Product not found con id: " + productId));
        }

        if (itemRequest.getCode() != null && !itemRequest.getCode().isBlank()) {
            Optional<ProductEntity> existing = productRepository.findByCode(itemRequest.getCode());
            if (existing.isPresent()) {
                return existing.orElseThrow();
            }
        }
        //TODO IMPORTANTE aqui me quedé
        ProductEntity newProduct = productRepository.save(buildProductFromRequest(itemRequest));
        return newProduct;
    }

    private ProductEntity buildProductFromRequest(CheckoutItemRequest itemRequest) {
        ProductEntity product = new ProductEntity();
        product.setTitle(itemRequest.getTitle());
        product.setPrice(itemRequest.getUnitPrice());
        product.setDescription(itemRequest.getDescription());
        product.setCategory(ProductCategory.fromKey(itemRequest.getCategory()));
        product.setImageUrl(itemRequest.getImageUrl());
        product.setBrand(itemRequest.getBrand());
        product.setBasePrice(itemRequest.getBasePrice());
        product.setCode(itemRequest.getCode());
        //product.setQuantity(itemRequest.getQuantity().toString());
        return product;
    }

   /* private String generateProductCode(CheckoutItemRequest itemRequest) {
        if (itemRequest.getCode() != null && !itemRequest.getCode().isBlank()) {
            return itemRequest.getCode();
        }
        return "CHK-" + UUID.randomUUID();
    }*/
}
