import MenuManager from "@/components/pos/MenuManager";
import { sesiPosMenu } from "@/lib/backend";

export const dynamic = "force-dynamic";

export const metadata = { title: "Manajemen Menu" };

export default async function MenuPage() {
  await sesiPosMenu("nav_menu");
  const bolehUbah = false;
  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-heading text-2xl font-bold">Manajemen Menu</h1>
        <p className="mt-1 text-sm text-ink-soft dark:text-ink-faint">
          Menu &amp; submenu sidebar dikelola oleh pengelola platform. Halaman ini hanya menampilkan
          struktur menu yang berlaku.
        </p>
      </div>
      <MenuManager bolehUbah={bolehUbah} />
    </div>
  );
}
