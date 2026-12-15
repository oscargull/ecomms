package com.ecomms.app.business.repository;

import com.ecomms.app.business.model.BusinessEntity;
import com.ecomms.app.user.model.UserEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Collection;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface BusinessRepository extends JpaRepository<BusinessEntity, Long> {
    @Query("select b.user.username from BusinessEntity b where b.businessId in :ids and b.user is not null")
    List<String> findOwnerUsernames(@Param("ids") Collection<Long> ids);

    List<BusinessEntity> findByUser(UserEntity user);
    Optional<BusinessEntity> findByName(String name);
}

