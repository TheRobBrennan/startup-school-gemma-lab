import Link from "next/link";
import AnalyticsSwitch from "@/lib/AnalyticsSwitch";

export const metadata = { title: "Privacy - Startup School Gemma Lab" };

export default function Privacy() {
  return (
    <main className="flex-1 px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto flex max-w-2xl flex-col gap-4 text-sm">
        <h1 className="text-xl font-semibold sm:text-2xl">Privacy</h1>
        <p>We count page views with PostHog.</p>
        <p>
          We do not send your name, email, or anything you type. There are no cookies for analytics, no
          session recording, and Do Not Track is respected.
        </p>
        <AnalyticsSwitch />
        <Link href="/" className="underline">
          Back to the app
        </Link>
      </div>
    </main>
  );
}
