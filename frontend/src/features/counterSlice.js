import { createSlice } from '@reduxjs/toolkit';

const counterSlice = createSlice({
  name: 'counter',
  initialState: {
    quantity: 1,
  },
  reducers: {
    increment: (state) => {
      state.quantity += 1;
    },
    decrement: (state) => {
      state.quantity = Math.max(1, state.quantity - 1);
    },
    setQuantity: (state, action) => {
      state.quantity = Math.max(1, Number(action.payload) || 1);
    },
    resetQuantity: (state) => {
      state.quantity = 1;
    },
  },
});

export const { increment, decrement, setQuantity, resetQuantity } = counterSlice.actions;
export default counterSlice.reducer;
