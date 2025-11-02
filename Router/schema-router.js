const express = require('express');
const router = express.Router();
const ContactModel = require('../Models/ContactModel');

router.get('/contacts', (req, res) => {
  try {
    // Try to infer the nested 'contact' schema fields
    const contactPath = ContactModel.schema.path('contact');
    let fields = [];
    if (contactPath && contactPath.schema && contactPath.schema.paths) {
      fields = Object.keys(contactPath.schema.paths).filter(k => k !== '_id' && k !== '__v');
    } else {
      // Fallback list
      fields = ['name','designation','company','industry','email','phoneNumber','country'];
    }
    return res.json({ fields });
  } catch (err) {
    return res.status(500).json({ error: 'Unable to derive schema fields' });
  }
});

module.exports = router;
