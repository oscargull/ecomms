package com.cursoserbatic.proyecto.locallyapp.common.init;

import com.cursoserbatic.proyecto.locallyapp.proveedor.model.ProveedorEntity;
import com.cursoserbatic.proyecto.locallyapp.proveedor.repository.ProveedorRepository;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.RoleEntity;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioEntity;
import com.cursoserbatic.proyecto.locallyapp.usuario.repository.RoleRepository;
import com.cursoserbatic.proyecto.locallyapp.usuario.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Component
public class DatabaseSeeder implements CommandLineRunner {

	private final RoleRepository roleRepository;
	private final UserRepository userRepository;
	private final ProveedorRepository proveedorRepository;
	private final PasswordEncoder passwordEncoder;

	@Autowired
	public DatabaseSeeder(RoleRepository roleRepository,
			UserRepository userRepository,
			ProveedorRepository proveedorRepository,
			PasswordEncoder passwordEncoder) {
		this.roleRepository = roleRepository;
		this.userRepository = userRepository;
		this.proveedorRepository = proveedorRepository;
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	@Transactional
	public void run(String... args) {
		seedRoles();
		seedAdminUser();
		seedProveedores();
	}

	private void seedRoles() {
		if (roleRepository.count() > 0) {
			return;
		}

		createRoleIfNotExists("ADMIN");
		createRoleIfNotExists("USER");
		createRoleIfNotExists("CLIENTE");
		createRoleIfNotExists("VENDEDOR");

		System.out.println("Roles seeded successfully");
	}

	private void createRoleIfNotExists(String roleName) {
		roleRepository.findByName(roleName).orElseGet(() -> {
			RoleEntity role = new RoleEntity();
			role.setName(roleName);
			return roleRepository.save(role);
		});
	}

	private void seedAdminUser() {
		if (userRepository.findByUsername("admin").isPresent()) {
			return;
		}

		String adminPassword = System.getProperty("ADMIN_PASSWORD");
		if (adminPassword == null || adminPassword.isBlank()) {
			adminPassword = System.getenv("ADMIN_PASSWORD");
		}

		if (adminPassword == null || adminPassword.isBlank()) {
			System.err.println("WARNING: ADMIN_PASSWORD not set. Admin user will not be created.");
			return;
		}

		RoleEntity adminRole = roleRepository.findByName("ADMIN")
				.orElseThrow(() -> new RuntimeException("ADMIN role not found"));
		RoleEntity userRole = roleRepository.findByName("USER")
				.orElseThrow(() -> new RuntimeException("USER role not found"));

		UsuarioEntity admin = new UsuarioEntity();
		admin.setUsername("admin");
		admin.setPassword(passwordEncoder.encode(adminPassword));
		admin.setEmail("admin@quandaledingle.com");
		admin.setActivo(true);
		admin.setIsPremium(false);
		admin.setRoles(Set.of(adminRole, userRole));

		userRepository.save(admin);
		System.out.println("Admin user seeded successfully");
	}

	private void seedProveedores() {
		if (proveedorRepository.count() > 0) {
			return;
		}

		List<ProveedorSeed> proveedores = List.of(
				new ProveedorSeed("Supermercados La Despensa",
						ProveedorEntity.TipoProveedor.alimentacion,
						new BigDecimal("62.50"), "Av. de Salamanca 45", "Salamanca", "37001",
						"España",
						"+34 923 12 34 56", "www.ladespensa.es", "info@ladespensa.es",
						"María González",
						new BigDecimal("1.25"), new BigDecimal("50.00"), new BigDecimal("4.50"),
						new BigDecimal("15.00"), 5, new BigDecimal("4.60"), 128),
				new ProveedorSeed("Bodegas del Duero", ProveedorEntity.TipoProveedor.bebidas,
						new BigDecimal("28.30"), "Calle del Vino 12", "Toro", "49800", "España",
						"+34 980 69 12 34", "www.bodegasdelduero.es",
						"ventas@bodegasdelduero.es", "Carlos Martín",
						new BigDecimal("1.15"), new BigDecimal("40.00"), new BigDecimal("5.00"),
						new BigDecimal("25.00"), 3, new BigDecimal("4.80"), 89),
				new ProveedorSeed("Limpiezas Profesionales SL", ProveedorEntity.TipoProveedor.limpieza,
						new BigDecimal("85.20"), "Polígono Industrial Norte, Nave 8",
						"Valladolid", "47012", "España",
						"+34 983 45 67 89", "www.limpiezaspro.es", "pedidos@limpiezaspro.es",
						"Ana López",
						new BigDecimal("1.10"), new BigDecimal("35.00"), new BigDecimal("3.80"),
						new BigDecimal("20.00"), 4, new BigDecimal("4.40"), 67),
				new ProveedorSeed("Farmacia Central León", ProveedorEntity.TipoProveedor.farmacia,
						new BigDecimal("65.80"), "Plaza Mayor 15", "León", "24001", "España",
						"+34 987 23 45 67", "www.farmaciacentralleon.es",
						"info@farmaciacentralleon.es", "Dr. Javier Ruiz",
						new BigDecimal("1.30"), new BigDecimal("30.00"), new BigDecimal("4.20"),
						new BigDecimal("10.00"), 2, new BigDecimal("4.70"), 156),
				new ProveedorSeed("Perfumes Elegance", ProveedorEntity.TipoProveedor.perfumeria,
						new BigDecimal("251.00"), "Gran Vía 78", "Madrid", "28013", "España",
						"+34 91 123 45 67", "www.perfumeselegance.es",
						"clientes@perfumeselegance.es", "Sofía Martínez",
						new BigDecimal("1.05"), new BigDecimal("60.00"), new BigDecimal("6.50"),
						new BigDecimal("35.00"), 2, new BigDecimal("4.50"), 234),
				new ProveedorSeed("TecnoStore Portugal", ProveedorEntity.TipoProveedor.electronica,
						new BigDecimal("132.50"), "Rua do Comércio 123", "Oporto", "4000-123",
						"Portugal",
						"+351 22 123 4567", "www.tecno-store.pt", "ventas@tecno-store.pt",
						"João Silva",
						new BigDecimal("1.20"), new BigDecimal("100.00"),
						new BigDecimal("8.00"),
						new BigDecimal("50.00"), 1, new BigDecimal("4.30"), 178),
				new ProveedorSeed("Muebles del Noroeste", ProveedorEntity.TipoProveedor.hogar,
						new BigDecimal("92.40"), "Ctra. Nacional 525, Km 12", "Benavente",
						"49600", "España",
						"+34 980 63 45 21", "www.mueblesnoroeste.es", "info@mueblesnoroeste.es",
						"Roberto Díaz",
						new BigDecimal("0.95"), new BigDecimal("80.00"), new BigDecimal("7.50"),
						new BigDecimal("40.00"), 1, new BigDecimal("4.20"), 45),
				new ProveedorSeed("Viveros Tierra Fértil", ProveedorEntity.TipoProveedor.jardin,
						new BigDecimal("73.10"), "Camino de las Flores s/n", "Zamora", "49028",
						"España",
						"+34 980 51 23 45", "www.viverostierrafertil.es",
						"ventas@viverostierrafertil.es", "Elena Vargas",
						new BigDecimal("1.35"), new BigDecimal("25.00"), new BigDecimal("2.50"),
						new BigDecimal("15.00"), 3, new BigDecimal("4.90"), 112),
				new ProveedorSeed("Moda Urbana Braga", ProveedorEntity.TipoProveedor.ropa,
						new BigDecimal("155.80"), "Avenida Central 567", "Braga", "4700-025",
						"Portugal",
						"+351 253 123 456", "www.modaurbanabraga.pt",
						"contacto@modaurbanabraga.pt", "Isabel Santos",
						new BigDecimal("1.08"), new BigDecimal("45.00"), new BigDecimal("5.50"),
						new BigDecimal("30.00"), 2, new BigDecimal("4.40"), 98),
				new ProveedorSeed("Juguetería Infantil", ProveedorEntity.TipoProveedor.juguetes,
						new BigDecimal("58.90"), "Calle del Comercio 34", "Salamanca", "37002",
						"España",
						"+34 923 45 67 89", "www.jugueteriainfantil.es",
						"info@jugueteriainfantil.es", "David Moreno",
						new BigDecimal("1.12"), new BigDecimal("30.00"), new BigDecimal("3.90"),
						new BigDecimal("20.00"), 3, new BigDecimal("4.60"), 76),
				new ProveedorSeed("Todo a Cien Express", ProveedorEntity.TipoProveedor.otros,
						new BigDecimal("45.60"), "Av. de la Constitución 89", "Toro", "49800",
						"España",
						"+34 980 78 90 12", "www.todoacienexpress.es",
						"pedidos@todoacienexpress.es", "Laura Jiménez",
						new BigDecimal("1.25"), new BigDecimal("20.00"), new BigDecimal("2.80"),
						new BigDecimal("10.00"), 5, new BigDecimal("4.10"), 134));

		proveedores.stream()
				.map(this::toEntity)
				.forEach(proveedorRepository::save);

		System.out.println("Proveedores seeded successfully");
	}

	private ProveedorEntity toEntity(ProveedorSeed seed) {
		ProveedorEntity proveedor = new ProveedorEntity();
		proveedor.setNombre(seed.nombre());
		proveedor.setTipo(seed.tipo());
		proveedor.setDistanciaAZamora(seed.distanciaAZamora());
		proveedor.setDireccion(seed.direccion());
		proveedor.setCiudad(seed.ciudad());
		proveedor.setCodigoPostal(seed.codigoPostal());
		proveedor.setPais(seed.pais());
		proveedor.setTelefono(seed.telefono());
		proveedor.setSitioWeb(seed.sitioWeb());
		proveedor.setEmail(seed.email());
		proveedor.setContactoNombre(seed.contactoNombre());
		proveedor.setIndiceEfectividad(seed.indiceEfectividad());
		proveedor.setCostoEnvioMinimo(seed.costoEnvioMinimo());
		proveedor.setCostoEnvioBase(seed.costoEnvioBase());
		proveedor.setPedidoPrecioMinimo(seed.pedidoPrecioMinimo());
		proveedor.setPedidoCantidadMinima(seed.pedidoCantidadMinima());
		proveedor.setValoracionPromedio(seed.valoracionPromedio());
		proveedor.setTotalValoraciones(seed.totalValoraciones());
		proveedor.setActivo(true);
		return proveedor;
	}

	private record ProveedorSeed(
			String nombre,
			ProveedorEntity.TipoProveedor tipo,
			BigDecimal distanciaAZamora,
			String direccion,
			String ciudad,
			String codigoPostal,
			String pais,
			String telefono,
			String sitioWeb,
			String email,
			String contactoNombre,
			BigDecimal indiceEfectividad,
			BigDecimal costoEnvioMinimo,
			BigDecimal costoEnvioBase,
			BigDecimal pedidoPrecioMinimo,
			Integer pedidoCantidadMinima,
			BigDecimal valoracionPromedio,
			Integer totalValoraciones) {
	}
}
