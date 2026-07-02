# React Frontend & Stitch Design: Simple Explanation

This guide explains how the RentTech single-page application is structured, how it handles state, and how it maps components using simple English.

---

## 1. Single Page Application (SPA) Architecture
Traditional websites load a brand-new HTML page from the server every time you click a link. This causes a slow "white screen flash" during navigation.

RentTech uses React to build a **Single Page Application (SPA)**:
*   The browser downloads only *one* index.html file.
*   When a user clicks a link, **React Router** dynamically swaps out page components (like Dashboard, Catalog, or Checkout) instantly without reloading the page.
*   Data is fetched asynchronously in the background using **Axios** (a library for HTTP calls) to update components.

---

## 2. Component Layout & Stitch Design
We designed the user interface following Google's **Stitch design system** guidelines:

```
App.jsx (Main Shell with global router routes)
├── Navbar.jsx (Header brand logo, navigation links, notifications bell counter)
├── Sidebar.jsx (Dashboard controls, role switchers)
└── Page Views/
    ├── Catalog.jsx (Available gear lists, search filters)
    ├── Checkout.jsx (Escrow breakdowns, payment simulations)
    ├── MyBookings.jsx (Rent card widgets, review stars triggers)
    └── AdminDashboard.jsx (Admin queue approvals, announcement forms)
```

### Aesthetic Standards Applied
*   **Color Palette**: Minimalist clean white backgrounds paired with royal blue primary buttons and soft slate gray borders.
*   **Typography**: Using modern geometric fonts with proper hierarchy scale (h1 headers down to caption texts).
*   **Borders & Shadows**: `rounded-xl` (12px) corners and soft blurs to give cards a premium floating dashboard look.

---

## 3. How the Frontend Connects to the Backend

1.  **Axios Interceptor**: When a user logs in, we save their JWT token in `localStorage`. We configure Axios to automatically attach this token to the `Authorization` header of *every* outgoing API request.
2.  **State Management (`useState`)**: React pages store data in local states. When the backend returns new data, we update the state, and React automatically rerenders the specific elements on the screen.
3.  **Loading & Empty States**: Every listing and queue features a loading skeleton spinner and friendly placeholder panels (e.g. "No gear listed in this city yet!") so the UI never feels broken or empty.
