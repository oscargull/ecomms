import ProductCard from '../../../components/cards/ProductCard';
import { productService } from '../../../services/api/productService';
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';

function ClienteCatalogo() {
    const navigate = useNavigate();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [filteredProducts, setFilteredProducts] = useState([]);
    const [sortBy, setSortBy] = useState('title'); // title, price, rating
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [categories, setCategories] = useState([]);

    // Initial load: fetch random products
    useEffect(() => {
        fetchProducts();
        fetchCategories();
    }, []);

    // Filter and sort products whenever products, category, or sort changes
    useEffect(() => {
        applyFiltersAndSort();
    }, [products, selectedCategory, sortBy]);


    const applyFiltersAndSort = () => {
        let filtered = [...products];
        
        // Filter by category
        if (selectedCategory && selectedCategory !== 'all') {
            filtered = filtered.filter(product => {
                const category = product.categoria || product.category || '';
                return category.toLowerCase() === selectedCategory.toLowerCase();
            });
        }

        // Sort products
        filtered = filtered.sort((a, b) => {
            if (sortBy === 'title') {
                const titleA = (a.product_name || a.titulo || a.title || '').toLowerCase();
                const titleB = (b.product_name || b.titulo || b.title || '').toLowerCase();
                return titleA.localeCompare(titleB);
            } else if (sortBy === 'price') {
                const priceA = a.precio || a.price || 0;
                const priceB = b.precio || b.price || 0;
                return priceA - priceB;
            } else if (sortBy === 'rating') {
                // OpenFoodFacts doesn't have rating, so sort by Nutri-Score instead
                //const nutriA = a.nutriscore_grade || a.nutriScore || '';
                //const nutriB = b.nutriscore_grade || b.nutriScore || '';
                // A is best, E is worst
                //const nutriOrder = { 'A': 1, 'B': 2, 'C': 3, 'D': 4, 'E': 5 };
                //const scoreA = nutriOrder[nutriA.toUpperCase()] || 6;
                //const scoreB = nutriOrder[nutriB.toUpperCase()] || 6;
                //return scoreA - scoreB;
                // Fallback to price sorting since nutriScore is disabled
                const priceA = a.precio || a.price || 0;
                const priceB = b.precio || b.price || 0;
                return priceA - priceB; // Lower score (A) is better
            }
            return 0;
        });

        setFilteredProducts(filtered);
    };

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const fetchedProducts = await productService.fetchProductosDesdeBD();
            setProducts(fetchedProducts);
            setFilteredProducts(fetchedProducts);
        } catch (error) {
            console.error('Error fetching products:', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchCategories = async () => {
        try {
            const fetchedCategories = await productService.fetchCategories();
            setCategories(fetchedCategories);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleSemanticSearch = async () => {
        if (!searchTerm.trim()) {
            return;
        }
        
        setLoading(true);
        try {
            const response = await productService.buscarProductosSemanticamente(
                searchTerm.trim(),
                20, // limite
                0.3 // umbral (lowered from 0.7 for better results with vague queries)
            );
            console.log('searchTerm', searchTerm);
            console.log('response', JSON.stringify(response, null, 2));
            if (response.success && response.resultados) {
                // Map ProductoResultado to product format
                const mappedProducts = response.resultados.map(resultado => ({
                    productoId: resultado.producto_id,
                    titulo: resultado.titulo,
                    descripcion: resultado.descripcion,
                    categoria: resultado.categoria,
                    precio: resultado.precio,
                    urlImagen: resultado.url_imagen,
                    marca: resultado.marca,
                    codigo: resultado.codigo,
                    similitud: resultado.similitud
                }));
                
                setProducts(mappedProducts);
            } else {
                console.error('Error en búsqueda semántica:', response.error);
                setProducts([]);
            }
        } catch (error) {
            console.error('Error en búsqueda semántica:', error);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    const handleViewDetails = (product) => {
        const codigo = product.codigo || product.code || product.barcode;
        if (!codigo) {
            return;
        }
        navigate(`/catalogo/producto/${encodeURIComponent(codigo)}`, {
            state: { productSnapshot: product }
        });
    };

    const handleCategoryChange = async (category) => {
        setSelectedCategory(category);
        setLoading(true);
        try {
            let fetchedProducts;
            if (category === 'all') {
                // If we have a search term (2+ chars), search OpenFoodFacts directly with it
                if (searchTerm.trim().length >= 2) {
                    fetchedProducts = await productService.fetchAllProducts(searchTerm);
                } else {
                    // No search term, fetch random products
                    fetchedProducts = await productService.fetchRandomProducts(20);
                }
            } else {
                // Fetch by category from OpenFoodFacts
                fetchedProducts = await productService.fetchProductsByCategoria(category);
                
                // If there's a search term (2+ chars), search OpenFoodFacts with both category and search term
                // Note: This would require a combined search, for now just use category results
                // The search term filtering should be handled by the search useEffect
            }
            setProducts(fetchedProducts);
        } catch (error) {
            console.error('Error fetching products by category:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="h-100 d-flex flex-column" style={{ backgroundColor: '#F9FAFB' }}>
            {/* Search and Filter Bar */}
            <div 
                className="bg-white border-bottom p-3"
                style={{ 
                    position: 'sticky',
                    top: 0,
                    zIndex: 10,
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                }}
            >
                <div className="container-fluid">
                    <div className="row g-3 align-items-center">
                        {/* Search Input */}
                        <div className="col-md-5">
                            <div className="input-group">
                                <span className="input-group-text bg-white border-end-0">
                                    <i className="bi bi-search"></i>
                                </span>
                                <input
                                    type="text"
                                    className="form-control border-start-0"
                                    placeholder="Buscar productos por nombre, descripción o categoría..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onKeyPress={(e) => {
                                        if (e.key === 'Enter') {
                                            handleSemanticSearch();
                                        }
                                    }}
                                    style={{ borderRadius: '0 8px 8px 0' }}
                                />
                                <button
                                    className="btn btn-primary"
                                    onClick={handleSemanticSearch}
                                    disabled={loading || !searchTerm.trim()}
                                    style={{ borderRadius: '0 8px 8px 0' }}
                                >
                                    Buscar
                                </button>
                            </div>
                        </div>

                        {/* Category Filter */}
                        <div className="col-md-3">
                            <select
                                className="form-select"
                                value={selectedCategory}
                                onChange={(e) => handleCategoryChange(e.target.value)}
                                style={{ borderRadius: '8px' }}
                            >
                                <option value="all">Todas las categorías</option>
                                {categories.map((cat) => (
                                    <option key={cat} value={cat}>
                                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Sort Dropdown */}
                        <div className="col-md-2">
                            <select
                                className="form-select"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                style={{ borderRadius: '8px' }}
                            >
                                <option value="title">Ordenar por: Nombre</option>
                                <option value="price">Ordenar por: Precio</option>
                                <option value="rating">Ordenar por: Nutri-Score</option>
                            </select>
                        </div>

                        {/* Filter Button (placeholder) */}
                        <div className="col-md-2">
                            <button
                                className="btn btn-outline-secondary w-100"
                                style={{ borderRadius: '8px' }}
                                onClick={() => {
                                    // TODO: Open advanced filter panel
                                    console.log('Open filter panel');
                                }}
                            >
                                <i className="bi bi-funnel me-2"></i>
                                Filtros
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Products Grid */}
            <div className="flex-grow-1 overflow-y-auto p-4">
                {loading ? (
                    <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
                        <div className="text-center">
                            <div className="spinner-border text-primary mb-3" role="status">
                                <span className="visually-hidden">Cargando...</span>
                            </div>
                            <p className="text-muted">Cargando productos...</p>
                        </div>
                    </div>
                ) : filteredProducts.length === 0 ? (
                    <div className="text-center py-5">
                        <i className="bi bi-inbox fs-1 text-muted d-block mb-3"></i>
                        <p className="text-muted">
                            {searchTerm ? `No se encontraron productos para "${searchTerm}"` : 'No hay productos disponibles'}
                        </p>
                    </div>
                ) : (
                    <div className="container-fluid">
                        <div className="row g-4">
                            {filteredProducts.map((product) => (
                                <div key={product.code || product.codigo || product.id || product.productoId} className="col-6 col-md-4 col-lg-3">
                                    <ProductCard product={product} onSelect={handleViewDetails} />
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default ClienteCatalogo;
