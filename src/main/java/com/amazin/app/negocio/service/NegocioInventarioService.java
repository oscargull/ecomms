package com.amazin.app.business.service;

import com.amazin.app.business.model.BusinessEntity;
import com.amazin.app.business.model.BusinessInventoryEntity;
import com.amazin.app.business.repository.BusinessInventoryRepository;
import com.amazin.app.business.repository.BusinessRepository;
import com.amazin.app.product.model.ProductEntity;
import com.amazin.app.product.service.ProductService;
import com.amazin.app.product.repository.ProductRepository;

import java.util.List;
import java.util.stream.Collectors;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class BusinessInventoryService {

    private static final Logger logger = LoggerFactory.getLogger(BusinessInventoryService.class);

    private final BusinessRepository businessRepository;
    private final ProductRepository productRepository;
    private final BusinessInventoryRepository businessInventoryRepository;
    private final ProductService productService;

    public BusinessInventoryService(BusinessRepository businessRepository,
                                    ProductRepository productRepository,
                                    BusinessInventoryRepository businessInventoryRepository,
                                    ProductService productService) {
        this.businessRepository = businessRepository;
        this.productRepository = productRepository;
        this.businessInventoryRepository = businessInventoryRepository;
        this.productService = productService;
    }

    public List<ProductEntity> getInventoryByBusiness(Long businessId) {
        BusinessEntity business = getBusiness(businessId);
        return businessInventoryRepository.findByBusiness(business).stream()
                .map(BusinessInventoryEntity::getProduct)
                .collect(Collectors.toList());
    }

    public List<ProductEntity> getInventoryOnSaleByBusiness(Long businessId) {
        BusinessEntity business = getBusiness(businessId);
        return businessInventoryRepository.findByBusinessAndOnSaleTrue(business).stream()
                .map(BusinessInventoryEntity::getProduct)
                .collect(Collectors.toList());
    }

    @Transactional
    public void addProductToBusiness(Long businessId, ProductEntity productEntityFromDto) {
        BusinessEntity business = getBusiness(businessId);

        // verify o create product por código (barcode)
        if (productEntityFromDto.getCode() == null || productEntityFromDto.getCode().isBlank()) {
            throw new IllegalArgumentException("El código del product es requerido");
        }

        ProductEntity productEntity = productRepository.findByCode(productEntityFromDto.getCode())
                .orElseGet(() -> productRepository.save(productEntityFromDto));

        BusinessInventoryEntity inventory = getOrCreateInventory(business, productEntity);
        inventory.setQuantity(inventory.getQuantity() + 1);
        businessInventoryRepository.save(inventory);
    }

    @Transactional
    public void deleteProductFromBusiness(Long businessId, Long productId) {
        BusinessEntity business = getBusiness(businessId);
        ProductEntity productEntity = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));

        BusinessInventoryEntity inventory = businessInventoryRepository.findByBusinessAndProduct(business, productEntity);
        if (inventory != null) {
            if (inventory.getQuantity() > 1) {
                inventory.setQuantity(inventory.getQuantity() - 1);
                businessInventoryRepository.save(inventory);
            } else {
                businessInventoryRepository.deleteByBusinessAndProduct(business, productEntity);
            }
        }

        // delete product solo si ningún business lo tiene en inventory
        long remaining = businessInventoryRepository.countByProduct(productEntity);
        if (remaining == 0) {
            productRepository.deleteById(productId);
        }
    }

    @Transactional
    public void updateQuantityProduct(Long businessId, Long productId, Integer quantity) {
        BusinessEntity business = getBusiness(businessId);
        ProductEntity productEntity = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));

        BusinessInventoryEntity inventory = getOrCreateInventory(business, productEntity);
        inventory.setQuantity(quantity);
        businessInventoryRepository.save(inventory);
    }

    @Transactional
    public void setProductsOnSale(Long businessId, List<Long> productIds, java.math.BigDecimal salePrice) {
        BusinessEntity business = getBusiness(businessId);

        for (Long productId : productIds) {
            ProductEntity productEntity = productRepository.findById(productId)
                    .orElseThrow(() -> new IllegalArgumentException("Product not found: " + productId));

            BusinessInventoryEntity inventory = getOrCreateInventory(business, productEntity);
            inventory.setOnSale(true);
            if (salePrice != null) {
                inventory.setSalePrice(salePrice);
            }
            businessInventoryRepository.save(inventory);
        }
    }

    @Transactional
    public void setProductOnSale(Long businessId, Long productId, boolean onSale, java.math.BigDecimal salePrice) {
        BusinessEntity business = getBusiness(businessId);
        ProductEntity productEntity = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));

        BusinessInventoryEntity inventory = getOrCreateInventory(business, productEntity);
        inventory.setOnSale(onSale);
        if (salePrice != null) {
            inventory.setSalePrice(salePrice);
        }

        if (onSale) {
            productService.ensureEmbeddingForActivation(productEntity);
        } else {
            logger.debug("Product {} removido de sale para business {}", productId, businessId);
        }
        businessInventoryRepository.save(inventory);
    }

    @Transactional
    public void setProductOnOffer(Long businessId, Long productId, boolean onOffer, java.math.BigDecimal discountedPrice) {
        BusinessEntity business = getBusiness(businessId);
        ProductEntity productEntity = productRepository.findById(productId)
                .orElseThrow(() -> new IllegalArgumentException("Product not found"));

        BusinessInventoryEntity inventory = getOrCreateInventory(business, productEntity);
        inventory.setOnOffer(onOffer);
        if (onOffer) {
            if (discountedPrice == null) {
                throw new IllegalArgumentException("discountedPrice es requerido cuando el product está en offer");
            }
            inventory.setDiscountedPrice(discountedPrice);
        } else {
            inventory.setDiscountedPrice(null);
        }

        businessInventoryRepository.save(inventory);
    }

    // método helper para get business por ID
    private BusinessEntity getBusiness(Long businessId) {
        return businessRepository.findById(businessId)
                .orElseThrow(() -> new IllegalArgumentException("Business no found"));
    }

    // método helper para get o create inventory
    private BusinessInventoryEntity getOrCreateInventory(BusinessEntity business, ProductEntity product) {
        BusinessInventoryEntity inventory = businessInventoryRepository.findByBusinessAndProduct(business, product);
        if (inventory == null) {
            inventory = new BusinessInventoryEntity();
            inventory.setBusiness(business);
            inventory.setProduct(product);
            inventory.setQuantity(0);
        }
        return inventory;
    }
}

