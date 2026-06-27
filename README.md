# batauli
BATAULI is a premium street culture apparel platform celebrating modern streetwear aesthetics. Combining Nepalese heritage with contemporary tech-wear designs, the application offers an immersive, interactive experience:
Premium Interactive storefront: Seamlessly filters apparel collections (Hoodies, Tees, Cargos, etc.) with a custom-styled, high-contrast dark theme, rich golden highlights, elegant product cards, and detailed visual item previews.
Aesthetic Lookbook: A fluid, interactive lookbook carousel supporting responsive touch swipe, desktop "Click & Drag" dragging mechanics, and beautiful fullscreen slide presentations.
Fully Featured Cart & Checkout: A clean side-drawer shopping cart supporting size selection, dynamic pricing, and a smooth checkout validation interface.
Administrative Dashboard: A hidden administrative control panel allowing complete inventory management (creating, editing, and deleting apparel products) and order processing backed by lightweight local storage.
Robust Full-Stack Foundation: Runs on a custom-built Express server with Vite middleware, utilizing JSON Web Token (JWT) credentials, encrypted passwords, and secure RESTful endpoints for real-time inventory updates.

batauli-app/
├── .data/                       # Local directory for persistent server storage databases
├── assets/                      # Static branding and design assets
├── server/                      # Server-side modules
│   └── db.ts                    # database schema definitions, encryption, and local persistence layer
├── src/                         # React client-side application code
│   ├── assets/                  # Frontend image and styling media assets
│   │   └── images/              # High-quality catalog, product, and lookbook images
│   ├── components/              # Modular React components
│   │   ├── AdminDashboard.tsx   # Control center for inventory management and order logs
│   │   ├── AuthModal.tsx        # Login/Signup overlay for customers and administrators
│   │   └── CartDrawer.tsx       # Sliding side panel for cart items, size selection, and checkout
│   ├── App.tsx                  # Main client-side landing frame, shop layout, and interactive routing
│   ├── index.css                # Global Tailwind CSS configurations, Google Font integrations, and animations
│   ├── main.tsx                 # React entry mount point
│   └── types.ts                 # Type definitions and shared interfaces
├── .env.example                 # Template for required environment variables
├── .gitignore                   # Paths excluded from tracking (e.g., node_modules, .data)
├── index.html                   # HTML landing frame and document head setup
├── metadata.json                # Project configuration and permission definitions
├── package.json                 # Dependency list, scripts, and build commands
├── server.ts                    # Full-stack entry point launching Express, static assets serving, and API proxies
├── tsconfig.json                # TypeScript compilation guidelines
└── vite.config.ts               # Vite bundler, plugin, and server rules



## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
