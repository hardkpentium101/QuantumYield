import Investment from '../models/Investment.js';

/**
 * Builds a hierarchical tree from flat ReferralClosure rows.
 * Also queries investment sums for all descendants to display on each node.
 * 
 * @param {Array} rows - Closure table rows populated with descendantId
 * @param {String} rootId - The ancestor user ID
 * @returns {Array} Nested children tree
 */
export const buildReferralTree = async (rows, rootId) => {
  const descendantIds = rows
    .map(row => row.descendantId ? row.descendantId._id : null)
    .filter(Boolean);

  // Fetch total invested by each descendant in a single aggregation
  const investments = await Investment.aggregate([
    { $match: { userId: { $in: descendantIds }, status: { $in: ['active', 'completed'] } } },
    { $group: { _id: '$userId', totalInvested: { $sum: '$amount' } } }
  ]);

  const investmentMap = new Map();
  investments.forEach(inv => {
    investmentMap.set(inv._id.toString(), parseFloat(inv.totalInvested.toString()));
  });

  const nodeMap = new Map();

  // Create node entries
  rows.forEach(row => {
    const desc = row.descendantId;
    if (desc && !nodeMap.has(desc._id.toString())) {
      const descIdStr = desc._id.toString();
      nodeMap.set(descIdStr, {
        _id: descIdStr,
        fullName: desc.fullName,
        email: desc.email,
        referralCode: desc.referralCode,
        referredBy: desc.referredBy ? desc.referredBy.toString() : null,
        createdAt: desc.createdAt,
        depth: row.depth,
        totalInvested: investmentMap.get(descIdStr) || 0,
        children: []
      });
    }
  });

  // Group by sponsor
  const childrenMap = new Map();
  nodeMap.forEach(node => {
    const parentId = node.referredBy;
    if (parentId) {
      if (!childrenMap.has(parentId)) {
        childrenMap.set(parentId, []);
      }
      childrenMap.get(parentId).push(node);
    }
  });

  // Assemble recursively
  const getChildren = (parentId) => {
    const children = childrenMap.get(parentId) || [];
    return children.map(child => ({
      ...child,
      children: getChildren(child._id)
    }));
  };

  return getChildren(rootId.toString());
};
