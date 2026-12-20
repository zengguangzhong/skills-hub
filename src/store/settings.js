const STORAGE_KEY = 'agent-square-settings';

const defaults = {
  apiKey: '',
  baseUrl: '/api',
  model: 'deepseek-v4-1-flash-economy-261017'
};

export function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return { ...defaults, ...JSON.parse(raw) };
  } catch (e) { /* ignore */ }
  return { ...defaults };
}

export function saveSettings(settings) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
}
