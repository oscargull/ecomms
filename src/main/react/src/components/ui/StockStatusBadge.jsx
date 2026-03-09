import PropTypes from 'prop-types';

/**
 * Badge que muestra el estado del stock de un producto
 * @param {number} stock - Cantidad de stock disponible
 * @param {boolean} inline - Si es true, muestra sin badge wrapper
 */
export default function StockStatusBadge({ stock, inline = false }) {
  let color = 'text-success';
  let icon = 'bi-check-circle-fill';
  let label = `${stock} ✓`;
  if (stock === 0) {
    color = 'text-danger';
    icon = 'bi-x-circle-fill';
    label = '0 🔴';
  } else if (stock < 3) {
    color = 'text-warning';
    icon = 'bi-exclamation-triangle-fill';
    label = `${stock} ⚠️`;
  }

  return (
    <span className={`${inline ? '' : 'badge bg-light text-dark'} d-inline-flex align-items-center gap-1`}>
      <i className={`bi ${icon} ${color}`}></i>
      <span>{label}</span>
    </span>
  );
}

StockStatusBadge.propTypes = {
  stock: PropTypes.number.isRequired,
  inline: PropTypes.bool
};

