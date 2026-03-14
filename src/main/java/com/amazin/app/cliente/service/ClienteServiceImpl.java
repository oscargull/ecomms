package com.amazin.app.cliente.service;

import com.amazin.app.cliente.model.ClienteDTO;
import com.amazin.app.cliente.model.ClienteEntity;
import com.amazin.app.cliente.model.ClienteFavoritoEntity;
import com.amazin.app.cliente.model.ClienteFavoritoId;
import com.amazin.app.cliente.model.ClienteMapper;
import com.amazin.app.cliente.repository.ClienteFavoritoRepository;
import com.amazin.app.cliente.repository.ClienteRepository;
import com.amazin.app.localizacion.model.LocalizacionEntity;
import com.amazin.app.localizacion.dto.LocalizacionDTO;
import com.amazin.app.localizacion.service.LocalizacionService;
import com.amazin.app.producto.model.ProductoEntity;
import com.amazin.app.producto.repository.ProductoRepository;
import com.amazin.app.usuario.model.UsuarioEntity;
import com.amazin.app.usuario.repository.UserRepository;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
public class ClienteServiceImpl implements ClienteService {

    private static final Logger logger = LoggerFactory.getLogger(ClienteServiceImpl.class);
    
    private final ClienteRepository clienteRepository;
    private final ClienteMapper clienteMapper;
    private final LocalizacionService localizacionService;
    private final UserRepository userRepository;
    private final ClienteFavoritoRepository clienteFavoritoRepository;
    private final ProductoRepository productoRepository;

    public ClienteServiceImpl(
            ClienteRepository clienteRepository,
            ClienteMapper clienteMapper,
            LocalizacionService localizacionService,
            UserRepository userRepository,
            ClienteFavoritoRepository clienteFavoritoRepository,
            ProductoRepository productoRepository) {
        this.clienteRepository = clienteRepository;
        this.clienteMapper = clienteMapper;
        this.localizacionService = localizacionService;
        this.userRepository = userRepository;
        this.clienteFavoritoRepository = clienteFavoritoRepository;
        this.productoRepository = productoRepository;
    }

    @Override
    public List<ClienteDTO> listarTodosLosClientes() {
        List<ClienteEntity> clientes = clienteRepository.findAll();
        return clientes.stream()
            .map(clienteMapper::toDTO)
            .collect(Collectors.toList());
    }

    @Override
    public ClienteEntity actualizarCliente(Long id, ClienteEntity clienteActualizado) {
        Optional<ClienteEntity> clienteExistente = clienteRepository.findById(id);
        if (clienteExistente.isPresent()) {
            ClienteEntity cliente = clienteExistente.get();
            cliente.setNombre(clienteActualizado.getNombre());
            cliente.setApellidos(clienteActualizado.getApellidos());
            cliente.setTelefono(clienteActualizado.getTelefono());
            cliente.setLocalizacion(localizacionService.merge(
                    cliente.getLocalizacion(),
                    clienteActualizado.getLocalizacion()
            ));
            return clienteRepository.save(cliente);
        }
        return null;
    }

    @Override
    public void eliminarCliente(Long id) {
        clienteRepository.deleteById(id);
    }

    @Override
    public Optional<ClienteEntity> obtenerPorId(Long id) {
        return clienteRepository.findById(id);
    }

    @Override
    public ClienteDTO guardarCliente(ClienteDTO clienteDTO) {
        ClienteEntity clienteEntity = clienteMapper.toEntity(clienteDTO);
        clienteEntity.setLocalizacion(localizacionService.merge(null, clienteEntity.getLocalizacion()));
        ClienteEntity saved = clienteRepository.save(clienteEntity);
        return clienteMapper.toDTO(saved);
    }

