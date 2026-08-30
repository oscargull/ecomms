package com.amazin.app.business.repository;

import com.amazin.app.business.model.BusinessEntity;
import com.amazin.app.user.model.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface BusinessRepository extends JpaRepository<BusinessEntity, Long> {
    Optional<BusinessEntity> findByUser(UserEntity user);
    Optional<BusinessEntity> findByName(String name);
}

