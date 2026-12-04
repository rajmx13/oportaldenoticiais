import type { Metadata } from "next";
import Link from "next/link";
import AdminPanel from "@/components/AdminPanel";
import { getNews } from "@/lib/news";
import { SITE_NAME } from "@/lib/config";

export const metadata: Metadata = { title: `Admin | ${SITE_NAME}`, robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const { fetchedAt, logs } = await getNews();
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="bg-white dark:bg-zinc-900 border-b dark:border-zinc-800 px-4 py-4">
        <div className="max-w-5xl mx-auto flex gap-3 items-center">
          <Link href="/" className="text-red-600 font-bold">← Voltar ao portal</Link>
          <h1 className="text-xl font-black ml-2">Painel administrativo — {SITE_NAME}</h1>
        </div>
      </header>
      <main className="max-w-5xl mx-auto px-4 py-6">
        <AdminPanel logs={logs} fetchedAt={fetchedAt} />
      </main>
    </div>
  );
}
