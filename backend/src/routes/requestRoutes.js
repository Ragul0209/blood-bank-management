const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { 
  createRequest, getMyRequests, getRequestById, 
  getAllRequests, respondToRequest, getMyResponses,
  notifyDonor
} = require('../controllers/requestController');

// All request routes require authentication
router.use(protect);

// POST /api/requests (Create new)
router.post('/', createRequest);

// POST /api/requests/notify-donor (Notify single or all)
router.post('/notify-donor', notifyDonor);

// GET /api/requests (All for dashboard)
router.get('/', getAllRequests);

// GET /api/requests/my (Requests I created)
router.get('/my', getMyRequests);

// GET /api/requests/responses (My accept/reject history)
router.get('/responses', getMyResponses);

// POST /api/requests/respond (Accept/Reject a request)
router.post('/respond', respondToRequest);

// GET /api/requests/:id
router.get('/:id', getRequestById);

module.exports = router;
