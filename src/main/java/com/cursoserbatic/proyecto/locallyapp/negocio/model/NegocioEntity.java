package com.cursoserbatic.proyecto.locallyapp.negocio.model;

import com.cursoserbatic.proyecto.locallyapp.localizacion.model.LocalizacionEntity;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioEntity;
import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "negocios")
@Getter @Setter
@NoArgsConstructor
public class NegocioEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "negocio_id")
    private Long negocioId;

    @ManyToOne(optional = true)
    @JoinColumn(name = "usuario_id", nullable = true)
    private UsuarioEntity usuario;

    @Column(name = "nombre", nullable = false, length = 100, unique = true)
    private String nombre;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipo", nullable = false)
    private TipoNegocio tipo;

    @OneToOne(cascade = CascadeType.ALL, orphanRemoval = true)
    @JoinColumn(name = "localizacion_id")
    private LocalizacionEntity localizacion;

    /**
     * Radio de entrega en kilómetros para este negocio.
     * Si es null, se interpreta como que no hay límite explícito desde el punto de vista de precios.
     */
    @Column(name = "delivery_radius_km", precision = 6, scale = 2)
    private BigDecimal deliveryRadiusKm;

    /**
     * Coste extra que se aplicará a los pedidos de clientes que estén fuera del radio de entrega.
     * Este importe se sumará a los costes de entrega calculados en el checkout.
     */
    @Column(name = "delivery_extra_cost_outside_radius", precision = 10, scale = 2)
    private BigDecimal deliveryExtraCostOutsideRadius = BigDecimal.ZERO;

    @Column(name = "imagen_url", length = 500)
    private String imagenUrl;

    @Column(precision = 2, scale = 1)
    private BigDecimal rating;

    @Column(name = "total_ratings")
    private Integer totalRatings;

    @Enumerated(EnumType.STRING)
    @Column(name = "precio_nivel")
    private PrecioNivel precioNivel;

    @Column(name = "horario", length = 100)
    private String horario; // Opening hours (manual scraping)

    /**
     * Porcentaje de comisión específico para este negocio.
     * Si es null, se aplicará la comisión base configurada a nivel de plataforma.
     */
    @Column(name = "commission_percent", precision = 5, scale = 2)
    private BigDecimal commissionPercent;

    /*@Column(name = "horario_entre_semana", length = 100)
    private String horarioEntreSemana;

    @Column(name = "horario_sabado", length = 100)
    private String horarioSabado;

    @Column(name = "horario_domingo", length = 100)
    private String horarioDomingo;*/

    @Column(length = 20)
    private String telefono;

    @Column(name = "sitio_web", length = 255)
    private String sitioWeb;

    @Column(length = 100)
    private String email;

    /*private Integer capacidad;

    @Enumerated(EnumType.STRING)
    private Accesibilidad accesibilidad;

    @Enumerated(EnumType.STRING)
    private Estacionamiento estacionamiento;*/

    @Enumerated(EnumType.STRING)
    private Fuente fuente = Fuente.OSM;

    private Boolean activo = true;

    private Boolean verificado = true;

    @CreationTimestamp
    @Column(name = "fecha_creacion", updatable = false)
    private LocalDateTime fechaCreacion;

    @UpdateTimestamp
    @Column(name = "ultima_actualizacion")
    private LocalDateTime ultimaActualizacion;

    public NegocioEntity(String nombre, UsuarioEntity usuario, TipoNegocio tipo) {
        this.nombre = nombre;
        this.usuario = usuario;
        this.tipo = tipo;
    }

    public enum TipoNegocio {
        amenity_restaurant,
        amenity_cafe,
        amenity_bar,
        amenity_pub,
        amenity_fast_food,
        amenity_biergarten,
        amenity_food_court,
        shop_supermarket,
        shop_convenience,
        shop_bakery,
        shop_butcher,
        shop_seafood,
        shop_greengrocer,
        shop_alcohol,
        shop_department_store,
        amenity_school,
        amenity_university,
        amenity_college,
        amenity_kindergarten,
        amenity_library,
        amenity_hospital,
        amenity_clinic,
        amenity_pharmacy,
        amenity_dentist,
        amenity_doctors,
        leisure_fitness_centre,
        leisure_sports_centre,
        amenity_bank,
        amenity_atm,
        amenity_post_office,
        amenity_public_building,
        tourism_hotel,
        tourism_hostel,
        tourism_guest_house,
        tourism_motel,
        office_company,
        office_government,
        office_yes,
        building_yes,
        building_house,
        building_apartments,
        building_residential,
        other
    }

    public enum PrecioNivel {
        ECONOMICO, MODERADO, CARO, MUY_CARO
    }

    /*public enum Accesibilidad {
        si, no, parcial
    }

    public enum Estacionamiento {
        si, no, pago
    }*/

    public enum Fuente {
        OSM, USUARIO
    }
}

