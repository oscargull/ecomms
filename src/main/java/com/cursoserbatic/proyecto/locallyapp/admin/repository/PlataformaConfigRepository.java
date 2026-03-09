package com.cursoserbatic.proyecto.locallyapp.admin.repository;

import com.cursoserbatic.proyecto.locallyapp.admin.model.PlataformaConfigEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface PlataformaConfigRepository extends JpaRepository<PlataformaConfigEntity, Long> {
}


