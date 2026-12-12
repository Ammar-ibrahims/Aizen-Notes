// Shared settings
const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error('JWT_SECRET is missing or too short. Set it in your environment variables.');
  }
  return secret;
};

module.exports = { getJwtSecret };
