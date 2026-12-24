import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProducts } from '../features/productsSlice';
import ProductTable from '../components/ProductTable';

export default function ProductsPage() {
  const dispatch = useDispatch();
  const { items, categories, loading, error } = useSelector((state) => state.products);

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    dispatch(fetchProducts({ search, category, page: 1, limit: 50 }));
  }, [dispatch, search, category]);

  return (
    <div>
      <h2>Products</h2>

      <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
        <input
          type="text"
          placeholder="Search product..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id || cat} value={cat.name || cat}>
              {cat.name || cat}
            </option>
          ))}
        </select>
      </div>

      {notice && <p style={{ color: 'green' }}>{notice}</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}
      {loading ? <p>Loading products...</p> : <ProductTable data={items} onAdded={setNotice} />}
    </div>
  );
}
