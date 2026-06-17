/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Izinkan gambar dari Supabase Storage dan Unsplash (untuk data contoh).
    remotePatterns: [
      { protocol: "https", hostname: "*.supabase.co" },
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};

export default nextConfig;
