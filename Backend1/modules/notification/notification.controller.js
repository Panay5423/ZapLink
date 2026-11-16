const FollowRequest = require('../follow/follow.model');
const NotificationModel = require('./notification.model');

exports.GetNotification = async (req, res) => {
    try {
        const userid = req.user ? (req.user.id || req.user._id) : null;
        if (!userid) return res.status(401).json({ message: "Unauthorized" });

        // Fetch pending follow requests for the current user
        const pendingRequest = await FollowRequest.find({
            to: userid,
            status: "pending"
        }).populate("from", "username profilePicture firstName lastName");

        // Fetch activity notifications (latest 20)
        const activityNotifications = await NotificationModel.find({
            recipient: userid
        })
        .populate("sender", "username profilePicture firstName lastName")
        .sort({ createdAt: -1 })
        .limit(20);

        res.json({
            count: pendingRequest.length + activityNotifications.length,
            Notification: pendingRequest,
            ActivityNotifications: activityNotifications
        });
    } catch (err) {
        console.error("GetNotification error:", err);
        res.status(500).json({ message: "Server error" });
    }
};
