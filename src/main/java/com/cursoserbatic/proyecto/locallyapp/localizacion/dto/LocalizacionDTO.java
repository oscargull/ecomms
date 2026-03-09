package com.cursoserbatic.proyecto.locallyapp.localizacion.dto;

import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
public class LocalizacionDTO {
    private Long id;
    private BigDecimal latitud;
    private BigDecimal longitud;
    private String direccionCompleta;
    private String ciudad;
    private String estado;
    private String codigoPostal;
    private String pais;
    private String barrio;
    private String referencia;
}

