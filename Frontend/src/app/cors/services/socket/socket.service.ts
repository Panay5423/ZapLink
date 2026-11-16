import { Injectable } from "@angular/core";
import { io, Socket } from "socket.io-client";
import { environment } from "../../../../environments/environment";
import { NotificationService } from "../social/Notification-services/notification.service";

@Injectable({ providedIn: 'root' })
export class SocketService {
    private baseUrl = environment.BaseAPiURL;
    private socket!: Socket;

    constructor(private notificationService: NotificationService) { }

    SocketConnetion(userId: string) {
        if (!userId) return;

        let socketUrl = this.baseUrl;
        if (socketUrl.endsWith('/api/')) socketUrl = socketUrl.replace('/api/', '');
        else if (socketUrl.endsWith('/api')) socketUrl = socketUrl.replace('/api', '');
        else if (socketUrl.endsWith('/')) socketUrl = socketUrl.slice(0, -1);

        console.log("Socket connection for user:", userId, "at host:", socketUrl);

        if (this.socket && this.socket.connected) {
            this.socket.emit("INIT", { userId: String(userId) });
            return;
        }

        this.socket = io(socketUrl);

        this.socket.on('connect', () => {
            console.log('Connected to WebSocket:', this.socket.id);
            this.socket.emit("INIT", { userId: String(userId) });
        });

        this.socket.on("Notification", (data: any) => {
            console.log("Notification received:", data);
            if (data && data.message) {
                this.notificationService.show(data.message, data.from, 'info');
            }
        });
    }

    getSocket(): Socket {
        return this.socket;
    }
}
