import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  items: [],
  loading: false,
  error: null
};

const bouquetsSlice = createSlice({
  name: 'bouquets',
  initialState,
  reducers: {}
});

export default bouquetsSlice.reducer;
