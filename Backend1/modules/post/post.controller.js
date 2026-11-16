const PostModel = require('./post.model');
const CommentModel = require('./comment.model');
const LikeModels = require('./like.model');
const NotificationModel = require('../notification/notification.model');
const SendNotification = require('../../WebSoket/notification.socket');
const UserModel = require('../user/user.model');

exports.NewPost = async (req, res) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : null;
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }

    let postImagePath = "";
    if (req.file) {
      postImagePath = `/uploads/${req.file.filename}`;
    } else if (req.body.PostImage) {
      postImagePath = req.body.PostImage;
    }

    if (!postImagePath && !req.body.Caption) {
      return res.status(400).json({ message: 'Post must have an image or caption' });
    }

    const newPost = new PostModel({
      Caption: req.body.Caption || "",
      PostImage: postImagePath,
      song: {
        title: req.body.SongTitle || "",
        artist: req.body.SongArtist || "",
        url: req.body.SongUrl || "",
      },
      Posted_by: userId
    });

    await newPost.save();

    const populatedPost = await PostModel.findById(newPost._id)
      .populate('Posted_by', 'username email profilePicture');

    res.status(200).json({ message: 'Post saved successfully!', post: populatedPost });
  } catch (error) {
    console.error("NewPost error:", error);
    res.status(500).json({ message: 'Error saving post', error: error.message });
  }
};

const attachPostDetails = async (posts, currentUserId) => {
  return await Promise.all(posts.map(async (post) => {
    const postObj = post.toObject ? post.toObject() : post;
    const likesCount = await LikeModels.countDocuments({ Post_Id: post._id });
    const commentsCount = await CommentModel.countDocuments({ Post_Id: post._id });
    const hasLiked = currentUserId ? await LikeModels.exists({ Post_Id: post._id, likes_by: currentUserId }) : false;
    
    return {
      ...postObj,
      likesCount,
      commentsCount,
      hasLiked: !!hasLiked
    };
  }));
};

exports.getHomeFeed = async (req, res) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : null;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const currentUser = await UserModel.findById(userId);
    if (!currentUser) {
      return res.status(404).json({ message: "User not found" });
    }

    const followingIds = currentUser.following || [];
    const usersToFetchPostsFrom = [...followingIds, currentUser._id];

    const posts = await PostModel.find({ 
      Posted_by: { $in: usersToFetchPostsFrom },
      IsDeleted: false 
    })
    .populate('Posted_by', 'username email profilePicture')
    .sort({ Date: -1 });

    const postsWithDetails = await attachPostDetails(posts, userId);
    res.status(200).json(postsWithDetails);
  } catch (error) {
    console.error("Error fetching home feed:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

exports.getUserPosts = async (req, res) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : null;
    if (!userId) return res.status(401).json({ message: "Unauthorized" });

    const posts = await PostModel.find({ Posted_by: userId, IsDeleted: false })
      .populate('Posted_by', 'username email profilePicture')
      .sort({ Date: -1 });

    const postsWithDetails = await attachPostDetails(posts, userId);
    res.status(200).json(postsWithDetails);
  } catch (err) {
    console.error("getUserPosts error:", err);
    res.status(500).json({ message: 'Internal server error' });
  }
};

exports.toggleLike = async (req, res) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : null;
    const postId = req.params.postId;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!postId) return res.status(400).json({ message: "Post ID is required" });

    const existingLike = await LikeModels.findOne({ Post_Id: postId, likes_by: userId });

    if (existingLike) {
      // Unlike
      await LikeModels.deleteOne({ _id: existingLike._id });
      const likesCount = await LikeModels.countDocuments({ Post_Id: postId });
      return res.status(200).json({ message: "Post unliked", hasLiked: false, likesCount });
    } else {
      // Like
      const newLike = new LikeModels({ Post_Id: postId, likes_by: userId });
      await newLike.save();

      const likesCount = await LikeModels.countDocuments({ Post_Id: postId });

      // Trigger Notification
      const post = await PostModel.findById(postId);
      if (post && post.Posted_by && post.Posted_by.toString() !== userId.toString()) {
        const liker = await UserModel.findById(userId);
        const likerName = liker ? liker.username : 'Someone';
        const notifMsg = `${likerName} liked your post.`;
        
        const notification = new NotificationModel({
          recipient: post.Posted_by,
          sender: userId,
          type: 'LIKE',
          message: notifMsg,
          post: postId
        });
        await notification.save();
        
        SendNotification(post.Posted_by.toString(), notifMsg, userId);
      }

      return res.status(200).json({ message: "Post liked", hasLiked: true, likesCount });
    }
  } catch (error) {
    console.error("Toggle Like Error:", error);
    res.status(500).json({ message: 'Error toggling like', error: error.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const userId = req.user ? (req.user.id || req.user._id) : null;
    const postId = req.params.postId;
    const { comment } = req.body;

    if (!userId) return res.status(401).json({ message: "Unauthorized" });
    if (!postId) return res.status(400).json({ message: "Post ID is required" });
    if (!comment || comment.trim() === "") return res.status(400).json({ message: "Comment is required" });

    const newComment = new CommentModel({
      comment: comment.trim(),
      Post_Id: postId,
      CommentBy: userId
    });

    await newComment.save();
    
    // Populate the user who commented
    const populatedComment = await CommentModel.findById(newComment._id)
      .populate('CommentBy', 'username profilePicture');

    // Trigger Notification
    const post = await PostModel.findById(postId);
    if (post && post.Posted_by && post.Posted_by.toString() !== userId.toString()) {
      const commenterName = (populatedComment.CommentBy && populatedComment.CommentBy.username) || 'Someone';
      const snippet = comment.trim().length > 20 ? comment.trim().substring(0, 20) + '...' : comment.trim();
      const notifMsg = `${commenterName} commented: "${snippet}"`;
      
      const notification = new NotificationModel({
        recipient: post.Posted_by,
        sender: userId,
        type: 'COMMENT',
        message: notifMsg,
        post: postId
      });
      await notification.save();
      
      SendNotification(post.Posted_by.toString(), notifMsg, userId);
    }

    res.status(200).json({ message: 'Comment added successfully!', comment: populatedComment });
  } catch (error) {
    console.error("Add Comment Error:", error);
    res.status(500).json({ message: 'Error saving comment', error: error.message });
  }
};

exports.getComments = async (req, res) => {
  try {
    const postId = req.params.postId;
    if (!postId) return res.status(400).json({ message: "Post ID is required" });

    const comments = await CommentModel.find({ Post_Id: postId })
      .populate('CommentBy', 'username profilePicture')
      .sort({ _id: -1 });

    res.status(200).json(comments);
  } catch (error) {
    console.error("Get Comments Error:", error);
    res.status(500).json({ message: 'Error fetching comments', error: error.message });
  }
};
