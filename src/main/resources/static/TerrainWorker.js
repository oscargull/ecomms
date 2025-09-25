importScripts('https://cdn.jsdelivr.net/npm/simplex-noise@2.4.0/simplex-noise.js');
const simplex = new SimplexNoise();

const noise2D = createNoise2D();


function genTerrain(w, h) {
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
}


self.onmessage = (e) => {
    try {


    if (e.data.type === 'generate') {
        const terrainData = genTerrain(e.data.width, e.data.height);
        self.postMessage({ type: 'terrainData', terrainData });
    }

    }catch (e) {
        self.postMessage({type:'error', error: e.message});
    }
};