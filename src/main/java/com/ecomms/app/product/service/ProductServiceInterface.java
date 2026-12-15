package com.ecomms.app.product.service;

import com.ecomms.app.product.model.ProductEntity;

import java.util.List;
import java.util.Optional;

public interface ProductServiceInterface {

    public ProductEntity createProduct(ProductEntity productEntity);
    public ProductEntity updateProduct(Long id, ProductEntity productEntityUpdated);
    public void deleteProduct(Long id);

    public List<ProductEntity> listProducts();
    public List<ProductEntity> listByCategory(String category);
    public List<ProductEntity> listByPriceGreaterThan(Double price);


    public Optional<ProductEntity> getById(Long id);

}
