import '../styles/Home.css';
import 'leaflet/dist/leaflet.css';
import plano from '../assets/plano.jpeg';
import Map from '../components/Map.jsx'

function Home () {

    return (
        <div className={"home-page"}>

            <nav className={"navbar"}>
                <button>
                <a href="/productos" className="btn btn-productos">📦 Productos</a>
                </button>
                <a href="/almacenes" className="btn btn-almacenes">🏭 Almacenes</a>
                <a href="/destinos" className="btn btn-destinos">📍 Destinos</a>
                <a href="/pedidos" className="btn btn-pedidos">📜 Pedidos</a>
            </nav>

            <div className={"main-container"}
               /*  style={{backgroundImage: `url(${plano})`}}*/>
                <Map/>
            </div>
        </div>
    )
}

export default Home;