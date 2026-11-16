const UserModel = require('../user/user.model');

exports.searchUsers = async (req, res) => {
    try {
        const query = req.query.query;
        const currentUserId = req.user ? (req.user.id || req.user._id) : null;

        if (!query || query.trim() === '') {
            return res.status(400).json({ message: "No query provided" });
        }
        
        const filter = {
            username: { $regex: query.trim(), $options: "i" }
        };

        if (currentUserId) {
            filter._id = { $ne: currentUserId };
        }

        const result = await UserModel.find(filter)
            .select("username firstName lastName profilePicture _id")
            .limit(20);

        res.json(result);
    } catch (err) {
        console.error("Search error:", err);
        res.status(500).json({ message: "Server error", error: err.message });
    }
};
