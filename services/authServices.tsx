import AsyncStorage from '@react-native-async-storage/async-storage';

const API_BASE_URL = 'https://seasnail-vast-orca.ngrok-free.app/api';

class AuthService {
  constructor() {
    this.baseURL = API_BASE_URL;
    console.log('AuthService initialized with baseURL:', this.baseURL);
  }

  async storeTokens(accessToken, refreshToken) {
    try {
      await AsyncStorage.setItem('access_token', accessToken);
      await AsyncStorage.setItem('refresh_token', refreshToken);
    } catch (error) {
      console.error('Error storing tokens:', error);
      throw error;
    }
  }

  // Get access token
  async getAccessToken() {
    try {
      return await AsyncStorage.getItem('access_token');
    } catch (error) {
      console.error('Error getting access token:', error);
      return null;
    }
  }

  // Get refresh token
  async getRefreshToken() {
    try {
      return await AsyncStorage.getItem('refresh_token');
    } catch (error) {
      console.error('Error getting refresh token:', error);
      return null;
    }
  }

  // Login
  async login(username, password) {
    console.log('Attempting login for user:', username);
    try {
      const response = await fetch(`${this.baseURL}/token/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username,
          password,
        }),
      });

      const responseText = await response.text();

      if (!response.ok) {
        let errorData;
        try {
          errorData = JSON.parse(responseText);
        } catch (e) {
          console.error('Login error response is not JSON:', responseText);
          throw new Error('Login failed: Invalid server response');
        }
        throw new Error(errorData.detail || 'Login failed');
      }

      let data;
      try {
        data = JSON.parse(responseText);
      } catch (e) {
        console.error('Login success response is not JSON:', responseText);
        throw new Error('Login failed: Invalid server response');
      }
      await this.storeTokens(data.access, data.refresh);

      return data;
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  }

  // Refresh access token
  async refreshAccessToken() {
    try {
      const refreshToken = await this.getRefreshToken();

      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await fetch(`${this.baseURL}/token/refresh/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          refresh: refreshToken,
        }),
      });

      if (!response.ok) {
        // Refresh token is invalid, user needs to login again
        await this.logout();
        throw new Error('Session expired');
      }

      const data = await response.json();
      await AsyncStorage.setItem('access_token', data.access);

      return data.access;
    } catch (error) {
      console.error('Token refresh error:', error);
      throw error;
    }
  }

  // Logout
  async logout() {
    try {
      await AsyncStorage.removeItem('access_token');
      await AsyncStorage.removeItem('refresh_token');
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  // Check if user is authenticated
  async isAuthenticated() {
    const accessToken = await this.getAccessToken();
    return !!accessToken;
  }

  // Make authenticated API request
  async authenticatedRequest(url, options = {}) {
    let accessToken = await this.getAccessToken();

    if (!accessToken) {
      throw new Error('No access token available');
    }

    const requestOptions = {
      ...options,
      headers: {
        ...options.headers,
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    };

    let response = await fetch(url, requestOptions);

    // If token expired, try to refresh
    if (response.status === 401) {
      try {
        accessToken = await this.refreshAccessToken();
        requestOptions.headers['Authorization'] = `Bearer ${accessToken}`;
        response = await fetch(url, requestOptions);
      } catch (refreshError) {
        // Refresh failed, user needs to login again
        throw new Error('Session expired');
      }
    }

    return response;
  }
}

export default new AuthService();