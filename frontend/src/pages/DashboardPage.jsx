import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { loginUser, registerUser, logout, clearAuthMessages } from '../features/authSlice';
import { clearCart, fetchCart } from '../features/cartSlice';

export default function DashboardPage() {
  const dispatch = useDispatch();
  const { user, token, loading, error, registerSuccess } = useSelector((state) => state.auth);

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isRegister) {
      const res = await dispatch(registerUser({ name, email, password }));
      if (!res.error) setIsRegister(false);
    } else {
      const res = await dispatch(loginUser({ email, password }));
      if (!res.error) dispatch(fetchCart());
    }
  };

  if (token) {
    return (
      <div>
        <h2>Dashboard</h2>
        <p>Logged in as: <strong>{user?.name || 'User'}</strong> ({user?.email || 'Authenticated'})</p>
        <button
          type="button"
          onClick={() => {
            dispatch(logout());
            dispatch(clearCart());
          }}
        >
          Logout
        </button>
      </div>
    );
  }

  return (
    <div>
      <h2>{isRegister ? 'Register' : 'Login'}</h2>
      {registerSuccess && <p style={{ color: 'green' }}>Account created. Please login.</p>}
      {error && <p style={{ color: 'red' }}>{error}</p>}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 10, maxWidth: 320 }}>
        {isRegister && (
          <input
            type="text"
            placeholder="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        )}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Please wait...' : isRegister ? 'Register' : 'Login'}
        </button>
      </form>

      <button
        type="button"
        style={{ marginTop: 12 }}
        onClick={() => {
          dispatch(clearAuthMessages());
          setIsRegister((prev) => !prev);
        }}
      >
        {isRegister ? 'Already have an account? Login' : 'Need an account? Register'}
      </button>
    </div>
  );
}
