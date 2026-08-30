package com.amazin.app.customer.service;

import com.amazin.app.customer.model.CustomerDTO;
import com.amazin.app.customer.model.CustomerEntity;
import com.amazin.app.customer.model.CustomerFavoriteEntity;
import com.amazin.app.customer.model.CustomerFavoriteId;
import com.amazin.app.customer.model.CustomerMapper;
import com.amazin.app.customer.repository.CustomerFavoriteRepository;
import com.amazin.app.customer.repository.CustomerRepository;
import com.amazin.app.location.model.LocationEntity;
import com.amazin.app.location.dto.LocationDTO;
import com.amazin.app.location.service.LocationService;
import com.amazin.app.product.model.ProductEntity;
import com.amazin.app.product.repository.ProductRepository;
import com.amazin.app.user.model.UserEntity;
import com.amazin.app.user.repository.UserRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class CustomerServiceImpl implements CustomerService {

    private static final Logger logger = LoggerFactory.getLogger(CustomerServiceImpl.class);
    
    private final CustomerRepository customerRepository;
    private final CustomerMapper customerMapper;
    private final LocationService locationService;
    private final UserRepository userRepository;
    private final CustomerFavoriteRepository customerFavoriteRepository;
    private final ProductRepository productRepository;

    public CustomerServiceImpl(
            CustomerRepository customerRepository,
            CustomerMapper customerMapper,
            LocationService locationService,
            UserRepository userRepository,
            CustomerFavoriteRepository customerFavoriteRepository,
            ProductRepository productRepository) {
        this.customerRepository = customerRepository;
        this.customerMapper = customerMapper;
        this.locationService = locationService;
        this.userRepository = userRepository;
        this.customerFavoriteRepository = customerFavoriteRepository;
        this.productRepository = productRepository;
    }

    @Override
    public List<CustomerDTO> listAllCustomers() {
        List<CustomerEntity> customers = customerRepository.findAll();
        return customers.stream()
            .map(customerMapper::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public CustomerEntity updateCustomer(Long id, CustomerEntity customerUpdated) {
        Optional<CustomerEntity> customerExisting = customerRepository.findById(id);
        if (customerExisting.isPresent()) {
            CustomerEntity customer = customerExisting.get();
            customer.setName(customerUpdated.getName());
            customer.setLastNames(customerUpdated.getLastNames());
            customer.setPhone(customerUpdated.getPhone());
            customer.setLocation(locationService.merge(
                    customer.getLocation(),
                    customerUpdated.getLocation()
            ));
            return customerRepository.save(customer);
        }
        return null;
    }

    @Override
    public void deleteCustomer(Long id) {
        customerRepository.deleteById(id);
    }

    @Override
    public Optional<CustomerEntity> getById(Long id) {
        return customerRepository.findById(id);
    }

    @Override
    public CustomerDTO saveCustomer(CustomerDTO customerDTO) {
        CustomerEntity customerEntity = customerMapper.toEntity(customerDTO);
        customerEntity.setLocation(locationService.merge(null, customerEntity.getLocation()));
        CustomerEntity saved = customerRepository.save(customerEntity);
        return customerMapper.toDTO(saved);
    }

    @Override
    public CustomerDTO updateCustomerLocation(Long customerId, LocationDTO locationDTO) {
        logger.info("Actualizando location del customer con ID: {}", customerId);
        
        if (locationDTO == null) {
            throw new IllegalArgumentException("LocationDTO no puede ser nulo");
        }

        if (locationDTO.getLatitude() == null || locationDTO.getLongitude() == null) {
            throw new IllegalArgumentException("Latitude y longitude son requeridas");
        }

        CustomerEntity customer = customerRepository.findById(customerId)
            .orElseThrow(() -> new IllegalArgumentException("Customer not found con ID: " + customerId));

        // update o create localización usando LocationService
        LocationEntity existingLocation = customer.getLocation();
        LocationEntity updatedLocation = locationService.updateLocation(
            existingLocation, 
            locationDTO
        );
        
        customer.setLocation(updatedLocation);
        CustomerEntity saved = customerRepository.save(customer);
        return customerMapper.toDTO(saved);
    }

    @Override
    public CustomerDTO getCustomerByUsername(String username) {
        UserEntity user = userRepository.findByUsername(username)
            .orElseThrow(() -> new IllegalArgumentException("User no found: " + username));
        
        Optional<CustomerEntity> customer = customerRepository.findByUser(user);
        return customer.map(customerMapper::toDTO).orElse(null);
    }

    @Override
    public List<ProductEntity> getFavoritesByUsername(String username) {
        CustomerEntity customer = getCustomerByUser(username);

        return customerFavoriteRepository.findByCustomer(customer).stream()
            .map(CustomerFavoriteEntity::getProduct)
            .collect(Collectors.toList());
    }

    @Override
    public void addProductToFavorites(String username, Long productId) {
        CustomerEntity customer = getCustomerByUser(username);
        ProductEntity product = productRepository.findById(productId)
            .orElseThrow(() -> new IllegalArgumentException("Product not found: " + productId));

        if (customerFavoriteRepository.existsByCustomerAndProduct(customer, product)) {
            return; // ya es favorite, no make nada
        }

        CustomerFavoriteEntity favorite = new CustomerFavoriteEntity();
        favorite.setId(new CustomerFavoriteId(customer.getCustomerId(), product.getProductId()));
        favorite.setCustomer(customer);
        favorite.setProduct(product);
        // added_date se rellena automáticamente por @CreationTimestamp
        customerFavoriteRepository.save(favorite);
    }

    @Override
    public void deleteProductFromFavorites(String username, Long productId) {
        CustomerEntity customer = getCustomerByUser(username);
        ProductEntity product = productRepository.findById(productId)
            .orElseThrow(() -> new IllegalArgumentException("Product not found: " + productId));

        customerFavoriteRepository.deleteByCustomerAndProduct(customer, product);
    }

    @Override
    public boolean isProductFavorite(String username, Long productId) {
        CustomerEntity customer = getCustomerByUser(username);
        ProductEntity product = productRepository.findById(productId)
            .orElseThrow(() -> new IllegalArgumentException("Product not found: " + productId));

        return customerFavoriteRepository.existsByCustomerAndProduct(customer, product);
    }

    // método helper para get CustomerEntity por username, reutilizado en múltiples méall
    private CustomerEntity getCustomerByUser(String username) {
        UserEntity user = userRepository.findByUsername(username)
            .orElseThrow(() -> new IllegalArgumentException("User no found: " + username));
        return customerRepository.findByUser(user)
            .orElseThrow(() -> new IllegalArgumentException("Customer not found para el user: " + username));
    }

    // crea automáticamente un perfil de Customer cuando un user se registra con rol CUSTOMER
    // similar a como createBusinessFromPOI funciona para users SELLER
    @Override
    public void createCustomerFromUser(UserEntity user) {
        // verify si el customer ya existe para este user
        if (customerRepository.findByUser(user).isPresent()) {
            return; // customer ya existe, saltar creación
        }

        // create nueva entity Customer
        CustomerEntity customer = new CustomerEntity();
        customer.setUser(user);
        
        // usar name del user, o username como alternativa
        String name = user.getName();
        if (name == null || name.trim().isEmpty()) {
            name = user.getUsername();
        }
        customer.setName(name);
        
        // establecer valores por defecto
        customer.setActive(true);
        
        // save customer
        customerRepository.save(customer);
    }
}

