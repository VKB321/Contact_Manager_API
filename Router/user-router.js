const express = require('express');
const router = express.Router();
const contactController = require('../controllers/contactController');

// Thin router: delegate to controller methods
router.get('/', contactController.getContacts);
router.post('/add', contactController.addContacts);
router.post('/delete', contactController.deleteContacts);
// update a contact for a user: PATCH /user/:userId/contact/:contactId
router.patch('/:userId/contact/:contactId', contactController.updateContact);

module.exports = router;