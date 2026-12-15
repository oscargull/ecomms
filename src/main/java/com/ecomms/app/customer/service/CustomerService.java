package com.ecomms.app.customer.service;

import com.ecomms.app.customer.model.CustomerDTO;
import com.ecomms.app.customer.model.CustomerEntity;
import com.ecomms.app.location.dto.LocationDTO;
import com.ecomms.app.product.model.ProductEntity;
import com.ecomms.app.user.model.UserEntity;

import java.util.List;
import java.util.Optional;

public interface CustomerService {
    List<CustomerDTO> listAllCustomers();
    CustomerDTO saveCustomer(CustomerDTO customerDTO);
    CustomerDTO updateCustomerLocation(Long customerId, LocationDTO locationDTO);
    CustomerDTO getCustomerByUsername(String username);
    Optional<CustomerEntity> getById(Long id);
    CustomerEntity updateCustomer(Long id, CustomerEntity customerUpdated);
    void deleteCustomer(Long id);
    List<ProductEntity> getFavoritesByUsername(String username);
    void addProductToFavorites(String username, Long productId);
    void deleteProductFromFavorites(String username, Long productId);
    boolean isProductFavorite(String username, Long productId);
    void createCustomerFromUser(UserEntity user);
}
