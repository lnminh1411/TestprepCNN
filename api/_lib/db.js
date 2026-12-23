import { neon } from '@neondatabase/serverless';

let client;
export const db = () => (client ??= neon(process.env.DATABASE_URL));
