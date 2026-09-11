import jwt from 'jsonwebtoken';

/**
 * Generates a signed JWT authentication token
 * @param {Object} user 
 * @returns {string} JWT Token
 */
export const generateToken = (user) => {
  const secret = process.env.JWT_SECRET || 'cpi_jwt_secret_key_campus_problem_intelligence_2026';
  
  return jwt.sign(
    {
      id: user._id || user.id,
      email: user.email,
      role: (user.role || 'student').toLowerCase(),
      name: user.name
    },
    secret,
    {
      expiresIn: process.env.JWT_EXPIRE || '7d'
    }
  );
};

export default generateToken;
