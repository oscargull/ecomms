package com.ecomms.app.common.auth;

import com.ecomms.app.user.model.AppUserDetails;
import io.github.cdimascio.dotenv.Dotenv;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.ExpiredJwtException;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import jakarta.annotation.PostConstruct;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;
import java.util.stream.Stream;

@Component
public class JwtUtils {

    private SecretKey key;
    private static final long JWT_EXPIRATION_MS = 1000 * 60 * 60; // 1 hour

    @PostConstruct
    public void init() {
        key = getClaveFirma();
    }

    public String generateTokenJwt(Authentication authentication) {
        AppUserDetails userDetails = (AppUserDetails) authentication.getPrincipal();

        return Jwts.builder()
                .setSubject(userDetails.getUsername())
                .claim("roles", userDetails.getAuthorities().stream()
                        .map(GrantedAuthority::getAuthority)
                        .collect(Collectors.joining(",")))
                .setIssuedAt(new Date(System.currentTimeMillis()))
                .setExpiration(new Date(System.currentTimeMillis() + JWT_EXPIRATION_MS))
                .signWith(getClaveFirma())
                .compact();
    }

    public SecretKey getClaveFirma(){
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

    // Builds the Spring Security authentication (subject = username, "roles" claim = authorities).
    // Shared by the HTTP filter and the STOMP CONNECT interceptor. Throws JwtException on a bad token.
    public UsernamePasswordAuthenticationToken toAuthentication(String token) {
        Claims claims = getPayloadJwt(token);
        Object roles = claims.get("roles");
        List<SimpleGrantedAuthority> authorities = roles == null || roles.toString().isEmpty()
                ? List.of()
                : Stream.of(roles.toString().split(",")).map(String::trim).map(SimpleGrantedAuthority::new).toList();
        return new UsernamePasswordAuthenticationToken(claims.getSubject(), null, authorities);
    }

    public Claims getPayloadJwt(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(getClaveFirma())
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
