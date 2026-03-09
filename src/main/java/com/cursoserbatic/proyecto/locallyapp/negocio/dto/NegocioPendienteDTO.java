package com.cursoserbatic.proyecto.locallyapp.negocio.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NegocioPendienteDTO {

    private Long negocioId;
    private String nombre;
    private String tipo;
    private String ciudad;
    private String direccion;
    private String email;
    private String telefono;
    private String fechaRegistro;

    /**
     * Comisión que se propondrá al aprobar el negocio.
     */
    private Double commissionPercent;
}

