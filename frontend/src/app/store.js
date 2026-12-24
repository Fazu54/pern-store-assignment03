import { configureStore } from '@reduxjs/toolkit';
import counterReducer from '../features/counterSlice';
import authReducer from '../features/authSlice';
import productsReducer from '../features/productsSlice';
import cartReducer from '../features/cartSlice';

export const store = configureStore({
  reducer: {
    counter: counterReducer,
    auth: authReducer,
    products: productsReducer,
    cart: cartReducer,
  },
});
