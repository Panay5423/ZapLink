import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, Router } from '@angular/router';
import { SidebarComponent } from '../../shared/components/sidebar/sidebar.component';
import { TopbarComponent } from '../../shared/components/topbar/topbar.component';
import { CreatePostComponent } from '../../shared/components/create-post/create-post.component';
import { ChatboxComponent } from '../../shared/components/chatbox/chatbox.component';
import { SocketService } from '../../cors/services/socket/socket.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, SidebarComponent, TopbarComponent, CreatePostComponent, ChatboxComponent],
  templateUrl: './main-layout.component.html',
  styleUrl: './main-layout.component.css'
})
export class MainLayoutComponent implements OnInit {
  isCollapsed = false;
  loggedInUserId: string = '';
  showCreatePostModal = false;
  showChatbox = false;

  toggleCreatePostModal() {
    this.showCreatePostModal = !this.showCreatePostModal;
  }

  toggleChatbox() {
    this.showChatbox = !this.showChatbox;
  }

  constructor(
    private router: Router, 
    private socketService: SocketService
  ) { }

  ngOnInit() {
    const token = localStorage.getItem('token') || localStorage.getItem('zaplink_token');
    const userStr = localStorage.getItem('user');

    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        this.loggedInUserId = user.id || user._id || '';
      } catch (e: any) { }
    }

    if (!token) {
      this.router.navigate(['/auth/login']);
      return;
    }

    if (this.loggedInUserId) {
      this.socketService.SocketConnetion(this.loggedInUserId);
    }
  }

  toggleSidebar() {
    this.isCollapsed = !this.isCollapsed;
  }
}
