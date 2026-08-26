import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8 text-center">
      <h1 className="text-3xl font-semibold tracking-tight text-balance">
        Food
      </h1>
      <p className="max-w-md text-muted-foreground text-balance">
        Frontend foundation is ready. Start building from{" "}
        <code className="bg-muted rounded px-1.5 py-0.5 font-mono text-[0.9em]">
          src/app/page.tsx
        </code>
        .
      </p>
      <Button>Get started</Button>
    </main>
  );
}
