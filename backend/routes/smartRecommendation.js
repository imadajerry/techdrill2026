const express = require('express');
const recomRoutes = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const {
  getSmartRecommendations,
  getRelatedProducts,
  recordView,
} = require('../controllers/smartRecommendation');

// Public: products often bought with a given product.
recomRoutes.get('/recommendations/product/:productId', getRelatedProducts);

// Logged-in only: always uses the token's user id. The :userId form is kept
// for the existing client but returns 403 for any id other than your own.
recomRoutes.get('/recommendations', verifyToken, getSmartRecommendations);
recomRoutes.get('/recommendations/:userId', verifyToken, getSmartRecommendations);

recomRoutes.post('/activity/view', verifyToken, recordView);

module.exports = recomRoutes;
