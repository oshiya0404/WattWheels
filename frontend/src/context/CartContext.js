import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';
import { AuthContext } from './AuthContext';

const CartContext = createContext();

const initialState = {
  items: [],
  total: 0,
  loading: false,
  error: null
};

const cartReducer = (state, action) => {
  switch (action.type) {
    case 'SET_CART':
      const cartItems = Array.isArray(action.payload) ? action.payload : [];
      return {
        ...state,
        items: cartItems,
        total: calculateTotal(cartItems),
        loading: false,
        error: null
      };
    case 'ADD_TO_CART':
      const items = Array.isArray(state.items) ? state.items : [];
      const existingItem = items.find(item => item.productId === action.payload.productId);
      let newItems;
      
      if (existingItem) {
        newItems = items.map(item =>
          item.productId === action.payload.productId
            ? { ...item, quantity: item.quantity + action.payload.quantity }
            : item
        );
      } else {
        newItems = [...items, action.payload];
      }
      
      return {
        ...state,
        items: newItems,
        total: calculateTotal(newItems),
        loading: false,
        error: null
      };
    case 'REMOVE_FROM_CART':
      const currentItems = Array.isArray(state.items) ? state.items : [];
      const filteredItems = currentItems.filter(item => item.productId !== action.payload);
      return {
        ...state,
        items: filteredItems,
        total: calculateTotal(filteredItems),
        loading: false,
        error: null
      };
    case 'UPDATE_QUANTITY':
      const itemsToUpdate = Array.isArray(state.items) ? state.items : [];
      const updatedItems = itemsToUpdate.map(item =>
        item.productId === action.payload.productId
          ? { ...item, quantity: action.payload.quantity }
          : item
      );
      return {
        ...state,
        items: updatedItems,
        total: calculateTotal(updatedItems),
        loading: false,
        error: null
      };
    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
        total: 0,
        loading: false,
        error: null
      };
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        loading: false
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      };
    default:
      return state;
  }
};

const calculateTotal = (items) => {
  if (!Array.isArray(items)) {
    return 0;
  }
  return items.reduce((total, item) => total + (item.price * item.quantity), 0);
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    if (user) {
      loadCart();
    } else {
      dispatch({ type: 'CLEAR_CART' });
    }
  }, [user]);

  const loadCart = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await axios.get('/api/cart/details');
      const cartData = response.data;
      const items = Array.isArray(cartData.items) ? cartData.items : [];
      dispatch({ type: 'SET_CART', payload: items });
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to load cart';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const response = await axios.post('/api/cart/add', { productId, quantity });
      
      const cartResponse = await axios.get('/api/cart/details');
      const cartData = cartResponse.data;
      const items = Array.isArray(cartData.items) ? cartData.items : [];
      dispatch({ type: 'SET_CART', payload: items });
      
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to add to cart';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      return { success: false, error: errorMessage };
    }
  };

  const removeFromCart = async (productId) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      await axios.delete(`/api/cart/remove/${productId}`);
      dispatch({ type: 'REMOVE_FROM_CART', payload: productId });
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to remove from cart';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      return { success: false, error: errorMessage };
    }
  };

  const updateQuantity = async (productId, quantity) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      await axios.put('/api/cart/update', { productId, quantity });
      dispatch({ type: 'UPDATE_QUANTITY', payload: { productId, quantity } });
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to update quantity';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      return { success: false, error: errorMessage };
    }
  };

  const clearCart = async () => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      await axios.delete('/api/cart/clear');
      dispatch({ type: 'CLEAR_CART' });
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.error || 'Failed to clear cart';
      dispatch({ type: 'SET_ERROR', payload: errorMessage });
      return { success: false, error: errorMessage };
    }
  };

  const getItemCount = () => {
    if (!Array.isArray(state.items)) {
      return 0;
    }
    return state.items.reduce((total, item) => total + item.quantity, 0);
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value = {
    items: state.items,
    total: state.total,
    loading: state.loading,
    error: state.error,
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    getItemCount,
    clearError
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};

export { CartContext }; 