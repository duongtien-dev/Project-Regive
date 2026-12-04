const { body, param, query } = require('express-validator');
const CommunityPost = require('../models/CommunityPost');
const PostReport = require('../models/PostReport');
const Campaign = require('../models/Campaign');
const Comment = require('../models/Comment');
const {
  POST_CATEGORY,
  POST_STATUS,
  REPORT_REASON,
} = require('../constants/enums');
const { createNotification } = require('../services/common');
const { ApiError, success, asyncHandler } = require('../utils/api');

const AUTO_HIDE_REPORT_THRESHOLD = 5;

const idParam = [param('id').isMongoId()];

const listValidators = [
  query('category').optional().isIn(['all', ...Object.values(POST_CATEGORY)]),
  query('sort').optional().isIn(['latest', 'popular']),
  query('campaignId').optional().isMongoId(),
  query('authorId').optional().isMongoId(),
  query('page').optional().isInt({ min: 1 }),
  query('limit').optional().isInt({ min: 1, max: 50 }),
];

function buildPostValidators({ optional = false } = {}) {
  const reqField = (field) => (optional ? body(field).optional() : body(field));
  return [
    reqField('title').trim().isLength({ min: 3, max: 200 }),
    reqField('content').trim().isLength({ min: 10, max: 5000 }),
    body('category').optional().isIn(Object.values(POST_CATEGORY)),
    body('images').optional().isArray({ max: 5 }),
    body('images.*').optional().isString().trim().notEmpty(),
    body('tags').optional().isArray({ max: 8 }),
    body('tags.*').optional().isString().trim().isLength({ min: 1, max: 30 }),
    body('linkedCampaign').optional({ nullable: true }).isMongoId(),
  ];
}

const createValidators = buildPostValidators();
const updateValidators = buildPostValidators({ optional: true });

const reportValidators = [
  ...idParam,
  body('reason').isIn(Object.values(REPORT_REASON)),
  body('description').optional().trim().isLength({ max: 1000 }),
];

const moderateValidators = [
  ...idParam,
  body('status').optional().isIn(Object.values(POST_STATUS)),
  body('isPinned').optional().isBoolean(),
];

function toPostPayload(post, userId) {
  const likes = post.likes || [];
  return {
    _id: post._id,
    author: post.author,
    title: post.title,
    content: post.content,
    category: post.category,
    images: post.images || [],
    tags: post.tags || [],
    linkedCampaign: post.linkedCampaign || null,
    likeCount: likes.length,
    likedByMe: userId ? likes.some((id) => id.toString() === userId) : false,
    commentCount: post.commentCount || 0,
    viewCount: post.viewCount || 0,
    isPinned: Boolean(post.isPinned),
    status: post.status,
    reportCount: post.reportCount || 0,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
  };
}

const listPosts = asyncHandler(async (req, res) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 50);
  const skip = (page - 1) * limit;

  const { category, search, tag, campaignId, authorId, mine, sort = 'latest' } = req.query;
  const userId = req.user ? req.user._id.toString() : null;
  const isStaff = req.user && ['ADMIN', 'EMPLOYEE'].includes(req.user.role);

  const filter = { status: POST_STATUS.PUBLISHED };

  if (mine === 'true') {
    if (!req.user) {
      throw new ApiError(401, 'Vui lòng đăng nhập để xem bài viết của bạn');
    }
    filter.author = req.user._id;
    filter.status = { $ne: POST_STATUS.REMOVED };
  } else if (isStaff && req.query.status) {
    filter.status = req.query.status;
  }

  if (category && category !== 'all') {
    filter.category = category;
  }
  if (campaignId) {
    filter.linkedCampaign = campaignId;
  }
  if (authorId) {
    filter.author = authorId;
  }
  if (tag) {
    filter.tags = tag.trim();
  }
  if (search && search.trim()) {
    const keyword = search.trim();
    filter.$or = [
      { title: { $regex: keyword, $options: 'i' } },
      { content: { $regex: keyword, $options: 'i' } },
      { tags: { $regex: keyword, $options: 'i' } },
    ];
  }

  const sortOption =
    sort === 'popular'
      ? { isPinned: -1, commentCount: -1, createdAt: -1 }
      : { isPinned: -1, createdAt: -1 };

  const [total, posts] = await Promise.all([
    CommunityPost.countDocuments(filter),
    CommunityPost.find(filter)
      .sort(sortOption)
      .skip(skip)
      .limit(limit)
      .populate('author', 'fullName role')
      .populate('linkedCampaign', 'title bannerImage status raisedAmount targetAmount location')
      .lean(),
  ]);

  const items = posts.map((post) => toPostPayload(post, userId));
  return success(res, { posts: items, total, page, limit });
});

