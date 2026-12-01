export const dynamic = "force-dynamic";

const API = process.env.API_INTERNAL_BASE_URL ?? "http://localhost:8000";

async function greeting(): Promise<string> {
  try {
    const res = await fetch(`${API}/greeting`, { cache: "no-store" });
    return res.ok ? (await res.json()).message : "The API is not answering";
  } catch {
    return "The API is not answering";
  }
}

export default async function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 px-4 text-center">
      <h1 className="text-2xl font-semibold">Startup School Gemma Lab</h1>
      <p>{await greeting()}</p>
    </main>
  );
}
