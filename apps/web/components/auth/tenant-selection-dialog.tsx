"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Store, Utensils, ArrowRight } from "lucide-react";

interface Membership {
  tenantId: string;
  slug: string;
  businessName: string;
  businessType: string;
  role: string;
  isOwner: boolean;
}

interface TenantSelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  memberships: Membership[];
  accessToken: string;
}

const getBusinessIcon = (type: string) => {
  switch (type) {
    case 'restaurant':
      return <Utensils className="text-secondary-foreground h-5 w-5" />;
    default:
      return <Store className="text-primary-foreground h-5 w-5" />;
  }
};

const getBusinessColor = (type: string) => {
  switch (type) {
    case 'restaurant':
      return 'bg-secondary';
    default:
      return 'bg-primary';
  }
};

export function TenantSelectionDialog({
  open,
  onOpenChange,
  memberships,
  accessToken,
}: TenantSelectionDialogProps) {
  const handleSelectTenant = async (membership: Membership) => {
    try {
      // Set tenant session via callback
      const response = await fetch(`/api/t/${membership.slug}/auth/callback`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ token: accessToken }),
      });

      if (response.ok) {
        // Redirect to tenant dashboard/settings
        window.location.href = `/t/${membership.slug}/tenant/settings`;
      } else {
        throw new Error('Failed to authenticate with tenant');
      }
    } catch (error) {
      console.error('Tenant selection failed:', error);
      // You might want to show a toast error here
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-md max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Select Your Business</DialogTitle>
        </DialogHeader>
        
        <div className="mt-4">
          <p className="text-sm text-muted-foreground mb-4">
            You have access to multiple businesses. Please select which one to continue to:
          </p>
          
          <div className="space-y-3">
            {memberships.map((membership) => (
              <Button
                key={membership.tenantId}
                variant="outline"
                className="w-full p-4 h-auto hover:bg-accent justify-start"
                onClick={() => handleSelectTenant(membership)}
                data-testid={`tenant-option-${membership.slug}`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 ${getBusinessColor(membership.businessType)} rounded-lg flex items-center justify-center`}>
                      {getBusinessIcon(membership.businessType)}
                    </div>
                    <div className="text-left">
                      <h3 className="font-medium text-foreground">
                        {membership.businessName}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {membership.businessType} • {membership.role}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        /t/{membership.slug}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-muted-foreground" />
                </div>
              </Button>
            ))}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
