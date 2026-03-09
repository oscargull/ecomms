package com.cursoserbatic.proyecto.locallyapp.negocio.dto;

import com.cursoserbatic.proyecto.locallyapp.localizacion.dto.LocalizacionDTO;
import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioEntity;
import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@Getter
@Setter
@NoArgsConstructor
public class NegocioDTO {
    @JsonProperty("negocio_id")
    private Long negocioId;

    @JsonProperty("usuario_id")
    private Long usuarioId;

    private String nombre;
    private NegocioEntity.TipoNegocio tipo;
    private BigDecimal latitud;
    private BigDecimal longitud;
    private String direccion;
    private String ciudad;

    @JsonProperty("codigo_postal")
    private String codigoPostal;

    private String pais;

    @JsonProperty("imagen_url")
    private String imagenUrl;

    private BigDecimal rating;

    @JsonProperty("total_ratings")
    private Integer totalRatings;

    @JsonProperty("precio_nivel")
    private NegocioEntity.PrecioNivel precioNivel;

    private String horario; // Opening hours (manual scraping)

    @JsonProperty("delivery_radius_km")
    private BigDecimal deliveryRadiusKm;

    @JsonProperty("delivery_extra_cost_outside_radius")
    private BigDecimal deliveryExtraCostOutsideRadius;


    private String telefono;

    @JsonProperty("sitio_web")
    private String sitioWeb;

    private String email;
    private NegocioEntity.Fuente fuente;
    private Boolean activo;
    private Boolean verificado;

    private LocalizacionDTO localizacion;

    @JsonProperty("distancia_km")
    private Double distanciaKm;
}

