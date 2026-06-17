import type { Metadata } from "next";
import ListingForm from "@/components/ListingForm";

export const metadata: Metadata = {
  title: "Daftarkan Properti",
  description:
    "Punya homestay, kost, villa, atau penginapan di Manado? Daftarkan gratis di SunbaeRoom.",
};

export default function SubmitPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
        Daftarkan propertimu
      </h1>
      <p className="mt-2 text-slate-600">
        Gratis. Isi data di bawah, tim SunbaeRoom akan review lalu menayangkannya.
        Booking dari tamu nanti diteruskan ke kamu lewat WhatsApp.
      </p>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <ListingForm mode="owner" />
      </div>
    </div>
  );
}
