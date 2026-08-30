package com.amazin.app.admin.repository;

import com.amazin.app.admin.model.PlatformConfigEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PlatformConfigRepository extends JpaRepository<PlatformConfigEntity, Long> {
}


