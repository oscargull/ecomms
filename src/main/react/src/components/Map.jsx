import {MapContainer, useMap} from 'react-leaflet';
import React from 'react';
import { useEffect } from 'react';
import {createNoise2D} from "simplex-noise";
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import './Map.css';
//import { MapGenerator } from 'mapgenerator';



const noise2D = createNoise2D();
//const terrainWorker = new Worker('TerrainWorker.js');


/*function genTerrain(w, h) {
    const terrain = [];
    for (let y = 0; y < h; y++) {
        const row = [];
        for (let x = 0; x < w; x++) {
            const scale = 0.1;
            // Add octaves for more interesting terrain
            let value = noise2D(x * scale, y * scale) * 0.5;
            value += noise2D(x * scale * 2, y * scale * 2) * 0.25;
            value += noise2D(x * scale * 4, y * scale * 4) * 0.125;
            row.push(value);
        }
        terrain.push(row);
    }
    return terrain;
}*/

function noise2TileLayer(terrainData) {
    return L.canvas({
        render: (canvas) => {
            const ctx = canvas.getContext('2d');
            const height = terrainData.length;
            const width = terrainData[0].length;

            // Create image data for better performance
            const imageData = ctx.createImageData(width, height);

            for (let y = 0; y < height; y++) {
                for (let x = 0; x < width; x++) {
                    const noiseValue = terrainData[y][x];
                    const idx = (y * width + x) * 4;

                    // More sophisticated terrain coloring
                    if (noiseValue > 0.2) {
                        // Mountain
                        const elevation = Math.min(255, 150 + noiseValue * 105);
                        imageData.data[idx] = elevation;
                        imageData.data[idx+1] = elevation;
                        imageData.data[idx+2] = elevation;
                    } else if (noiseValue > 0) {
                        // Grass
                        imageData.data[idx] = 34;
                        imageData.data[idx+1] = 139 + noiseValue * 50;
                        imageData.data[idx+2] = 34;
                    } else if (noiseValue > -0.2) {
                        // Sand/beach
                        imageData.data[idx] = 210 + noiseValue * 100;
                        imageData.data[idx+1] = 180 + noiseValue * 100;
                        imageData.data[idx+2] = 140 + noiseValue * 100;
                    } else {
                        // Water
                        imageData.data[idx] = 30;
                        imageData.data[idx+1] = 144 + noiseValue * 100;
                        imageData.data[idx+2] = 255;
                    }
                    imageData.data[idx+3] = 255; // Alpha
                }
            }
            ctx.putImageData(imageData, 0, 0);
        },
    });
}

/*function NoiseLayer() {
    const map = useMap();
    const tileSize = 256; // Match generation size with rendering size

    terrainWorker.postMessage({ type: 'generate', width: tileSize, height: tileSize });
    terrainWorker.onmessage = (e) => {
        if (e.data.type === 'terrainData') {
            noise2TileLayer(e.data.terrainData).addTo(map);
        }
    };

    return () => terrainWorker.terminate();
}*/




const Map = () => {

    useEffect(() => {
        const script = document.createElement('script');
        script.src = '/bundle.js';
        script.async=true;

        document.body.appendChild(script);
    }, []);

    return(
              <div className={"map-container"}>

        <svg id="map-svg"></svg>
                <div>
                    <canvas id="map-canvas"></canvas>
                    <canvas id="img-canvas"></canvas>
                </div>
      </div>
    );

   /* return (
        <div>
      <MapContainer
          center={[51.5, -0.1]}
          zoom={13}
          crs={L.CRS.Simple}
          style={{ height:'100vh', width: '100%'}}
      >

          <NoiseLayer/>
      </MapContainer>
        </div>
    );
    */





   /* return (
        <MapContainer
        center={[51.5, -0.1]}
        zoom={13}
        style={{ height:'100vh', width: '100%'}}
        >
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <Marker position={[51.5, -0.1]}>
                <Popup>
                    Warehouse 1
                </Popup>
            </Marker>

        </MapContainer>

    );*/
}

export default Map;