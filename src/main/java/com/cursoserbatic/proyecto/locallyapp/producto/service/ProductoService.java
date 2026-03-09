package com.cursoserbatic.proyecto.locallyapp.producto.service;

import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoDTO;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoEmbeddingDTO;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoMapper;
import com.cursoserbatic.proyecto.locallyapp.common.exception.ProductoDuplicadoException;
import com.cursoserbatic.proyecto.locallyapp.common.exception.ProductoNoEncontradoException;
import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoEntity;
import com.cursoserbatic.proyecto.locallyapp.producto.repository.ProductoRepository;
import com.cursoserbatic.proyecto.locallyapp.negocio.repository.NegocioInventarioRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.cursoserbatic.proyecto.locallyapp.producto.model.ProductoResultado;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;
import com.cursoserbatic.proyecto.locallyapp.producto.util.PgVectorUtils;
import lombok.extern.slf4j.Slf4j;

@Service
@Slf4j
public class ProductoService {

    private static final Logger logger = LoggerFactory.getLogger(ProductoService.class);

    @Autowired
    private ProductoRepository productoRepository;
    @Autowired
    private NegocioInventarioRepository negocioInventarioRepository;
    @Autowired
    private EmbeddingService embeddingService;
    @Autowired
    private ProductoEmbellecerService productoEmbellecerService;
    @Autowired
    private ProductoMapper productoMapper;

    public ProductoEntity guardarProducto(ProductoDTO productoDTO) {
        // verifica si el producto existe por codigo (si se proporciona) o por titulo
        if (productoDTO.getCodigo() != null && productoRepository.existsByCodigo(productoDTO.getCodigo())) {
            throw new ProductoDuplicadoException("El producto ya existe en la base de datos");
        }
        
        // Beautify product data before saving (sin comprobar flag isDataBeautifyingEnabled, que ya no existe)
        Map<String, Object> beautified = productoEmbellecerService.embellecerProducto(
            productoDTO.getTitulo(),
            productoDTO.getDescripcion(),
            productoDTO.getMarca()
        );
        
        if (beautified != null) {
            if (beautified.get("titulo") != null) {
                productoDTO.setTitulo(beautified.get("titulo").toString());
            }
            if (beautified.get("descripcion") != null) {
                productoDTO.setDescripcion(beautified.get("descripcion").toString());
            }
            if (beautified.get("marca") != null) {
                productoDTO.setMarca(beautified.get("marca").toString());
            }
            
            // Extract and set price from beautified response
            BigDecimal beautifiedPrice = productoEmbellecerService.extraerPrecio(beautified);
            if (beautifiedPrice != null && beautifiedPrice.compareTo(BigDecimal.ZERO) > 0) {
                productoDTO.setPrecio(beautifiedPrice);
            }
            
            logger.info("Producto embellecido antes de guardar: {}", productoDTO.getTitulo());
        }
        
        ProductoEntity productoEntity = productoMapper.toEntity(productoDTO);
        // Generate codigo if not provided
        if (productoEntity.getCodigo() == null || productoEntity.getCodigo().isEmpty()) {
            productoEntity.setCodigo("OFF-" + System.currentTimeMillis());
        }
        
        return productoRepository.save(productoEntity);
    }
    
    /**
     * Generate and persist an embedding for the provided product if it does not have one yet.
     */
    public void ensureEmbeddingForActivation(ProductoEntity productoEntity) {
        if (productoEntity == null) {
            return;
        }

        double[] existingEmbedding = productoEntity.getEmbedding();
        if (existingEmbedding != null && existingEmbedding.length > 0) {
            return;
        }

        try {
            ProductoEmbeddingDTO embeddingDTO = productoMapper.toEmbeddingDTO(productoEntity);
            var embeddingList = embeddingService.generarEmbedding(embeddingDTO);
            double[] embeddingArray = embeddingService.convertirEmbeddingAArrayDouble(embeddingList);
            productoEntity.setEmbedding(embeddingArray);
            productoRepository.save(productoEntity);
            logger.info("Generated embedding during activation for product: {}", productoEntity.getTitulo());
        } catch (Exception e) {
            logger.warn("Failed to generate embedding during activation for product: {}. Product will stay without embedding. Error: {}",
                    productoEntity.getTitulo(), e.getMessage());
        }
    }

