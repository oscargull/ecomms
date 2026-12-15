package com.ecomms.app.ai.embeddings;

import java.util.List;

/**
 * Request DTO for generating embeddings.
 */
public class EmbeddingRequestDTO {

	private List<String> texts;

	public EmbeddingRequestDTO() {
	}

	public EmbeddingRequestDTO(List<String> texts) {
		this.texts = texts;
	}

	public List<String> getTexts() {
		return texts;
	}

	public void setTexts(List<String> texts) {
		this.texts = texts;
	}
}
