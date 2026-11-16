const { GetIo, OnlineUser } = require('./socket');

function SendNotification(targetUserId, message, currentUserId) {
    try {
        const io = GetIo();
        const targetKey = targetUserId ? targetUserId.toString() : '';
        const socketId = OnlineUser.get(targetKey);
        console.log("Socket target:", targetKey, "socketId:", socketId);
        
        if (!socketId) {
            console.log("User is offline:", targetKey);
            return;
        }

        console.log("User is online, emitting notification");
        io.to(socketId).emit("Notification", {
            message: message,
            from: currentUserId ? currentUserId.toString() : ''
        });
        console.log("Notification sent successfully");
    } catch (err) {
        console.error("SendNotification error:", err.message);
    }
}

module.exports = SendNotification;
