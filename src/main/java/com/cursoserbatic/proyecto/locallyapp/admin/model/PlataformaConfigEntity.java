package com.cursoserbatic.proyecto.locallyapp.admin.model;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Entity
@Table(name = "plataforma_config")
@Getter
@Setter
@NoArgsConstructor
public class PlataformaConfigEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "config_id")
    private Long id;

    /**
     * Comisión base de la plataforma aplicada a los pedidos
     * cuando un negocio no tiene una comisión específica.
     * Valor expresado en porcentaje (ej. 5.0 = 5%).
     */
    @Column(name = "base_commission_percent", precision = 5, scale = 2)
    private BigDecimal baseCommissionPercent = BigDecimal.valueOf(5.0);

    /**
     * Importe por minuto asociado a la suscripción Amazin Plus.
     * Se usa para simular ingresos recurrentes de usuarios premium.
     */
    @Column(name = "plus_price_per_minute", precision = 10, scale = 4)
    private BigDecimal plusPricePerMinute = BigDecimal.valueOf(0.02);

    // Embedding Service
    @Column(name = "embedding_url", length = 255)
    private String embeddingUrl = "http://localhost:8002";

    @Column(name = "embedding_threshold", precision = 5, scale = 2)
    private BigDecimal embeddingThreshold = BigDecimal.valueOf(0.70);

    @Column(name = "embedding_max_results")
    private Integer embeddingMaxResults = 10;

    @Column(name = "embedding_enabled")
    private Boolean embeddingEnabled = Boolean.TRUE;

    // Chatbot Service
    @Column(name = "chatbot_provider", length = 32)
    private String chatbotProvider = "OPENAI"; // OPENAI o QWEN_LOCAL

    @Column(name = "chatbot_model", length = 120)
    private String chatbotModel = "gpt-4.1-mini";

    @Column(name = "chatbot_local_model", length = 120)
    private String chatbotLocalModel = "qwen2.5:7b";

    @Column(name = "chatbot_temperature", precision = 3, scale = 2)
    private BigDecimal chatbotTemperature = BigDecimal.valueOf(0.7);

    @Column(name = "chatbot_max_tokens")
    private Integer chatbotMaxTokens = 1024;

    @Column(name = "chatbot_enabled")
    private Boolean chatbotEnabled = Boolean.TRUE;

    // Route Optimizer
    @Column(name = "route_url", length = 255)
    private String routeUrl = "http://localhost:5000";

    @Column(name = "route_enabled")
    private Boolean routeEnabled = Boolean.FALSE;
}


