const UserModel = require("./user.model");
const PostModel = require('../post/post.model');
const FollowRequest = require('../follow/follow.model');

exports.customizeProfile = async (req, res) => {
  try {
    const userID = req.user.id || req.user._id;
    const user = await UserModel.findById(userID);

    if (!user) return res.status(404).json({ message: "User not found" });

    if (req.body.bio !== undefined) user.bio = req.body.bio;
    if (req.body.gender !== undefined) user.gender = req.body.gender;
    if (req.body.date || req.body.dob) user.dob = req.body.date || req.body.dob;
    if (req.body.firstName) user.firstName = req.body.firstName;
    if (req.body.lastName) user.lastName = req.body.lastName;
    if (req.body.IsPrivate !== undefined) {
      user.IsPrivate = req.body.IsPrivate === true || req.body.IsPrivate === 'true';
    }

    if (req.files && req.files['profilePicture']) {
      user.profilePicture = req.files['profilePicture'][0].filename;
    }
    if (req.files && req.files['banner']) {
      user.BannerPicture = req.files['banner'][0].filename;
    }
    
    await user.save();
    
    res.json({
      success: true, 
      message: "Profile updated successfully", 
      user: {
        id: user._id,
        _id: user._id, 
        username: user.username, 
        email: user.email,
        bio: user.bio,
        profilePicture: user.profilePicture,
        BannerPicture: user.BannerPicture,
        IsPrivate: user.IsPrivate
      },
    });
  } catch (err) {
    console.error("customizeProfile error:", err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.verifyToken = async (req, res) => {
  const userID = req.user.id || req.user._id;
  res.status(200).json({ success: true, message: "Token is valid", userID });
};

exports.getProfile = async (req, res) => {
  try {
    const userID = req.user.id || req.user._id;
    const user = await UserModel.findById(userID);
    if (!user) return res.status(404).json({ message: "User not found" });

    const posts = await PostModel.find({ Posted_by: userID, IsDeleted: false }).sort({ Date: -1 });

    const userProfile = {
      _id: user._id,
      id: user._id,
      username: user.username,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      profilePicture: user.profilePicture,
      BannerPicture: user.BannerPicture,
      followers: user.followers ? user.followers.length : 0,
      followings: user.following ? user.following.length : 0,
      bio: user.bio,
      posts: posts,
      IsPrivate: user.IsPrivate
    };

    res.status(200).json({ success: true, user: userProfile });
  } catch (error) {
    console.error("getProfile error:", error);
    res.status(500).json({ message: "Server error" });
  }
};

exports.getUserProfileById = async (req, res) => {
  try {
    const profileUserId = req.params.id;
    const viewerId = req.user.id || req.user._id;

    if (!profileUserId) return res.status(400).json({ message: "No user ID provided" });

    const profileUser = await UserModel.findById(profileUserId)
      .select("IsPrivate username firstName lastName profilePicture _id BannerPicture followers following bio");

    if (!profileUser) return res.status(404).json({ message: "User not found" });

    const isOwnProfile = profileUser._id.toString() === viewerId.toString();
    const isFollowing = profileUser.followers.some(f => f.toString() === viewerId.toString());
    
    let followStatus = isFollowing ? "FOLLOWING" : "FOLLOW";

    const pendingRequest = await FollowRequest.findOne({
      from: viewerId,
      to: profileUserId,
      status: "pending"
    });

    if (pendingRequest) followStatus = "REQUESTED";

    const posts = await PostModel.find({ Posted_by: profileUserId, IsDeleted: false }).sort({ Date: -1 });

    if (!profileUser.IsPrivate || isFollowing || isOwnProfile) {
      return res.json({
        _id: profileUser._id,
        id: profileUser._id,
        username: profileUser.username,
        profilePicture: profileUser.profilePicture,
        BannerPicture: profileUser.BannerPicture,
        followers: profileUser.followers ? profileUser.followers.length : 0,
        followings: profileUser.following ? profileUser.following.length : 0,
        bio: profileUser.bio,
        posts: posts,
        isFollowing: isFollowing,
        followStatus: followStatus,
        IsPrivate: profileUser.IsPrivate
      });
    }

    // Private account not followed
    return res.json({
      _id: profileUser._id,
      id: profileUser._id,
      username: profileUser.username,
      profilePicture: profileUser.profilePicture,
      BannerPicture: profileUser.BannerPicture,
      followers: profileUser.followers ? profileUser.followers.length : 0,
      followings: profileUser.following ? profileUser.following.length : 0,
      bio: profileUser.bio,
      posts: [],
      postsCount: posts.length,
      isFollowing: false,
      followStatus: followStatus,
      IsPrivate: true,
      message: "This account is private"
    });

  } catch (err) {
    console.error("getUserProfileById error:", err);
    res.status(500).json({ message: "Server error" });
  }
};
