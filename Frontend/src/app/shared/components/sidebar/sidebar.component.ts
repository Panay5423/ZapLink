import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
  @Input() collapsed = false;
  @Output() toggleCollapse = new EventEmitter<void>();
  @Output() openCreatePost = new EventEmitter<void>();
  @Output() openChat = new EventEmitter<void>();
  
  user: any;
  username: string = "";
  UID: string = "";
  isLoggingOut: boolean = false;

  constructor(private router: Router) { }

  ngOnInit() {
    this.user = JSON.parse(localStorage.getItem('user') || '{}');
    this.username = this.user.username || '';
    this.UID = this.user.id || this.user._id || '';
  }

  logOut() {
    this.isLoggingOut = true;
    setTimeout(() => {
      localStorage.removeItem('token');
      localStorage.removeItem('zaplink_token');
      localStorage.removeItem('user');
      this.router.navigate(['/auth/login']);
      this.isLoggingOut = false;
    }, 1200);
  }

  toggle() {
    this.collapsed = !this.collapsed;
    this.toggleCollapse.emit();
  }

  onOpenCreatePost() {
    this.openCreatePost.emit();
  }

  onOpenChat() {
    this.openChat.emit();
  }

  getProfileUrl(user: any): string {
    if (!user) return 'https://ui-avatars.com/api/?name=User&background=random';
    const pic = user.profilePicture || user.avatar;
    if (pic) {
      if (pic.startsWith('http')) return pic;
      let hostUrl = environment.BaseAPiURL;
      if (hostUrl.endsWith('/api/')) hostUrl = hostUrl.replace('/api/', '');
      else if (hostUrl.endsWith('/api')) hostUrl = hostUrl.replace('/api', '');
      else if (hostUrl.endsWith('/')) hostUrl = hostUrl.slice(0, -1);

      let path = pic;
      if (!path.includes('uploads/')) {
        path = path.startsWith('/') ? `uploads${path}` : `uploads/${path}`;
      }
      path = path.startsWith('/') ? path : `/${path}`;
      return `${hostUrl}${path}`;
    }
    return `https://ui-avatars.com/api/?name=${user.username || 'User'}&background=random`;
  }
}
