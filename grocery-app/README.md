# FreshBasket - Grocery App (React)

This is a React.js grocery application converted from Next.js. The app features a modern UI with product listings, categories, and shopping functionality.

## Features

- **Modern UI**: Built with Tailwind CSS and Radix UI components
- **Product Display**: Grid layout showing products with images, prices, and ratings
- **Category Navigation**: Interactive category icons for easy browsing
- **Responsive Design**: Mobile-first approach with responsive layouts
- **Shopping Cart**: Add to cart functionality with wishlist support
- **Promotional Banners**: Rotating banner carousel for promotions

## Tech Stack

- **React 18** - Frontend framework
- **TypeScript** - Type safety
- **Vite** - Build tool and development server
- **Tailwind CSS** - Styling framework
- **Radix UI** - Accessible component primitives
- **Lucide React** - Icon library

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```

### Development

Start the development server:
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### Building for Production

Build the application:
```bash
npm run build
```

The built files will be in the `dist` directory.

### Preview Production Build

Preview the production build locally:
```bash
npm run preview
```

## Project Structure

```
src/
├── components/          # React components
│   ├── ui/             # Reusable UI components
│   ├── header.tsx      # Main header component
│   ├── footer.tsx      # Footer component
│   ├── product-section.tsx  # Product grid component
│   └── ...
├── hooks/              # Custom React hooks
├── lib/                # Utility functions
├── App.tsx             # Main App component
├── main.tsx            # Application entry point
└── index.css           # Global styles
```

## Conversion Notes

This project was converted from Next.js to React.js with the following changes:

1. **Removed Next.js dependencies**: Removed `next`, `next-themes`, and `@vercel/analytics`
2. **Added Vite**: Replaced Next.js build system with Vite
3. **Updated configuration**: Modified `tsconfig.json` and added `vite.config.ts`
4. **Removed Next.js specific code**: Removed `"use client"` directives and Next.js imports
5. **Updated path mapping**: Changed from Next.js to Vite path resolution
6. **Simplified theme provider**: Replaced `next-themes` with a simple React component

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## License

This project is private and proprietary.
