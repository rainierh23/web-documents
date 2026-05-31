<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

## Frontend Design Guidelines

- **Light background with dark text** for optimal readability
- **Customer-facing**: Clean, modern storefront feel — bold typography, clear CTAs
- **Color palette**: Pick one accent color and maintain consistency
- **No images**: Use category-colored icon placeholders (CSS only)
- **Mobile-responsive layouts**: Ensure responsiveness across all breakpoints

## Database Architecture

- **Engine**: MongoDB with native driver
- **Installation**: MongoDB is installed locally on the machine
- **Connection**: Use `MONGODB_URI=mongodb://localhost:27017`
- **Database name**: Specify via `MONGODB_DB` environment variable

## Storage Architecture (PDF, Videos, Audios, etc.)

- **Service**: AWS S3-compatible storage using Rustfs (running in Docker)
- **Bucket creation**: Automatically create bucket if it doesn't exist
- **Configuration**:
  - `AWS_USERNAME=rustfsadmin`
  - `AWS_PASSWORD=rustfsadmin`
  - `AWS_REGION=us-east-1`
  - `AWS_URL=http://localhost:9001`

## Email Architecture

- **Service**: Mailhog (running in Docker)
- **Configuration**:
  - `MAILHOG_HOST=localhost`
  - `MAILHOG_PORT=1025`

## Frontend Architecture

- **Framework**: Next.js with TypeScript
- **Middleware**: Use `proxy.ts` instead of `middleware.tsx` (see Next.js 16 breaking changes)
- **State management**: GlobalContext for application state (authenticated user, preferences, etc.)
- **Prop drilling**: Avoid by using GlobalContext
- **Build process**: Run `npm run build` only when coding is complete, not during development

## GitHub Repository

- **Commits**: Write clear, descriptive commit messages
- **Code organization**: Organize code in logical folders (components, pages, lib, etc.)
- **Branching strategy**: Use branches for new features or fixes; merge to main only when complete and tested

## Coding Rules

1. **Next.js documentation**: Read docs in `node_modules/next/dist/docs/` before using any API
2. **Database singleton**: All DB access must go through `lib/db.ts` singleton — never create a new `MongoClient` inline
3. **Money values**: Store and compute in **cents** (integers) — format for display only at render time
4. **API error responses**: Return `{ error: string }` on failure with appropriate HTTP status code
5. **TypeScript types**: No `any` types — use proper TypeScript interfaces in `lib/types.ts`
6. **Component patterns**:
   - Server Components: Fetch data directly from MongoDB
   - Client Components: Call API routes for data operations
7. **Styling**: Use `frontend-design` skill for every new page/component — do not write plain unstyled HTML

## Testing Rules

1. **E2E Testing**: Use Playwright for end-to-end tests covering critical flows:
   - User registration
   - Login
   - Purchases
   - Other critical user journeys

2. **Unit Testing**: Use Jest for unit tests of critical functions in `lib/`:
   - Payment processing
   - Data validation
   - Other critical business logic

3. **Test-Driven Development (TDD)**: Write tests before implementing new features to ensure coverage and testable design

4. **CI/CD**: Configure continuous integration to run tests automatically on every commit

## Environment Variables Template

```env
# Database
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=<database_name>

# AWS S3/Rustfs Storage
AWS_USERNAME=rustfsadmin
AWS_PASSWORD=rustfsadmin
AWS_REGION=us-east-1
AWS_URL=http://localhost:9001

# Email (Mailhog)
MAILHOG_HOST=localhost
MAILHOG_PORT=1025
```