    /**
     * Create ProductoEmbeddingDTO from ProductoEntity for embedding generation.
     */
    public List<ProductoEntity> buscarEnBaseDeDatos() {
        List<ProductoEntity> activos = productoRepository.findByActivoTrue();
        return activos;
    }

    // mapToDTO eliminado - ahora se usa ProductoMapper.toDTO()

    public Optional<ProductoEntity> obtenerProductoPorCodigo(String codigo) {
        return productoRepository.findByCodigo(codigo);
    }

    public Optional<ProductoEntity> obtenerProductoPorId(Long id) {
        return productoRepository.findById(id);
    }

    public List<ProductoDTO> obtenerProductosDesdeBase() {
        return productoRepository.findByActivoTrue().stream()
                .map(productoMapper::toDTO)
                .toList();
    }

    public List<Map<String, Object>> obtenerTiendasDisponiblesPorCodigo(String codigo) {
        ProductoEntity productoEntity = productoRepository.findByCodigo(codigo)
                .orElseThrow(() -> new ProductoNoEncontradoException("Producto con código " + codigo + " no encontrado"));

        return negocioInventarioRepository.findByProducto(productoEntity).stream()
                .filter(inventario -> inventario.getNegocio() != null && Boolean.TRUE.equals(inventario.getNegocio().getActivo()))
                .map(productoMapper::toDisponibilidadData)
                .toList();
    }




    /**
     * Búsqueda semántica de productos usando embeddings.
     * 
     * @param consulta Texto de búsqueda
     * @param limite Número máximo de resultados
     * @param umbral Umbral de similitud (0.0 - 1.0)
     * @return Lista de productos con su score de similitud
     */
    public List<ProductoResultado> buscarProductos(String consulta, int limite, double umbral) {
        try {
            // verifica cuántos productos tienen embeddings
            long productosConEmbedding = productoRepository.findByActivoTrue().stream()
                .filter(p -> p.getEmbedding() != null && p.getEmbedding().length > 0)
                .count();
            log.info("Productos activos con embedding: {}", productosConEmbedding);
            
            // 1. Generar embedding para la consulta
            double[] queryEmbedding = embeddingService.generarEmbeddingDesdeTexto(consulta);
            log.info("Embedding generado para la consulta '{}' con {} dimensiones", consulta, queryEmbedding.length);
            
            // 2. Convertir a formato PostgreSQL vector (sin espacios)
            String pgVector = PgVectorUtils.toPgVector(queryEmbedding);
            log.info("Vector PostgreSQL (primeros 100 chars): {}", 
                pgVector.length() > 100 ? pgVector.substring(0, 100) + "..." : pgVector);
            
            // 3. Llamar función via Repository
            log.info("Buscando productos con umbral: {}, limite: {}", umbral, limite);
            List<Object[]> resultados = productoRepository.buscarProductosSemanticamente(
                pgVector, limite, umbral);
            log.info("Resultados encontrados (raw): {} filas", resultados.size());
            
            // 4. Mapear resultados
            List<ProductoResultado> mapped = resultados.stream()
                .map(productoMapper::toResultado)
                .collect(Collectors.toList());
            log.info("Resultados mapeados: {}", mapped.size());
            return mapped;
        } catch (Exception e) {
            logger.error("Error en búsqueda semántica para consulta '{}': {}", consulta, e.getMessage(), e);
            return Collections.emptyList();
        }
    }

    /**
     * Mapea un resultado de Object[] a ProductoResultado.
     * El orden esperado es: producto_id, titulo, descripcion, categoria, precio, 
     * url_imagen, marca, codigo, similitud
     */
}
