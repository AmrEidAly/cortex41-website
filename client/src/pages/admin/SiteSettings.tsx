import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Settings,
  Palette,
  Share2,
  Mail,
  Loader2,
  Check,
  Save,
} from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import AdminLayout from "@/components/AdminLayout";

export default function SiteSettings() {
  const [brandingSettings, setBrandingSettings] = useState({
    siteName: "",
    siteTagline: "",
    logoUrl: "",
    faviconUrl: "",
    footerText: "",
  });

  const [colorSettings, setColorSettings] = useState({
    primaryColor: "#8b5cf6",
    secondaryColor: "#06b6d4",
    accentColor: "#10b981",
  });

  const [socialSettings, setSocialSettings] = useState({
    twitterUrl: "",
    linkedinUrl: "",
    facebookUrl: "",
    instagramUrl: "",
    youtubeUrl: "",
    githubUrl: "",
  });

  const [contactSettings, setContactSettings] = useState({
    contactEmail: "",
    supportEmail: "",
    phoneNumber: "",
    address: "",
    whatsappNumber: "",
  });

  const { data: brandingData } = trpc.cms.settings.getByCategory.useQuery({ category: "branding" });
  const { data: colorData } = trpc.cms.settings.getByCategory.useQuery({ category: "colors" });
  const { data: socialData } = trpc.cms.settings.getByCategory.useQuery({ category: "social" });
  const { data: contactData } = trpc.cms.settings.getByCategory.useQuery({ category: "contact" });

  const upsertSettingMutation = trpc.cms.settings.upsert.useMutation({
    onSuccess: () => {
      toast.success("Settings saved successfully");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to save settings");
    },
  });

  // Load settings from database
  useEffect(() => {
    if (brandingData) {
      const settings: any = {};
      brandingData.forEach((setting) => {
        settings[setting.settingKey] = setting.settingValue;
      });
      setBrandingSettings({
        siteName: settings.siteName || "",
        siteTagline: settings.siteTagline || "",
        logoUrl: settings.logoUrl || "",
        faviconUrl: settings.faviconUrl || "",
        footerText: settings.footerText || "",
      });
    }
  }, [brandingData]);

  useEffect(() => {
    if (colorData) {
      const settings: any = {};
      colorData.forEach((setting) => {
        settings[setting.settingKey] = setting.settingValue;
      });
      setColorSettings({
        primaryColor: settings.primaryColor || "#8b5cf6",
        secondaryColor: settings.secondaryColor || "#06b6d4",
        accentColor: settings.accentColor || "#10b981",
      });
    }
  }, [colorData]);

  useEffect(() => {
    if (socialData) {
      const settings: any = {};
      socialData.forEach((setting) => {
        settings[setting.settingKey] = setting.settingValue;
      });
      setSocialSettings({
        twitterUrl: settings.twitterUrl || "",
        linkedinUrl: settings.linkedinUrl || "",
        facebookUrl: settings.facebookUrl || "",
        instagramUrl: settings.instagramUrl || "",
        youtubeUrl: settings.youtubeUrl || "",
        githubUrl: settings.githubUrl || "",
      });
    }
  }, [socialData]);

  useEffect(() => {
    if (contactData) {
      const settings: any = {};
      contactData.forEach((setting) => {
        settings[setting.settingKey] = setting.settingValue;
      });
      setContactSettings({
        contactEmail: settings.contactEmail || "",
        supportEmail: settings.supportEmail || "",
        phoneNumber: settings.phoneNumber || "",
        address: settings.address || "",
        whatsappNumber: settings.whatsappNumber || "",
      });
    }
  }, [contactData]);

  const saveBrandingSettings = async () => {
    const promises = Object.entries(brandingSettings).map(([key, value]) =>
      upsertSettingMutation.mutateAsync({
        settingKey: key,
        settingValue: value,
        settingType: "string",
        category: "branding",
      })
    );
    await Promise.all(promises);
  };

  const saveColorSettings = async () => {
    const promises = Object.entries(colorSettings).map(([key, value]) =>
      upsertSettingMutation.mutateAsync({
        settingKey: key,
        settingValue: value,
        settingType: "string",
        category: "colors",
      })
    );
    await Promise.all(promises);
  };

  const saveSocialSettings = async () => {
    const promises = Object.entries(socialSettings).map(([key, value]) =>
      upsertSettingMutation.mutateAsync({
        settingKey: key,
        settingValue: value,
        settingType: "string",
        category: "social",
      })
    );
    await Promise.all(promises);
  };

  const saveContactSettings = async () => {
    const promises = Object.entries(contactSettings).map(([key, value]) =>
      upsertSettingMutation.mutateAsync({
        settingKey: key,
        settingValue: value,
        settingType: "string",
        category: "contact",
      })
    );
    await Promise.all(promises);
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Site Settings</h1>
          <p className="text-muted-foreground mt-2">
            Configure your site branding, colors, and social links
          </p>
        </div>

        <Tabs defaultValue="branding" className="space-y-6">
          <TabsList>
            <TabsTrigger value="branding">
              <Settings className="w-4 h-4 mr-2" />
              Branding
            </TabsTrigger>
            <TabsTrigger value="colors">
              <Palette className="w-4 h-4 mr-2" />
              Colors
            </TabsTrigger>
            <TabsTrigger value="social">
              <Share2 className="w-4 h-4 mr-2" />
              Social Media
            </TabsTrigger>
            <TabsTrigger value="contact">
              <Mail className="w-4 h-4 mr-2" />
              Contact Info
            </TabsTrigger>
          </TabsList>

          {/* Branding Tab */}
          <TabsContent value="branding">
            <Card>
              <CardHeader>
                <CardTitle>Branding Settings</CardTitle>
                <CardDescription>
                  Customize your site name, logo, and footer text
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="siteName">Site Name</Label>
                  <Input
                    id="siteName"
                    value={brandingSettings.siteName}
                    onChange={(e) =>
                      setBrandingSettings({ ...brandingSettings, siteName: e.target.value })
                    }
                    placeholder="Cortex41"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="siteTagline">Site Tagline</Label>
                  <Input
                    id="siteTagline"
                    value={brandingSettings.siteTagline}
                    onChange={(e) =>
                      setBrandingSettings({ ...brandingSettings, siteTagline: e.target.value })
                    }
                    placeholder="Transform Vision Into Value"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="logoUrl">Logo URL</Label>
                  <Input
                    id="logoUrl"
                    value={brandingSettings.logoUrl}
                    onChange={(e) =>
                      setBrandingSettings({ ...brandingSettings, logoUrl: e.target.value })
                    }
                    placeholder="https://example.com/logo.png"
                  />
                  {brandingSettings.logoUrl && (
                    <img
                      src={brandingSettings.logoUrl}
                      alt="Logo Preview"
                      className="w-32 h-32 object-contain border rounded p-2"
                    />
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="faviconUrl">Favicon URL</Label>
                  <Input
                    id="faviconUrl"
                    value={brandingSettings.faviconUrl}
                    onChange={(e) =>
                      setBrandingSettings({ ...brandingSettings, faviconUrl: e.target.value })
                    }
                    placeholder="https://example.com/favicon.ico"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="footerText">Footer Text</Label>
                  <Textarea
                    id="footerText"
                    value={brandingSettings.footerText}
                    onChange={(e) =>
                      setBrandingSettings({ ...brandingSettings, footerText: e.target.value })
                    }
                    rows={3}
                    placeholder="© 2025 Cortex41. All rights reserved."
                  />
                </div>

                <Button onClick={saveBrandingSettings} disabled={upsertSettingMutation.isLoading}>
                  {upsertSettingMutation.isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Branding
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Colors Tab */}
          <TabsContent value="colors">
            <Card>
              <CardHeader>
                <CardTitle>Color Settings</CardTitle>
                <CardDescription>
                  Customize your site's color palette
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="primaryColor">Primary Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="primaryColor"
                      type="color"
                      value={colorSettings.primaryColor}
                      onChange={(e) =>
                        setColorSettings({ ...colorSettings, primaryColor: e.target.value })
                      }
                      className="w-20 h-10"
                    />
                    <Input
                      value={colorSettings.primaryColor}
                      onChange={(e) =>
                        setColorSettings({ ...colorSettings, primaryColor: e.target.value })
                      }
                      placeholder="#8b5cf6"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="secondaryColor">Secondary Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="secondaryColor"
                      type="color"
                      value={colorSettings.secondaryColor}
                      onChange={(e) =>
                        setColorSettings({ ...colorSettings, secondaryColor: e.target.value })
                      }
                      className="w-20 h-10"
                    />
                    <Input
                      value={colorSettings.secondaryColor}
                      onChange={(e) =>
                        setColorSettings({ ...colorSettings, secondaryColor: e.target.value })
                      }
                      placeholder="#06b6d4"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="accentColor">Accent Color</Label>
                  <div className="flex gap-2">
                    <Input
                      id="accentColor"
                      type="color"
                      value={colorSettings.accentColor}
                      onChange={(e) =>
                        setColorSettings({ ...colorSettings, accentColor: e.target.value })
                      }
                      className="w-20 h-10"
                    />
                    <Input
                      value={colorSettings.accentColor}
                      onChange={(e) =>
                        setColorSettings({ ...colorSettings, accentColor: e.target.value })
                      }
                      placeholder="#10b981"
                    />
                  </div>
                </div>

                <Button onClick={saveColorSettings} disabled={upsertSettingMutation.isLoading}>
                  {upsertSettingMutation.isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Colors
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Social Media Tab */}
          <TabsContent value="social">
            <Card>
              <CardHeader>
                <CardTitle>Social Media Links</CardTitle>
                <CardDescription>
                  Add your social media profile URLs
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="twitterUrl">Twitter/X URL</Label>
                  <Input
                    id="twitterUrl"
                    value={socialSettings.twitterUrl}
                    onChange={(e) =>
                      setSocialSettings({ ...socialSettings, twitterUrl: e.target.value })
                    }
                    placeholder="https://twitter.com/cortex41"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="linkedinUrl">LinkedIn URL</Label>
                  <Input
                    id="linkedinUrl"
                    value={socialSettings.linkedinUrl}
                    onChange={(e) =>
                      setSocialSettings({ ...socialSettings, linkedinUrl: e.target.value })
                    }
                    placeholder="https://linkedin.com/company/cortex41"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="facebookUrl">Facebook URL</Label>
                  <Input
                    id="facebookUrl"
                    value={socialSettings.facebookUrl}
                    onChange={(e) =>
                      setSocialSettings({ ...socialSettings, facebookUrl: e.target.value })
                    }
                    placeholder="https://facebook.com/cortex41"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="instagramUrl">Instagram URL</Label>
                  <Input
                    id="instagramUrl"
                    value={socialSettings.instagramUrl}
                    onChange={(e) =>
                      setSocialSettings({ ...socialSettings, instagramUrl: e.target.value })
                    }
                    placeholder="https://instagram.com/cortex41"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="youtubeUrl">YouTube URL</Label>
                  <Input
                    id="youtubeUrl"
                    value={socialSettings.youtubeUrl}
                    onChange={(e) =>
                      setSocialSettings({ ...socialSettings, youtubeUrl: e.target.value })
                    }
                    placeholder="https://youtube.com/@cortex41"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="githubUrl">GitHub URL</Label>
                  <Input
                    id="githubUrl"
                    value={socialSettings.githubUrl}
                    onChange={(e) =>
                      setSocialSettings({ ...socialSettings, githubUrl: e.target.value })
                    }
                    placeholder="https://github.com/cortex41"
                  />
                </div>

                <Button onClick={saveSocialSettings} disabled={upsertSettingMutation.isLoading}>
                  {upsertSettingMutation.isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Social Links
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Contact Info Tab */}
          <TabsContent value="contact">
            <Card>
              <CardHeader>
                <CardTitle>Contact Information</CardTitle>
                <CardDescription>
                  Update your business contact details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="contactEmail">Contact Email</Label>
                  <Input
                    id="contactEmail"
                    type="email"
                    value={contactSettings.contactEmail}
                    onChange={(e) =>
                      setContactSettings({ ...contactSettings, contactEmail: e.target.value })
                    }
                    placeholder="contact@cortex41.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="supportEmail">Support Email</Label>
                  <Input
                    id="supportEmail"
                    type="email"
                    value={contactSettings.supportEmail}
                    onChange={(e) =>
                      setContactSettings({ ...contactSettings, supportEmail: e.target.value })
                    }
                    placeholder="support@cortex41.com"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phoneNumber">Phone Number</Label>
                  <Input
                    id="phoneNumber"
                    value={contactSettings.phoneNumber}
                    onChange={(e) =>
                      setContactSettings({ ...contactSettings, phoneNumber: e.target.value })
                    }
                    placeholder="+1 (555) 123-4567"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="whatsappNumber">WhatsApp Number</Label>
                  <Input
                    id="whatsappNumber"
                    value={contactSettings.whatsappNumber}
                    onChange={(e) =>
                      setContactSettings({ ...contactSettings, whatsappNumber: e.target.value })
                    }
                    placeholder="+1 (555) 123-4567"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="address">Business Address</Label>
                  <Textarea
                    id="address"
                    value={contactSettings.address}
                    onChange={(e) =>
                      setContactSettings({ ...contactSettings, address: e.target.value })
                    }
                    rows={3}
                    placeholder="123 Main St, Suite 100&#10;San Francisco, CA 94105&#10;United States"
                  />
                </div>

                <Button onClick={saveContactSettings} disabled={upsertSettingMutation.isLoading}>
                  {upsertSettingMutation.isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save className="w-4 h-4 mr-2" />
                      Save Contact Info
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}

