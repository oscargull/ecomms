package com.ecomms.app.config;

import org.springframework.ai.ollama.api.OllamaApi;
import org.springframework.ai.openai.api.OpenAiApi;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

/**
 * Configuration for AI service API clients.
 * Provides OpenAI and Ollama API beans.
 */
@Configuration
public class AiConfig {

	@Value("${spring.ai.openai.api-key:#{null}}")
	private String openAiApiKey;

	@Value("${spring.ai.openai.base-url:https://api.openai.com}")
	private String openAiBaseUrl;

	@Value("${spring.ai.ollama.base-url:http://localhost:11434}")
	private String ollamaBaseUrl;

	/**
	 * OpenAI API bean configured from application properties.
	 */
	@Bean
	public OpenAiApi openAiApi() {
		return OpenAiApi.builder()
				.apiKey(openAiApiKey)
				.baseUrl(openAiBaseUrl)
				.build();
	}

	/**
	 * Ollama API bean configured from application properties.
	 */
	@Bean
	public OllamaApi ollamaApi() {
		return OllamaApi.builder()
				.baseUrl(ollamaBaseUrl)
				.build();
	}
}
