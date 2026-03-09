// wrapper de fila de Bootstrap
// soporta row, row-cols-*, g-* (gutters) y utilidades de alineación

export default function GridRow({ 
  children, 
  className = '',
  cols = null, // Number of columns: 1-6 or 'auto'
  gutter = null, // 'g-0' to 'g-5' or 'gx-*', 'gy-*'
  align = null, // 'align-items-start', 'align-items-center', 'align-items-end'
  justify = null // 'justify-content-start', 'justify-content-center', etc.
}) {
  const rowClasses = [
    'row',
    cols && (typeof cols === 'number' ? `row-cols-${cols}` : `row-cols-${cols}`),
    gutter && `g-${gutter}`,
    align,
    justify,
    className
  ].filter(Boolean).join(' ');

  return (
    <div className={rowClasses}>
      {children}
    </div>
  );
}

