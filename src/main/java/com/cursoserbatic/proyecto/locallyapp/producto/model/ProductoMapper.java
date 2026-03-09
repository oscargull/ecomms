package com.cursoserbatic.proyecto.locallyapp.producto.model;

import com.cursoserbatic.proyecto.locallyapp.negocio.model.NegocioInventarioEntity;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.HashMap;
import java.util.Map;

@Component
public class ProductoMapper {

    public ProductoDTO toDTO(ProductoEntity entity) {
        if (entity == null) {
            return null;
        }

        ProductoDTO dto = new ProductoDTO();
        dto.setProductoId(entity.getProductoId());
        dto.setTitulo(entity.getTitulo());
        dto.setPrecio(entity.getPrecio());
        dto.setDescripcion(entity.getDescripcion());
        dto.setCategoria(entity.getCategoria());
        dto.setUrlImagen(entity.getUrlImagen());
        dto.setCodigo(entity.getCodigo());
        dto.setMarca(entity.getMarca());
        dto.setEmbedding(entity.getEmbedding());

        return dto;
    }

    public ProductoEntity toEntity(ProductoDTO dto) {
        if (dto == null) {
            return null;
        }

        ProductoEntity entity = new ProductoEntity();
        entity.setProductoId(dto.getProductoId());
        entity.setTitulo(dto.getTitulo());
        entity.setPrecio(dto.getPrecio());
        entity.setDescripcion(dto.getDescripcion());
        entity.setCategoria(dto.getCategoria());
        entity.setUrlImagen(dto.getUrlImagen());
        entity.setCodigo(dto.getCodigo());
        entity.setMarca(dto.getMarca());
        entity.setEmbedding(dto.getEmbedding());

        return entity;
    }

    // convierte ProductoEntity a ProductoEmbeddingDTO
    public ProductoEmbeddingDTO toEmbeddingDTO(ProductoEntity productoEntity) {
        ProductoEmbeddingDTO embeddingDTO = new ProductoEmbeddingDTO();
        embeddingDTO.setTitulo(productoEntity.getTitulo());
        embeddingDTO.setDescripcion(productoEntity.getDescripcion());
        embeddingDTO.setCategoria(productoEntity.getCategoria());
        embeddingDTO.setMarca(productoEntity.getMarca());
        embeddingDTO.setPrecio(productoEntity.getPrecio());
        return embeddingDTO;
    }

    // mapea NegocioInventarioEntity a Map con datos de disponibilidad
    public Map<String, Object> toDisponibilidadData(NegocioInventarioEntity inventario) {
        var negocio = inventario.getNegocio();
        Map<String, Object> data = new HashMap<>();
        data.put("negocioId", negocio.getNegocioId());
        data.put("nombreNegocio", negocio.getNombre());
        if (negocio.getLocalizacion() != null) {
            data.put("direccion", negocio.getLocalizacion().getDireccionCompleta());
            data.put("ciudad", negocio.getLocalizacion().getCiudad());
            data.put("latitud", negocio.getLocalizacion().getLatitud());
            data.put("longitud", negocio.getLocalizacion().getLongitud());
        } else {
            data.put("direccion", null);
            data.put("ciudad", null);
            data.put("latitud", null);
            data.put("longitud", null);
        }
        data.put("telefono", negocio.getTelefono());
        data.put("sitioWeb", negocio.getSitioWeb());
        data.put("imagenUrl", negocio.getImagenUrl());
        data.put("cantidad", inventario.getCantidad());
        data.put("cantidadMinima", inventario.getCantidadMinima());
        data.put("precioVenta", inventario.getPrecioVenta());
        data.put("rating", negocio.getRating());
        data.put("nivelPrecio", negocio.getPrecioNivel() != null ? negocio.getPrecioNivel().name() : null);
        data.put("horario", negocio.getHorario());
        return data;
    }

    // mapea un resultado de Object[] a ProductoResultado
    // el orden esperado es: producto_id, titulo, descripcion, categoria, precio,
    // url_imagen, marca, codigo, similitud
    public ProductoResultado toResultado(Object[] row) {
        ProductoResultado resultado = new ProductoResultado();
        
        if (row.length > 0 && row[0] != null) {
            resultado.setProductoId(((Number) row[0]).longValue());
        }
        if (row.length > 1 && row[1] != null) {
            resultado.setTitulo(row[1].toString());
        }
        if (row.length > 2 && row[2] != null) {
            resultado.setDescripcion(row[2].toString());
        }
        if (row.length > 3 && row[3] != null) {
            resultado.setCategoria(row[3].toString());
        }
        if (row.length > 4 && row[4] != null) {
            resultado.setPrecio(new BigDecimal(row[4].toString()));
        }
        if (row.length > 5 && row[5] != null) {
            resultado.setUrlImagen(row[5].toString());
        }
        if (row.length > 6 && row[6] != null) {
            resultado.setMarca(row[6].toString());
        }
        if (row.length > 7 && row[7] != null) {
            resultado.setCodigo(row[7].toString());
        }
        if (row.length > 8 && row[8] != null) {
            resultado.setSimilitud(((Number) row[8]).doubleValue());
        }
        
        return resultado;
    }
}
