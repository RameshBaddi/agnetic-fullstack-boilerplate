export default function HomePage() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-background px-6 py-16 text-foreground">
            <div className="w-full max-w-xl rounded-xl border border-border bg-card p-8 text-card-foreground shadow-sm">
                <h1 className="text-2xl font-semibold tracking-tight">My App</h1>
                <p className="mt-2 text-sm text-muted-foreground">
                    Next.js App Router, Tailwind CSS v4, Prisma 7, and Better Auth are ready.
                </p>
            </div>
        </main>
    );
}
