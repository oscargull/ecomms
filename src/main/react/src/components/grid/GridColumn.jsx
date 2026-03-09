// wrapper de columna de Bootstrap (con props responsivas)
// soporta todas las clases de columna de Bootstrap: col-*, col-sm-*, col-md-*, col-lg-*, col-xl-*, col-xxl-*
// también soporta utilidades de offset, order y alineación

export default function GridColumn({ 
  children, 
  xs = null, // Number (1-12) or 'auto' for col or col-{num}
  sm = null, 
  md = null, 
  lg = null, 
  xl = null,
  xxl = null,
  className = '',
  offset = null, // { xs: 2, md: 3 } for offset-{breakpoint}-{num}
  order = null, // { xs: 1, md: 2 } for order-{breakpoint}-{num}
  align = null // 'text-start', 'text-center', 'text-end', 'align-self-*'
}) {
  const colClasses = [];
  
  // maneja tamaños de columna
  if (xs !== null) {
    colClasses.push(xs === 'auto' ? 'col' : `col-${xs}`);
  }
  if (sm !== null) colClasses.push(sm === 'auto' ? 'col-sm' : `col-sm-${sm}`);
  if (md !== null) colClasses.push(md === 'auto' ? 'col-md' : `col-md-${md}`);
  if (lg !== null) colClasses.push(lg === 'auto' ? 'col-lg' : `col-lg-${lg}`);
  if (xl !== null) colClasses.push(xl === 'auto' ? 'col-xl' : `col-xl-${xl}`);
  if (xxl !== null) colClasses.push(xxl === 'auto' ? 'col-xxl' : `col-xxl-${xxl}`);
  
  // si no se especifica tamaño de columna, por defecto auto
  if (colClasses.length === 0) {
    colClasses.push('col');
  }
  
  // maneja offsets
  if (offset) {
    Object.entries(offset).forEach(([breakpoint, value]) => {
      if (breakpoint === 'xs') {
        colClasses.push(`offset-${value}`);
      } else {
        colClasses.push(`offset-${breakpoint}-${value}`);
      }
    });
  }
  
  // maneja order
  if (order) {
    Object.entries(order).forEach(([breakpoint, value]) => {
      if (breakpoint === 'xs') {
        colClasses.push(`order-${value}`);
      } else {
        colClasses.push(`order-${breakpoint}-${value}`);
      }
    });
  }
  
  // maneja alineación
  if (align) {
    colClasses.push(align);
  }
  
  colClasses.push(className);
  
  return (
    <div className={colClasses.filter(Boolean).join(' ')}>
      {children}
    </div>
  );
}

