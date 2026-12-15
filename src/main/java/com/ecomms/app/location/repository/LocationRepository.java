package com.ecomms.app.location.repository;

import com.ecomms.app.business.model.BusinessEntity;
import com.ecomms.app.location.model.LocationEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LocationRepository extends JpaRepository<LocationEntity, Long> {

    @Query(value = """
            SELECT n.*
            FROM businesses n
            JOIN locations l ON n.location_id = l.id
            WHERE
                6371 * acos(
                    cos(radians(:lat)) * cos(radians(l.latitude)) *
                    cos(radians(l.longitude) - radians(:lng)) +
                    sin(radians(:lat)) * sin(radians(l.latitude))
                ) < :radius
            """, nativeQuery = true)
    List<BusinessEntity> findBusinessesWithinRadius(@Param("lat") Double latitude,
                                                 @Param("lng") Double longitude,
                                                 @Param("radius") Double radioKm);

    @Query(value = """
            SELECT n.*
            FROM businesses n
            JOIN locations nl ON n.location_id = nl.id
            JOIN customers c ON c.customer_id = :customerId
            JOIN locations cl ON c.location_id = cl.id
            WHERE
                6371 * acos(
                    cos(radians(cl.latitude)) * cos(radians(nl.latitude)) *
                    cos(radians(nl.longitude) - radians(cl.longitude)) +
                    sin(radians(cl.latitude)) * sin(radians(nl.latitude))
                ) < :radius
            """, nativeQuery = true)
    List<BusinessEntity> findBusinessesNearCustomer(@Param("customerId") Long customerId,
                                                   @Param("radius") Double radioKm);
}

