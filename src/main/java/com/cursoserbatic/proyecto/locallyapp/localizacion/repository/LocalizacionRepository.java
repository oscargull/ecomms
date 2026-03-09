package com.cursoserbatic.proyecto.locallyapp.localizacion.repository;

import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.cursoserbatic.proyecto.locallyapp.localizacion.model.LocalizacionEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface LocalizacionRepository extends JpaRepository<LocalizacionEntity, Long> {

    @Query(value = """
            SELECT n.*
            FROM negocios n
            JOIN localizaciones l ON n.localizacion_id = l.id
            WHERE
                6371 * acos(
                    cos(radians(:lat)) * cos(radians(l.latitud)) *
                    cos(radians(l.longitud) - radians(:lng)) +
                    sin(radians(:lat)) * sin(radians(l.latitud))
                ) < :radius
            """, nativeQuery = true)
    List<NegocioEntity> findNegociosWithinRadius(@Param("lat") Double latitud,
                                                 @Param("lng") Double longitud,
                                                 @Param("radius") Double radioKm);

    @Query(value = """
            SELECT n.*
            FROM negocios n
            JOIN localizaciones nl ON n.localizacion_id = nl.id
            JOIN clientes c ON c.cliente_id = :clienteId
            JOIN localizaciones cl ON c.localizacion_id = cl.id
            WHERE
                6371 * acos(
                    cos(radians(cl.latitud)) * cos(radians(nl.latitud)) *
                    cos(radians(nl.longitud) - radians(cl.longitud)) +
                    sin(radians(cl.latitud)) * sin(radians(nl.latitud))
                ) < :radius
            """, nativeQuery = true)
    List<NegocioEntity> findNegociosCercaDeCliente(@Param("clienteId") Long clienteId,
                                                   @Param("radius") Double radioKm);
}

