# AGENTS.md

## Project Overview

ChatFlow - Real-time chat application with React frontend and Express.js backend.
Architecture: Clean Architecture with event-driven design, Socket.io, Redis, RabbitMQ, PostgreSQL.

## Repository Structure

```
├── frontend/          # React + Vite + TypeScript
│   ├── src/           # Source files
│   ├── package.json   # Frontend dependencies
│   └── vite.config.ts # Vite configuration
├── backend/           # Express.js server
│   └── package.json   # Backend dependencies
└── docs/              # Documentation and development plans
```

## Build Commands

### Frontend

```bash
cd frontend
npm run dev        # Start development server
npm run build      # Build for production (runs tsc + vite build)
npm run lint       # Run ESLint
npm run preview    # Preview production build
```

### Backend

```bash
cd backend
npm install        # Install dependencies
node index.js      # Start server (entry point: index.js)
```

## Linting

### Frontend (ESLint)

```bash
cd frontend
npm run lint       # Lint all files
npx eslint src/    # Lint specific directory
npx eslint src/App.tsx  # Lint specific file
```

**ESLint Config:**
- Uses TypeScript ESLint recommended rules
- React Hooks plugin for hooks rules
- React Refresh plugin for Vite HMR
- Ignores `dist/` directory

### TypeScript Checks

```bash
cd frontend
npx tsc -b         # Type check (used in build)
npx tsc --noEmit   # Type check without emit
```

## Testing

### Running Tests

```bash
# Single test file
npx vitest run path/to/test.spec.ts

# Single test by name
npx vitest run -t "test name"

# Watch mode
npx vitest

# All tests
npm test
```

### Writing Tests

- Use Vitest for unit tests
- Use Playwright for E2E tests (when configured)
- Test files: `*.test.ts`, `*.spec.ts`, `*.test.tsx`, `*.spec.tsx`
- Place test files next to source files

## Code Style Guidelines

### TypeScript Configuration

- Target: ES2023
- Module: ESNext with bundler resolution
- JSX: react-jsx
- Strict mode: enabled
- Unused variables/parameters: errors
- No fallthrough cases in switch

### File Naming

- Components: `PascalCase.tsx` (e.g., `ChatWindow.tsx`)
- Utilities: `camelCase.ts` (e.g., `formatDate.ts`)
- Types/Interfaces: `PascalCase.ts` (e.g., `User.ts`)
- Constants: `UPPER_SNAKE_CASE` or `camelCase`
- Test files: `*.test.ts`, `*.spec.ts`

### Imports

```typescript
// 1. External packages
import { useState, useEffect } from 'react';
import { BrowserRouter } from 'react-router-dom';

// 2. Internal components
import Header from './components/Header';
import { ChatWindow } from './components/ChatWindow';

// 3. Utilities and types
import { formatDate } from './utils/date';
import type { User } from './types/user';

// 4. Styles
import './styles/main.css';
```

### Component Patterns

```typescript
// Functional components with hooks
function MyComponent({ prop1, prop2 }: MyComponentProps) {
  const [state, setState] = useState(initialState);

  useEffect(() => {
    // Side effects
  }, [dependencies]);

  return <div>...</div>;
}

export default MyComponent;
```

### Naming Conventions

- **Variables/Functions**: camelCase (`userList`, `fetchMessages`)
- **Components**: PascalCase (`ChatWindow`, `MessageInput`)
- **Types/Interfaces**: PascalCase with `I` prefix optional (`User`, `IUser`)
- **Constants**: UPPER_SNAKE_CASE (`API_URL`, `MAX_MESSAGES`)
- **Boolean variables**: is/has/can prefix (`isLoading`, `hasError`, `canEdit`)

### Error Handling

```typescript
// Async/await with try-catch
async function fetchData() {
  try {
    const response = await fetch(url);
    if (!response.ok) throw new Error('Request failed');
    return await response.json();
  } catch (error) {
    console.error('Fetch error:', error);
    throw error; // or handle gracefully
  }
}

// Component error boundaries
class ErrorBoundary extends React.Component<...> {
  // ...
}
```

### State Management

- Local state: `useState` for simple state
- Complex state: `useReducer` for multi-step logic
- Global state: Zustand stores (when implemented)
- Server state: React Query (when implemented)

### Styling

- Use Tailwind CSS classes (when implemented)
- CSS Modules for component-specific styles
- BEM naming for custom CSS classes
- Mobile-first responsive design

## Development Workflow

### Branch Naming

- `feature/description` - New features
- `fix/description` - Bug fixes
- `refactor/description` - Code refactoring
- `docs/description` - Documentation changes

### Commit Messages

Follow conventional commits:
```
feat: add new feature
fix: resolve bug
refactor: improve code structure
docs: update documentation
test: add tests
chore: maintenance tasks
```

### Code Review Checklist

- [ ] TypeScript compiles without errors
- [ ] ESLint passes without warnings
- [ ] Tests pass (when implemented)
- [ ] No console.log in production code
- [ ] Proper error handling
- [ ] Responsive design (if UI changes)
- [ ] Accessibility considerations

## Environment Variables

Create `.env` file in project root:

```env
# Frontend
VITE_API_URL=http://localhost:3000
VITE_WS_URL=ws://localhost:3000

# Backend (when implemented)
PORT=3000
DATABASE_URL=postgresql://...
REDIS_URL=redis://...
RABBITMQ_URL=amqp://...
JWT_SECRET=your-secret-key
```

## Common Issues & Solutions

### TypeScript Errors

```bash
# Clear TypeScript cache
rm -rf node_modules/.tmp
npx tsc -b --clean

# Restart VS Code TypeScript server
Ctrl+Shift+P → "TypeScript: Restart TS Server"
```

### ESLint Errors

```bash
# Auto-fix
npx eslint . --fix

# Check specific rule
npx eslint --rule 'no-unused-vars: error' src/
```

### Build Failures

```bash
# Clean install
rm -rf node_modules
npm install

# Clear Vite cache
rm -rf node_modules/.vite
```

## Performance Tips

- Use React.memo for expensive components
- Lazy load components with React.lazy
- Debounce frequent updates
- Virtualize long lists (when implemented)
- Optimize images before import

## Security Notes

- Never commit `.env` files
- Use environment variables for secrets
- Sanitize user input
- Implement rate limiting (when backend ready)
- Use HTTPS in production

## Additional Resources

- [React Documentation](https://react.dev/)
- [Vite Documentation](https://vite.dev/)
- [TypeScript Handbook](https://www.typescriptlang.org/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Zustand](https://github.com/pmndrs/zustand)
- [React Query](https://tanstack.com/query)
