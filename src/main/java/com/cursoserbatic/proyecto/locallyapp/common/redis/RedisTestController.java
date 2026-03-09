package com.cursoserbatic.proyecto.locallyapp.common.redis;

import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

// controlador de prueba para verificar la conexión y funcionalidad de Redis
@RestController
@RequestMapping("/api/redis")
@RequiredArgsConstructor
public class RedisTestController {
    
    private final RedisTemplate<String, Object> redisTemplate;

    @PostMapping("/set")
    public ResponseEntity<Map<String, String>> establecerValor(
            @RequestParam String key, 
            @RequestParam String value) {
        redisTemplate.opsForValue().set(key, value);
        return ResponseEntity.ok(Map.of(
            "status", "success",
            "message", "Clave establecida: " + key
        ));
    }
    
    @PostMapping("/set-with-ttl")
    public ResponseEntity<Map<String, String>> establecerValorConTTL(
            @RequestParam String key, 
            @RequestParam String value,
            @RequestParam(defaultValue = "60") long ttl) {
        redisTemplate.opsForValue().set(key, value, ttl, java.util.concurrent.TimeUnit.SECONDS);
        return ResponseEntity.ok(Map.of(
            "status", "success",
            "message", "Clave establecida con TTL: " + key,
            "ttl", String.valueOf(ttl)
        ));
    }
    
    @GetMapping("/get/{key}")
    public ResponseEntity<Map<String, Object>> obtenerValor(@PathVariable String key) {
        Object value = redisTemplate.opsForValue().get(key);
        Map<String, Object> response = new HashMap<>();
        
        if (value != null) {
            response.put("status", "success");
            response.put("key", key);
            response.put("value", value);
            Long ttl = redisTemplate.getExpire(key, java.util.concurrent.TimeUnit.SECONDS);
            response.put("ttl", ttl);
        } else {
            response.put("status", "not_found");
            response.put("message", "La clave no existe: " + key);
        }
        
        return ResponseEntity.ok(response);
    }
    
    @GetMapping("/exists/{key}")
    public ResponseEntity<Map<String, Object>> existe(@PathVariable String key) {
        Boolean exists = redisTemplate.hasKey(key);
        Map<String, Object> response = new HashMap<>();
        response.put("key", key);
        response.put("exists", exists);
        
        if (exists) {
            Long ttl = redisTemplate.getExpire(key, java.util.concurrent.TimeUnit.SECONDS);
            response.put("ttl", ttl);
        }
        
        return ResponseEntity.ok(response);
    }
    
    @DeleteMapping("/delete/{key}")
    public ResponseEntity<Map<String, String>> eliminarClave(@PathVariable String key) {
        Boolean deleted = redisTemplate.delete(key);
        
        if (deleted) {
            return ResponseEntity.ok(Map.of(
                "status", "success",
                "message", "Clave eliminada: " + key
            ));
        } else {
            return ResponseEntity.ok(Map.of(
                "status", "not_found",
                "message", "La clave no existía: " + key
            ));
        }
    }
    
    @GetMapping("/ping")
    public ResponseEntity<Map<String, String>> ping() {
        try {
            String pingResponse = redisTemplate.getConnectionFactory()
                .getConnection()
                .ping();
            return ResponseEntity.ok(Map.of(
                "status", "success",
                "message", "Redis está activo!",
                "response", pingResponse
            ));
        } catch (Exception e) {
            return ResponseEntity.ok(Map.of(
                "status", "error",
                "message", "Error de conexión con Redis",
                "error", e.getMessage()
            ));
        }
    }
    
    @GetMapping("/ttl/{key}")
    public ResponseEntity<Map<String, Object>> obtenerTTL(@PathVariable String key) {
        Long ttl = redisTemplate.getExpire(key, java.util.concurrent.TimeUnit.SECONDS);
        Map<String, Object> response = new HashMap<>();
        response.put("key", key);
        
        if (ttl == -2) {
            response.put("status", "not_found");
            response.put("message", "La clave no existe");
        } else if (ttl == -1) {
            response.put("status", "no_expiry");
            response.put("message", "La clave no tiene tiempo de expiración");
        } else {
            response.put("status", "success");
            response.put("ttl_seconds", ttl);
        }
        
        return ResponseEntity.ok(response);
    }
}

