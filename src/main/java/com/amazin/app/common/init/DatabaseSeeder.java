package com.amazin.app.common.init;

import com.amazin.app.supplier.model.SupplierEntity;
import com.amazin.app.supplier.repository.SupplierRepository;
import com.amazin.app.user.model.RoleEntity;
import com.amazin.app.user.model.UserEntity;
import com.amazin.app.user.repository.RoleRepository;
import com.amazin.app.user.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

@Component
public class DatabaseSeeder implements CommandLineRunner {

	@Value("${ADMIN_PASSWORD}")
	private String adminPassword;

	private final RoleRepository roleRepository;
	private final UserRepository userRepository;
	private final SupplierRepository supplierRepository;
	private final PasswordEncoder passwordEncoder;

	@Autowired
	public DatabaseSeeder(RoleRepository roleRepository,
			UserRepository userRepository,
			SupplierRepository supplierRepository,
			PasswordEncoder passwordEncoder) {
		this.roleRepository = roleRepository;
		this.userRepository = userRepository;
		this.supplierRepository = supplierRepository;
		this.passwordEncoder = passwordEncoder;
	}

	@Override
	@Transactional
	public void run(String... args) {
		seedRoles();
		seedAdminUser();
		seedSuppliers();
	}

	private void seedRoles() {
		if (roleRepository.count() > 0) {
			return;
		}

		createRoleIfNotExists("ADMIN");
		createRoleIfNotExists("USER");
		createRoleIfNotExists("CUSTOMER");
		createRoleIfNotExists("SELLER");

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

		// String adminPassword = System.getProperty("ADMIN_PASSWORD");
		// if (adminPassword == null || adminPassword.isBlank()) {
		// adminPassword = System.getenv("ADMIN_PASSWORD");
		// }

		if (adminPassword == null || adminPassword.isBlank()) {
			System.err.println("WARNING: ADMIN_PASSWORD not set. Admin user will not be created.");
			return;
		}

		RoleEntity adminRole = roleRepository.findByName("ADMIN")
				.orElseThrow(() -> new RuntimeException("ADMIN role not found"));
		RoleEntity userRole = roleRepository.findByName("USER")
				.orElseThrow(() -> new RuntimeException("USER role not found"));

		UserEntity admin = new UserEntity();
		admin.setUsername("admin");
		admin.setPassword(passwordEncoder.encode(adminPassword));
		admin.setEmail("admin@quandaledingle.com");
		admin.setActive(true);
		admin.setIsPremium(false);
		admin.setRoles(Set.of(adminRole, userRole));

		userRepository.save(admin);
		System.out.println("Admin user seeded successfully");
	}

