package com.amazin.app.config;

import com.amazin.app.common.auth.JwtAuthenticationFilter;
import com.amazin.app.user.model.AppUserDetails;
import com.amazin.app.user.model.UserEntity;
import com.amazin.app.user.repository.UserRepository;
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
            // Intentar search por username primero
            Optional<UserEntity> userOpt = userRepository.findByUsername(usernameOrEmail);
            
            // Si no se encuentra por username, intentar por email
            if (userOpt.isEmpty()) {
                userOpt = userRepository.findByEmail(usernameOrEmail);
            }
            
            UserEntity user = userOpt
                    .orElseThrow(() -> new UsernameNotFoundException("User not found"));
            return new AppUserDetails(user);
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
        // Comment en español: orígenes permitidos para desarrollo (Vite, panel admin y services locales).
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
                                "/products",
                                "/api/tools/**",  // LangChain agent tool endpoints - public for now
                                "/static/**",
                                "/assets/**",
                                "/api/businesses/**",
                                "/*.js", "/*.css", "/*.json", "/*.tsx", "/*.ts", "/*.jsx", "/*.html", "/*.svg").permitAll()

                        // Endpoints de setup de business accesibles sin autenticación (GET & POST)
                        .requestMatchers(HttpMethod.GET, "/api/setup/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/setup/**").permitAll()

                        // Seguridad de la obtencion de products de OpenFoodFacts
                        .requestMatchers(HttpMethod.GET,
                                "/api/products/openfoodfacts/stream",
                                "/api/products/openfoodfacts/stream/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/products/openfoodfacts/**").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/products/search-embeddings").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/products/**").hasAnyRole("CUSTOMER", "USER", "SELLER", "ADMIN")
                        .requestMatchers("/api/products/**").hasAnyRole("SELLER", "ADMIN")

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
                        // Permitir acceso a deliveries activas de Redis para customers authenticateds
                        .requestMatchers(HttpMethod.GET, "/api/delivery/redis/active").hasAnyRole("CUSTOMER", "USER", "SELLER", "ADMIN")
                        .requestMatchers("/api/delivery/**").hasAnyRole("CUSTOMER", "USER", "SELLER", "ADMIN")

                        // Delivery endpoints for orders (back-office)
                        .requestMatchers("/api/orders/delivery/**").hasAnyRole("SELLER", "ADMIN")
                        
                        // Seller endpoints (seller or admin) - MUST come before general businesses GET
                        .requestMatchers("/api/orders/**", "/api/suppliers/**"
                                 
                                ).hasAnyRole("SELLER", "ADMIN")
                        
                        // Customer/Sales endpoints
                        // Endpoints públicos para AgentAuto
                        .requestMatchers(HttpMethod.GET, "/api/purchases/businesses/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/purchases/items/**").permitAll()
                        .requestMatchers(HttpMethod.POST, "/api/purchases/checkout").permitAll()
                        // Endpoints de purchase del customer (customer, user o admin)
                        .requestMatchers("/api/purchases/**", "/api/customers/**").hasAnyRole("CUSTOMER", "USER", "ADMIN")
                        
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
                        
                        // Public GET requests for businesses (list, by id, pending, nearbys) - after specific POST endpoints
                        .requestMatchers(HttpMethod.GET, 
                                "/api/businesses", 
                                "/api/businesses/**", 
                                "/api/businesses/pending",
                                "/api/businesses/nearby/**",
                                "/api/businesses/nearby/customer/**").permitAll()
                        
                        // All other requests require authentication
                        .anyRequest().authenticated()
                )
                .userDetailsService(userDetailsService(userRepository));

       return http.build();
    }

}

