function isPlaceholder(value: string | undefined, markers: string[]): boolean {
  if (!value?.trim()) return true;
  return markers.some((m) => value.includes(m));
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';
const openaiApiKey = import.meta.env.VITE_OPENAI_API_KEY?.trim() || '';

export const env = {
  supabaseUrl,
  supabaseAnonKey,
  openaiApiKey,
  defaultGroupCode: import.meta.env.VITE_DEFAULT_GROUP_CODE || 'WORKSHOP2026',
  defaultAdminCode: import.meta.env.VITE_DEFAULT_ADMIN_CODE || 'admin2026',
  targetCount: Number(import.meta.env.VITE_TARGET_COUNT || 40),
};

export const isSupabaseConfigured = !isPlaceholder(supabaseUrl, ['YOUR_PROJECT']) &&
  !isPlaceholder(supabaseAnonKey, ['YOUR_ANON']);

export const isOpenAIConfigured = !isPlaceholder(openaiApiKey, [
  'YOUR_OPENAI',
  'sk-YOUR',
]);
