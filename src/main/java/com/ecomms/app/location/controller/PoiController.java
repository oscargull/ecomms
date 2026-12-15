package com.ecomms.app.location.controller;

import com.fasterxml.jackson.annotation.JsonRawValue;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.dao.DataAccessException;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

// Local POI lookup for store claiming (vault dec-007). The `poi` table is owned and
// filled by amazin-ai (`python -m geo.fetch_pois`), so it is read with plain SQL.
@Slf4j
@RestController
@RequestMapping("/api/location")
@RequiredArgsConstructor
public class PoiController {

    private static final double RADIUS_METERS = 30;
    private static final double METERS_PER_DEGREE_LAT = 111_320;

    private final JdbcTemplate jdbc;

    public record PoiDTO(long id, String type, double lat, double lon, @JsonRawValue String tags) {}

    // Most descriptive POI (most tags) near the click, nearest first on ties.
    // ponytail: bbox around the point instead of a true circle; fine at 30 m, use PostGIS if radii grow.
    @GetMapping("/poi")
    public ResponseEntity<PoiDTO> nearest(@RequestParam double lat, @RequestParam double lng) {
        double dLat = RADIUS_METERS / METERS_PER_DEGREE_LAT;
        double dLon = dLat / Math.cos(Math.toRadians(lat));
        List<PoiDTO> found;
        try {
            found = jdbc.query("""
                SELECT osm_id, osm_type, lat, lon, tags::text AS tags
                FROM poi
                WHERE lat BETWEEN ? AND ? AND lon BETWEEN ? AND ?
                ORDER BY (SELECT count(*) FROM jsonb_object_keys(tags)) DESC,
                         (lat - ?) * (lat - ?) + (lon - ?) * (lon - ?)
                LIMIT 1
                """,
                (rs, i) -> new PoiDTO(rs.getLong("osm_id"), rs.getString("osm_type"),
                        rs.getDouble("lat"), rs.getDouble("lon"), rs.getString("tags")),
                lat - dLat, lat + dLat, lng - dLon, lng + dLon, lat, lat, lng, lng);
        } catch (DataAccessException e) {
            log.warn("POI lookup failed (is the poi table loaded? run `python -m geo.fetch_pois` in amazin-ai): {}", e.getMessage());
            return ResponseEntity.noContent().build();
        }
        return found.isEmpty() ? ResponseEntity.noContent().build() : ResponseEntity.ok(found.get(0));
    }
}
