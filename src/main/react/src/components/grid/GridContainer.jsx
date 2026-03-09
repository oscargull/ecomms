// wrapper de contenedor de grid de Bootstrap
// soporta variantes container, container-fluid y container-{breakpoint}

export default function GridContainer({ 
  children, 
  className = '', 
  fluid = false,
  size = null // 'sm', 'md', 'lg', 'xl', 'xxl' for container-{size}
}) {
  const containerClass = fluid 
    ? 'container-fluid' 
    : size 
      ? `container-${size}` 
      : 'container';
  
  return (
    <div className={`${containerClass} ${className}`.trim()}>
      {children}
    </div>
  );
}

