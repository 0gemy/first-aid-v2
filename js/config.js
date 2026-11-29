/* Public client config. The anon key is meant to be public (protected by Row Level Security). */
window.FA_CONFIG = {
  SUPABASE_URL: "https://xeaaupzfmpydcdsepneq.supabase.co",
  SUPABASE_ANON_KEY: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InhlYWF1cHpmbXB5ZGNkc2VwbmVxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU2OTI4ODgsImV4cCI6MjExMTI2ODg4OH0.wp1p9TBSHDYdBEq1wMEF_jReIm8zhgpFh37E2tncTdA",
  /* Best-effort free AI endpoint (no key). The assistant falls back to the built-in first-aid guide if it fails. */
  AI_ENDPOINT: "https://text.pollinations.ai/openai",
  PASS_PERCENT: 70
};
