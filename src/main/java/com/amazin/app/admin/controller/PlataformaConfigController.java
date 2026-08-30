package com.amazin.app.admin.controller;

import com.amazin.app.admin.model.PlatformConfigEntity;
import com.amazin.app.admin.service.PlatformConfigService;
import com.amazin.app.product.service.ProductEnrichmentService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/ai")
// Comment en español: permitimos orígenes de desarrollo locales (localhost, 127.0.0.1 y algunas IPs LAN).
@CrossOrigin(
        origins = {
                "http://localhost:5173",
                "http://127.0.0.1:5173",
                "http://100.101.97.118:5173",
                "http://192.168.1.40:5173"
        },
        allowCredentials = "true"
)
public class PlatformConfigController {

    private final ProductEnrichmentService productEnrichService;
    private final PlatformConfigService platformConfigService;

    public PlatformConfigController(ProductEnrichmentService productEnrichService,
                             PlatformConfigService platformConfigService) {
        this.productEnrichService = productEnrichService;
        this.platformConfigService = platformConfigService;
    }

    @PostMapping("/features/data-beautifying")
    public ResponseEntity<?> updateEnrichmentData(@RequestBody Map<String, Object> body) {
        Object enabledObj = body.get("enabled");
        if (!(enabledObj instanceof Boolean)) {
            return ResponseEntity.badRequest().body(Map.of(
                    "success", false,
                    "error", "Parámetro 'enabled' debe ser booleano"
            ));
        }
        boolean enabled = (Boolean) enabledObj;
        // comment: la integración con ProductEnrichmentService se ha deshabilitado temporalmente
        // productEnrichService.setDataBeautifyingEnabled(enabled);
        return ResponseEntity.ok(Map.of(
                "success", true,
                "enabled", enabled
        ));
    }

    @GetMapping("/config")
    public PlatformConfigEntity getConfiguration() {
        return platformConfigService.getOrCreateConfiguration();
    }

    @PutMapping("/config")
    public PlatformConfigEntity updateConfiguration(@RequestBody PlatformConfigEntity body) {
        // Comment en español: el service se encarga de apply solo los campos no nulos para permitir parches parciales.
        return platformConfigService.updateConfiguration(body);
    }
}

