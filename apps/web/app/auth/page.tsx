import { AuthTabs } from "@/components/auth/auth-tabs";
import { Store } from "lucide-react";

export default function AuthPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="w-full py-6 px-4 sm:px-6">
        <div className="max-w-md mx-auto">
          <div className="flex items-center justify-center space-x-2">
            <Store className="text-primary text-2xl h-8 w-8" />
            <h1 className="text-2xl font-bold text-foreground">MonoPoS</h1>
          </div>
          <p className="text-center text-muted-foreground mt-2 text-sm">
            Multi-Tenant Business Management
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 px-4 sm:px-6 pb-8">
        <div className="max-w-md mx-auto">
          <AuthTabs />
          
          {/* Footer */}
          <div className="mt-6 text-center text-sm text-muted-foreground">
            <p>Secure multi-tenant business management platform</p>
          </div>
        </div>
      </main>
    </div>
  );
}
