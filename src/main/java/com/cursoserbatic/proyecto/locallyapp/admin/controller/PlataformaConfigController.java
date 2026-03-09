package com.cursoserbatic.proyecto.locallyapp.admin.controller;

import com.cursoserbatic.proyecto.locallyapp.admin.model.PlataformaConfigEntity;
import com.cursoserbatic.proyecto.locallyapp.admin.service.PlataformaConfigService;
import com.cursoserbatic.proyecto.locallyapp.producto.service.ProductoEmbellecerService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/ai")
// Comentario en español: permitimos orígenes de desarrollo locales (localhost, 127.0.0.1 y algunas IPs LAN).
@CrossOrigin(
        origins = {
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "http://100.101.97.118:5173",
                "http://192.168.1.40:5173"
        },
        allowCredentials = "true"
)
public class PlataformaConfigController {

    private final ProductoEmbellecerService productoEmbellecerService;
    private final PlataformaConfigService plataformaConfigService;

    public PlataformaConfigController(ProductoEmbellecerService productoEmbellecerService,
                             PlataformaConfigService plataformaConfigService) {
        this.productoEmbellecerService = productoEmbellecerService;
        this.plataformaConfigService = plataformaConfigService;
    }

    @PostMapping("/features/data-beautifying")
    public ResponseEntity<?> actualizarEmbellecimientoDatos(@RequestBody Map<String, Object> body) {
        Object enabledObj = body.get("enabled");
        if (!(enabledObj instanceof Boolean)) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "error", "Parámetro 'enabled' debe ser booleano"
            ));
        }
        boolean enabled = (Boolean) enabledObj;
        // comentario: la integración con ProductoEmbellecerService se ha deshabilitado temporalmente
        // productoEmbellecerService.setDataBeautifyingEnabled(enabled);
        return ResponseEntity.ok(Map.of(
                "success", true,
                "enabled", enabled
        ));
    }

    @GetMapping("/config")
    public PlataformaConfigEntity obtenerConfiguracion() {
        return plataformaConfigService.obtenerOCrearConfiguracion();
    }

    @PutMapping("/config")
    public PlataformaConfigEntity actualizarConfiguracion(@RequestBody PlataformaConfigEntity body) {
        // Comentario en español: el servicio se encarga de aplicar solo los campos no nulos para permitir parches parciales.
        return plataformaConfigService.actualizarConfiguracion(body);
    }
}

