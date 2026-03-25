// Supabase Configuration
// Replace these with your actual Supabase project details
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

// The global 'supabase' object is provided by the CDN script in index.html
// We initialize it and store it in a constant for use across our scripts.
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
