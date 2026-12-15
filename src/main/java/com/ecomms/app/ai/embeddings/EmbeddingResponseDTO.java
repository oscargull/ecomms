package com.ecomms.app.ai.embeddings;

import org.springframework.ai.embedding.Embedding;

import java.util.List;

/**
 * Response DTO for embedding generation.
 */
public class EmbeddingResponseDTO {

	private List<Embedding> embeddings;
	private String dimensions;

	public EmbeddingResponseDTO() {
	}

	public List<Embedding> getEmbeddings() {
		return embeddings;
	}

	public void setEmbeddings(List<Embedding> embeddings) {
		this.embeddings = embeddings;
	}

	public String getDimensions() {
		return dimensions;
	}

	public void setDimensions(String dimensions) {
		this.dimensions = dimensions;
	}
}