const getPostById = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findById(req.params.id)
    .populate('author', 'fullName role')
    .populate('linkedCampaign', 'title bannerImage status raisedAmount targetAmount location');

  if (!post || post.status === POST_STATUS.REMOVED) {
    throw new ApiError(404, 'Không tìm thấy bài viết');
  }

  const userId = req.user ? req.user._id.toString() : null;
  const isOwner = userId && post.author?._id?.toString() === userId;
  const isStaff = req.user && ['ADMIN', 'EMPLOYEE'].includes(req.user.role);

  if (post.status === POST_STATUS.HIDDEN && !isOwner && !isStaff) {
    throw new ApiError(404, 'Bài viết này hiện đang bị ẩn');
  }

  post.viewCount += 1;
  await post.save();

  return success(res, { post: toPostPayload(post.toObject(), userId) });
});

const createPost = asyncHandler(async (req, res) => {
  const { title, content, category, images = [], tags = [], linkedCampaign = null } = req.body;

  if (linkedCampaign) {
    const campaign = await Campaign.findById(linkedCampaign).select('_id');
    if (!campaign) {
      throw new ApiError(404, 'Không tìm thấy chiến dịch liên quan');
    }
  }

  const normalizedTags = [...new Set(tags.map((t) => t.trim()).filter(Boolean))];

  const post = await CommunityPost.create({
    author: req.user._id,
    title,
    content,
    category: category || POST_CATEGORY.STORY,
    images,
    tags: normalizedTags,
    linkedCampaign: linkedCampaign || null,
  });

  await post.populate('author', 'fullName role');
  await post.populate('linkedCampaign', 'title bannerImage status raisedAmount targetAmount location');

  return success(
    res,
    { post: toPostPayload(post.toObject(), req.user._id.toString()) },
    'Đã đăng bài viết lên cộng đồng',
    201
  );
});

const updatePost = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findById(req.params.id);
  if (!post || post.status === POST_STATUS.REMOVED) {
    throw new ApiError(404, 'Không tìm thấy bài viết');
  }

  if (post.author.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Bạn không có quyền chỉnh sửa bài viết này');
  }

  const { title, content, category, images, tags, linkedCampaign } = req.body;

  if (linkedCampaign) {
    const campaign = await Campaign.findById(linkedCampaign).select('_id');
    if (!campaign) {
      throw new ApiError(404, 'Không tìm thấy chiến dịch liên quan');
    }
    post.linkedCampaign = linkedCampaign;
  } else if (linkedCampaign === null) {
    post.linkedCampaign = null;
  }

  if (title !== undefined) post.title = title;
  if (content !== undefined) post.content = content;
  if (category !== undefined) post.category = category;
  if (images !== undefined) post.images = images;
  if (tags !== undefined) {
    post.tags = [...new Set(tags.map((t) => t.trim()).filter(Boolean))];
  }

  await post.save();
  await post.populate('author', 'fullName role');
  await post.populate('linkedCampaign', 'title bannerImage status raisedAmount targetAmount location');

  return success(
    res,
    { post: toPostPayload(post.toObject(), req.user._id.toString()) },
    'Đã cập nhật bài viết'
  );
});

