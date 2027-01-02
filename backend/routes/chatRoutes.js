const express = require('express');
const chatRoutes = express.Router();
const chatController = require('../controllers/chatController');

// Chat endpoint (Public, does not strictly require auth for the storefront pop-up)
const rateLimit = require('../middleware/rateLimit');
chatRoutes.post('/chat', rateLimit({ windowMs: 60 * 1000, max: 20 }), chatController.handleChat);

module.exports = chatRoutes;
