/**
 * The project's URL and publishable (anon) key. Both are public by design:
 * every visitor's browser receives them, and row-level security and the
 * database functions decide what they can read or do. Environment variables
 * win when set, so another project can be plugged in without a code change.
 */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || "https://bkyihueafbhiysetzqrd.supabase.co";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJreWlodWVhZmJoaXlzZXR6cXJkIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDY4NzE2NjQsImV4cCI6MjA2MjQ0NzY2NH0.8jQVGGRdAwmR6vQzUmdZvTp9CXXJPaXh790qboTOAMg";
