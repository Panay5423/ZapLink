const StoryModel = require('./story.model');
const UserModel = require('../user/user.model');

exports.addStory = async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "Image is required for story" });
        }

        const userId = req.user ? (req.user.id || req.user._id) : null;
        if (!userId) return res.status(401).json({ message: "Unauthorized" });

        const newStory = new StoryModel({
            user: userId,
            mediaPath: `/uploads/${req.file.filename}`
        });

        await newStory.save();
        res.status(200).json({ message: "Story uploaded successfully", story: newStory });
    } catch (error) {
        console.error("Add Story Error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};

exports.getStoriesFeed = async (req, res) => {
    try {
        const userId = req.user ? (req.user.id || req.user._id) : null;
        if (!userId) return res.status(401).json({ message: "Unauthorized" });

        const currentUser = await UserModel.findById(userId);
        if (!currentUser) return res.status(404).json({ message: "User not found" });

        const targetUsers = [...(currentUser.following || []), currentUser._id];

        const stories = await StoryModel.find({ user: { $in: targetUsers } })
            .populate('user', 'username profilePicture firstName lastName')
            .sort({ createdAt: 1 });

        // Group stories by user
        const groupedStories = {};
        stories.forEach(story => {
            if (!story.user) return;
            const uId = story.user._id.toString();
            if (!groupedStories[uId]) {
                groupedStories[uId] = {
                    user: story.user,
                    stories: []
                };
            }
            groupedStories[uId].stories.push({
                _id: story._id,
                mediaPath: story.mediaPath,
                createdAt: story.createdAt
            });
        });

        const result = Object.values(groupedStories);

        // Current user stories first
        const myUidStr = userId.toString();
        result.sort((a, b) => {
            if (a.user._id.toString() === myUidStr) return -1;
            if (b.user._id.toString() === myUidStr) return 1;
            return 0;
        });

        res.status(200).json(result);
    } catch (error) {
        console.error("Get Stories Error:", error);
        res.status(500).json({ message: "Internal server error" });
    }
};
