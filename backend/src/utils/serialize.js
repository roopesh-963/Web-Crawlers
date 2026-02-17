function sanitizeUser(userDoc) {
  if (!userDoc) return null;
  const user = userDoc.toObject ? userDoc.toObject() : userDoc;
  const { passwordHash, _id, __v, ...safe } = user;
  return { id: String(_id), ...safe };
}

function serializeResource(resourceDoc, stats = { averageRating: 0, reviewsCount: 0 }) {
  const resource = resourceDoc.toObject ? resourceDoc.toObject() : resourceDoc;
  const { _id, __v, ...rest } = resource;
  return {
    id: String(_id),
    ...rest,
    createdAt: resource.createdAtMs || Date.now(),
    averageRating: stats.averageRating || 0,
    reviewsCount: stats.reviewsCount || 0,
  };
}

module.exports = {
  sanitizeUser,
  serializeResource,
};
