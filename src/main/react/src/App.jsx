import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Welcome from './pages/Welcome.jsx';
import About from './pages/About.jsx';
import Home from './pages/Home.jsx';
import 'leaflet/dist/leaflet.css';


function App(){
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Welcome />} />
                <Route path="/about" element={<About />} />
                <Route path="/home" element={<Home />}/>
            </Routes>
        </BrowserRouter>
    );
}

export default App;


