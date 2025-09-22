"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Eye, EyeOff, User, Building, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const registerSchema = z.object({
  owner: z.object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Please enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
  }),
  business: z.object({
    name: z.string().min(1, "Business name is required"),
    businessType: z.enum(["cafe", "restaurant", "retail", "bar", "bakery", "other"], {
      required_error: "Please select a business type",
    }),
    slug: z.string().min(1, "Tenant slug is required").regex(/^[a-z0-9-]+$/, "Slug must be URL-friendly"),
  }),
});

type RegisterFormData = z.infer<typeof registerSchema>;

export function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  
  const { toast } = useToast();
  
  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      owner: {
        name: "",
        email: "",
        password: "",
      },
      business: {
        name: "",
        businessType: undefined,
        slug: "",
      },
    },
  });

  const businessName = form.watch("business.name");

  // Auto-generate slug from business name
  const handleBusinessNameChange = (name: string) => {
    const slug = name
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim();
    form.setValue("business.slug", slug);
  };

  const onSubmit = async (data: RegisterFormData) => {
    setIsLoading(true);
    
    try {
      const response = await fetch('/api/auth/register-tenant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Registration failed');
      }

      toast({
        title: "Account Created!",
        description: "Your tenant account has been created successfully.",
      });

      // Redirect to tenant callback
      window.location.href = result.redirectUrl;

    } catch (error) {
      toast({
        variant: "destructive",
        title: "Registration Failed",
        description: error instanceof Error ? error.message : "Please try again",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="p-6">
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        
        {/* Owner Information Section */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-foreground flex items-center">
            <User className="text-primary mr-2 h-4 w-4" />
            Owner Information
          </h3>
          
          <div className="space-y-2">
            <Label htmlFor="owner-name">Full Name</Label>
            <Input
              id="owner-name"
              placeholder="Enter your full name"
              {...form.register("owner.name")}
              data-testid="input-owner-name"
            />
            {form.formState.errors.owner?.name && (
              <p className="text-xs text-destructive" data-testid="error-owner-name">
                {form.formState.errors.owner.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="owner-email">Email</Label>
            <Input
              id="owner-email"
              type="email"
              placeholder="Enter your email"
              {...form.register("owner.email")}
              data-testid="input-owner-email"
            />
            {form.formState.errors.owner?.email && (
              <p className="text-xs text-destructive" data-testid="error-owner-email">
                {form.formState.errors.owner.email.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="owner-password">Password</Label>
            <div className="relative">
              <Input
                id="owner-password"
                type={showPassword ? "text" : "password"}
                placeholder="Create a password"
                className="pr-10"
                {...form.register("owner.password")}
                data-testid="input-owner-password"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                onClick={() => setShowPassword(!showPassword)}
                data-testid="button-toggle-password"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4 text-muted-foreground" />
                ) : (
                  <Eye className="h-4 w-4 text-muted-foreground" />
                )}
              </Button>
            </div>
            {form.formState.errors.owner?.password && (
              <p className="text-xs text-destructive" data-testid="error-owner-password">
                {form.formState.errors.owner.password.message}
              </p>
            )}
          </div>
        </div>

        {/* Separator */}
        <Separator />

        {/* Business Information Section */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-foreground flex items-center">
            <Building className="text-primary mr-2 h-4 w-4" />
            Business Information
          </h3>

          <div className="space-y-2">
            <Label htmlFor="business-name">Business Name</Label>
            <Input
              id="business-name"
              placeholder="Enter your business name"
              {...form.register("business.name")}
              onChange={(e) => {
                form.register("business.name").onChange(e);
                handleBusinessNameChange(e.target.value);
              }}
              data-testid="input-business-name"
            />
            {form.formState.errors.business?.name && (
              <p className="text-xs text-destructive" data-testid="error-business-name">
                {form.formState.errors.business.name.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="business-type">Business Type</Label>
            <Select onValueChange={(value) => form.setValue("business.businessType", value as any)}>
              <SelectTrigger data-testid="select-business-type">
                <SelectValue placeholder="Select business type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="cafe">Cafe</SelectItem>
                <SelectItem value="restaurant">Restaurant</SelectItem>
                <SelectItem value="retail">Retail Store</SelectItem>
                <SelectItem value="bar">Bar/Pub</SelectItem>
                <SelectItem value="bakery">Bakery</SelectItem>
                <SelectItem value="other">Other</SelectItem>
              </SelectContent>
            </Select>
            {form.formState.errors.business?.businessType && (
              <p className="text-xs text-destructive" data-testid="error-business-type">
                {form.formState.errors.business.businessType.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="business-slug">Tenant Slug</Label>
            <div className="relative">
              <Input
                id="business-slug"
                placeholder="my-business"
                className="pl-16"
                {...form.register("business.slug")}
                data-testid="input-business-slug"
              />
              <div className="absolute left-3 top-2.5 text-muted-foreground text-sm">
                /t/
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              This will be your unique business URL: /t/your-slug
            </p>
            {form.formState.errors.business?.slug && (
              <p className="text-xs text-destructive" data-testid="error-business-slug">
                {form.formState.errors.business.slug.message}
              </p>
            )}
          </div>
        </div>

        <Button 
          type="submit" 
          className="w-full min-h-[44px]" 
          disabled={isLoading}
          data-testid="button-create-tenant"
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Creating account...
            </>
          ) : (
            "Create Tenant Account"
          )}
        </Button>
      </form>
    </div>
  );
}
