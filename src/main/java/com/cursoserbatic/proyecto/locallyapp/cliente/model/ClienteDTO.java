package com.cursoserbatic.proyecto.locallyapp.cliente.model;

import com.cursoserbatic.proyecto.locallyapp.localizacion.dto.LocalizacionDTO;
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
public class ClienteDTO {
    @JsonProperty("cliente_id")
    private Long clienteId;

    @JsonProperty("usuario_id")
    private Long usuarioId;

    private String nombre;
    private String apellidos;
    private String telefono;
    private BigDecimal latitud;
    private BigDecimal longitud;
    private String direccion;
    private String ciudad;

    @JsonProperty("codigo_postal")
    private String codigoPostal;

    private String pais;

    private LocalizacionDTO localizacion;
}
