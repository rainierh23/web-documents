import type { NextConfig } from "next";

// Validar variables de entorno requeridas
const requiredEnvVars = [
  'MONGODB_URI',
  'MONGODB_DB',
  'AWS_USERNAME',
  'AWS_PASSWORD',
  'AWS_REGION',
  'AWS_URL',
];

const missingEnvVars = requiredEnvVars.filter((envVar) => !process.env[envVar]);

if (missingEnvVars.length > 0) {
  console.error(
    '\n❌ ERROR: Las siguientes variables de entorno no están configuradas:\n',
    missingEnvVars.map((v) => `  - ${v}`).join('\n'),
    '\n\n📋 Solución:\n',
    '  1. Copia .env.example a .env: cp .env.example .env\n',
    '  2. Edita .env con tus valores\n',
    '  3. Reinicia la aplicación\n'
  );
  process.exit(1);
}

const nextConfig: NextConfig = {
  typedRoutes: true,
};

export default nextConfig;
