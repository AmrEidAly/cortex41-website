import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { trpc } from '@/lib/trpc';
import { Loader2, Check, AlertCircle, RefreshCw } from 'lucide-react';

export default function TranslationSettings() {
  const [apiKey, setApiKey] = useState('');
  const [showApiKey, setShowApiKey] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState('all');

  // Get API key status
  const { data: apiKeyStatus, isLoading: isLoadingStatus, refetch: refetchStatus } = trpc.translation.getApiKeyStatus.useQuery();

  // Get translation statistics
  const { data: stats, isLoading: isLoadingStats, refetch: refetchStats } = trpc.translation.getStatistics.useQuery();

  // Set API key mutation
  const setApiKeyMutation = trpc.translation.setApiKey.useMutation({
    onSuccess: () => {
      toast.success('API key updated successfully');
      setApiKey('');
      refetchStatus();
    },
    onError: (error) => {
      toast.error(`Failed to update API key: ${error.message}`);
    },
  });

  // Translate all mutation
  const translateAllMutation = trpc.translation.translateAll.useMutation({
    onSuccess: () => {
      toast.success('All languages translated successfully');
      setIsTranslating(false);
      refetchStats();
    },
    onError: (error) => {
      toast.error(`Translation failed: ${error.message}`);
      setIsTranslating(false);
    },
  });

  // Translate specific language mutation
  const translateLanguageMutation = trpc.translation.translateLanguage.useMutation({
    onSuccess: () => {
      toast.success(`${selectedLanguage} translated successfully`);
      setIsTranslating(false);
      refetchStats();
    },
    onError: (error) => {
      toast.error(`Translation failed: ${error.message}`);
      setIsTranslating(false);
    },
  });

  const handleSetApiKey = async () => {
    if (!apiKey.trim()) {
      toast.error('Please enter an API key');
      return;
    }

    await setApiKeyMutation.mutateAsync({ apiKey });
  };

  const handleTranslateAll = async () => {
    if (!apiKeyStatus?.configured) {
      toast.error('Please configure Google Translate API key first');
      return;
    }

    setIsTranslating(true);
    await translateAllMutation.mutateAsync({ sourceLanguage: 'en' });
  };

  const handleTranslateLanguage = async () => {
    if (!apiKeyStatus?.configured) {
      toast.error('Please configure Google Translate API key first');
      return;
    }

    if (selectedLanguage === 'all') {
      toast.error('Please select a specific language');
      return;
    }

    setIsTranslating(true);
    await translateLanguageMutation.mutateAsync({
      sourceLanguage: 'en',
      targetLanguage: selectedLanguage,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold mb-2">Translation Settings</h1>
        <p className="text-muted-foreground">Manage automated translations using Google Translate API</p>
      </div>

      {/* API Key Configuration */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Google Translate API Configuration</h2>

        <div className="space-y-4">
          {/* Current Status */}
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <div className="flex items-center gap-3">
              {apiKeyStatus?.configured ? (
                <>
                  <Check className="w-5 h-5 text-green-500" />
                  <div>
                    <p className="font-medium">API Key Configured</p>
                    <p className="text-sm text-muted-foreground">
                      Key ending in: ...{apiKeyStatus.lastFour}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <AlertCircle className="w-5 h-5 text-yellow-500" />
                  <div>
                    <p className="font-medium">API Key Not Configured</p>
                    <p className="text-sm text-muted-foreground">
                      Add your Google Translate API key to enable automatic translations
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* API Key Input */}
          <div className="space-y-2">
            <label className="block text-sm font-medium">Google Translate API Key</label>
            <div className="flex gap-2">
              <Input
                type={showApiKey ? 'text' : 'password'}
                placeholder="Enter your Google Translate API key"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                className="flex-1"
              />
              <Button
                variant="outline"
                onClick={() => setShowApiKey(!showApiKey)}
              >
                {showApiKey ? 'Hide' : 'Show'}
              </Button>
            </div>
            <p className="text-xs text-muted-foreground">
              Get your API key from{' '}
              <a
                href="https://console.cloud.google.com/apis/library/translate.googleapis.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Google Cloud Console
              </a>
            </p>
          </div>

          {/* Save Button */}
          <Button
            onClick={handleSetApiKey}
            disabled={setApiKeyMutation.isPending || !apiKey.trim()}
            className="w-full"
          >
            {setApiKeyMutation.isPending ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              'Save API Key'
            )}
          </Button>
        </div>
      </Card>

      {/* Translation Statistics */}
      {stats && (
        <Card className="p-6">
          <h2 className="text-xl font-semibold mb-4">Translation Statistics</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {Object.entries(stats).map(([lang, stat]: [string, any]) => (
              <div key={lang} className="p-4 bg-muted rounded-lg">
                <p className="font-medium text-sm">{stat.name}</p>
                <p className="text-2xl font-bold mt-2">{stat.totalKeys}</p>
                <p className="text-xs text-muted-foreground mt-1">Translation Keys</p>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Translation Controls */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">Translate Content</h2>

        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Automatically translate all content from English to other languages using Google Translate API.
          </p>

          {/* Language Selection */}
          <div className="space-y-2">
            <label className="block text-sm font-medium">Select Language</label>
            <select
              value={selectedLanguage}
              onChange={(e) => setSelectedLanguage(e.target.value)}
              className="w-full px-3 py-2 border border-input rounded-md bg-background"
            >
              <option value="all">All Languages (AR, SQ, DE)</option>
              <option value="ar">Arabic (AR)</option>
              <option value="sq">Albanian (SQ)</option>
              <option value="de">German (DE)</option>
            </select>
          </div>

          {/* Translate Buttons */}
          <div className="flex gap-2">
            {selectedLanguage === 'all' ? (
              <Button
                onClick={handleTranslateAll}
                disabled={isTranslating || !apiKeyStatus?.configured}
                className="flex-1"
              >
                {isTranslating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Translating...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Translate All Languages
                  </>
                )}
              </Button>
            ) : (
              <Button
                onClick={handleTranslateLanguage}
                disabled={isTranslating || !apiKeyStatus?.configured}
                className="flex-1"
              >
                {isTranslating ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Translating...
                  </>
                ) : (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Translate {selectedLanguage.toUpperCase()}
                  </>
                )}
              </Button>
            )}
          </div>

          {/* Warning */}
          {!apiKeyStatus?.configured && (
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg flex gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm text-yellow-800">
                <p className="font-medium">API Key Required</p>
                <p>Please configure your Google Translate API key above before translating.</p>
              </div>
            </div>
          )}
        </div>
      </Card>

      {/* How to Get API Key */}
      <Card className="p-6">
        <h2 className="text-xl font-semibold mb-4">How to Get Your API Key</h2>

        <div className="space-y-3 text-sm">
          <ol className="list-decimal list-inside space-y-2">
            <li>Go to <a href="https://console.cloud.google.com" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">Google Cloud Console</a></li>
            <li>Create a new project or select an existing one</li>
            <li>Enable the Google Translate API</li>
            <li>Create a service account and generate an API key</li>
            <li>Copy the API key and paste it in the field above</li>
            <li>Click "Save API Key" to store it securely</li>
          </ol>

          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-blue-900">
              <strong>Note:</strong> Keep your API key secret. It grants access to your Google Cloud resources.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}

