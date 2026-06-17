export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-slate-500">
        <p className="font-semibold text-slate-700">
          Sunbae<span className="text-brand-600">Room</span>
        </p>
        <p className="mt-1 max-w-md">
          Direktori penginapan budget, homestay, &amp; villa di Manado. Booking
          dibantu langsung lewat WhatsApp.
        </p>
        <p className="mt-4 text-xs text-slate-400">
          © {new Date().getFullYear()} SunbaeRoom · Manado, Sulawesi Utara
        </p>
      </div>
    </footer>
  );
}
