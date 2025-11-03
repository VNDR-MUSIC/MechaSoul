# MechaSoul: HyperForge Protocol

Welcome to MechaSoul: HyperForge Protocol, an immersive game experience centered around creating, customizing, battling, and trading unique Mecha Soul Bots. This project leverages AI for Mecha design and demonstrates the power of digital ownership through a fully-featured in-game economy, all set within a futuristic, GITS-inspired cyberpunk universe.

This project is built with Next.js, Firebase, and Genkit.

## Tech Stack

- **Framework**: [Next.js](https://nextjs.org/) (React)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) with [shadcn/ui](https://ui.shadcn.com/) components
- **AI/Generative**: [Genkit](https://firebase.google.com/docs/genkit)
- **Backend & Database**: [Firebase](https://firebase.google.com/) (Authentication, Firestore, Storage)
- **Payments**: [Stripe](https://stripe.com/) for VSD Lite purchases

## Getting Started

To get the project running locally, follow these steps:

### 1. Install Dependencies

First, install the necessary packages using your preferred package manager:

```bash
npm install
# or
yarn install
# or
pnpm install
```

### 2. Set Up Environment Variables

The application requires several environment variables to connect to external services like Firebase, Genkit (Google AI), and Stripe.

Create a `.env` file in the root of the project by copying the example:

```bash
cp .env.example .env
```

Now, open the `.env` file and replace the placeholder values with your actual credentials. You can get these from the respective service dashboards.

### 3. Run the Development Server

Once the dependencies are installed and your environment variables are set, you can start the development server:

```bash
npm run dev
```

This will start the Next.js application, typically on `http://localhost:9002`.

### 4. Run Firebase Emulators (Optional)

For local development, it is highly recommended to use the Firebase Emulator Suite to avoid interacting with your production data.

Make sure you have the Firebase CLI installed and you are logged in (`firebase login`). Then, start the emulators:

```bash
firebase emulators:start
```

The application is configured to automatically connect to the emulators if they are running.

## Available Scripts

- `npm run dev`: Starts the Next.js development server with Turbopack.
- `npm run build`: Creates a production-ready build of the application.
- `npm run start`: Starts the production server.
- `npm run lint`: Runs ESLint to check for code quality issues.
- `npm run test`: Runs Jest tests.
# MechaSoul
