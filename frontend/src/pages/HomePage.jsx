import { Link } from 'react-router-dom';

export default function HomePage() {
  return (
    <div>
      <h1>Welcome to PERN Store</h1>
      <p>Browse products, filter by category, manage your cart, and place mock orders.</p>
      <Link to="/products">Go to Products</Link>
    </div>
  );
}
