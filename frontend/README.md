# Unbiased AI Dashboard Frontend

A modern, high-performance dashboard for AI bias analysis and mitigation. Built with **Next.js 15**, **React 19**, and **Tailwind CSS**.

## 🚀 Key Features

- **Authenticated Dashboard**: Secure user portal integrated with Firebase Auth.
- **Dynamic Profile System**: Real-time user profile hydration from backend Firestore/Auth.
- **Modular Upload System**: Support for uploading ML models and datasets to secure GCS subfolders.
- **Bias Analysis UI**: Interactive forms for selecting task domains and protected attributes.
- **Responsive Settings**: Dynamic profile management and notification preferences.
- **Premium UI/UX**: Dark-themed glassmorphic design using Framer Motion for smooth transitions.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15+](https://nextjs.org/) (App Router)
- **Library**: [React 19](https://react.dev/)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Animations**: [Framer Motion](https://www.framer.com/motion/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Auth**: [Firebase Authentication](https://firebase.google.com/docs/auth)
- **Forms**: React Hook Form + Zod

## ⚙️ Environment Variables

Create a `.env` file in the root directory:

```env
# Firebase Configuration (Client-side)
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_auth_domain
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_storage_bucket
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID=your_measurement_id
NEXT_PUBLIC_FIREBASE_DATABASE_URL=your_database_url

# Backend Connection
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000

# Firebase REST API (for custom login flows)
NEXT_PUBLIC_FIREBASE_WEB_API_KEY=your_web_api_key
```

> [!IMPORTANT]
> All client-side environment variables must be prefixed with `NEXT_PUBLIC_` to be accessible in the browser.

## 🏁 Getting Started

### 1. Install Dependencies

```bash
npm install
```

### 2. Run Development Server

```bash
npm run dev -- -p 3001
```

Open [http://localhost:3001](http://localhost:3001) in your browser.

## 📁 Project Structure

- `app/`: Next.js App Router pages and layouts.
- `components/`: Reusable UI components (Glass cards, Inputs, Navbar).
- `context/`: React context providers (AuthContext).
- `lib/`: Utility functions and API clients.
- `styles/`: Global CSS and Tailwind configurations.

## 📄 License

MIT
