package com.ecomms.app.business.service;

import com.ecomms.app.location.model.LocationEntity;
import com.ecomms.app.business.model.BusinessEntity;
import com.ecomms.app.business.dto.SetupRequest;
import com.ecomms.app.business.repository.BusinessRepository;
import com.ecomms.app.customer.service.CustomerService;
import com.ecomms.app.user.model.RoleEntity;
import com.ecomms.app.user.model.UserEntity;
import com.ecomms.app.user.repository.RoleRepository;
import com.ecomms.app.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import com.ecomms.app.admin.service.DashboardEventService;

import java.math.BigDecimal;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

@Service
@RequiredArgsConstructor
@Slf4j
public class BusinessService implements BusinessServiceInterface {

    private final BusinessRepository repository;
    private final UserRepository userRepository;
    private final DashboardEventService dashboardEventService;
    private final RoleRepository roleRepository;
    private final PasswordEncoder passwordEncoder;
    private final CustomerService customerService;

    @Override
    public BusinessEntity createBusiness(BusinessEntity business) {
        return repository.save(business);
    }

    @Override
    public List<BusinessEntity> listBusinesses() {
        return repository.findAll();
    }

    @Override
    public Optional<BusinessEntity> getById(Long id) {
        return repository.findById(id);
    }

    @Override
    public void deleteBusiness(Long id) {
        repository.deleteById(id);
    }

    @Override
    public BusinessEntity createBusinessFromPOI(String username, Map<String, Object> poiData) {
        // Get user entity if username is provided (optional - for pending businesses)
        UserEntity user = null;
        if (username != null && !username.trim().isEmpty()) {
            user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User no found: " + username));
        }

        String name = (String) poiData.get("name");
        if (name == null || name.trim().isEmpty()) {
            throw new RuntimeException("El name del business es requerido");
        }

        // Check if business with this name already exists
        if (repository.findByName(name).isPresent()) {
            throw new RuntimeException("Ya existe un business con el name: " + name);
        }

        // Create business from POI data
        BusinessEntity business = new BusinessEntity();
        business.setUser(user); // Puede ser null para businesses pending
        business.setName(name);
        
        // Map type
        String typeStr = (String) poiData.get("type");
        try {
            business.setType(BusinessEntity.BusinessType.valueOf(typeStr));
        } catch (IllegalArgumentException e) {
            business.setType(BusinessEntity.BusinessType.other);
        }

        LocationEntity location = business.getLocation();
        if (location == null) {
            location = new LocationEntity();
        }
        location.setLatitude(toBigDecimal(poiData.get("latitude")));
        location.setLongitude(toBigDecimal(poiData.get("longitude")));
        location.setFullAddress((String) poiData.getOrDefault("fullAddress", poiData.get("address")));
        location.setCity((String) poiData.get("city"));
        location.setPostalCode((String) poiData.get("postalCode"));
        location.setCountry((String) poiData.get("country"));
        location.setNeighborhood((String) poiData.get("neighborhood"));
        location.setReference((String) poiData.get("reference"));
        business.setLocation(location);

        // Set contact info
        business.setPhone((String) poiData.get("phone"));
        business.setEmail((String) poiData.get("email"));
        business.setWebsite((String) poiData.get("website"));

        // Set metadata
        String sourceStr = (String) poiData.get("source");
        if (sourceStr != null) {
            try {
                business.setSource(BusinessEntity.Source.valueOf(sourceStr));
            } catch (IllegalArgumentException e) {
                business.setSource(BusinessEntity.Source.OSM);
            }
        } else {
            business.setSource(BusinessEntity.Source.OSM);
        }

        business.setActive(poiData.get("active") != null ? (Boolean) poiData.get("active") : true);
        business.setVerified(poiData.get("verified") != null ? (Boolean) poiData.get("verified") : true);

        BusinessEntity savedBusiness = repository.save(business);
        
        // publish evento de business pending si no está verified
        if (Boolean.FALSE.equals(savedBusiness.getVerified())) {
            try {
                dashboardEventService.businessPendingApproval(
                    savedBusiness.getBusinessId().toString(),
                    savedBusiness.getName()
                );
            } catch (Exception e) {
                log.warn("Failed to publish evento de business pending: {}", e.getMessage());
            }
        }
        
        return savedBusiness;
    }

    @Override
    public void addBusinessToUser(String username, Long businessId) {
        UserEntity user = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User no found: " + username));

        BusinessEntity business = repository.findById(businessId)
            .orElseThrow(() -> new RuntimeException("Business no found: " + businessId));

        if (business.getUser() == null) {
            business.setUser(user);
            repository.save(business);
            return;
        }

        if (business.getUser().getUser_id() != user.getUser_id()) {
            throw new IllegalArgumentException("El business ya tiene un user asignado.");
        }

        // El negocio ya pertenece a este usuario: idempotente, no hay que hacer nada.
    }

    @Override
    public Optional<BusinessEntity> getBusinessByUser(String username) {
        UserEntity user = userRepository.findByUsername(username)
            .orElseThrow(() -> new RuntimeException("User no found: " + username));
        return repository.findByUser(user).stream().findFirst();
    }

    @Override
    public UserEntity completeUserSetup(BusinessEntity business, SetupRequest request) {
        if (business == null) {
            throw new IllegalArgumentException("El business es obligatorio para complete el setup.");
        }
        // Public endpoint: never touch the account of a store that already has an owner.
        if (business.getUser() != null) {
            throw new IllegalStateException("El business ya tiene un propietario.");
        }

        userRepository.findByUsername(request.getUsername()).ifPresent(existing -> {
            throw new IllegalArgumentException("El name de user ya está en uso.");
        });

        UserEntity user = new UserEntity();
        user.setUsername(request.getUsername());
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setActive(Boolean.TRUE);
        user.setRoles(resolveUserRoles());

        if (StringUtils.hasText(request.getName())) {
            user.setName(request.getName());
        }
        if (StringUtils.hasText(request.getEmail())) {
            String email = request.getEmail().trim().toLowerCase(Locale.ROOT);
            userRepository.findByEmail(email).ifPresent(existing -> {
                throw new IllegalArgumentException("El email ya está en uso.");
            });
            user.setEmail(email);
        }

        UserEntity saved = userRepository.save(user);
        customerService.createCustomerFromUser(saved);
        business.setUser(saved);
        repository.save(business);
        return saved;
    }

    private Set<RoleEntity> resolveUserRoles() {
        RoleEntity userRole = roleRepository.findByName("USER")
                .orElseThrow(() -> new IllegalStateException("Rol USER no encontrado"));
        return new LinkedHashSet<>(Set.of(userRole));
    }

    private BigDecimal toBigDecimal(Object value) {
        if (value == null) {
            return null;
        }
        try {
            return new BigDecimal(value.toString());
        } catch (NumberFormatException e) {
            return null;
        }
    }
}
