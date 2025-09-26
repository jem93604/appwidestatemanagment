import React, { createContext, useContext, useReducer, useEffect } from 'react';
import AuthService from './services/authServices';

const AuthContext = createContext();

const initialState = {
  isAuthenticated: false,
  isLoading: true,
  user: null,
  error: null,
};

function authReducer(state, action) {
  switch (action.type) {
    case 'AUTH_INIT':
      return {
        ...state,
        isLoading: false,
        isAuthenticated: action.payload.isAuthenticated,
      };

    case 'LOGIN_SUCCESS':
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        error: null,
        isLoading: false,
      };

    case 'LOGIN_ERROR':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        error: action.payload.error,
        isLoading: false,
      };

    case 'LOGOUT':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        error: null,
        isLoading: false,
      };

    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };

    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      const isAuthenticated = await AuthService.isAuthenticated();

      dispatch({
        type: 'AUTH_INIT',
        payload: { isAuthenticated },
      });
    } catch (error) {
      dispatch({
        type: 'AUTH_INIT',
        payload: { isAuthenticated: false },
      });
    }
  };

  const login = async (username, password) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    console.log('login function called with:', username, password);

    try {
      const result = await AuthService.login(username, password);

      dispatch({
        type: 'LOGIN_SUCCESS',
        payload: { user: { username } },
      });

      return result;
    } catch (error) {
      dispatch({
        type: 'LOGIN_ERROR',
        payload: { error: error.message },
      });

      throw error;
    }
  };

  const logout = async () => {
    try {
      await AuthService.logout();

      dispatch({ type: 'LOGOUT' });
    } catch (error) {
      console.error('Logout error:', error);

      dispatch({ type: 'LOGOUT' });
    }
  };

  const value = {
    // Spread all state properties (isAuthenticated, isLoading, user, error)
    ...state,

    login,
    logout,
    checkAuthStatus,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  return context;
};
