// Utility helper functions
// TODO: Add utility functions

// Example helper functions
export const formatDate = (date) => {
  // TODO: Implement date formatting
  return date;
};

export const formatCurrency = (amount) => {
  // TODO: Implement currency formatting
  return amount;
};

// Mapea el tipo de negocio a su icono correspondiente
// Retorna la ruta del archivo PNG en building_icons
export const getNegocioIconPath = (tipo) => {
  if (!tipo) return '/building_icons/other.png';
  
  const tipoStr = String(tipo).toLowerCase();
  
  // Mapeo directo de tipos a iconos disponibles
  const iconMap = {
    'amenity_restaurant': '/building_icons/amenity_restaurant.png',
    'amenity_cafe': '/building_icons/amenity_cafe.png',
    'amenity_bar': '/building_icons/amenity_bar.png',
    'amenity_fast_food': '/building_icons/amenity_fast_food.png',
    'amenity_pharmacy': '/building_icons/amenity_pharmacy.png',
    'shop_supermarket': '/building_icons/shop_supermarket.png',
    'shop_convenience': '/building_icons/shop_convenience.png',
    'shop_bakery': '/building_icons/shop_bakery.png',
    'shop_butcher': '/building_icons/shop_butcher.png',
    'shop_greengrocer': '/building_icons/shop_greengrocer.png',
  };
  
  return iconMap[tipoStr] || '/building_icons/other.png';
};

// Add more helper functions as needed

