const db = require('../../config/db');
const { hashPassword, verifyPassword } = require('../../utils/password');
const { generateAccessToken, generateRefreshToken, hashToken } = require('../../utils/jwt');
const env = require('../../config/env');

class AuthService {
  async register(email, password, name) {
    // Check if user exists
    const existingUser = await db('users').where({ email }).first();
    if (existingUser) {
      const error = new Error('User already exists');
      error.statusCode = 409;
      throw error;
    }
    
    // Hash password
    const passwordHash = await hashPassword(password);
    
    // Create user
    const [userId] = await db('users').insert({
      email,
      password_hash: passwordHash,
      name
    });
    
    // Get created user
    const user = await db('users').where({ id: userId }).first();
    
    // Generate tokens
    const tokens = await this.generateTokens(user);
    
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      },
      ...tokens
    };
  }
  
  async login(email, password) {
    // Find user
    const user = await db('users').where({ email }).first();
    if (!user) {
      const error = new Error('Invalid credentials');
      error.statusCode = 401;
      throw error;
    }
    
    // Verify password
    const isValid = await verifyPassword(password, user.password_hash);
    if (!isValid) {
      const error = new Error('Invalid credentials');
      error.statusCode = 401;
      throw error;
    }
    
    // Generate tokens
    const tokens = await this.generateTokens(user);
    
    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name
      },
      ...tokens
    };
  }
  
  async generateTokens(user) {
    // Generate access token
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email
    });
    
    // Generate refresh token
    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashToken(refreshToken);
    
    // Calculate expiration
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);
    
    // Store refresh token
    await db('refresh_tokens').insert({
      user_id: user.id,
      token_hash: refreshTokenHash,
      expires_at: expiresAt
    });
    
    return {
      accessToken,
      refreshToken
    };
  }
  
  async refresh(refreshToken) {
    if (!refreshToken) {
      const error = new Error('Refresh token required');
      error.statusCode = 401;
      throw error;
    }
    
    const tokenHash = hashToken(refreshToken);
    
    // Find token in DB
    const tokenRow = await db('refresh_tokens')
      .where({
        token_hash: tokenHash,
        revoked_at: null
      })
      .where('expires_at', '>', new Date())
      .first();
    
    if (!tokenRow) {
      const error = new Error('Invalid or expired refresh token');
      error.statusCode = 401;
      throw error;
    }
    
    // Get user
    const user = await db('users').where({ id: tokenRow.user_id }).first();
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 401;
      throw error;
    }
    
    // Generate new access token
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email
    });
    
    return { accessToken };
  }
  
  async logout(refreshToken) {
    if (!refreshToken) {
      return;
    }
    
    const tokenHash = hashToken(refreshToken);
    
    // Revoke token
    await db('refresh_tokens')
      .where({ token_hash: tokenHash })
      .update({ revoked_at: new Date() });
  }
}

module.exports = new AuthService();