const deletePost = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findById(req.params.id);
  if (!post || post.status === POST_STATUS.REMOVED) {
    throw new ApiError(404, 'Không tìm thấy bài viết');
  }

  const isOwner = post.author.toString() === req.user._id.toString();
  const isStaff = ['ADMIN', 'EMPLOYEE'].includes(req.user.role);
  if (!isOwner && !isStaff) {
    throw new ApiError(403, 'Bạn không có quyền xóa bài viết này');
  }

  await Promise.all([
    CommunityPost.findByIdAndDelete(req.params.id),
    Comment.deleteMany({ targetType: 'post', targetId: req.params.id }),
    PostReport.deleteMany({ post: req.params.id }),
  ]);

  return success(res, null, 'Đã xóa bài viết');
});

const toggleLikePost = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findById(req.params.id);
  if (!post || post.status !== POST_STATUS.PUBLISHED) {
    throw new ApiError(404, 'Không tìm thấy bài viết');
  }

  const userId = req.user._id;
  const alreadyLiked = post.likes.some((id) => id.toString() === userId.toString());

  if (alreadyLiked) {
    post.likes = post.likes.filter((id) => id.toString() !== userId.toString());
  } else {
    post.likes.push(userId);
    if (post.author.toString() !== userId.toString()) {
      createNotification({
        userId: post.author,
        title: 'Lượt thích mới trên bài viết của bạn',
        message: `${req.user.fullName} đã thích bài viết "${post.title}".`,
        type: 'community',
        relatedId: post._id.toString(),
      }).catch(() => {});
    }
  }

  await post.save();

  return success(res, {
    post: {
      _id: post._id,
      likeCount: post.likes.length,
      likedByMe: !alreadyLiked,
    },
  });
});

const reportPost = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findById(req.params.id);
  if (!post || post.status === POST_STATUS.REMOVED) {
    throw new ApiError(404, 'Không tìm thấy bài viết');
  }

  if (post.author.toString() === req.user._id.toString()) {
    throw new ApiError(400, 'Bạn không thể tự báo cáo bài viết của chính mình');
  }

  const existing = await PostReport.findOne({
    post: post._id,
    reporter: req.user._id,
  });
  if (existing) {
    throw new ApiError(409, 'Bạn đã báo cáo bài viết này trước đó');
  }

  await PostReport.create({
    post: post._id,
    reporter: req.user._id,
    reason: req.body.reason,
    description: req.body.description || '',
  });

  post.reportCount += 1;
  if (post.reportCount >= AUTO_HIDE_REPORT_THRESHOLD && post.status === POST_STATUS.PUBLISHED) {
    post.status = POST_STATUS.HIDDEN;
  }
  await post.save();

  return success(
    res,
    { reportCount: post.reportCount, status: post.status },
    'Cảm ơn bạn đã báo cáo. Đội ngũ ReGive sẽ xem xét nội dung này.',
    201
  );
});

const moderatePost = asyncHandler(async (req, res) => {
  const post = await CommunityPost.findById(req.params.id);
  if (!post) {
    throw new ApiError(404, 'Không tìm thấy bài viết');
  }

  if (req.body.status !== undefined) {
    post.status = req.body.status;
  }
  if (req.body.isPinned !== undefined) {
    post.isPinned = req.body.isPinned;
  }

  await post.save();
  await post.populate('author', 'fullName role');
  await post.populate('linkedCampaign', 'title bannerImage status raisedAmount targetAmount location');

  return success(
    res,
    { post: toPostPayload(post.toObject(), req.user._id.toString()) },
    'Đã cập nhật trạng thái kiểm duyệt bài viết'
  );
});

module.exports = {
  idParam,
  listValidators,
  createValidators,
  updateValidators,
  reportValidators,
  moderateValidators,
  listPosts,
  getPostById,
  createPost,
  updatePost,
  deletePost,
  toggleLikePost,
  reportPost,
  moderatePost,
};
