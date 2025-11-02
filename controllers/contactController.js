const ContactModel = require('../Models/ContactModel');
const { findDuplicateIds } = require('../utils/dedupe');
const { handleError } = require('../utils/errorHandler');

/**
 * Controller that supports two modes:
 * - Authenticated mode (req.user present): operate on the authenticated user's contacts (userId = auth.email)
 * - Unauthenticated/admin mode: operate on documents directly (returns all documents)
 */

exports.getContacts = async (req, res) => {
  try {
    const auth = req.user;
    if (auth && auth.email) {
      const data = await ContactModel.findOne({ userId: auth.email });
      if (!data) return res.status(200).send([]);
      return res.status(200).send(data.contact);
    }
    // admin/unauthed: return all documents
    const docs = await ContactModel.find({});
    return res.status(200).json(docs);
  } catch (err) {
    return handleError(res, err);
  }
};

exports.addContacts = async (req, res) => {
  try {
    const auth = req.user;
    if (auth && auth.email) {
      const contactList = await ContactModel.find({ userId: auth.email });
      if (contactList.length) {
        await ContactModel.updateMany({ userId: auth.email }, { $push: { contact: req.body } });
        const list = await ContactModel.find({ userId: auth.email });
        const duplicateIds = findDuplicateIds(list[0].contact);
        if (duplicateIds.length) {
          await ContactModel.updateMany({ userId: auth.email }, { $pull: { contact: { _id: [...duplicateIds] } } }, { multi: true });
        }
      } else {
        await ContactModel.create({ contact: req.body, userId: auth.email });
        const list = await ContactModel.find({ userId: auth.email });
        const duplicateIds = findDuplicateIds(list[0].contact);
        if (duplicateIds.length) {
          await ContactModel.updateMany({ userId: auth.email }, { $pull: { contact: { _id: [...duplicateIds] } } }, { multi: true });
        }
      }
      const finalList = await ContactModel.find({ userId: auth.email });
      return res.status(200).send(finalList[0].contact);
    }

    // admin/unauthed fallback: create a top-level doc
    const created = await ContactModel.create({ contact: req.body });
    return res.status(200).json(created);
  } catch (error) {
    return handleError(res, error, 400);
  }
};

exports.deleteContacts = async (req, res) => {
  try {
    const auth = req.user;
    if (auth && auth.email) {
      await ContactModel.updateMany({ userId: auth.email }, { $pull: { contact: { _id: { $in: req.body } } } }, { multi: true });
      return res.status(200).send('Deleted successfully');
    }
    // admin/unauthed: remove by ids from all docs
    await ContactModel.updateMany({}, { $pull: { contact: { _id: { $in: req.body } } } }, { multi: true });
    return res.status(200).send('Deleted successfully');
  } catch (err) {
    return handleError(res, err);
  }
};

// Update a single contact inside a user's contact array
exports.updateContact = async (req, res) => {
  try {
    const { userId, contactId } = req.params;
    const payload = req.body;

    // Prefer explicit userId from params, then auth, else try to find the parent by contact id
    let parentDoc = null;
    if (userId) parentDoc = await ContactModel.findOne({ userId });
    if (!parentDoc && req.user && req.user.email) parentDoc = await ContactModel.findOne({ userId: req.user.email });
    if (!parentDoc) {
      // attempt to find parent doc that contains the contact
      parentDoc = await ContactModel.findOne({ 'contact._id': contactId });
    }

    if (!parentDoc) return res.status(404).json({ success: false, message: 'Contact parent document not found' });

    const contact = parentDoc.contact.id(contactId);
    if (!contact) return res.status(404).json({ success: false, message: 'Contact not found' });

    // copy allowed fields
    ['name','designation','company','industry','email','phoneNumber','country'].forEach((f) => {
      if (payload[f] !== undefined) contact[f] = payload[f];
    });

    await parentDoc.save();
    return res.json({ success: true, data: contact });
  } catch (err) {
    return handleError(res, err);
  }
};
