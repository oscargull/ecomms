package com.cursoserbatic.proyecto.locallyapp.proveedor.model;

import com.fasterxml.jackson.annotation.JsonProperty;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;

@Component
@Getter @Setter
@NoArgsConstructor
public class ProveedorDTO {
    @JsonProperty("proveedor_id")
    private Long proveedorId;

    private String nombre;

    @JsonProperty("tipo")
    private ProveedorEntity.TipoProveedor tipo;

    @JsonProperty("distancia_a_zamora")
    private BigDecimal distanciaAZamora;
    private String direccion;
    private String ciudad;

    @JsonProperty("codigo_postal")
    private String codigoPostal;

    private String pais;
    private String telefono;

    @JsonProperty("sitio_web")
    private String sitioWeb;

    private String email;

    @JsonProperty("contacto_nombre")
    private String contactoNombre;

    @JsonProperty("indice_efectividad")
    private BigDecimal indiceEfectividad;

    @JsonProperty("costo_envio_minimo")
    private BigDecimal costoEnvioMinimo;

    @JsonProperty("costo_envio_base")
    private BigDecimal costoEnvioBase;

    @JsonProperty("pedido_precio_minimo")
    private BigDecimal pedidoPrecioMinimo;

    @JsonProperty("pedido_cantidad_minima")
    private Integer pedidoCantidadMinima;

    @JsonProperty("valoracion_promedio")
    private BigDecimal valoracionPromedio;

    @JsonProperty("total_valoraciones")
    private Integer totalValoraciones;

    private Boolean activo;
}

