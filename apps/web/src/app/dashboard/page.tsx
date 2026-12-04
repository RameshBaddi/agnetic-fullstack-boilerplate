export default async function DashboardPage() {
    return (
        <main className="min-h-screen bg-background text-foreground">
            <header className="border-b border-border">
                <div className="container mx-auto px-4 py-4 flex items-center justify-between">
                    <h1 className="text-2xl font-bold">Dashboard</h1>
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-medium">
                            Welcome to your dashboard
                        </span>
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-4 py-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div className="bg-card p-6 rounded-lg border border-border shadow-sm">
                        <h3 className="text-lg font-semibold mb-2">Overview</h3>
                        <p className="text-muted-foreground">Welcome back to your account dashboard.</p>
                    </div>

                    <div className="bg-card p-6 rounded-lg border border-border shadow-sm">
                        <h3 className="text-lg font-semibold mb-2">Account</h3>
                        <p className="text-muted-foreground">Manage your profile and settings.</p>
                    </div>

                    <div className="bg-card p-6 rounded-lg border border-border shadow-sm">
                        <h3 className="text-lg font-semibold mb-2">Security</h3>
                        <p className="text-muted-foreground">Two-factor authentication is active.</p>
                    </div>
                </div>
            </div>
        </main>
    );
}