    @Override
    public ClienteDTO actualizarLocalizacionCliente(Long clienteId, LocalizacionDTO localizacionDTO) {
        logger.info("Actualizando ubicación del cliente con ID: {}", clienteId);
        
        if (localizacionDTO == null) {
            throw new IllegalArgumentException("LocalizacionDTO no puede ser nulo");
        }

        if (localizacionDTO.getLatitud() == null || localizacionDTO.getLongitud() == null) {
            throw new IllegalArgumentException("Latitud y longitud son requeridas");
        }

        ClienteEntity cliente = clienteRepository.findById(clienteId)
            .orElseThrow(() -> new IllegalArgumentException("Cliente no encontrado con ID: " + clienteId));

        // actualizar o crear localización usando LocalizacionService
        LocalizacionEntity existingLocalizacion = cliente.getLocalizacion();
        LocalizacionEntity updatedLocalizacion = localizacionService.actualizarLocalizacion(
            existingLocalizacion, 
            localizacionDTO
        );
        
        cliente.setLocalizacion(updatedLocalizacion);
        ClienteEntity saved = clienteRepository.save(cliente);
        return clienteMapper.toDTO(saved);
    }

    @Override
    public ClienteDTO obtenerClientePorUsername(String username) {
        UsuarioEntity usuario = userRepository.findByUsername(username)
            .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado: " + username));
        
        Optional<ClienteEntity> cliente = clienteRepository.findByUsuario(usuario);
        return cliente.map(clienteMapper::toDTO).orElse(null);
    }

    @Override
    public List<ProductoEntity> obtenerFavoritosPorUsername(String username) {
        ClienteEntity cliente = obtenerClientePorUsuario(username);

        return clienteFavoritoRepository.findByCliente(cliente).stream()
            .map(ClienteFavoritoEntity::getProducto)
            .collect(Collectors.toList());
    }

    @Override
    public void agregarProductoAFavoritos(String username, Long productoId) {
        ClienteEntity cliente = obtenerClientePorUsuario(username);
        ProductoEntity producto = productoRepository.findById(productoId)
            .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado: " + productoId));

        if (clienteFavoritoRepository.existsByClienteAndProducto(cliente, producto)) {
            return; // ya es favorito, no hacer nada
        }

        ClienteFavoritoEntity favorito = new ClienteFavoritoEntity();
        favorito.setId(new ClienteFavoritoId(cliente.getClienteId(), producto.getProductoId()));
        favorito.setCliente(cliente);
        favorito.setProducto(producto);
        // fecha_agregado se rellena automáticamente por @CreationTimestamp
        clienteFavoritoRepository.save(favorito);
    }

    @Override
    public void eliminarProductoDeFavoritos(String username, Long productoId) {
        ClienteEntity cliente = obtenerClientePorUsuario(username);
        ProductoEntity producto = productoRepository.findById(productoId)
            .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado: " + productoId));

        clienteFavoritoRepository.deleteByClienteAndProducto(cliente, producto);
    }

    @Override
    public boolean esProductoFavorito(String username, Long productoId) {
        ClienteEntity cliente = obtenerClientePorUsuario(username);
        ProductoEntity producto = productoRepository.findById(productoId)
            .orElseThrow(() -> new IllegalArgumentException("Producto no encontrado: " + productoId));

        return clienteFavoritoRepository.existsByClienteAndProducto(cliente, producto);
    }

    // método helper para obtener ClienteEntity por username, reutilizado en múltiples métodos
    private ClienteEntity obtenerClientePorUsuario(String username) {
        UsuarioEntity usuario = userRepository.findByUsername(username)
            .orElseThrow(() -> new IllegalArgumentException("Usuario no encontrado: " + username));
        return clienteRepository.findByUsuario(usuario)
            .orElseThrow(() -> new IllegalArgumentException("Cliente no encontrado para el usuario: " + username));
    }

    // crea automáticamente un perfil de Cliente cuando un usuario se registra con rol CLIENTE
    // similar a como crearNegocioDesdePOI funciona para usuarios VENDEDOR
    @Override
    public void crearClienteDesdeUsuario(UsuarioEntity usuario) {
        // verificar si el cliente ya existe para este usuario
        if (clienteRepository.findByUsuario(usuario).isPresent()) {
            return; // cliente ya existe, saltar creación
        }

        // crear nueva entidad Cliente
        ClienteEntity cliente = new ClienteEntity();
        cliente.setUsuario(usuario);
        
        // usar nombre del usuario, o username como alternativa
        String nombre = usuario.getNombre();
        if (nombre == null || nombre.trim().isEmpty()) {
            nombre = usuario.getUsername();
        }
        cliente.setNombre(nombre);
        
        // establecer valores por defecto
        cliente.setActivo(true);
        
        // guardar cliente
        clienteRepository.save(cliente);
    }
}

