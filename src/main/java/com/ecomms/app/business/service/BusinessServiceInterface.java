package com.ecomms.app.business.service;

import com.ecomms.app.business.model.BusinessEntity;
import com.ecomms.app.business.dto.SetupRequest;
import com.ecomms.app.user.model.UserEntity;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface BusinessServiceInterface {
    BusinessEntity createBusiness(BusinessEntity business);

    List<BusinessEntity> listBusinesses();

    Optional<BusinessEntity> getById(Long id);

    void deleteBusiness(Long id);

    BusinessEntity createBusinessFromPOI(String username, Map<String, Object> poiData);

    void addBusinessToUser(String username, Long businessId);

    Optional<BusinessEntity> getBusinessByUser(String username);

    UserEntity completeUserSetup(BusinessEntity business, SetupRequest request);
}
