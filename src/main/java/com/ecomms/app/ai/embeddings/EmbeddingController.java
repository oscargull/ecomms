package com.ecomms.app.ai.embeddings;

import org.springframework.ai.embedding.EmbeddingModel;
import org.springframework.ai.embedding.EmbeddingResponse;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * REST Controller for generating text embeddings using Spring AI.
 * Supports both OpenAI and Ollama embedding models.
 */
@RestController
@RequestMapping("/api/ai")
public class EmbeddingController {

	private final EmbeddingModel embeddingModel;

	@Autowired
	public EmbeddingController(EmbeddingModel embeddingModel) {
		this.embeddingModel = embeddingModel;
	}

	/**
	 * Generate embedding for a single text message.
	 *
	 * @param message Text to generate embedding for (default: "Tell me a joke")
	 * @return Map containing the embedding response
	 */
	@GetMapping("/embedding")
	public Map<String, Object> embed(
			@RequestParam(value = "message", defaultValue = "Tell me a joke") String message) {
		EmbeddingResponse embeddingResponse = this.embeddingModel.embedForResponse(List.of(message));
		return Map.of("embedding", embeddingResponse);
	}

	/**
	 * Generate embeddings for multiple texts.
	 *
	 * @param requestDTO Request containing list of texts to embed
	 * @return ResponseEntity with embedding results
	 */
	@PostMapping("/embeddings")
	public ResponseEntity<EmbeddingResponseDTO> embedMultiple(@RequestBody EmbeddingRequestDTO requestDTO) {
		List<String> texts = requestDTO.getTexts();

		if (texts == null || texts.isEmpty()) {
			return ResponseEntity.badRequest().body(null);
		}

		EmbeddingResponse embeddingResponse = this.embeddingModel.embedForResponse(texts);

		EmbeddingResponseDTO responseDTO = new EmbeddingResponseDTO();
		responseDTO.setEmbeddings(embeddingResponse.getResults());
		responseDTO.setDimensions(embeddingResponse.getMetadata().get("model").toString());

		return ResponseEntity.ok(responseDTO);
	}

	/**
	 * Generate embedding for product data.
	 * Convenience endpoint for product catalog embeddings.
	 *
	 * @param title       Product title
	 * @param description Product description (optional)
	 * @param category    Product category (optional)
	 * @param brand       Product brand (optional)
	 * @return Map containing the embedding response
	 */
	@GetMapping("/embedding/product")
	public Map<String, Object> embedProduct(
			@RequestParam String title,
			@RequestParam(required = false) String description,
			@RequestParam(required = false) String category,
			@RequestParam(required = false) String brand) {

		StringBuilder textBuilder = new StringBuilder(title);
		if (description != null && !description.isEmpty()) {
			textBuilder.append(" ").append(description);
		}
		if (category != null && !category.isEmpty()) {
			textBuilder.append(" ").append(category);
		}
		if (brand != null && !brand.isEmpty()) {
			textBuilder.append(" ").append(brand);
		}

		EmbeddingResponse embeddingResponse = this.embeddingModel.embedForResponse(
				List.of(textBuilder.toString()));

		return Map.of(
				"embedding", embeddingResponse,
				"textUsed", textBuilder.toString());
	}
}
