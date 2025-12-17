# Cron Expression Builder & Tester

A modern, minimalistic web application built with Astro.js and React that enables users to visually build, test, and understand cron expressions.

## 🛠️ Tech Stack

- **Astro.js 5.x** - Static site generation with island architecture
- **React 19.x** - Interactive components (islands)
- **TypeScript 5.x** - Ultra-strict mode enabled
- **Tailwind CSS 4.x** - Utility-first styling
- **shadcn/ui** - Accessible React components
- **croner** - Robust cron expression parsing
- **date-fns** - Lightweight date manipulation
- **pnpm** - Fast, efficient package manager

## 📦 Installation

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build for production
pnpm build

# Preview production build
pnpm preview

# Type check
pnpm astro check
```

## 🏗️ Project Structure

```
cron-expression-builder/
├── src/
│   ├── components/
│   │   ├── builder/         # Cron builder components
│   │   ├── display/         # Expression display components
│   │   ├── tester/          # Expression testing components
│   │   ├── history/         # History & saved expressions
│   │   ├── layout/          # Layout components
│   │   └── ui/              # shadcn/ui components
│   ├── lib/
│   │   ├── cron/            # Cron logic (parser, validator, etc.)
│   │   ├── types/           # TypeScript type definitions
│   │   └── utils/           # Utility functions
│   ├── data/                # Preset configurations
│   ├── layouts/             # Astro layouts
│   ├── pages/               # Astro pages
│   └── styles/              # Global styles
└── tests/
    ├── unit/                # Unit tests
    └── e2e/                 # E2E tests
```

## 🎯 Features (Planned)

### Core Features
- 🎨 Visual cron builder with real-time feedback
- 📝 Human-readable cron descriptions
- ⏱️ Next execution time preview
- ✅ Expression validation with detailed errors
- 📚 Preset library for common patterns
- 💾 Expression history with LocalStorage
- 🔄 Import/export expression collections

### Advanced Features
- 🌍 Timezone support
- 🎯 Advanced cron syntax (L, W, #, ?)
- 🔍 Reverse parser (expression → visual builder)
- 📊 Visual timeline of scheduled executions

## 🎨 Design Principles

- **Minimalistic** - Clean, focused interface
- **Accessible** - WCAG 2.1 compliant components
- **Responsive** - Mobile-first design
- **Fast** - <1s initial load, <50ms expression updates
- **Type-safe** - Ultra-strict TypeScript, 100% type coverage

## 📝 TypeScript Configuration

This project uses ultra-strict TypeScript configuration:

- ✅ `strict: true`
- ✅ `noUncheckedIndexedAccess: true`
- ✅ `noImplicitReturns: true`
- ✅ `noFallthroughCasesInSwitch: true`
- ✅ `noUnusedLocals: true`
- ✅ `noUnusedParameters: true`
- ✅ `exactOptionalPropertyTypes: true`
- ✅ `noPropertyAccessFromIndexSignature: true`
- ✅ `noImplicitOverride: true`

## 🧪 Testing

```bash
# Run unit tests
pnpm test

# Run unit tests with UI
pnpm test:ui

# Run E2E tests (coming soon)
```


## 🤝 Contributing

Contributions are welcome! Please read our contributing guidelines before submitting PRs.

## 📄 License

MIT License - See LICENSE file for details

## 🙏 Acknowledgments

- [Astro](https://astro.build/) - Amazing static site generator
- [shadcn/ui](https://ui.shadcn.com/) - Beautiful component library
- [croner](https://github.com/Hexagon/croner) - Robust cron parser
- [Tailwind CSS](https://tailwindcss.com/) - Utility-first CSS framework
