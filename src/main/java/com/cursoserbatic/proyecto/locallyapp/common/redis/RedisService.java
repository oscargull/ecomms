package com.cursoserbatic.proyecto.locallyapp.common.redis;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.TimeUnit;

// servicio con métodos reutilizables para operaciones comunes de Redis
@Service
@RequiredArgsConstructor
@Slf4j
public class RedisService {
    
    private final RedisTemplate<String, Object> redisTemplate;

    // ========== Operaciones básicas de valores ==========

    // establece un valor en Redis sin TTL
    public void establecerValor(String key, Object value) {
        redisTemplate.opsForValue().set(key, value);
    }
    
    // establece un valor en Redis con TTL
    public void establecerValorConTTL(String key, Object value, long ttl, TimeUnit timeUnit) {
        redisTemplate.opsForValue().set(key, value, ttl, timeUnit);
    }
    
    // obtiene un valor de Redis
    public Object obtenerValor(String key) {
        return redisTemplate.opsForValue().get(key);
    }
    
    // elimina una clave de Redis
    public Boolean eliminarClave(String key) {
        return redisTemplate.delete(key);
    }
    
    // verifica si una clave existe
    public Boolean tieneClave(String key) {
        return redisTemplate.hasKey(key);
    }
    
    // establece TTL para una clave existente
    public Boolean establecerExpiracion(String key, long ttl, TimeUnit timeUnit) {
        return redisTemplate.expire(key, ttl, timeUnit);
    }

    // ========== Operaciones con Sets ==========

    // agrega un valor a un set
    public Long agregarASet(String key, Object value) {
        return redisTemplate.opsForSet().add(key, value);
    }
    
    // remueve un valor de un set
    public Long removerDeSet(String key, Object value) {
        return redisTemplate.opsForSet().remove(key, value);
    }
    
    // obtiene todos los miembros de un set
    public Set<Object> obtenerMiembrosSet(String key) {
        return redisTemplate.opsForSet().members(key);
    }
    
    // verifica si un valor está en un set
    public Boolean esMiembroSet(String key, Object value) {
        return redisTemplate.opsForSet().isMember(key, value);
    }

    // ========== Operaciones con Hash ==========

    // establece todos los campos de un hash
    public void establecerHash(String key, Map<String, Object> hash) {
        redisTemplate.opsForHash().putAll(key, hash);
    }
    
    // obtiene un hash completo
    public Map<Object, Object> obtenerHash(String key) {
        return redisTemplate.opsForHash().entries(key);
    }

    // ========== Pub/Sub ==========

    // publica un mensaje en un canal Redis
    public void publicarEnCanal(String canal, Object mensaje) {
        redisTemplate.convertAndSend(canal, mensaje);
    }
    
    // publica un mensaje usando ChannelTopic
    public void publicarEnTopic(ChannelTopic topic, Object mensaje) {
        redisTemplate.convertAndSend(topic.getTopic(), mensaje);
    }
    
    // crea un evento con metadatos estándar (tipo, datos, timestamp)
    public Map<String, Object> crearEvento(String eventType, Object data) {
        Map<String, Object> event = new HashMap<>();
        event.put("type", eventType);
        event.put("data", data);
        event.put("timestamp", LocalDateTime.now().toString());
        event.put("source", "server");
        return event;
    }
    
    // publica un evento en un canal con metadatos estándar
    public void publicarEvento(String canal, String eventType, Object data) {
        Map<String, Object> event = crearEvento(eventType, data);
        publicarEnCanal(canal, event);
    }
    
    // almacena un evento en Redis con TTL y lo publica en un canal
    public void almacenarYPublicarEvento(String keyPrefix, String canal, String eventType, Object data, long ttlSegundos) {
        Map<String, Object> event = crearEvento(eventType, data);
        
        // almacenar en Redis para historial
        String key = keyPrefix + System.currentTimeMillis();
        establecerHash(key, event);
        establecerExpiracion(key, ttlSegundos, TimeUnit.SECONDS);
        
        // publicar en canal
        publicarEnCanal(canal, event);
    }
}

