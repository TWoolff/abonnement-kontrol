import { Button } from "@repo/ui/button";

export default function Home() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <h1 className="text-4xl font-bold mb-4">Abonnement Kontrol</h1>
      <p className="text-xl text-gray-600 mb-8">
        Spar penge ved at få overblik over alle dine abonnementer
      </p>
      <Button appName="web">Kom i gang</Button>
    </main>
  );
}
