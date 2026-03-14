package com.amazin.app.negocio.service;

import com.amazin.app.negocio.model.NegocioEntity;
import com.amazin.app.negocio.model.NegocioProveedoresEntity;
import com.amazin.app.negocio.repository.NegocioProveedoresRepository;
import com.amazin.app.negocio.repository.NegocioRepository;
import com.amazin.app.proveedor.model.ProveedorEntity;
import com.amazin.app.proveedor.repository.ProveedorRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NegocioProveedoresService {

    private final NegocioRepository negocioRepository;
    private final ProveedorRepository proveedorRepository;
    private final NegocioProveedoresRepository negocioProveedoresRepository;

    public NegocioProveedoresService(NegocioRepository negocioRepository,
                                     ProveedorRepository proveedorRepository,
                                     NegocioProveedoresRepository negocioProveedoresRepository) {
        this.negocioRepository = negocioRepository;
        this.proveedorRepository = proveedorRepository;
        this.negocioProveedoresRepository = negocioProveedoresRepository;
    }


    public List<ProveedorEntity> obtenerProveedoresPorNegocio(Long negocioId) {
        NegocioEntity negocio = negocioRepository.findById(negocioId)
                .orElseThrow(() -> new IllegalArgumentException("Negocio no encontrado"));
        return negocioProveedoresRepository.findByNegocio(negocio).stream()
                .map(NegocioProveedoresEntity::getProveedor)
                .collect(Collectors.toList());
    }


    @Transactional
    public void agregarProveedorANegocio(Long negocioId, Long proveedorId) {
        NegocioEntity negocio = negocioRepository.findById(negocioId)
                .orElseThrow(() -> new IllegalArgumentException("Negocio no encontrado"));

        ProveedorEntity proveedor = proveedorRepository.findById(proveedorId)
                .orElseThrow(() -> new IllegalArgumentException("Proveedor no encontrado"));

        // Avoid duplicates thanks to the unique constraint and this exists check
        if (negocioProveedoresRepository.existsByNegocioAndProveedor(negocio, proveedor)) {
            return;
        }

        NegocioProveedoresEntity vinculo = new NegocioProveedoresEntity();
        vinculo.setNegocio(negocio);
        vinculo.setProveedor(proveedor);

        negocioProveedoresRepository.save(vinculo);
    }

    @Transactional
    public void eliminarProveedorDeNegocio(Long negocioId, Long proveedorId) {
        NegocioEntity negocio = negocioRepository.findById(negocioId)
                .orElseThrow(() -> new IllegalArgumentException("Negocio no encontrado"));

        ProveedorEntity proveedor = proveedorRepository.findById(proveedorId)
                .orElseThrow(() -> new IllegalArgumentException("Proveedor no encontrado"));

        negocioProveedoresRepository.deleteByNegocioAndProveedor(negocio, proveedor);
    }

    @Transactional(readOnly = true)
    public List<NegocioProveedoresEntity> obtenerProveedoresParaNegocio(Long negocioId) {
        NegocioEntity negocio = negocioRepository.findById(negocioId)
                .orElseThrow(() -> new IllegalArgumentException("Negocio no encontrado"));

        return negocioProveedoresRepository.findByNegocio(negocio);
    }
}


