"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { LoginForm } from "./login-form";
import { RegisterForm } from "./register-form";

export function AuthTabs() {
  return (
    <Card className="border rounded-lg shadow-sm">
      <Tabs defaultValue="login" className="w-full">
        <TabsList className="grid w-full grid-cols-2 rounded-none rounded-t-lg">
          <TabsTrigger value="login" data-testid="tab-signin">
            Sign In
          </TabsTrigger>
          <TabsTrigger value="register" data-testid="tab-register">
            Register Tenant
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="login" className="mt-0">
          <LoginForm />
        </TabsContent>
        
        <TabsContent value="register" className="mt-0">
          <RegisterForm />
        </TabsContent>
      </Tabs>
    </Card>
  );
}
