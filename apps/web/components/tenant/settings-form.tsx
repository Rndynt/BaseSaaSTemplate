"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Building, Settings, Info, Save, Undo, Plus, Trash2, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface SettingsFormProps {
  tenantSlug: string;
}

interface CustomSetting {
  key: string;
  value: string;
}

export function SettingsForm({ tenantSlug }: SettingsFormProps) {
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [customSettings, setCustomSettings] = useState<CustomSetting[]>([
    { key: "opening_hours", value: "Mon-Fri: 7AM-6PM, Sat-Sun: 8AM-5PM" },
    { key: "contact_email", value: "info@coffeecorner.com" },
    { key: "max_table_capacity", value: "50" },
  ]);
  
  const { toast } = useToast();
  
  const form = useForm({
    defaultValues: {
      businessName: "Coffee Corner",
      businessType: "cafe",
      businessDescription: "A cozy neighborhood cafe serving artisanal coffee and fresh pastries daily.",
    },
  });

  const addNewSetting = () => {
    setCustomSettings([...customSettings, { key: "", value: "" }]);
  };

  const removeSetting = (index: number) => {
    const newSettings = customSettings.filter((_, i) => i !== index);
    setCustomSettings(newSettings);
  };

  const updateSetting = (index: number, field: 'key' | 'value', value: string) => {
    const newSettings = [...customSettings];
    newSettings[index][field] = value;
    setCustomSettings(newSettings);
  };

  const onSave = async () => {
    setIsSaving(true);
    
    try {
      const formData = form.getValues();
      
      // Prepare settings payload
      const settingsPayload = {
        business_name: formData.businessName,
        business_type: formData.businessType,
        business_description: formData.businessDescription,
      };

      // Add custom settings
      customSettings.forEach(setting => {
        if (setting.key && setting.value) {
          settingsPayload[setting.key] = setting.value;
        }
      });

      const response = await fetch(`/api/t/${tenantSlug}/tenant/settings`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
        },
        body: JSON.stringify(settingsPayload),
      });

      if (!response.ok) {
        throw new Error('Failed to save settings');
      }

      toast({
        title: "Settings Saved",
        description: "Your business settings have been updated successfully.",
      });

    } catch (error) {
      toast({
        variant: "destructive",
        title: "Save Failed",
        description: error instanceof Error ? error.message : "Please try again",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const onReset = () => {
    form.reset();
    setCustomSettings([
      { key: "opening_hours", value: "Mon-Fri: 7AM-6PM, Sat-Sun: 8AM-5PM" },
      { key: "contact_email", value: "info@coffeecorner.com" },
      { key: "max_table_capacity", value: "50" },
    ]);
  };

  return (
    <div className="space-y-6">
      
      {/* Business Information */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center text-lg">
            <Building className="text-primary mr-2 h-5 w-5" />
            Business Information
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Basic information about your business
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="business-name">Business Name</Label>
              <Input
                id="business-name"
                {...form.register("businessName")}
                data-testid="input-business-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="business-type">Business Type</Label>
              <Select 
                value={form.watch("businessType")}
                onValueChange={(value) => form.setValue("businessType", value)}
              >
                <SelectTrigger data-testid="select-business-type">
                  <SelectValue />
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
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="business-description">Business Description</Label>
            <Textarea
              id="business-description"
              className="min-h-[80px] resize-none"
              placeholder="Tell customers about your business..."
              {...form.register("businessDescription")}
              data-testid="textarea-business-description"
            />
          </div>
        </CardContent>
      </Card>

      {/* Custom Settings */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center text-lg">
            <Settings className="text-primary mr-2 h-5 w-5" />
            Custom Settings
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Key-value pairs for your application configuration
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          
          {/* Existing Settings */}
          {customSettings.map((setting, index) => (
            <div key={index} className="flex items-center space-x-4 p-3 border rounded-lg">
              <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  placeholder="Setting key"
                  value={setting.key}
                  onChange={(e) => updateSetting(index, 'key', e.target.value)}
                  className="text-sm"
                  data-testid={`input-setting-key-${index}`}
                />
                <Input
                  placeholder="Setting value"
                  value={setting.value}
                  onChange={(e) => updateSetting(index, 'value', e.target.value)}
                  className="text-sm"
                  data-testid={`input-setting-value-${index}`}
                />
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeSetting(index)}
                className="text-destructive hover:text-destructive/80 p-1"
                data-testid={`button-remove-setting-${index}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}

          {/* Add New Setting */}
          <div className="pt-4 border-t border-dashed">
            <Button
              variant="ghost"
              size="sm"
              onClick={addNewSetting}
              className="flex items-center space-x-2 text-primary hover:text-primary/80"
              data-testid="button-add-setting"
            >
              <Plus className="h-4 w-4" />
              <span>Add New Setting</span>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* System Information */}
      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="flex items-center text-lg">
            <Info className="text-primary mr-2 h-5 w-5" />
            System Information
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Read-only system information
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Tenant ID</Label>
              <p className="text-sm text-foreground mt-1 font-mono bg-muted px-2 py-1 rounded" data-testid="text-tenant-id">
                tenant_12345
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Schema Name</Label>
              <p className="text-sm text-foreground mt-1 font-mono bg-muted px-2 py-1 rounded" data-testid="text-schema-name">
                tenant_{tenantSlug.replace('-', '_')}
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Created Date</Label>
              <p className="text-sm text-foreground mt-1" data-testid="text-created-date">
                January 15, 2024
              </p>
            </div>
            <div>
              <Label className="text-sm font-medium text-muted-foreground">Status</Label>
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 mt-1">
                <div className="w-1.5 h-1.5 bg-green-400 rounded-full mr-1"></div>
                Active
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Button 
          onClick={onSave}
          className="px-6 py-2.5 min-h-[44px]"
          disabled={isSaving}
          data-testid="button-save-settings"
        >
          {isSaving ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="mr-2 h-4 w-4" />
              Save Changes
            </>
          )}
        </Button>
        
        <Button 
          variant="outline"
          onClick={onReset}
          className="px-6 py-2.5 min-h-[44px]"
          data-testid="button-reset-settings"
        >
          <Undo className="mr-2 h-4 w-4" />
          Reset Changes
        </Button>
      </div>
    </div>
  );
}
