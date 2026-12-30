// IndexedDB wrapper via keyval sederhana
// Menggunakan navigator.idbKeyval jika tersedia, atau implementasi fallback

export const idbKeyval = {
  async set(key: string, value: unknown) {
    localStorage.setItem(key, JSON.stringify(value));
  },

  async get(key: string) {
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : null;
  },

  async list() {
    const keys = Object.keys(localStorage);
    return keys.map((key: string) => [key, JSON.parse(localStorage[key] as string)]);
  },

  async delete(key: string) {
    localStorage.removeItem(key);
  },
};