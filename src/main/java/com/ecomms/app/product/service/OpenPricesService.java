package com.ecomms.app.product.service;

import com.ecomms.app.product.model.ProductDTO;
import jakarta.annotation.PreDestroy;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClientException;
import org.springframework.web.client.RestTemplate;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

@Service
public class OpenPricesService {
    private static final String PRICES_URL =
            "https://prices.openfoodfacts.org/api/v1/prices?product_code={code}&order_by=-date&size=1";

    private final RestTemplate restTemplate = new RestTemplate();
    private final Map<String, CachedPrice> cache = new ConcurrentHashMap<>();
    private final ExecutorService executor = Executors.newFixedThreadPool(4);

    public List<ProductDTO> retainWithLatestPrice(List<ProductDTO> products) {
        if (products == null || products.isEmpty()) {
            return List.of();
        }
        List<CompletableFuture<Optional<ProductDTO>>> futures = products.stream()
                .limit(20)
                .map(product -> CompletableFuture.supplyAsync(() -> {
                    Optional<BigDecimal> price = latestPrice(product.getCode());
                    if (price.isEmpty()) {
                        return Optional.<ProductDTO>empty();
                    }
                    product.setBasePrice(price.get());
                    return Optional.of(product);
                }, executor))
                .toList();
        CompletableFuture.allOf(futures.toArray(CompletableFuture[]::new)).join();
        return futures.stream()
                .map(CompletableFuture::join)
                .flatMap(Optional::stream)
                .toList();
    }

    private Optional<BigDecimal> latestPrice(String code) {
        CachedPrice cached = cache.get(code);
        if (cached != null && cached.expiresAt().isAfter(Instant.now())) {
            return cached.price();
        }
        cached = fetchWithRetry(code);
        cache.put(code, cached);
        return cached.price();
    }

    private CachedPrice fetchWithRetry(String code) {
        RestClientException lastError = null;
        for (int attempt = 0; attempt < 2; attempt++) {
            try {
                ResponseEntity<Map<String, Object>> response = restTemplate.exchange(
                        PRICES_URL,
                        HttpMethod.GET,
                        null,
                        new ParameterizedTypeReference<Map<String, Object>>() {},
                        code);
                Object items = response.getBody() == null ? null : response.getBody().get("items");
                Optional<BigDecimal> price = items instanceof List<?> list && !list.isEmpty()
                        ? firstPrice(list.getFirst())
                        : Optional.empty();
                return new CachedPrice(price, Instant.now().plus(price.isPresent() ? Duration.ofHours(24) : Duration.ofHours(1)));
            } catch (RestClientException exception) {
                lastError = exception;
            }
        }
        return new CachedPrice(Optional.empty(), Instant.now().plus(Duration.ofHours(1)), lastError);
    }

    private Optional<BigDecimal> firstPrice(Object item) {
        if (!(item instanceof Map<?, ?> price) || !"EUR".equals(price.get("currency"))) {
            return Optional.empty();
        }
        Object value = price.get("price");
        return value instanceof Number number ? Optional.of(new BigDecimal(number.toString())) : Optional.empty();
    }

    @PreDestroy
    void shutdown() {
        executor.shutdown();
        try {
            if (!executor.awaitTermination(5, TimeUnit.SECONDS)) {
                executor.shutdownNow();
            }
        } catch (InterruptedException exception) {
            Thread.currentThread().interrupt();
            executor.shutdownNow();
        }
    }

    private record CachedPrice(Optional<BigDecimal> price, Instant expiresAt, RestClientException error) {
        private CachedPrice(Optional<BigDecimal> price, Instant expiresAt) {
            this(price, expiresAt, null);
        }
    }
}
