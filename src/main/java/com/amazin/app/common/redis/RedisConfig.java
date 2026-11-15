package com.amazin.app.common.redis;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.SerializationFeature;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import com.github.benmanes.caffeine.cache.Caffeine;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.data.redis.connection.RedisConnectionFactory;
import org.springframework.data.redis.connection.RedisStandaloneConfiguration;
import org.springframework.data.redis.connection.lettuce.LettuceConnectionFactory;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.data.redis.listener.ChannelTopic;
import org.springframework.data.redis.listener.RedisMessageListenerContainer;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;
import org.springframework.data.redis.serializer.StringRedisSerializer;

import java.time.Duration;

@Configuration
@EnableCaching
public class RedisConfig {

	@Value("${spring.data.redis.host:localhost}")
	private String redisHost;

	@Value("${spring.data.redis.port:6379}")
	private int redisPort;

	@Value("${spring.data.redis.password:}")
	private String redisPassword;

	// crea ObjectMapper con soporte para LocalDateTime
	private ObjectMapper createObjectMapper() {
		ObjectMapper mapper = new ObjectMapper();
		mapper.registerModule(new JavaTimeModule());
		mapper.disable(SerializationFeature.WRITE_DATES_AS_TIMESTAMPS);
		return mapper;
	}

	// configura la conexión a Redis usando
	@Bean
	public RedisConnectionFactory redisConnectionFactory() {
		RedisStandaloneConfiguration config = new RedisStandaloneConfiguration();
		config.setHostName(redisHost);
		config.setPort(redisPort);

		if (redisPassword != null && !redisPassword.isEmpty()) {
			config.setPassword(redisPassword);
		}

		return new LettuceConnectionFactory(config);
	}

	// configura RedisTemplate con serializadores con clave y valor
	@Bean
	public RedisTemplate<String, Object> redisTemplate(RedisConnectionFactory connectionFactory) {
		RedisTemplate<String, Object> template = new RedisTemplate<>();
		template.setConnectionFactory(connectionFactory);

		template.setKeySerializer(new StringRedisSerializer());
		template.setHashKeySerializer(new StringRedisSerializer());

		GenericJackson2JsonRedisSerializer valueSerializer = new GenericJackson2JsonRedisSerializer(
				createObjectMapper());
		template.setValueSerializer(valueSerializer);
		template.setHashValueSerializer(valueSerializer);

		template.afterPropertiesSet();
		return template;
	}

	// contenedor de listeners para Pub/Sub
	@Bean
	public RedisMessageListenerContainer redisMessageListenerContainer(RedisConnectionFactory connectionFactory) {
		RedisMessageListenerContainer container = new RedisMessageListenerContainer();
		container.setConnectionFactory(connectionFactory);
		return container;
	}

	// canal de Redis para publish updatees de deliveries
	@Bean
	public ChannelTopic deliveryTopic() {
		return new ChannelTopic("delivery:updates");
	}

	// ObjectMapper configurado para Redis, compartido entre services
	@Bean("redisObjectMapper")
	public ObjectMapper redisObjectMapper() {
		return createObjectMapper();
	}

	// serializador JSON para Redis Pub/Sub
	@Bean
	public GenericJackson2JsonRedisSerializer jsonRedisSerializer() {
		return new GenericJackson2JsonRedisSerializer(createObjectMapper());
	}

	// configuración de caché con Caffeine (in-process) para datos read-mostly
	// como serviceConfig/feature toggles: sin ida a Redis, cada instancia JVM
	// mantiene su propia copia. El estado compartido (deliveries, pub/sub)
	// sigue en Redis.
	@Bean
	public CaffeineCacheManager cacheManager() {
		CaffeineCacheManager manager = new CaffeineCacheManager();
		manager.setCaffeine(Caffeine.newBuilder()
				.maximumSize(500)
				.expireAfterWrite(Duration.ofMinutes(10)));
		return manager;
	}
}
