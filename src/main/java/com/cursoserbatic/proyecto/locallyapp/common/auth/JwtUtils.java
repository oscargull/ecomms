package com.cursoserbatic.proyecto.locallyapp.common.auth;

import com.cursoserbatic.proyecto.locallyapp.usuario.model.UsuarioDetails;
import io.github.cdimascio.dotenv.Dotenv;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.stream.Collectors;

@Component
public class JwtUtils {

    private SecretKey key;
    private static final long JWT_EXPIRATION_MS = 1000 * 60 * 60; // 1 hour

    @PostConstruct
    public void init() {
        key = obtenerClaveFirma();
    }

    public String generarTokenJwt(Authentication authentication) {
        UsuarioDetails userDetails = (UsuarioDetails) authentication.getPrincipal();

        return Jwts.builder()
                .setSubject(userDetails.getUsername())
                .claim("roles", userDetails.getAuthorities().stream()
                        .map(GrantedAuthority::getAuthority)
                        .collect(Collectors.joining(",")))
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + JWT_EXPIRATION_MS))
                .signWith(obtenerClaveFirma())
                .compact();
    }

    public SecretKey obtenerClaveFirma(){
        if (key == null) {
            Dotenv dotenv = Dotenv.load();
            String secret = dotenv.get("JWT_SECRET");
            if (secret == null || secret.isEmpty()) {
                throw new IllegalStateException("JWT_SECRET is not set in environment variables");
            }
            key = Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8));
        }
        return key;
    }

    public Claims obtenerPayloadJwt(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(obtenerClaveFirma())
                    .build()
                    .parseClaimsJws(token)
                    .getBody();
        } catch (ExpiredJwtException e) {
            throw new JwtException("Token has expired", e);
        } catch (JwtException | IllegalArgumentException e) {
            throw new JwtException("Invalid token: " + e.getMessage(), e);
        }
    }

}
