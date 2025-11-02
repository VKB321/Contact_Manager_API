/**
 * Given an array of contact objects (Mongoose docs), returns array of duplicate _id's
 * based on concatenated key fields.
 */
function findDuplicateIds(list) {
  const newArr = list.map((item) => {
    const hiWorld = `${item.name}${item.designation}${item.company}${item.industry}${item.email}${item.phoneNumber}${item.country}`;
    return { hiWorld, id: item._doc ? item._doc._id : item._id };
  });

  const seen = new Map();
  const duplicateIds = [];
  newArr.forEach(({ hiWorld, id }) => {
    if (seen.has(hiWorld)) {
      duplicateIds.push(id);
    } else {
      seen.set(hiWorld, id);
    }
  });

  return duplicateIds;
}

module.exports = { findDuplicateIds };
