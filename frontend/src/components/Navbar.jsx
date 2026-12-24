import { Link } from 'react-router-dom';
import { useSelector } from 'react-redux';

export default function Navbar() {
  const token = useSelector((state) => state.auth.token);
  const cartCount = useSelector((state) =>
    state.cart.items.reduce((sum, item) => sum + Number(item.quantity), 0)
  );

  return (
    <nav
      style={{
        display: 'flex',
        gap: 16,
        padding: '12px 20px',
        borderBottom: '1px solid #ddd',
        alignItems: 'center',
      }}
    >
      <strong>PERN Store</strong>
      <Link to="/">Home</Link>
      <Link to="/about">About</Link>
      <Link to="/products">Products</Link>
      <Link to="/dashboard">{token ? 'Dashboard' : 'Login'}</Link>
      <Link to="/cart">Cart ({cartCount})</Link>
      <Link to="/orders">Orders</Link>
    </nav>
  );
}
