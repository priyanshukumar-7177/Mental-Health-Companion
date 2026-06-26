# MindfulChat Frontend

A calm, premium React UI for the MindfulChat mental health companion backend.

## Tech Stack

- React 18 (functional components + hooks)
- React Router v6
- Axios (with token refresh interceptor)
- Raw CSS (zero Tailwind / Bootstrap)
- Plus Jakarta Sans + DM Serif Display (Google Fonts)

## Design System

| Token | Value | Purpose |
|---|---|---|
| `--bg-base` | `#0F1624` | App background |
| `--bg-sidebar` | `#1A2438` | Sidebar & header surface |
| `--bg-card` | `#243147` | Cards, inputs, session items |
| `--accent-primary` | `#7B8CDE` | Periwinkle — primary interactive |
| `--accent-highlight` | `#A8B8FF` | Hover & selected states |
| `--accent-sage` | `#C8D6B8` | AI message warmth |
| `--accent-sand` | `#E8D5C4` | User message warmth |
| `--accent-danger` | `#E08080` | Crisis / error states |

**Signature element:** Breathing pulse rings around AI presence indicators — a 4-second CSS animation that expands and contracts mimicking a breath cycle. This creates a sense of calm alive presence.

**Design risk taken:** Message cards have no chat-bubble tails. Messages are full-width journal-entry style cards that feel more reflective than transactional.

## Project Structure

```
src/
  context/
    AuthContext.jsx    # User auth state + axios instance with token refresh
    ChatContext.jsx    # Sessions, messages, send/receive state
  components/
    Sidebar.jsx        # Desktop sidebar + mobile off-canvas drawer
    Sidebar.css
    MessageBubble.jsx  # AI & user message cards + typing indicator
    MessageBubble.css
    MessageInput.jsx   # Expanding textarea + mood tag picker + send
    MessageInput.css
    ProtectedRoute.jsx # Auth guard for /chat
  pages/
    AuthPage.jsx       # Login / Register with breathing orb logo
    AuthPage.css
    ChatPage.jsx       # Main layout: header + messages + input
    ChatPage.css
  styles/
    globals.css        # Design tokens, reset, animations
  App.jsx              # Router + context providers
  index.js             # React root
public/
  index.html           # Google Fonts loaded here
```

## API Integration

All requests go to `/api/*` (proxied to Express on port 5000 via package.json `"proxy"` field).

| What | Endpoint | Auth |
|---|---|---|
| Register | POST `/api/auth/register` | No |
| Login | POST `/api/auth/login` | No |
| Refresh token | POST `/api/auth/refresh` | No |
| Send message | POST `/api/chat` | Bearer token |
| List sessions | GET `/api/chat/sessions` | Bearer token |
| Session messages | GET `/api/chat/sessions/:id/messages` | Bearer token |
| Log mood | POST `/api/mood` | Bearer token |

Tokens are stored in `localStorage`. The axios interceptor automatically refreshes the `accessToken` on 401 errors using the stored `refreshToken`.

## Setup & Run

```bash
# Install dependencies
npm install

# Start development server (proxies /api → localhost:5000)
npm start
```

Make sure the Express backend is running on port 5000 before starting the frontend.

## Accessibility

- Full keyboard navigation with visible focus rings
- `aria-live` on message container for screen reader announcements
- `aria-label` on all icon buttons
- `role="tab"` on auth switcher tabs
- Min touch target 44×44px on all interactive elements
- `prefers-reduced-motion` respected (animations disabled)
- Crisis line `tel:988` link always visible

## Mobile Behavior

- Sidebar becomes an off-canvas drawer triggered by hamburger menu
- Semi-transparent backdrop closes drawer on tap
- `font-size: 16px` on textarea prevents iOS auto-zoom
- Message bubbles expand to 87% width on mobile
- Mood popover goes full-width on mobile