	private void seedSuppliers() {
		if (supplierRepository.count() > 0) {
			return;
		}

		List<SupplierSeed> suppliers = List.of(
				new SupplierSeed("Supermercados La Despensa",
						SupplierEntity.SupplierType.food,
						new BigDecimal("62.50"), "Av. de Salamanca 45", "Salamanca", "37001",
						"España",
						"+34 923 12 34 56", "www.ladespensa.es", "info@ladespensa.es",
						"María González",
						new BigDecimal("1.25"), new BigDecimal("50.00"), new BigDecimal("4.50"),
						new BigDecimal("15.00"), 5, new BigDecimal("4.60"), 128),
				new SupplierSeed("Bodegas del Duero", SupplierEntity.SupplierType.beverages,
						new BigDecimal("28.30"), "Calle del Vino 12", "Toro", "49800", "España",
						"+34 980 69 12 34", "www.bodegasdelduero.es",
						"sales@bodegasdelduero.es", "Carlos Martín",
						new BigDecimal("1.15"), new BigDecimal("40.00"), new BigDecimal("5.00"),
						new BigDecimal("25.00"), 3, new BigDecimal("4.80"), 89),
				new SupplierSeed("Limpiezas Profesionales SL", SupplierEntity.SupplierType.cleaning,
						new BigDecimal("85.20"), "Polígono Industrial Norte, Nave 8",
						"Valladolid", "47012", "España",
						"+34 983 45 67 89", "www.cleaningspro.es", "orders@cleaningspro.es",
						"Ana López",
						new BigDecimal("1.10"), new BigDecimal("35.00"), new BigDecimal("3.80"),
						new BigDecimal("20.00"), 4, new BigDecimal("4.40"), 67),
				new SupplierSeed("Farmacia Central León", SupplierEntity.SupplierType.pharmacy,
						new BigDecimal("65.80"), "Plaza Mayor 15", "León", "24001", "España",
						"+34 987 23 45 67", "www.pharmacycentralleon.es",
						"info@pharmacycentralleon.es", "Dr. Javier Ruiz",
						new BigDecimal("1.30"), new BigDecimal("30.00"), new BigDecimal("4.20"),
						new BigDecimal("10.00"), 2, new BigDecimal("4.70"), 156),
				new SupplierSeed("Perfumes Elegance", SupplierEntity.SupplierType.perfumery,
						new BigDecimal("251.00"), "Gran Vía 78", "Madrid", "28013", "España",
						"+34 91 123 45 67", "www.perfumeselegance.es",
						"customers@perfumeselegance.es", "Sofía Martínez",
						new BigDecimal("1.05"), new BigDecimal("60.00"), new BigDecimal("6.50"),
						new BigDecimal("35.00"), 2, new BigDecimal("4.50"), 234),
				new SupplierSeed("TecnoStore Portugal", SupplierEntity.SupplierType.electronics,
						new BigDecimal("132.50"), "Rua do Comércio 123", "Oporto", "4000-123",
						"Portugal",
						"+351 22 123 4567", "www.tecno-store.pt", "sales@tecno-store.pt",
						"João Silva",
						new BigDecimal("1.20"), new BigDecimal("100.00"),
						new BigDecimal("8.00"),
						new BigDecimal("50.00"), 1, new BigDecimal("4.30"), 178),
				new SupplierSeed("Muebles del Noroeste", SupplierEntity.SupplierType.home,
						new BigDecimal("92.40"), "Ctra. Nacional 525, Km 12", "Benavente",
						"49600", "España",
						"+34 980 63 45 21", "www.mueblesnoroeste.es", "info@mueblesnoroeste.es",
						"Roberto Díaz",
						new BigDecimal("0.95"), new BigDecimal("80.00"), new BigDecimal("7.50"),
						new BigDecimal("40.00"), 1, new BigDecimal("4.20"), 45),
				new SupplierSeed("Viveros Tierra Fértil", SupplierEntity.SupplierType.garden,
						new BigDecimal("73.10"), "Camino de las Flores s/n", "Zamora", "49028",
						"España",
						"+34 980 51 23 45", "www.viverostierrafertil.es",
						"sales@viverostierrafertil.es", "Elena Vargas",
						new BigDecimal("1.35"), new BigDecimal("25.00"), new BigDecimal("2.50"),
						new BigDecimal("15.00"), 3, new BigDecimal("4.90"), 112),
				new SupplierSeed("Moda Urbana Braga", SupplierEntity.SupplierType.clothing,
						new BigDecimal("155.80"), "Avenida Central 567", "Braga", "4700-025",
						"Portugal",
						"+351 253 123 456", "www.modaurbanabraga.pt",
						"contact@modaurbanabraga.pt", "Isabel Santos",
						new BigDecimal("1.08"), new BigDecimal("45.00"), new BigDecimal("5.50"),
						new BigDecimal("30.00"), 2, new BigDecimal("4.40"), 98),
				new SupplierSeed("Juguetería Infantil", SupplierEntity.SupplierType.toys,
						new BigDecimal("58.90"), "Calle del Comercio 34", "Salamanca", "37002",
						"España",
						"+34 923 45 67 89", "www.jugueteriainfantil.es",
						"info@jugueteriainfantil.es", "David Moreno",
						new BigDecimal("1.12"), new BigDecimal("30.00"), new BigDecimal("3.90"),
						new BigDecimal("20.00"), 3, new BigDecimal("4.60"), 76),
				new SupplierSeed("Todo a Cien Express", SupplierEntity.SupplierType.other,
						new BigDecimal("45.60"), "Av. de la Constitución 89", "Toro", "49800",
						"España",
						"+34 980 78 90 12", "www.todoacienexpress.es",
						"orders@todoacienexpress.es", "Laura Jiménez",
						new BigDecimal("1.25"), new BigDecimal("20.00"), new BigDecimal("2.80"),
						new BigDecimal("10.00"), 5, new BigDecimal("4.10"), 134));

		suppliers.stream()
				.map(this::toEntity)
				.forEach(supplierRepository::save);

		System.out.println("Suppliers seeded successfully");
	}

	private SupplierEntity toEntity(SupplierSeed seed) {
		SupplierEntity supplier = new SupplierEntity();
		supplier.setName(seed.name());
		supplier.setType(seed.type());
		supplier.setDistanceToZamora(seed.distanceToZamora());
		supplier.setAddress(seed.address());
		supplier.setCity(seed.city());
		supplier.setPostalCode(seed.postalCode());
		supplier.setCountry(seed.country());
		supplier.setPhone(seed.phone());
		supplier.setWebsite(seed.website());
		supplier.setEmail(seed.email());
		supplier.setContactName(seed.contactName());
		supplier.setEffectivenessIndex(seed.effectivenessIndex());
		supplier.setShippingCostMinimum(seed.shippingCostMinimum());
		supplier.setShippingCostBase(seed.shippingCostBase());
		supplier.setOrderMinPrice(seed.orderMinPrice());
		supplier.setOrderMinQuantity(seed.orderMinQuantity());
		supplier.setAverageRating(seed.averageRating());
		supplier.setTotalRatings(seed.totalRatings());
		supplier.setActive(true);
		return supplier;
	}

	private record SupplierSeed(
			String name,
			SupplierEntity.SupplierType type,
			BigDecimal distanceToZamora,
			String address,
			String city,
			String postalCode,
			String country,
			String phone,
			String website,
			String email,
			String contactName,
			BigDecimal effectivenessIndex,
			BigDecimal shippingCostMinimum,
			BigDecimal shippingCostBase,
			BigDecimal orderMinPrice,
			Integer orderMinQuantity,
			BigDecimal averageRating,
			Integer totalRatings) {
	}
}
