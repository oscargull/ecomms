import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Welcome from './pages/public/Welcome';
import About from './pages/public/About';
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import RegisterTienda from './pages/auth/RegisterTienda';
import Setup from './pages/auth/Setup';
import OAuthCallback from './pages/public/OAuthCallback';
import Home from './pages/cliente/Home';
import Pedidos from './pages/cliente/Pedidos';
import Favoritos from './pages/cliente/Favoritos';
import Tiendas from './pages/cliente/Tiendas';
import TiendaDetalle from './pages/cliente/TiendaDetalle';
import Estadisticas from './pages/vendedor/Estadisticas';
import Checkout from './pages/cliente/Checkout';
import Direcciones from './pages/cliente/Direcciones';
import Pagos from './pages/cliente/Pagos';
// Vendedor pages
import MiTienda from './pages/vendedor/MiTienda';
import Ventas from './pages/vendedor/Ventas';
import PedidosVendedor from './pages/vendedor/PedidosVendedor';
import Inventario from './pages/vendedor/Inventario';
import Clientes from './pages/vendedor/Clientes';
// Admin pages
import AdminPanel from './pages/admin/AdminPanel';
import 'leaflet/dist/leaflet.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap/dist/js/bootstrap.bundle.min.js'
import ProductoDetalles from './pages/cliente/ProductoDetalles';


function App(){
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Welcome />} />
                <Route path="/about" element={<About />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />
                <Route path="/register-tienda" element={<RegisterTienda />} />
                <Route path="/setup/:negocioId" element={<Setup />} />
                <Route path="/oauth/callback/google" element={<OAuthCallback />} />
                <Route path="/oauth/callback/github" element={<OAuthCallback />} />
                <Route path="/home" element={<Home />}/>
                <Route path="/favoritos" element={<Favoritos />} />
                <Route path="/tiendas" element={<Tiendas />} />
                <Route path="/tiendas/:negocioId" element={<TiendaDetalle />} />
                <Route path="/pedidos" element={<Pedidos />} />
                <Route path="/estadisticas" element={<Estadisticas />} />
                {/* Vendedor routes */}
                <Route path="/vendedor/mi-tienda" element={<MiTienda />} />
                <Route path="/vendedor/ventas" element={<Ventas />} />
                <Route path="/vendedor/pedidos" element={<PedidosVendedor />} />
                <Route path="/vendedor/inventario" element={<Inventario />} />
                <Route path="/vendedor/clientes" element={<Clientes />} />
                <Route path="/vendedor/estadisticas" element={<Estadisticas />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/direcciones" element={<Direcciones />} />
                <Route path="/pagos" element={<Pagos />} />
                <Route path="/catalogo/producto/:codigo" element={<ProductoDetalles />} />
                {/* Admin routes */}
                <Route path="/admin/*" element={<AdminPanel />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;


