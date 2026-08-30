package com.amazin.app.common.redis;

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

// service con méall reutilizables para operaciones comunes de Redis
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
    
    // gets un valor de Redis
    public Object getValor(String key) {
        return redisTemplate.opsForValue().get(key);
    }
    
    // elimina una clave de Redis
    public Boolean deleteClave(String key) {
        return redisTemplate.delete(key);
    }
    
    // verifica si una clave existe
    public Boolean tieneClave(String key) {
        return redisTemplate.hasKey(key);
    }
    
    // establece TTL para una clave existing
    public Boolean establecerExpiracion(String key, long ttl, TimeUnit timeUnit) {
        return redisTemplate.expire(key, ttl, timeUnit);
    }

    // ========== Operaciones con Sets ==========

    // agrega un valor a un set
    public Long addASet(String key, Object value) {
        return redisTemplate.opsForSet().add(key, value);
    }
    
    // remueve un valor de un set
    public Long removerDeSet(String key, Object value) {
        return redisTemplate.opsForSet().remove(key, value);
    }
    
    // gets all los miembros de un set
    public Set<Object> getMiembrosSet(String key) {
        return redisTemplate.opsForSet().members(key);
    }
    
    // verifica si un valor está en un set
    public Boolean esMiembroSet(String key, Object value) {
        return redisTemplate.opsForSet().isMember(key, value);
    }

    // ========== Operaciones con Hash ==========

    // establece all los campos de un hash
    public void establecerHash(String key, Map<String, Object> hash) {
        redisTemplate.opsForHash().putAll(key, hash);
    }
    
    // gets un hash completo
    public Map<Object, Object> getHash(String key) {
        return redisTemplate.opsForHash().entries(key);
    }

    // ========== Pub/Sub ==========

    // publica un message en un canal Redis
    public void publishEnCanal(String canal, Object message) {
        redisTemplate.convertAndSend(canal, message);
    }
    
    // publica un message usando ChannelTopic
    public void publishEnTopic(ChannelTopic topic, Object message) {
        redisTemplate.convertAndSend(topic.getTopic(), message);
    }
    
    // crea un evento con metadatos estándar (type, datos, timestamp)
    public Map<String, Object> createEvento(String eventType, Object data) {
        Map<String, Object> event = new HashMap<>();
        event.put("type", eventType);
        event.put("data", data);
        event.put("timestamp", LocalDateTime.now().toString());
        event.put("source", "server");
        return event;
    }
    
    // publica un evento en un canal con metadatos estándar
    public void publishEvento(String canal, String eventType, Object data) {
        Map<String, Object> event = createEvento(eventType, data);
        publishEnCanal(canal, event);
    }
    
    // almacena un evento en Redis con TTL y lo publica en un canal
    public void almacenarYPublishEvento(String keyPrefix, String canal, String eventType, Object data, long ttlSegundos) {
        Map<String, Object> event = createEvento(eventType, data);
        
        // almacenar en Redis para historial
        String key = keyPrefix + System.currentTimeMillis();
        establecerHash(key, event);
        establecerExpiracion(key, ttlSegundos, TimeUnit.SECONDS);
        
        // publish en canal
        publishEnCanal(canal, event);
    }
}

