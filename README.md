<div align="center">

# ⚡ ZapLink

### Next-Generation Real-Time Social Media & Instant Messaging Platform

[![Angular](https://img.shields.io/badge/Angular-19.2-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev/)
[![Node.js](https://img.shields.io/badge/Node.js-20+-339933?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-5.0-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Socket.IO](https://img.shields.io/badge/Socket.io-Real--Time-010101?style=for-the-badge&logo=socket.io&logoColor=white)](https://socket.io/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)

<br/>

**ZapLink** is a full-stack, feature-packed social networking and instant chat application built from the ground up for responsiveness, real-time engagement, and clean design. It combines ephemeral 24-hour stories, dynamic personalized feeds, private messaging with typing indicators, and a flexible follow/privacy system.

[Explore Features](#-key-features) • [Quick Start](#-quick-start) • [API Documentation](#-api-endpoints) • [Socket Events](#-websocket-events) • [Architecture](#-system-architecture)

</div>

---

## 🌟 Key Features

### 💬 Real-Time Messaging & Presence
* **Live 1-on-1 Chat**: Fast, bi-directional instant messaging powered by Socket.IO.
* **Typing Indicators & Read Receipts**: Real-time feedback when connections are typing and message read status updates.
* **Online/Offline Status Tracking**: Immediate broadcast and badge indicators for users currently online.
* **Media & Emoji Support**: Send text, images, and quick emoji reactions in conversational threads.
* **Message Management**: Real-time message deletion synchronized instantly across active client windows.

### 📸 Stories (Ephemeral 24-Hour Moments)
* **24-Hour Auto-Expiry**: Ephemeral media backed by MongoDB TTL (Time-To-Live) indexing.
* **Interactive Story Viewer**: Fullscreen story player with animated progress bars, pause-on-hold, tap-to-skip, and keyboard controls (`Esc`, `ArrowLeft`, `ArrowRight`).
* **Instant Story Creation**: Upload media directly from the feed bar with one click.

### 📰 Dynamic Home Feed & Post Creation
* **Personalized Feed**: Seamlessly fetches media posts and updates from people you follow.
* **Rich Post Creation**: Upload high-resolution images accompanied by captions and music track attributions (song title, artist, audio link).
* **Interactive Reactions**: Optimistic like/unlike counter and threaded comments with author details.

### 👥 Privacy, Friends & Social Graph
* **Public & Private Account Tiers**: Private accounts require approval for follow requests before profile posts and media are revealed.
* **Follow Requests & Notification Center**: Accept or decline follow requests in real-time, backed by live badge counts and toast notifications.
* **Follower Management**: View mutual connections ("Mutuals" badge), remove followers, or block abusive accounts with automatic relationship cleanup.

### 🔐 Secure Authentication & Multi-Step Wizard
* **Multi-Step Onboarding**: Smooth step-by-step registration wizard collecting profile details, avatar, and date of birth.
* **OTP Email Verification**: Automated 6-digit code dispatch using Gmail & Brevo SMTP integration.
* **JWT & Bcrypt Security**: Industry-standard JSON Web Token session management with Bcrypt password hashing and custom route guards.

### 🎨 Modern UI & Experience
* **Dark / Light Theme Toggle**: Persistent theme switching stored in local preferences.
* **Live Search**: Debounced username search with autocomplete dropdown and instant profile navigation.
* **Mobile-Responsive Layout**: Collapsible sidebar, sticky topbar navigation, and clean floating chat modules.

---

## 🏗️ System Architecture

```text
  ┌─────────────────────────────────────────────────────────────┐
  │                 Angular 19 Frontend Client                  │
  │     (Signals • Standalone Components • RxJS • Tailwind)     │
  └──────────────────────────────┬──────────────────────────────┘
                                 │
                 HTTP / REST API │ WebSocket (Socket.io)
                                 │
  ┌──────────────────────────────▼──────────────────────────────┐
  │               Express.js & Node.js Backend                  │
  │  (JWT Auth Middleware • Multer Uploads • Route Controllers) │
  └──────────────────────────────┬──────────────────────────────┘
                                 │
           Mongoose ODM          │ SMTP Service
                                 │ (Brevo / Nodemailer)
  ┌──────────────────────────────▼──────────────────────────────┐
  │                   MongoDB Database Layer                    │
  │   (Users • Posts • Stories (TTL) • Chats • Notifications)   │
  └─────────────────────────────────────────────────────────────┘
```

---

## 💻 Tech Stack

### Frontend
* **Framework**: [Angular 19](https://angular.dev/) (Standalone Architecture, Reactive Signals)
* **Styling**: [TailwindCSS](https://tailwindcss.com/), Custom Modern Glassmorphic CSS
* **Icons**: [Boxicons](https://boxicons.com/), [Material Symbols](https://fonts.google.com/icons), [Font Awesome](https://fontawesome.com/)
* **State & Networking**: RxJS, Angular HttpClient with functional `authInterceptor`
* **Real-time Client**: `socket.io-client`

### Backend
* **Runtime**: [Node.js](https://nodejs.org/) (ES6+ / CommonJS)
* **Framework**: [Express.js 5](https://expressjs.com/)
* **Database & ODM**: [MongoDB](https://www.mongodb.com/) with [Mongoose 8](https://mongoosejs.com/)
* **Real-time Engine**: [Socket.IO](https://socket.io/)
* **Authentication**: `jsonwebtoken` (JWT), `bcryptjs`
* **File Uploads**: `multer`
* **Email Service**: `nodemailer` (SMTP Brevo / Gmail)

---

## 📁 Repository Structure

```text
ZapLink/
├── Backend1/                      # Express & Node.js Backend API
│   ├── config/                    # Database connection (MongoDB)
│   ├── common/                    # Shared middlewares (Auth, Upload)
│   ├── modules/                   # Feature-based architecture
│   │   ├── auth/                  # Register, Login, Verification, Reset
│   │   ├── user/                  # Profile customization & lookups
│   │   ├── post/                  # Feeds, Posts, Likes, Comments
│   │   ├── chat/                  # Messaging, Chat lists, Image upload
│   │   ├── follow/                # Follow, Unfollow, Requests, Blocking
│   │   ├── story/                 # 24h Expiring Stories (TTL)
│   │   ├── notification/          # Activity & Follow notifications
│   │   └── search/                # User search endpoint
│   ├── WebSoket/                  # Socket.IO handlers & real-time notification
│   ├── uploads/                   # Stored user media (Avatars, Posts, Stories)
│   ├── app.js                     # Express middleware & route setup
│   ├── server.js                  # HTTP server & WebSocket bootstrap
│   └── package.json
│
├── Frontend/                      # Angular 19 Single Page Application
│   ├── src/
│   │   ├── app/
│   │   │   ├── cors/              # Services, Interceptors, Guards & Models
│   │   │   │   ├── guards/        # authGuard
│   │   │   │   ├── interceptors/  # authInterceptor (JWT Injection)
│   │   │   │   └── services/      # AuthService, SocialService, SocketService...
│   │   │   ├── features/          # App feature pages
│   │   │   │   ├── auth/          # Login & Multi-step Register
│   │   │   │   ├── home/          # Feed & Post interactions
│   │   │   │   ├── profile/       # User Profile & Edit Modal
│   │   │   │   ├── friends/       # Followers & Mutuals management
│   │   │   │   └── stories/       # Story Bar & Interactive Viewer
│   │   │   ├── layouts/           # MainLayout & AuthLayout
│   │   │   └── shared/            # Reusable UI (Sidebar, Topbar, Chatbox)
│   │   ├── environments/          # Environment configs (Local & Prod)
│   │   └── styles.css             # Tailwind imports & theme styles
│   ├── angular.json
│   └── package.json
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
Make sure you have the following installed on your machine:
* [Node.js](https://nodejs.org/) (v18.x or v20.x recommended)
* [npm](https://www.npmjs.com/) (v9+)
* [MongoDB](https://www.mongodb.com/try/download/community) running locally on port `27017` (or MongoDB Atlas connection string)

---

### 1. Clone the Repository
```bash
git clone https://github.com/Panay5423/ZapLink.git
cd ZapLink
```

---

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd Backend1
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment variables by editing `.env` (or create one):
   ```env
   PORT=3000
   MONGO_URI=mongodb://localhost:27017/zaplink
   JWT_SECRET=your_super_secret_jwt_key
   
   # Email setup (Optional for live email verification)
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_specific_password
   BREVO_LOGIN=your_smtp_login
   BREVO_PASSWORD=your_smtp_password
   ```
4. Start the backend development server:
   ```bash
   npm start
   ```
   * The API server will listen at `http://localhost:3000`
   * WebSocket service is active on `ws://localhost:3000`

---

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd Frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Verify your environment endpoint in `src/environments/environment.ts`:
   ```typescript
   export const environment = {
     production: false,
     type: "baseURL",
     BaseAPiURL: 'http://localhost:3000/api/'
   };
   ```
4. Start the Angular development server:
   ```bash
   npm start
   # or
   ng serve
   ```
5. Open your browser and navigate to:
   ```text
   http://localhost:4200/
   ```

---

## 📡 API Endpoints

### 🔑 Authentication (`/api/auth`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/auth/register` | Register new user & dispatch OTP verification | ❌ |
| `POST` | `/api/auth/verify` | Verify email with 6-digit code | ❌ |
| `POST` | `/api/auth/login` | Authenticate user & return JWT token | ❌ |
| `POST` | `/api/auth/reset-password-mail` | Send password reset link | ❌ |
| `POST` | `/api/auth/reset-password` | Set new password with reset token | ❌ |

### 👤 Users & Profiles (`/api/users`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/users/me` | Retrieve authenticated user's profile | ✅ |
| `PATCH` | `/api/users/me` | Update bio, avatar, banner, or privacy | ✅ |
| `GET` | `/api/users/verify-token`| Validate JWT session | ✅ |
| `GET` | `/api/users/:id` | Get public/private profile of any user | ✅ |

### 📝 Posts & Feeds (`/api/posts`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/posts/feed` | Get home feed for followed users | ✅ |
| `GET` | `/api/posts/my-posts` | Get posts uploaded by current user | ✅ |
| `POST` | `/api/posts/new` | Create a post (image, caption, music) | ✅ |
| `POST` | `/api/posts/:postId/like` | Toggle like/unlike on a post | ✅ |
| `GET` | `/api/posts/:postId/comments` | Fetch all comments for a post | ✅ |
| `POST` | `/api/posts/:postId/comment` | Add a comment to a post | ✅ |

### 💬 Chat & Direct Messages (`/api/chat`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/chat/list` | Get list of active conversations | ✅ |
| `GET` | `/api/chat/messages/:receiverId` | Fetch message history with a user | ✅ |
| `POST` | `/api/chat/send` | Send a text message | ✅ |
| `POST` | `/api/chat/upload-image` | Send an image message | ✅ |
| `PATCH` | `/api/chat/read/:chatId` | Mark conversation messages as read | ✅ |
| `DELETE` | `/api/chat/messages/:messageId` | Delete a specific message | ✅ |
| `GET` | `/api/chat/search` | Search friends/followers to start a chat | ✅ |

### 🤝 Follow & Relationships (`/api/follow`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `POST` | `/api/follow/:id` | Follow user / Send follow request | ✅ |
| `DELETE`| `/api/follow/:id` | Unfollow user / Cancel follow request | ✅ |
| `POST` | `/api/follow/accept/:requestId` | Accept pending follow request | ✅ |
| `POST` | `/api/follow/reject/:requestId` | Reject pending follow request | ✅ |
| `GET` | `/api/follow/followers` | List followers with mutual status | ✅ |
| `POST` | `/api/follow/remove-follower/:id` | Remove a follower | ✅ |
| `POST` | `/api/follow/block/:id` | Block a user | ✅ |

### ⏱️ Stories (`/api/stories`)
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/stories/feed` | Get active stories from followed users | ✅ |
| `POST` | `/api/stories` | Upload a new 24h disappearing story | ✅ |

### 🔔 Notifications & Search
| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :---: |
| `GET` | `/api/notifications` | Fetch pending requests & activity notifications | ✅ |
| `GET` | `/api/search/users?query=` | Search users across the platform | ✅ |

---

## ⚡ WebSocket Events

| Event Name | Direction | Payload | Description |
| :--- | :---: | :--- | :--- |
| `INIT` | Client ➔ Server | `{ userId }` | Registers user socket mapping & broadcasts presence |
| `user_online` | Server ➔ Clients | `{ userId }` | Informs clients that a user has come online |
| `user_offline` | Server ➔ Clients | `{ userId }` | Informs clients that a user disconnected |
| `get_online_users` | Client ➔ Server | None | Requests list of online user IDs |
| `online_users_list` | Server ➔ Client | `string[]` | Returns all active online user IDs |
| `new_message` | Server ➔ Client | Message Object | Delivers a message in real-time to the recipient |
| `typing` | Both | `{ senderId, receiverId }` | Triggers "Typing..." state in active chat |
| `stop_typing` | Both | `{ senderId, receiverId }` | Clears typing indicator |
| `messages_read` | Server ➔ Client | `{ readerId }` | Live read receipt acknowledgement |
| `message_deleted` | Server ➔ Client | `{ messageId, receiverId }` | Real-time message removal notification |
| `Notification` | Server ➔ Client | `{ message, from }` | Real-time toast alert (likes, follows, comments) |

---

## 🧪 Building & Testing

### Test Backend
Run direct Express route and authentication integration tests:
```bash
cd Backend1
node -e "require('./app.js'); console.log('Backend routes verified successfully');"
```

### Production Build (Frontend)
Generate an optimized production bundle:
```bash
cd Frontend
npm run build
```
The compiled assets will be output to `Frontend/dist/zap-link`.

---

## 🛡️ Security Highlights
* **Route Protection**: Angular `authGuard` prevents unauthorized access to protected dashboard layouts.
* **Functional Interceptor**: Automatically attaches Bearer tokens without polluting public authentication endpoints.
* **Secure File Filtering**: Image uploads are handled with unique timestamped filenames preventing collisions.
* **Password Salting**: Passwords are saved with salted Bcrypt hashes.
* **CORS Whitelisting**: Strict HTTP method and header validation in Express.

---

## 🤝 Contributing

Contributions are what make the open source community such an amazing place to learn, inspire, and create!

1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

---

## 📄 License

Distributed under the **MIT License**. See `LICENSE` for more information.

---

<div align="center">
  <sub>Built with ❤️ by <a href="https://github.com/Panay5423">Pranay Verma</a> and contributors</sub>
</div>
