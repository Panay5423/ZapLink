const { Server } = require("socket.io");
let io;
const OnlineUser = new Map();

function setupSocket(server) {
    io = new Server(server, {
        cors: { origin: "*" }
    });

    io.on("connection", (socket) => {
        console.log("Socket connected:", socket.id);

        socket.on("INIT", (data) => {
            if (data && data.userId) {
                const uid = String(data.userId);
                OnlineUser.set(uid, socket.id);
                console.log("User mapped to socket:", uid, "->", socket.id);
                
                // Broadcast that this user came online to everyone
                io.emit("user_online", { userId: uid });
            }
            socket.emit("reply", "Message received");
        });

        socket.on("get_online_users", () => {
            socket.emit("online_users_list", Array.from(OnlineUser.keys()));
        });

        // Typing Indicators
        socket.on("typing", (data) => {
            if (data && data.receiverId) {
                const receiverSocketId = OnlineUser.get(String(data.receiverId));
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit("typing", { senderId: String(data.senderId) });
                }
            }
        });

        socket.on("stop_typing", (data) => {
            if (data && data.receiverId) {
                const receiverSocketId = OnlineUser.get(String(data.receiverId));
                if (receiverSocketId) {
                    io.to(receiverSocketId).emit("stop_typing", { senderId: String(data.senderId) });
                }
            }
        });

        socket.on("disconnect", () => {
            console.log("Client disconnected:", socket.id);
            for (let [userId, sockId] of OnlineUser.entries()) {
                if (sockId === socket.id) {
                    OnlineUser.delete(userId);
                    io.emit("user_offline", { userId });
                    console.log("Mapping removed for user:", userId);
                }
            }
        });
    });
}

function GetIo() {
    if (!io) throw new Error("Socket.IO not initialized");
    return io;
}

module.exports = {
    setupSocket,
    GetIo,
    OnlineUser
};
