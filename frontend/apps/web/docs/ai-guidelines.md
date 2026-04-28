# Frontend Guidelines (React + Vite + TypeScript)

---

## 🔹 1. Core Principles

- Keep code simple, readable, and maintainable
- Prefer consistency over personal preference
- Avoid premature optimization
- Write code for humans first, machines second
- Follow existing patterns before introducing new ones

---

## 🔹 2. Tech Stack Rules

- React 19 (functional components only)
- TypeScript (strict mode, no `any`)
- Vite (no unnecessary config overrides)
- Tailwind CSS (utility-first)
- Zustand (minimal global state)
- Axios (centralized API handling)

---

## 🔹 3. Project Structure

Use feature-based structure:

src/

- app/ (global setup: router, providers)
- features/
  - <feature>/
    - components/
    - hooks/
    - api.ts
    - types.ts

- shared/
  - components/
  - hooks/
  - utils/
  - api/

- layouts/
- pages/
- assets/
- styles/

---

## 🔹 4. Component Design

- Functional components only
- One responsibility per component
- Keep components small and composable
- Extract reusable UI into shared/components

### Naming

- PascalCase for components
- Example: `ProjectCard.tsx`

### ❌ Avoid

- Components > 200–300 lines
- Mixing business logic with UI

---

## 🔹 5. State Management

### Local State

- Use `useState` / `useReducer` for UI state

### Global State (Zustand)

Use ONLY for:

- Auth state
- User info
- Theme
- Cross-feature shared data

### ❌ Avoid

- Storing API responses globally unless necessary
- Turning Zustand into Redux

---

## 🔹 6. API Layer (Axios)

- Create centralized axios instance:
  - shared/api/client.ts

- Each feature manages its own API:
  - features/<feature>/api.ts

- Handle:
  - baseURL
  - interceptors (auth, error)

### ❌ Avoid

- Calling axios inside components
- Scattered API calls

---

## 🔹 7. Data Fetching Pattern

- Use custom hooks:
  - `useProjects()`
  - `useAuth()`

- Keep fetching logic outside UI

---

## 🔹 8. Error Handling

- Handle API errors centrally (interceptors)
- Show user-friendly messages (toast)
- Avoid exposing raw backend errors

---

## 🔹 9. Loading & Empty States

Always handle:

- loading state
- empty state
- error state

### ❌ Avoid

- UI that suddenly appears without feedback

---

## 🔹 10. Styling (Tailwind)

- Use utility classes
- Extract reusable styles when repeated

### ❌ Avoid

- Massive class strings
- Mixing Tailwind with random CSS files

---

## 🔹 11. Layouts

- Use layout wrappers:
  - MainLayout
  - AuthLayout

- Keep layout logic separate from pages

---

## 🔹 12. Routing

- Centralize routes in `app/router.tsx`
- Use lazy loading for pages

### ❌ Avoid

- Defining routes inside components

---

## 🔹 13. Hooks

- Prefix with `use`
- Keep logic reusable and clean

### ❌ Avoid

- Hooks doing too many things

---

## 🔹 14. TypeScript Rules

- Define types in `types.ts`
- Always type:
  - props
  - API responses

### ❌ Avoid

- `any`
- Huge inline types

---

## 🔹 15. Forms

- Keep controlled inputs
- Validate inputs properly

### ❌ Avoid

- Uncontrolled messy forms

---

## 🔹 16. Performance

- Use React.memo when needed
- Avoid unnecessary re-renders
- Lazy load heavy components

### ❌ Avoid

- Premature optimization everywhere

---

## 🔹 17. Animations (Framer Motion)

- Use for meaningful interactions
- Keep animations subtle

### ❌ Avoid

- Over-animation

---

## 🔹 18. Icons

- Use lucide-react only
- Keep size and style consistent

---

## 🔹 19. Charts (Recharts)

- Keep chart logic separate
- Reuse chart components

---

## 🔹 20. Notifications

- Use react-hot-toast
- Show clear success/error messages

---

## 🔹 21. File Naming

- kebab-case for folders
- PascalCase for components

---

## 🔹 22. Imports

- Use absolute imports (aliases)
- Keep imports clean and sorted

---

## 🔹 23. Reusability

- Extract repeated logic
- Avoid duplication

---

## 🔹 24. Security

- Never expose secrets in frontend
- Validate all inputs
- Sanitize user data if needed

---

## 🔹 25. Environment Variables

- Use `.env`
- Prefix with `VITE_`

---

## 🔹 26. Logging

- Avoid console.log in production
- Use structured logging if needed

---

## 🔹 27. Code Quality

- Follow ESLint rules
- Keep code formatted
- Remove unused code

---

## 🔹 28. Git Practices

- Small commits
- Clear commit messages
- Do not commit:
  - node_modules
  - .env files

---

## 🔹 29. Testing (Optional but Recommended)

- Test critical logic
- Focus on business logic over UI

---

## 🔹 30. Documentation

- Document complex logic
- Keep README updated

---

## 🔹 31. When Adding New Feature

- Create feature folder
- Add:
  - components
  - api
  - types
  - hooks

- Follow existing patterns

---

## 🔹 32. What NOT To Do

- Do not mix API + UI logic
- Do not overuse Zustand
- Do not create unnecessary abstractions
- Do not break existing patterns
- Do not ignore error/loading states

---

## 🔹 33. AI Assistant Instructions

When generating code:

- Follow feature-based structure
- Keep components small
- Use axios via shared client
- Do not put API calls in components
- Use Zustand only when necessary
- Use Tailwind for styling
- Respect existing patterns
