import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../cors/services/auth/auth.service';
import { SearchService } from '../../cors/services/search/search.service';
import { SocialService } from '../../cors/services/social/social.service';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css']
})
export class ProfileComponent implements OnInit {
  profileData: any = null;
  isLoading = true;
  isOwnProfile = false;
  isEditing = false;
  targetUserId: string = '';
  
  editBio: string = '';
  selectedAvatar: File | null = null;
  selectedBanner: File | null = null;

  constructor(
    private route: ActivatedRoute,
    private authService: AuthService,
    private searchService: SearchService,
    private socialService: SocialService
  ) {}

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      const currentUserId = currentUser.id || currentUser._id;

      if (id && id !== 'me' && id !== currentUserId) {
        this.isOwnProfile = false;
        this.targetUserId = id;
        this.loadOtherProfile(id);
      } else {
        this.isOwnProfile = true;
        this.targetUserId = currentUserId || '';
        this.loadOwnProfile();
      }
    });
  }

  loadOwnProfile() {
    this.isLoading = true;
    this.authService.getUser().subscribe({
      next: (res) => {
        this.profileData = res.user;
        this.editBio = this.profileData.bio || '';
        this.isLoading = false;
      },
      error: (err) => {
        console.error("Error loading profile:", err);
        this.isLoading = false;
      }
    });
  }

  loadOtherProfile(id: string) {
    this.isLoading = true;
    this.searchService.GetUserprofile(id).subscribe({
      next: (res) => {
        this.profileData = res.user || res; 
        this.isLoading = false;
      },
      error: (err) => {
        console.error("Error loading user profile:", err);
        this.isLoading = false;
      }
    });
  }

  followUser() {
    if (!this.targetUserId) return;
    this.socialService.follow(this.targetUserId).subscribe({
      next: (res: any) => {
        if (res.followStatus === 'REQUESTED') {
          this.profileData.followStatus = 'REQUESTED';
          this.profileData.isFollowing = false;
        } else {
          this.profileData.isFollowing = true;
          this.profileData.followStatus = 'FOLLOWING';
          this.profileData.followers = (this.profileData.followers || 0) + 1;
        }
      },
      error: (err) => console.error("Error following user:", err)
    });
  }

  unfollowUser() {
    if (!this.targetUserId) return;
    this.socialService.unfollow(this.targetUserId).subscribe({
      next: () => {
        this.profileData.isFollowing = false;
        this.profileData.followStatus = 'FOLLOW';
        this.profileData.followers = Math.max(0, (this.profileData.followers || 1) - 1);
      },
      error: (err) => console.error("Error unfollowing user:", err)
    });
  }

  toggleEdit() {
    this.isEditing = !this.isEditing;
    if (!this.isEditing) {
      this.selectedAvatar = null;
      this.selectedBanner = null;
    }
  }

  onAvatarSelect(event: any) {
    if (event.target.files.length > 0) {
      this.selectedAvatar = event.target.files[0];
    }
  }

  onBannerSelect(event: any) {
    if (event.target.files.length > 0) {
      this.selectedBanner = event.target.files[0];
    }
  }

  saveProfile() {
    const formData = new FormData();
    formData.append('bio', this.editBio);
    if (this.selectedAvatar) formData.append('profilePicture', this.selectedAvatar);
    if (this.selectedBanner) formData.append('banner', this.selectedBanner);

    this.authService.updateProfile(formData).subscribe({
      next: (res) => {
        this.isEditing = false;
        this.loadOwnProfile();
      },
      error: (err) => {
        console.error("Error updating profile", err);
        alert("Failed to update profile");
      }
    });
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

  getBannerUrl(pic: string): string {
    if (!pic) return 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?auto=format&fit=crop&q=80&w=1000';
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

  getPostImageUrl(path: string): string {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    let hostUrl = environment.BaseAPiURL;
    if (hostUrl.endsWith('/api/')) hostUrl = hostUrl.replace('/api/', '');
    else if (hostUrl.endsWith('/api')) hostUrl = hostUrl.replace('/api', '');
    else if (hostUrl.endsWith('/')) hostUrl = hostUrl.slice(0, -1);

    return `${hostUrl}${path.startsWith('/') ? '' : '/'}${path}`;
  }
}
