// Netlify Function: runs the whole Express API (all /api/* routes)
const serverless = require('serverless-http');
const app = require('../../src/app');

module.exports.handler = serverless(app);
