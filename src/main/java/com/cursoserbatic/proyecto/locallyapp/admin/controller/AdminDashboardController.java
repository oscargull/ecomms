package com.cursoserbatic.proyecto.locallyapp.admin.controller;

import com.cursoserbatic.proyecto.locallyapp.admin.dto.PlataformaStatsDTO;
import com.cursoserbatic.proyecto.locallyapp.admin.service.AdminDashboardService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/dashboard")
@CrossOrigin(origins = "http://localhost:5173", allowCredentials = "true")
@RequiredArgsConstructor
@Slf4j
public class AdminDashboardController {

    private final AdminDashboardService dashboardService;

    @GetMapping("/stats")
    public PlataformaStatsDTO obtenerEstadisticas() {
        return dashboardService.construirEstadisticasDashboard();
    }

   // feed de actividad reciente
    @GetMapping("/activity")
    public ResponseEntity<List<Map<String, Object>>> obtenerActividadReciente() {
        // TODO leer eventos recientes de una cola con Redis
       // para la simulacion de actividad de la app
        return ResponseEntity.ok(List.of());
    }

    // estado de salud de servicios
    @GetMapping("/services-health")
    public ResponseEntity<List<Map<String, Object>>> obtenerSaludServicios() {
        // TODO sustituir por comprobaciones reales (OSM, OFF, Supabase, servicios, etc.).
        List<Map<String, Object>> demo = List.of(
                Map.of("name", "OSM (Mapas)", "status", "online", "latency", 80),
                Map.of("name", "OpenFoodFacts", "status", "online", "latency", 120),
                Map.of("name", "API Backend", "status", "online", "latency", 45),
                Map.of("name", "Supabase Connection", "status", "online", "latency", 60),
                Map.of("name", "Embedding Service", "status", "online", "latency", 230),
                Map.of("name", "Beautifying Data Service", "status", "online", "latency", 180),
                Map.of("name", "ChatBot Service", "status", "online", "latency", 190),
                Map.of("name", "Automatic Simulation Service", "status", "offline", "latency", null)
        );
        return ResponseEntity.ok(demo);
    }
}


