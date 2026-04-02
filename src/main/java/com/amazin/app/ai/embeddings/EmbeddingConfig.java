package com.amazin.app.ai.embeddings;

import io.micrometer.observation.ObservationRegistry;
import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.openai.OpenAiEmbeddingModel;
import org.springframework.ai.openai.api.OpenAiApi;
import org.springframework.ai.ollama.OllamaEmbeddingModel;
import org.springframework.ai.ollama.api.OllamaApi;
import org.springframework.ai.ollama.api.OllamaEmbeddingOptions;
import org.springframework.ai.ollama.management.ModelManagementOptions;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

/**
 * Configuration for Spring AI Embedding Models.
 * Supports both OpenAI and Ollama embedding providers.
 * <p>
 * Dependencies:
 * <ul>
 * <li>{@link com.amazin.app.config.AiConfig} - Provides OpenAiApi and OllamaApi
 * beans</li>
 * </ul>
 */
@Configuration
public class EmbeddingConfig {

	@Value("${spring.ai.ollama.embedding.options.model:nomic-embed-text}")
	private String ollamaEmbeddingModel;

	/**
	 * OpenAI Embedding Model bean.
	 * Uses configuration from application properties.
	 * Marked as Primary to be the default embedding model.
	 *
	 * @param openAiApi the OpenAI API bean from AiConfig
	 * @return configured OpenAiEmbeddingModel
	 */
	@Bean
	@Primary
	public EmbeddingModel customOpenAiEmbeddingModel(OpenAiApi openAiApi) {
		return new OpenAiEmbeddingModel(openAiApi);
	}

	/**
	 * Ollama Embedding Model bean.
	 * Alternative embedding provider for local models.
	 *
	 * @param ollamaApi the Ollama API bean from AiConfig
	 * @return configured OllamaEmbeddingModel
	 */
	@Bean
	public EmbeddingModel customOllamaEmbeddingModel(OllamaApi ollamaApi) {
		OllamaEmbeddingOptions options = OllamaEmbeddingOptions.builder()
				.model(ollamaEmbeddingModel)
				.keepAlive("5m")
				.truncate(true)
				.build();

		ModelManagementOptions modelManagementOptions = ModelManagementOptions.builder()
				.build();

		return new OllamaEmbeddingModel(
				ollamaApi,
				options,
				ObservationRegistry.NOOP,
				modelManagementOptions);
	}
}
