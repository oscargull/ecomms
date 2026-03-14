package com.amazin.app.admin.repository;

import com.amazin.app.admin.model.PlataformaConfigEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PlataformaConfigRepository extends JpaRepository<PlataformaConfigEntity, Long> {
}


