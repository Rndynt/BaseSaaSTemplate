import { SettingsForm } from "@/components/tenant/settings-form";
import { Store, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";

interface TenantSettingsPageProps {
  params: {
    slug: string;
  };
}

export default function TenantSettingsPage({ params }: TenantSettingsPageProps) {
  const { slug } = params;

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky Header */}
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center px-4 sm:px-6">
          <div className="flex items-center space-x-2">
            <Store className="text-primary h-5 w-5" />
            <span className="font-semibold text-foreground" data-testid="tenant-business-name">
              Business Name
            </span>
            <span className="text-xs bg-muted text-muted-foreground px-2 py-1 rounded-full">
              /t/{slug}
            </span>
          </div>
          
          <div className="ml-auto flex items-center space-x-4">
            <div className="hidden sm:flex items-center space-x-2 text-sm text-muted-foreground">
              <User className="h-4 w-4" />
              <span data-testid="user-name">User Name</span>
              <span className="text-xs bg-primary text-primary-foreground px-2 py-1 rounded-full" data-testid="user-role">
                Owner
              </span>
            </div>
            <Button 
              variant="ghost" 
              size="sm"
              className="text-sm text-muted-foreground hover:text-foreground"
              data-testid="button-signout"
            >
              <LogOut className="mr-1 h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container py-6 px-4 sm:px-6">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-foreground">Tenant Settings</h1>
          <p className="text-muted-foreground mt-1">
            Manage your business settings and preferences
          </p>
        </div>

        <SettingsForm tenantSlug={slug} />
      </main>
    </div>
  );
}
