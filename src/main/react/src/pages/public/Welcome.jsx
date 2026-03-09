import { useState, useEffect, useRef } from 'react';
import { motion, useScroll, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import ChatTab from '../../components/features/chat/ChatTab';
import AnimatedHero from '../../components/shared/AnimatedHero';
import './Welcome.css';

function Welcome() {
    const [activeSection, setActiveSection] = useState('inicio');
    const [showNav, setShowNav] = useState(false);
    const [language, setLanguage] = useState('es'); // 'es' o 'en'
    const [showLoginModal, setShowLoginModal] = useState(false);
    const [showRegisterModal, setShowRegisterModal] = useState(false);
    const [isBusinessRegister, setIsBusinessRegister] = useState(false);

    const navigate = useNavigate();
    const { scrollYProgress } = useScroll();

    // Referencias para las secciones
    const inicioRef = useRef(null);
    const quienesSomosRef = useRef(null);
    const serviciosRef = useRef(null);
    const caracteristicasRef = useRef(null);
    const beneficiosRef = useRef(null);
    const tiendaRef = useRef(null);
    const contactoRef = useRef(null);

    // Traducciones
    const translations = {
        es: {
            nav: {
                inicio: 'Inicio',
                quienesSomos: '¿Quiénes Somos?',
                servicios: 'Servicios',
                caracteristicas: 'Características',
                beneficios: 'Beneficios',
                tienda: 'Para Tiendas',
                contacto: 'Contacto'
            },
            hero: {
                title: 'Bienvenido a Amazin',
                subtitle: 'Tu plataforma de comercio local inteligente',
                description: 'Conectamos clientes y vendedores en tu comunidad. Descubre productos locales, gestiona tu negocio y haz pedidos de forma sencilla.',
                loginBtn: 'Iniciar Sesión',
                registerBtn: 'Registrarse',
                businessBtn: '¿Tienes una Tienda?'
            },
            about: {
                title: '¿Qué es Amazin?',
                description: 'Amazin es una plataforma de comercio local inteligente diseñada para conectar clientes y vendedores en tu comunidad. Facilitamos la búsqueda de productos, la gestión de pedidos y el seguimiento de entregas.',
                forCustomers: 'Para Clientes',
                forCustomersDesc: 'Descubre productos locales, realiza pedidos de forma sencilla, sigue el estado de tus compras y mantén un registro de tus tiendas favoritas.',
                forSellers: 'Para Vendedores',
                forSellersDesc: 'Gestiona tu inventario, procesa pedidos de clientes, administra proveedores y accede a estadísticas detalladas de tu negocio.'
            },
            features: {
                title: 'Características Principales',
                smartSearch: 'Búsqueda Inteligente',
                smartSearchDesc: 'Encuentra productos usando códigos de barras, búsqueda semántica con IA y datos de OpenFoodFacts',
                interactiveMaps: 'Mapas Interactivos',
                interactiveMapsDesc: 'Visualiza ubicaciones de negocios y proveedores en mapas interactivos con rutas optimizadas',
                inventory: 'Gestión de Inventario',
                inventoryDesc: 'Control completo del inventario con alertas de stock bajo y sincronización en tiempo real',
                orderTracking: 'Seguimiento de Pedidos',
                orderTrackingDesc: 'Monitorea el estado de tus pedidos en tiempo real con simulación de entregas',
                stats: 'Estadísticas y Reportes',
                statsDesc: 'Accede a análisis detallados de ventas y rendimiento con dashboards interactivos',
                aiChat: 'Asistente con IA',
                aiChatDesc: 'Chatbot inteligente que te ayuda a encontrar productos, resolver dudas y gestionar pedidos'
            },
            benefits: {
                title: '¿Por Qué Elegir Amazin?',
                local: 'Apoya lo Local',
                localDesc: 'Conecta con negocios de tu comunidad y apoya la economía local',
                fast: 'Rápido y Eficiente',
                fastDesc: 'Optimización de rutas de entrega para recibir tus productos más rápido',
                smart: 'Inteligencia Artificial',
                smartDesc: 'Búsqueda semántica y asistente chatbot para una experiencia superior',
                easy: 'Fácil de Usar',
                easyDesc: 'Interfaz intuitiva tanto para clientes como para vendedores'
            },
            business: {
                title: '¿Tienes una Tienda?',
                subtitle: 'Únete a Amazin y Haz Crecer tu Negocio',
                feature1: 'Alcanza Más Clientes',
                feature1Desc: 'Expande tu alcance y conecta con clientes locales',
                feature2: 'Gestión Completa',
                feature2Desc: 'Administra inventario, pedidos y proveedores en un solo lugar',
                feature3: 'Análisis Detallados',
                feature3Desc: 'Toma decisiones informadas con estadísticas de ventas',
                registerBtn: 'Registrar mi Tienda'
            },
            contact: {
                title: 'Contacto',
                email: 'Email',
                phone: 'Teléfono',
                address: 'Dirección',
                followUs: 'Síguenos'
            },
            footer: {
                about: 'Acerca de',
                terms: 'Términos y Condiciones',
                privacy: 'Política de Privacidad',
                copyright: '© 2025 Amazin. Todos los derechos reservados.'
            }
        },
        en: {
            nav: {
                inicio: 'Home',
                quienesSomos: 'About Us',
                servicios: 'Services',
                caracteristicas: 'Features',
                beneficios: 'Benefits',
                tienda: 'For Stores',
                contacto: 'Contact'
            },
            hero: {
                title: 'Welcome to Amazin',
                subtitle: 'Your intelligent local commerce platform',
                description: 'We connect customers and sellers in your community. Discover local products, manage your business and order easily.',
                loginBtn: 'Login',
                registerBtn: 'Sign Up',
                businessBtn: 'Have a Store?'
            },
            about: {
                title: 'What is Amazin?',
                description: 'Amazin is an intelligent local commerce platform designed to connect customers and sellers in your community. We facilitate product search, order management, and delivery tracking.',
                forCustomers: 'For Customers',
                forCustomersDesc: 'Discover local products, order easily, track your purchases, and keep a record of your favorite stores.',
                forSellers: 'For Sellers',
                forSellersDesc: 'Manage inventory, process customer orders, administer suppliers, and access detailed business statistics.'
            },
            features: {
                title: 'Main Features',
                smartSearch: 'Smart Search',
                smartSearchDesc: 'Find products using barcodes, AI semantic search, and OpenFoodFacts data',
                interactiveMaps: 'Interactive Maps',
                interactiveMapsDesc: 'View business and supplier locations on interactive maps with optimized routes',
                inventory: 'Inventory Management',
                inventoryDesc: 'Complete inventory control with low stock alerts and real-time synchronization',
                orderTracking: 'Order Tracking',
                orderTrackingDesc: 'Monitor your order status in real-time with delivery simulation',
                stats: 'Statistics & Reports',
                statsDesc: 'Access detailed sales and performance analysis with interactive dashboards',
                aiChat: 'AI Assistant',
                aiChatDesc: 'Intelligent chatbot that helps you find products, resolve doubts, and manage orders'
            },
            benefits: {
                title: 'Why Choose Amazin?',
                local: 'Support Local',
                localDesc: 'Connect with businesses in your community and support the local economy',
                fast: 'Fast & Efficient',
                fastDesc: 'Delivery route optimization to receive your products faster',
                smart: 'Artificial Intelligence',
                smartDesc: 'Semantic search and chatbot assistant for a superior experience',
                easy: 'Easy to Use',
                easyDesc: 'Intuitive interface for both customers and sellers'
            },
            business: {
                title: 'Have a Store?',
                subtitle: 'Join Amazin and Grow Your Business',
                feature1: 'Reach More Customers',
                feature1Desc: 'Expand your reach and connect with local customers',
                feature2: 'Complete Management',
                feature2Desc: 'Manage inventory, orders, and suppliers in one place',
                feature3: 'Detailed Analytics',
                feature3Desc: 'Make informed decisions with sales statistics',
                registerBtn: 'Register My Store'
            },
            contact: {
                title: 'Contact',
                email: 'Email',
                phone: 'Phone',
                address: 'Address',
                followUs: 'Follow Us'
            },
            footer: {
                about: 'About',
                terms: 'Terms and Conditions',
                privacy: 'Privacy Policy',
                copyright: '© 2025 Amazin. All rights reserved.'
            }
        }
    };

    const t = translations[language];

    // Scroll suave a secciones
    const scrollToSection = (ref, sectionName) => {
        ref.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveSection(sectionName);
    };

    // Detectar scroll para mostrar navbar fijo
    useEffect(() => {
        const handleScroll = () => {
            setShowNav(window.scrollY > 100);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Intersection Observer para actualizar sección activa
    useEffect(() => {
        const options = {
            root: null,
            rootMargin: '-50% 0px',
            threshold: 0
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    setActiveSection(entry.target.id);
                }
            });
        }, options);

        const sections = [
            inicioRef, quienesSomosRef, serviciosRef,
            caracteristicasRef, beneficiosRef, tiendaRef, contactoRef
        ];

        sections.forEach(ref => {
            if (ref.current) observer.observe(ref.current);
        });

        return () => observer.disconnect();
    }, []);

    // Soporte para navegación por hash (#quienes-somos, #contacto, etc.)
    useEffect(() => {
        const handleHashNavigation = () => {
            if (typeof window === 'undefined') return;
            const rawHash = window.location.hash || '';
            if (!rawHash) return;
            const hash = rawHash.replace('#', '');

            // Comentario: mapeamos hashes a las refs existentes para reutilizar
            // la lógica de scroll suave y actualización de sección activa.
            const sectionMap = {
                'inicio': { ref: inicioRef, name: 'inicio' },
                'quienes-somos': { ref: quienesSomosRef, name: 'quienes-somos' },
                'servicios': { ref: serviciosRef, name: 'servicios' },
                'caracteristicas': { ref: caracteristicasRef, name: 'caracteristicas' },
                'beneficios': { ref: beneficiosRef, name: 'beneficios' },
                'tienda': { ref: tiendaRef, name: 'tienda' },
                'contacto': { ref: contactoRef, name: 'contacto' },
            };

            const entry = sectionMap[hash];
            if (entry && entry.ref && entry.ref.current) {
                scrollToSection(entry.ref, entry.name);
            }
        };

        // Gestionamos hash inicial (cuando se entra con /public/welcome#...)
        handleHashNavigation();

        // Y también cambios posteriores (por ejemplo, desde el chatbot)
        window.addEventListener('hashchange', handleHashNavigation);
        return () => {
            window.removeEventListener('hashchange', handleHashNavigation);
        };
    }, []);

    const handleLogin = () => {
        navigate('/login');
    };

    const handleRegister = (isBusiness = false) => {
        if (isBusiness) {
            navigate('/register?type=business');
        } else {
            navigate('/register');
        }
    };

    return (
        <div className="welcome-container">
            {/* Navbar Flotante con Bootstrap */}
            <motion.nav
                className={`navbar navbar-expand-lg navbar-light bg-white fixed-top shadow-sm ${showNav ? 'navbar-visible' : 'navbar-hidden'}`}
                initial={{ y: -100 }}
                animate={{ y: showNav ? 0 : -100 }}
                transition={{ duration: 0.3 }}
                style={{ backdropFilter: 'blur(10px)', backgroundColor: 'rgba(255,255,255,0.95)' }}
            >
                <div className="container-fluid px-4">
                    <a className="navbar-brand fw-bold fs-3 gradient-text" href="#inicio">
                        Amazin
                    </a>

                    <button className="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#navbarContent">
                        <span className="navbar-toggler-icon"></span>
                    </button>

                    <div className="collapse navbar-collapse" id="navbarContent">
                        <ul className="navbar-nav mx-auto mb-2 mb-lg-0">
                            <li className="nav-item">
                                <a
                                    className={`nav-link ${activeSection === 'inicio' ? 'active' : ''}`}
                                    onClick={() => scrollToSection(inicioRef, 'inicio')}
                                    style={{ cursor: 'pointer' }}
                                >
                                    {t.nav.inicio}
                                </a>
                            </li>
                            <li className="nav-item">
                                <a
                                    className={`nav-link ${activeSection === 'quienes-somos' ? 'active' : ''}`}
                                    onClick={() => scrollToSection(quienesSomosRef, 'quienes-somos')}
                                    style={{ cursor: 'pointer' }}
                                >
                                    {t.nav.quienesSomos}
                                </a>
                            </li>
                            <li className="nav-item">
                                <a
                                    className={`nav-link ${activeSection === 'servicios' ? 'active' : ''}`}
                                    onClick={() => scrollToSection(serviciosRef, 'servicios')}
                                    style={{ cursor: 'pointer' }}
                                >
                                    {t.nav.servicios}
                                </a>
                            </li>
                            <li className="nav-item">
                                <a
                                    className={`nav-link ${activeSection === 'caracteristicas' ? 'active' : ''}`}
                                    onClick={() => scrollToSection(caracteristicasRef, 'caracteristicas')}
                                    style={{ cursor: 'pointer' }}
                                >
                                    {t.nav.caracteristicas}
                                </a>
                            </li>
                            <li className="nav-item">
                                <a
                                    className={`nav-link ${activeSection === 'beneficios' ? 'active' : ''}`}
                                    onClick={() => scrollToSection(beneficiosRef, 'beneficios')}
                                    style={{ cursor: 'pointer' }}
                                >
                                    {t.nav.beneficios}
                                </a>
                            </li>
                            <li className="nav-item">
                                <a
                                    className={`nav-link ${activeSection === 'tienda' ? 'active' : ''}`}
                                    onClick={() => scrollToSection(tiendaRef, 'tienda')}
                                    style={{ cursor: 'pointer' }}
                                >
                                    {t.nav.tienda}
                                </a>
                            </li>
                            <li className="nav-item">
                                <a
                                    className={`nav-link ${activeSection === 'contacto' ? 'active' : ''}`}
                                    onClick={() => scrollToSection(contactoRef, 'contacto')}
                                    style={{ cursor: 'pointer' }}
                                >
                                    {t.nav.contacto}
                                </a>
                            </li>
                        </ul>

                        <div className="d-flex gap-2 align-items-center">
                            <button
                                className="btn btn-sm btn-outline-secondary rounded-pill"
                                onClick={() => setLanguage(language === 'es' ? 'en' : 'es')}
                            >
                                {language === 'es' ? '🇬🇧 EN' : '🇪🇸 ES'}
                            </button>
                            <button className="btn btn-outline-primary rounded-pill px-3" onClick={handleLogin}>
                                {t.hero.loginBtn}
                            </button>
                            <button className="btn btn-primary rounded-pill px-3" onClick={() => handleRegister(false)}>
                                {t.hero.registerBtn}
                            </button>
                        </div>
                    </div>
                </div>
            </motion.nav>

            {/* Sección Hero */}
            <section id="inicio" ref={inicioRef} className="hero-section position-relative d-flex align-items-center justify-content-center min-vh-100 overflow-hidden">
                <div className="hero-background position-absolute top-0 start-0 w-100 h-100">
                    <AnimatedHero />
                </div>

                <div className="container position-relative" style={{ zIndex: 2 }}>
                    <motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="text-center text-white"
                    >
                        <h1 className="display-1 fw-bold mb-3" style={{ textShadow: '0 4px 20px rgba(0,0,0,0.2)' }}>
                            {t.hero.title}
                        </h1>
                        <h2 className="display-6 mb-4">{t.hero.subtitle}</h2>
                        <p className="lead mb-5 mx-auto" style={{ maxWidth: '700px' }}>
                            {t.hero.description}
                        </p>

                        <div className="d-flex gap-3 justify-content-center flex-wrap mb-4">
                            <motion.button
                                className="btn btn-light btn-lg rounded-pill px-5 py-3 fw-bold"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={handleLogin}
                            >
                                {t.hero.loginBtn}
                            </motion.button>
                            <motion.button
                                className="btn btn-outline-light btn-lg rounded-pill px-5 py-3 fw-bold"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleRegister(false)}
                            >
                                {t.hero.registerBtn}
                            </motion.button>
                        </div>

                        <button
                            className="btn btn-link text-white text-decoration-underline"
                            onClick={() => scrollToSection(tiendaRef, 'tienda')}
                        >
                            {t.hero.businessBtn} →
                        </button>
                    </motion.div>

                    <div className="position-absolute bottom-0 start-50 translate-middle-x pb-4" style={{ fontSize: '2rem' }}>
                        <motion.div
                            animate={{ y: [0, 10, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                        >
                            ↓
                        </motion.div>
                    </div>
                </div>
            </section>

            {/* Sección ¿Quiénes Somos? */}
            <section id="quienes-somos" ref={quienesSomosRef} className="py-5 bg-light">
                <div className="container py-5">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.6 }}
                    >
                        <h2 className="display-4 fw-bold text-center mb-3 gradient-text">
                            {t.about.title}
                        </h2>
                        <p className="lead text-center text-muted mb-5 mx-auto" style={{ maxWidth: '800px' }}>
                            {t.about.description}
                        </p>

                        <div className="row g-4">
                            <div className="col-md-6">
                                <motion.div
                                    className="card h-100 border-0 shadow-lg rounded-4"
                                    whileHover={{ y: -10 }}
                                >
                                    <div className="card-body text-center p-5">
                                        <div className="display-3 mb-3">👥</div>
                                        <h3 className="h4 fw-bold mb-3">{t.about.forCustomers}</h3>
                                        <p className="text-muted">{t.about.forCustomersDesc}</p>
                                    </div>
                                </motion.div>
                            </div>

                            <div className="col-md-6">
                                <motion.div
                                    className="card h-100 border-0 shadow-lg rounded-4"
                                    whileHover={{ y: -10 }}
                                >
                                    <div className="card-body text-center p-5">
                                        <div className="display-3 mb-3">🏪</div>
                                        <h3 className="h4 fw-bold mb-3">{t.about.forSellers}</h3>
                                        <p className="text-muted">{t.about.forSellersDesc}</p>
                                    </div>
                                </motion.div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Sección Servicios (Placeholder para animaciones CodePen) */}
            <section id="servicios" ref={serviciosRef} className="py-5">
                <div className="container py-5">
                    <h2 className="display-4 fw-bold text-center mb-5 gradient-text">
                        {t.nav.servicios}
                    </h2>

                    {/* Placeholder para animaciones de CodePen */}
                    <div className="codepen-placeholder rounded-4 p-5 text-center text-white"
                        style={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            minHeight: '400px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'center'
                        }}>
                        <p className="display-6 mb-4">🎨 Espacio reservado para animaciones de CodePen</p>
                        <p className="lead">
                            Aquí puedes integrar:<br/>
                            • Cards 3D interactivas<br/>
                            • Animaciones de productos<br/>
                            • Efectos visuales personalizados
                        </p>
                    </div>
                </div>
            </section>


            {/* Sección Características */}
            <section id="caracteristicas" ref={caracteristicasRef} className="py-5 bg-light">
                <div className="container py-5">
                    <h2 className="display-4 fw-bold text-center mb-5 gradient-text">
                        {t.features.title}
                    </h2>

                    <div className="row g-4">
                        <div className="col-md-6 col-lg-4">
                            <FeatureCard
                                icon="🔍"
                                title={t.features.smartSearch}
                                description={t.features.smartSearchDesc}
                            />
                        </div>
                        <div className="col-md-6 col-lg-4">
                            <FeatureCard
                                icon="🗺️"
                                title={t.features.interactiveMaps}
                                description={t.features.interactiveMapsDesc}
                            />
                        </div>
                        <div className="col-md-6 col-lg-4">
                            <FeatureCard
                                icon="📦"
                                title={t.features.inventory}
                                description={t.features.inventoryDesc}
                            />
                        </div>
                        <div className="col-md-6 col-lg-4">
                            <FeatureCard
                                icon="🚚"
                                title={t.features.orderTracking}
                                description={t.features.orderTrackingDesc}
                            />
                        </div>
                        <div className="col-md-6 col-lg-4">
                            <FeatureCard
                                icon="📊"
                                title={t.features.stats}
                                description={t.features.statsDesc}
                            />
                        </div>
                        <div className="col-md-6 col-lg-4">
                            <FeatureCard
                                icon="🤖"
                                title={t.features.aiChat}
                                description={t.features.aiChatDesc}
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Sección Beneficios */}
            <section id="beneficios" ref={beneficiosRef} className="py-5">
                <div className="container py-5">
                    <h2 className="display-4 fw-bold text-center mb-5 gradient-text">
                        {t.benefits.title}
                    </h2>

                    <div className="row g-4">
                        <div className="col-md-6 col-lg-3">
                            <BenefitCard
                                icon="🏘️"
                                title={t.benefits.local}
                                description={t.benefits.localDesc}
                            />
                        </div>
                        <div className="col-md-6 col-lg-3">
                            <BenefitCard
                                icon="⚡"
                                title={t.benefits.fast}
                                description={t.benefits.fastDesc}
                            />
                        </div>
                        <div className="col-md-6 col-lg-3">
                            <BenefitCard
                                icon="🧠"
                                title={t.benefits.smart}
                                description={t.benefits.smartDesc}
                            />
                        </div>
                        <div className="col-md-6 col-lg-3">
                            <BenefitCard
                                icon="✨"
                                title={t.benefits.easy}
                                description={t.benefits.easyDesc}
                            />
                        </div>
                    </div>
                </div>
            </section>

            {/* Sección Para Tiendas */}
            <section id="tienda" ref={tiendaRef} className="py-5 text-white"
                style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                <div className="container py-5">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                    >
                        <h2 className="display-4 fw-bold text-center mb-3">
                            {t.business.title}
                        </h2>
                        <h3 className="h4 text-center mb-5 opacity-75">
                            {t.business.subtitle}
                        </h3>

                        <div className="row g-4 mb-5">
                            <div className="col-md-4">
                                <div className="text-center p-4">
                                    <div className="display-1 fw-bold opacity-25 mb-3">01</div>
                                    <h4 className="fw-bold mb-3">{t.business.feature1}</h4>
                                    <p className="opacity-75">{t.business.feature1Desc}</p>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="text-center p-4">
                                    <div className="display-1 fw-bold opacity-25 mb-3">02</div>
                                    <h4 className="fw-bold mb-3">{t.business.feature2}</h4>
                                    <p className="opacity-75">{t.business.feature2Desc}</p>
                                </div>
                            </div>
                            <div className="col-md-4">
                                <div className="text-center p-4">
                                    <div className="display-1 fw-bold opacity-25 mb-3">03</div>
                                    <h4 className="fw-bold mb-3">{t.business.feature3}</h4>
                                    <p className="opacity-75">{t.business.feature3Desc}</p>
                                </div>
                            </div>
                        </div>

                        <div className="text-center">
                            <motion.button
                                className="btn btn-light btn-lg rounded-pill px-5 py-3 fw-bold"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => handleRegister(true)}
                            >
                                {t.business.registerBtn}
                            </motion.button>
                        </div>
                    </motion.div>
                </div>
            </section>

            {/* Sección Contacto */}
            <section id="contacto" ref={contactoRef} className="py-5 bg-light">
                <div className="container py-5">
                    <h2 className="display-4 fw-bold text-center mb-5 gradient-text">
                        {t.contact.title}
                    </h2>

                    <div className="row g-4 mb-5">
                        <div className="col-md-4">
                            <motion.div
                                className="card border-0 shadow rounded-4 h-100"
                                whileHover={{ y: -5 }}
                            >
                                <div className="card-body text-center p-5">
                                    <div className="display-4 mb-3">📧</div>
                                    <h4 className="fw-bold mb-2">{t.contact.email}</h4>
                                    <p className="text-muted">contacto@amazin.com</p>
                                </div>
                            </motion.div>
                        </div>
                        <div className="col-md-4">
                            <motion.div
                                className="card border-0 shadow rounded-4 h-100"
                                whileHover={{ y: -5 }}
                            >
                                <div className="card-body text-center p-5">
                                    <div className="display-4 mb-3">📱</div>
                                    <h4 className="fw-bold mb-2">{t.contact.phone}</h4>
                                    <p className="text-muted">+34 900 000 000</p>
                                </div>
                            </motion.div>
                        </div>
                        <div className="col-md-4">
                            <motion.div
                                className="card border-0 shadow rounded-4 h-100"
                                whileHover={{ y: -5 }}
                            >
                                <div className="card-body text-center p-5">
                                    <div className="display-4 mb-3">📍</div>
                                    <h4 className="fw-bold mb-2">{t.contact.address}</h4>
                                    <p className="text-muted">Madrid, España</p>
                                </div>
                            </motion.div>
                        </div>
                    </div>

                    <div className="text-center">
                        <h4 className="fw-bold mb-4">{t.contact.followUs}</h4>
                        <div className="d-flex gap-4 justify-content-center">
                            <a href="#" className="text-decoration-none fs-1" style={{ transition: 'transform 0.3s' }}>📘</a>
                            <a href="#" className="text-decoration-none fs-1" style={{ transition: 'transform 0.3s' }}>🐦</a>
                            <a href="#" className="text-decoration-none fs-1" style={{ transition: 'transform 0.3s' }}>📷</a>
                            <a href="#" className="text-decoration-none fs-1" style={{ transition: 'transform 0.3s' }}>💼</a>
                        </div>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-dark text-white py-5">
                <div className="container">
                    <div className="row mb-4">
                        <div className="col-md-6">
                            <h3 className="fw-bold mb-3">Amazin</h3>
                            <p className="text-white-50">{t.hero.subtitle}</p>
                        </div>
                        <div className="col-md-6 text-md-end">
                            <a href="/about" className="text-white-50 text-decoration-none me-3">{t.footer.about}</a>
                            <a href="/terms" className="text-white-50 text-decoration-none me-3">{t.footer.terms}</a>
                            <a href="/privacy" className="text-white-50 text-decoration-none">{t.footer.privacy}</a>
                        </div>
                    </div>
                    <div className="border-top border-secondary pt-4 text-center">
                        <p className="text-white-50 mb-0">{t.footer.copyright}</p>
                    </div>
                </div>
            </footer>

            {/* ChatTab Component */}
            <ChatTab />

            {/* Scroll Progress Bar */}
            <motion.div
                className="position-fixed top-0 start-0 bg-primary"
                style={{
                    height: '4px',
                    scaleX: scrollYProgress,
                    transformOrigin: '0%',
                    zIndex: 9999
                }}
            />
        </div>
    );


    // Componente FeatureCard con Bootstrap
    function FeatureCard({ icon, title, description }) {
        return (
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                whileHover={{ y: -10 }}
            >
                <div className="card border-0 shadow rounded-4 h-100 hover-card">
                    <div className="card-body p-4">
                        <div className="display-4 mb-3">{icon}</div>
                        <h3 className="h5 fw-bold mb-3">{title}</h3>
                        <p className="text-muted mb-0">{description}</p>
                    </div>
                </div>
            </motion.div>
        );
    }

    // Componente BenefitCard con Bootstrap
    function BenefitCard({ icon, title, description }) {
        return (
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                whileHover={{ scale: 1.05 }}
            >
                <div className="card border-0 rounded-4 h-100 text-white text-center p-4"
                    style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                    <div className="card-body">
                        <div className="display-3 mb-3">{icon}</div>
                        <h3 className="h5 fw-bold mb-3">{title}</h3>
                        <p className="mb-0 opacity-75">{description}</p>
                    </div>
                </div>
            </motion.div>
        );
    }
}

export default Welcome;
