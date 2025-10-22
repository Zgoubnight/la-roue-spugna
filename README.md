# La Roue SPUGNA 🎁🎄

La Roue SPUGNA is a festive web application designed to simplify and add a touch of magic to a family's Christmas gift exchange. It provides a playful, interactive experience for assigning gift recipients randomly while adhering to specific rules to ensure fairness and fun for everyone.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Zgoubnight/la-roue-spugna)

## Description

This application allows a large family to automate their "Secret Santa" style gift exchange. The core feature is an animated spinning wheel that randomly assigns up to three gift recipients to each buyer. The logic, running on Cloudflare Workers, enforces specific exclusion rules: a person cannot be assigned to buy a gift for themselves, their partner, or their own children. A fairness algorithm works in the background to ensure gifts are distributed as evenly as possible among all family members. The entire experience is wrapped in a delightful, kid-friendly Christmas theme.

## ✨ Key Features

-   **Random Recipient Assignment**: Each buyer gets up to three randomly assigned people to buy gifts for.
-   **Custom Exclusion Rules**: Prevents buyers from drawing themselves, their partners, or their own children.
-   **Fairness Algorithm**: Ensures an equitable distribution of gifts across all recipients.
-   **Interactive Spinning Wheel**: A fun, animated wheel for a delightful user experience.
-   **Individual & Group Results**: View results for a single person or see all assignments at once.
-   **State Persistence**: The draw state is saved, allowing the process to be paused and resumed.
-   **Global Reset**: A simple one-click option (with confirmation) to start the entire draw over.
-   **Festive UI/UX**: A playful Christmas theme with bright colors, animations, and confetti.

## 🚀 Technology Stack

-   **Frontend**: React, Vite, TypeScript, Tailwind CSS
-   **UI Components**: shadcn/ui
-   **State Management**: Zustand
-   **Animations**: Framer Motion, react-confetti
-   **Icons**: Lucide React
-   **Backend**: Cloudflare Workers, Hono
-   **Storage**: Cloudflare Durable Objects
-   **Deployment**: Cloudflare Pages

## 🏁 Getting Started

Follow these instructions to get a copy of the project up and running on your local machine for development and testing purposes.

### Prerequisites

-   [Node.js](https://nodejs.org/) (v18 or later)
-   [Bun](https://bun.sh/) package manager
-   [Git](https://git-scm.com/)

### Installation

1.  **Clone the repository:**
    ```sh
    git clone <repository-url>
    cd la-roue-spugna
    ```

2.  **Install dependencies:**
    This project uses Bun for package management.
    ```sh
    bun install
    ```

3.  **Run the development server:**
    This command starts the Vite frontend server and the local Wrangler server for the Cloudflare Worker.
    ```sh
    bun run dev
    ```

The application should now be running locally, typically at `http://localhost:3000`.

## 🔧 Configuration

The family structure, including members, couples, and exclusion rules, is statically defined in a single file. To customize it for your own family, modify the contents of:

`src/lib/family.ts`

## 🛠️ Development

The development server supports hot-reloading for both the frontend (Vite) and the backend (Wrangler). Any changes made to files in the `src` or `worker` directories will be automatically reflected.

-   **Frontend Code**: Located in the `src` directory. The main application logic is in `src/pages/HomePage.tsx`.
-   **Backend Code**: Located in the `worker` directory. API routes are defined in `worker/user-routes.ts` and the core logic resides in the Durable Object defined in `worker/entities.ts`.
-   **Shared Types**: Types shared between the frontend and backend are in `shared/types.ts`.

## 部署 (Deployment)

This project is designed for seamless deployment to the Cloudflare ecosystem.

### Steps

1.  **Login to Wrangler:**
    Ensure you have the Wrangler CLI installed and are logged into your Cloudflare account.
    ```sh
    bunx wrangler login
    ```

2.  **Deploy the application:**
    Run the deploy script. This will build the Vite frontend and deploy both the static assets (to Cloudflare Pages) and the Worker.
    ```sh
    bun run deploy
    ```

Alternatively, you can deploy directly from your GitHub repository using the button below.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Zgoubnight/la-roue-spugna)

## 📄 License

This project is licensed under the MIT License.