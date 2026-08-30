package com.amazin.app.business.service;

import com.amazin.app.business.model.BusinessEntity;
import com.amazin.app.business.dto.SetupRequest;
import com.amazin.app.user.model.UserEntity;

import java.util.List;
import java.util.Map;
import java.util.Optional;

public interface BusinessServiceInterface {
    BusinessEntity createBusiness(BusinessEntity business);

    List<BusinessEntity> listBusinesses();

    Optional<BusinessEntity> getById(Long id);

    void deleteBusiness(Long id);

    BusinessEntity createBusinessFromPOI(String username, Map<String, Object> poiData);

    void associateBusinessWithUser(String username, Long businessId);

    Optional<BusinessEntity> getBusinessByUser(String username);

    UserEntity completeUserSetup(BusinessEntity business, SetupRequest request);
}
