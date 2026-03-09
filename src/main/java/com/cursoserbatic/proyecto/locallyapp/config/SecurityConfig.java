package com.cursoserbatic.proyecto.locallyapp.config;

import com.cursoserbatic.proyecto.locallyapp.common.auth.JwtAuthenticationFilter;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioDetails;
import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioEntity;
import com.cursoserbatic.proyecto.locallyapp.usuario.repository.UserRepository;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import org.springframework.beans.factory.annotation.Value;

import java.util.Arrays;
import java.util.Optional;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
public class SecurityConfig {

    private final JwtAuthenticationFilter jwtFilter;
    private final UserRepository userRepository;

    @Value("${chatbot.service.url:http://localhost:8001}")
    private String chatbotServiceUrl;

    public SecurityConfig(JwtAuthenticationFilter jwtFilter, UserRepository userRepository) {
        this.jwtFilter = jwtFilter;
        this.userRepository = userRepository;
    }


    @Bean
    public UserDetailsService userDetailsService(UserRepository userRepository) {
        return usernameOrEmail -> {
            // Intentar buscar por username primero
            Optional<UsuarioEntity> usuarioOpt = userRepository.findByUsername(usernameOrEmail);
            
            // Si no se encuentra por username, intentar por email
            if (usuarioOpt.isEmpty()) {
                usuarioOpt = userRepository.findByEmail(usernameOrEmail);
            }
            
            UsuarioEntity usuario = usuarioOpt
                    .orElseThrow(() -> new UsernameNotFoundException("User not found"));
            return new UsuarioDetails(usuario);
        };
    }

    @Bean
    public PasswordEncoder passwordEncoder(){
        return new BCryptPasswordEncoder();
    }


    @Bean
    public AuthenticationManager authManager(UserDetailsService userDetailsService, PasswordEncoder passwordEncoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder);

        return new ProviderManager(provider);
    }


    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        // Comentario en español: orígenes permitidos para desarrollo (Vite, panel admin y servicios locales).
        configuration.setAllowedOrigins(Arrays.asList(
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:3000",
            chatbotServiceUrl,
            "http://100.101.97.118:5173",
            "http://192.168.1.40:5173"
        ));
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"));
        configuration.setAllowedHeaders(Arrays.asList("*"));
        configuration.setAllowCredentials(true);
        configuration.setExposedHeaders(Arrays.asList("Authorization"));
        configuration.setMaxAge(3600L);
        
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception{

        http.csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class)
                .authorizeHttpRequests(auth -> auth
                        // Notification test endpoints (must be first to avoid conflicts)
                        .requestMatchers("/api/notifications/test/**").permitAll()
                        
                        // Public endpoints
                        .requestMatchers("/", "/about", "/login", "/api/login", "/api/register", "/search", "/account", "/index.html",
                                "/productos",
                                "/api/tools/**",  // LangChain agent tool endpoints - public for now
                                "/static/**",
                                "/assets/**",
                                "/api/negocios/**",
                                "/*.js", "/*.css", "/*.json", "/*.tsx", "/*.ts", "/*.jsx", "/*.html", "/*.svg").permitAll()

                        // Endpoints de setup de negocio accesibles sin autenticación (GET & POST)
                        .requestMatchers(HttpMethod.GET, "/api/setup/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/setup/**").permitAll()

                        // Seguridad de la obtencion de productos de OpenFoodFacts
                        .requestMatchers(HttpMethod.GET,
                                "/api/productos/openfoodfacts/stream",
                                "/api/productos/openfoodfacts/stream/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/productos/openfoodfacts/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/productos/buscar-embedings").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/productos/**").hasAnyRole("CLIENTE", "USER", "VENDEDOR", "ADMIN")
                        .requestMatchers("/api/productos/**").hasAnyRole("VENDEDOR", "ADMIN")

                        // Admin AI feature toggle (must be authenticated, any role)
                        .requestMatchers(HttpMethod.POST, "/api/admin/ai/features/data-beautifying").authenticated()

                        // Admin dashboard health (sólo ADMIN, se declara explícito para mayor claridad)
                        .requestMatchers(HttpMethod.GET, "/api/admin/dashboard/services-health").hasRole("ADMIN")

                        // Admin only endpoints
                        .requestMatchers("/api/admin/**", "/home").hasRole("ADMIN")
                        
                        // Delivery endpoints - GET /active is public, others require authentication
                        .requestMatchers(HttpMethod.GET, "/api/delivery/active").permitAll()
                        // Endpoint dedicado para AgentAuto - completamente público
                        .requestMatchers(HttpMethod.POST, "/api/delivery/agentauto/**").permitAll()
                        // Permitir acceso a entregas activas de Redis para clientes autenticados
                        .requestMatchers(HttpMethod.GET, "/api/delivery/redis/active").hasAnyRole("CLIENTE", "USER", "VENDEDOR", "ADMIN")
                        .requestMatchers("/api/delivery/**").hasAnyRole("CLIENTE", "USER", "VENDEDOR", "ADMIN")

                        // Delivery endpoints for pedidos (back-office)
                        .requestMatchers("/api/pedidos/delivery/**").hasAnyRole("VENDEDOR", "ADMIN")
                        
                        // Vendedor endpoints (vendedor or admin) - MUST come before general negocios GET
                        .requestMatchers("/api/pedidos/**", "/api/proveedores/**"
                                 
                                ).hasAnyRole("VENDEDOR", "ADMIN")
                        
                        // Cliente/Ventas endpoints
                        // Endpoints públicos para AgentAuto
                        .requestMatchers(HttpMethod.GET, "/api/compras/negocios/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/compras/items/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/compras/checkout").permitAll()
                        // Endpoints de compra del cliente (cliente, user o admin)
                        .requestMatchers("/api/compras/**", "/api/clientes/**").hasAnyRole("CLIENTE", "USER", "ADMIN")
                        
                        // Chat endpoint - público para permitir uso desde la landing (Welcome) sin login.
                        // IMPORTANTE: si en el futuro se añaden acciones sensibles aquí,
                        // revisa este permiso y añade autenticación/roles según sea necesario.
                        .requestMatchers("/api/chat/**").permitAll()
                        
                        // WebSocket endpoint (permitido para conexiones WebSocket)
                        .requestMatchers("/ws/**", "/app/**", "/topic/**", "/queue/**").permitAll()
                        
                        // User profile endpoint
                        .requestMatchers("/api/me").authenticated()
                        
                        // User tokens endpoints (FCM token management) - authenticated users
                        .requestMatchers("/api/user-tokens/**").authenticated()
                        
                        // Public GET requests for negocios (list, by id, pendientes, cercanos) - after specific POST endpoints
                        .requestMatchers(HttpMethod.GET, 
                                "/api/negocios", 
                                "/api/negocios/**", 
                                "/api/negocios/pendientes",
                                "/api/negocios/cercanos/**",
                                "/api/negocios/cercanos/cliente/**").permitAll()
                        
                        // All other requests require authentication
                        .anyRequest().authenticated()
                )
                .userDetailsService(userDetailsService(userRepository));

       return http.build();
    }

}

