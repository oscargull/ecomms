import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface CalculatedRoute {
  from: [number, number];
  to: [number, number];
  routeCoordinates: [number, number][];
  distance: number; // meters
  duration: number; // seconds
}

/**
 * Routing service - calculates routes using OSRM public API.
 * Ported from React Map.jsx calculateRoute().
 */
@Injectable({ providedIn: 'root' })
export class RoutingService {
  private http = inject(HttpClient);

  /**
   * Calculate a driving route between two points using OSRM.
   * @param from [lat, lng] origin
   * @param to [lat, lng] destination
   */
  calculateRoute(from: [number, number], to: [number, number]): Observable<CalculatedRoute | null> {
    // OSRM expects lng,lat order
    const url = `https://router.project-osrm.org/route/v1/driving/${from[1]},${from[0]};${to[1]},${to[0]}?overview=full&geometries=geojson`;

    return this.http.get<any>(url).pipe(
      map((data) => {
        if (!data.routes || data.routes.length === 0) {
          return null;
        }

        const route = data.routes[0];
        // OSRM gives [lng, lat]; the app passes routes around as [lat, lng]
        const coordinates: [number, number][] = route.geometry.coordinates.map(
          (coord: number[]) => [coord[1], coord[0]],
        );

        return {
          from,
          to,
          routeCoordinates: coordinates,
          distance: route.distance,
          duration: route.duration,
        };
      }),
      catchError((error) => {
        console.error('Error calculating route:', error);
        return of(null);
      }),
    );
  }
}
