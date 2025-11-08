# Tutorials

A Next.js application with secure authentication and encrypted data storage using Prisma.

## Tech Stack

- **Framework**: Next.js 15 with React 19
- **Database**: PostgreSQL with Prisma ORM
- **Authentication**: Better Auth
- **Styling**: Tailwind CSS with Radix UI components
- **Email**: Resend for transactional emails
- **Linting/Formatting**: Biome
- **Encryption**: AES-256-CBC for sensitive data

## Encryption Architecture

This application implements field-level encryption for sensitive user data to enhance privacy and security.

### Encrypted Fields

Models fields can be configured for encryption by adding the `src\lib\encryption-config.ts`.

### How It Works

1. **Encryption**: Sensitive fields are encrypted using AES-256-CBC before storage
2. **Hashing**: Plaintext values are hashed (SHA-256, lowercase, trimmed) for query operations
3. **Decryption**: Data is automatically decrypted when read from the database
4. **Query Transformation**: WHERE clauses targeting encrypted fields are automatically transformed to use hash fields

### Key Management

- Encryption key is stored in `ENCRYPTION_KEY` environment variable
- Must be a 64-character hex string (32 bytes)
- Key is validated on startup in production

### Prisma Extension

The encryption logic is implemented as a Prisma client extension in `src/lib/prisma.ts`, providing transparent encryption/decryption without changing application code.

## Setup

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Set up environment variables in `.env.local`:
   ```env
   DATABASE_URL="postgresql://..."
   ENCRYPTION_KEY="your-64-character-hex-key"
   NEXTAUTH_SECRET="your-secret"
   NEXTAUTH_URL="http://localhost:3000"
   RESEND_API_KEY="your-resend-key"
   ```

3. Generate encryption key (optional):
   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

4. Run database migrations:
   ```bash
   pnpm prisma migrate dev
   ```

5. Start development server:
   ```bash
   pnpm dev
   ```

## Scripts

- `pnpm dev` - Start development server
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm lint` - Run Biome linter and formatter
- `pnpm db:studio` - Open Prisma Studio
- `pnpm db:push` - Push schema changes to database
- `pnpm email` - Start email development server

## From

- https://www.youtube.com/watch?v=xqoYkX4hfwg

## TODO

- [ ] Tweak design https://tweakcn.com
 