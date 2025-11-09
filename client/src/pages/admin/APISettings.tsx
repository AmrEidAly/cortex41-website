import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Loader2, Check, X, AlertCircle, Eye, EyeOff } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function APISettings() {
  const { t } = useTranslation();
  const [googleApiKey, setGoogleApiKey] = useState("");
  const [showKey, setShowKey] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  // Fetch current Google API key setting
  const { data: currentSetting, isLoading: isLoadingCurrent, refetch } = trpc.apiSettings.getByProvider.useQuery(
    { provider: "google" },
    { enabled: true }
  );

  // Save API key mutation
  const saveApiKeyMutation = trpc.apiSettings.saveApiKey.useMutation({
    onSuccess: () => {
      toast.success(t("admin.apiSettings.saved"));
      setGoogleApiKey("");
      refetch();
    },
    onError: (error) => {
      toast.error(t("admin.apiSettings.saveFailed") + ": " + error.message);
    },
  });

  // Validate API key mutation
  const validateApiKeyMutation = trpc.apiSettings.validateApiKey.useMutation({
    onSuccess: (data) => {
      if (data.success) {
        toast.success(data.message);
        refetch();
      } else {
        toast.error(data.message);
      }
    },
    onError: (error) => {
      toast.error(t("admin.apiSettings.validationFailed") + ": " + error.message);
    },
  });

  // Toggle active status mutation
  const toggleActiveMutation = trpc.apiSettings.toggleActive.useMutation({
    onSuccess: () => {
      toast.success(t("admin.apiSettings.updated"));
      refetch();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  const handleSaveApiKey = async () => {
    if (!googleApiKey.trim()) {
      toast.error(t("admin.apiSettings.keyRequired"));
      return;
    }

    setIsLoading(true);
    try {
      await saveApiKeyMutation.mutateAsync({
        provider: "google",
        apiKey: googleApiKey,
        metadata: { service: "translate" },
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleValidateKey = async () => {
    setIsTesting(true);
    try {
      await validateApiKeyMutation.mutateAsync({ provider: "google" });
    } finally {
      setIsTesting(false);
    }
  };

  const handleToggleActive = async () => {
    if (currentSetting) {
      await toggleActiveMutation.mutateAsync({
        provider: "google",
        isActive: !currentSetting.isActive,
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">{t("admin.apiSettings.title")}</h1>
        <p className="text-gray-600 mt-2">{t("admin.apiSettings.subtitle")}</p>
      </div>

      {/* Google Translate API Settings */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <img
                  src="https://www.gstatic.com/devrel-devsite/prod/v2210deb920920cd0bd1943a1d8b5e0f920f0b5b6b9a9eef5d1e5c5b5e5c5b5e/google_favicon.ico"
                  alt="Google"
                  className="w-5 h-5"
                />
                Google Translate API
              </CardTitle>
              <CardDescription>{t("admin.apiSettings.googleDescription")}</CardDescription>
            </div>
            {currentSetting && (
              <Badge variant={currentSetting.isActive ? "default" : "secondary"}>
                {currentSetting.isActive ? t("admin.apiSettings.active") : t("admin.apiSettings.inactive")}
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Current Status */}
          {currentSetting && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-600">{t("admin.apiSettings.validationStatus")}</p>
                <div className="mt-2 flex items-center gap-2">
                  {currentSetting.validationStatus === "valid" && (
                    <>
                      <Check className="w-5 h-5 text-green-500" />
                      <span className="text-green-600 font-medium">{t("admin.apiSettings.valid")}</span>
                    </>
                  )}
                  {currentSetting.validationStatus === "invalid" && (
                    <>
                      <X className="w-5 h-5 text-red-500" />
                      <span className="text-red-600 font-medium">{t("admin.apiSettings.invalid")}</span>
                    </>
                  )}
                  {currentSetting.validationStatus === "unknown" && (
                    <>
                      <AlertCircle className="w-5 h-5 text-yellow-500" />
                      <span className="text-yellow-600 font-medium">{t("admin.apiSettings.unknown")}</span>
                    </>
                  )}
                </div>
              </div>
              {currentSetting.lastValidated && (
                <div>
                  <p className="text-sm font-medium text-gray-600">{t("admin.apiSettings.lastValidated")}</p>
                  <p className="mt-2 text-sm">
                    {new Date(currentSetting.lastValidated).toLocaleString()}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* API Key Input */}
          <div className="space-y-2">
            <label className="block text-sm font-medium">{t("admin.apiSettings.apiKey")}</label>
            <div className="relative">
              <Input
                type={showKey ? "text" : "password"}
                placeholder={t("admin.apiSettings.apiKeyPlaceholder")}
                value={googleApiKey}
                onChange={(e) => setGoogleApiKey(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowKey(!showKey)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
              >
                {showKey ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {t("admin.apiSettings.getKeyInstructions")}
              <a
                href="https://cloud.google.com/docs/authentication/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-600 hover:underline ml-1"
              >
                {t("admin.apiSettings.learnMore")}
              </a>
            </p>
          </div>

          {/* Info Alert */}
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              {t("admin.apiSettings.infoAlert")}
            </AlertDescription>
          </Alert>

          {/* Action Buttons */}
          <div className="flex gap-3 flex-wrap">
            <Button
              onClick={handleSaveApiKey}
              disabled={!googleApiKey.trim() || isLoading}
              className="flex items-center gap-2"
            >
              {isLoading && <Loader2 className="w-4 h-4 animate-spin" />}
              {t("admin.apiSettings.saveKey")}
            </Button>

            {currentSetting && currentSetting.validationStatus !== "unknown" && (
              <Button
                onClick={handleValidateKey}
                variant="outline"
                disabled={isTesting}
                className="flex items-center gap-2"
              >
                {isTesting && <Loader2 className="w-4 h-4 animate-spin" />}
                {t("admin.apiSettings.testConnection")}
              </Button>
            )}

            {currentSetting && (
              <Button
                onClick={handleToggleActive}
                variant={currentSetting.isActive ? "destructive" : "default"}
              >
                {currentSetting.isActive
                  ? t("admin.apiSettings.disable")
                  : t("admin.apiSettings.enable")}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Translation Features */}
      <Card>
        <CardHeader>
          <CardTitle>{t("admin.apiSettings.translationFeatures")}</CardTitle>
          <CardDescription>{t("admin.apiSettings.featuresDescription")}</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            <li className="flex items-start gap-3">
              <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">{t("admin.apiSettings.feature1Title")}</p>
                <p className="text-sm text-gray-600">{t("admin.apiSettings.feature1Desc")}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">{t("admin.apiSettings.feature2Title")}</p>
                <p className="text-sm text-gray-600">{t("admin.apiSettings.feature2Desc")}</p>
              </div>
            </li>
            <li className="flex items-start gap-3">
              <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="font-medium">{t("admin.apiSettings.feature3Title")}</p>
                <p className="text-sm text-gray-600">{t("admin.apiSettings.feature3Desc")}</p>
              </div>
            </li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}

