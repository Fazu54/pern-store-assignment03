import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import axios from 'axios';
import { fetchCart, updateCartQuantity, removeFromCart, clearCart } from '../features/cartSlice';

export default function CartPage() {
  const dispatch = useDispatch();
  const token = useSelector((state) => state.auth.token);
  const { items, totalBill, loading } = useSelector((state) => state.cart);
  const [orderMsg, setOrderMsg] = useState(null);

  useEffect(() => {
    if (token) dispatch(fetchCart());
  }, [token, dispatch]);

  const handleMockCheckout = async () => {
    try {
      const res = await axios.post(
        'http://localhost:5000/api/orders',
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      dispatch(clearCart());
      setOrderMsg(res.data.order);
    } catch (err) {
      alert(err.response?.data?.message || 'Checkout failed');
    }
  };

  return (
    <div>
      <h2>Shopping Cart</h2>
      {orderMsg && (
        <div style={{ padding: 12, border: '1px solid green', marginBottom: 14 }}>
          <strong>Order Confirmed!</strong> Order #{orderMsg.id} — Total: ${Number(orderMsg.total_amount).toFixed(2)} ({orderMsg.payment_status})
        </div>
      )}

      {loading && <p>Loading cart...</p>}

      {items.length === 0 ? (
        <p>Your cart is empty.</p>
      ) : (
        <>
          <table border="1" cellPadding="8" cellSpacing="0" width="100%">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price ($)</th>
                <th>Qty</th>
                <th>Subtotal ($)</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => (
                <tr key={item.id}>
                  <td>{item.name}</td>
                  <td>{Number(item.price).toFixed(2)}</td>
                  <td>
                    <button
                      type="button"
                      onClick={() => dispatch(updateCartQuantity({ id: item.id, quantity: item.quantity - 1 }))}
                    >
                      -
                    </button>
                    <span style={{ margin: '0 8px' }}>{item.quantity}</span>
                    <button
                      type="button"
                      onClick={() => dispatch(updateCartQuantity({ id: item.id, quantity: item.quantity + 1 }))}
                    >
                      +
                    </button>
                  </td>
                  <td>{(Number(item.price) * item.quantity).toFixed(2)}</td>
                  <td>
                    <button type="button" onClick={() => dispatch(removeFromCart(item.id))}>
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <h3 style={{ marginTop: 14 }}>Total Bill: ${Number(totalBill).toFixed(2)}</h3>
          <button type="button" onClick={handleMockCheckout}>
            Pay Now (Mock Checkout)
          </button>
        </>
      )}
    </div>
  );
}
