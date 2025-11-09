import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import {
  Plus,
  Trash2,
  CheckCircle,
  XCircle,
  Globe,
  Zap,
  BarChart3,
  Upload,
} from "lucide-react";

interface Language {
  id: number;
  siteId: string;
  languageCode: string;
  languageName: string;
  nativeName: string;
  isDefault: boolean;
  isRTL: boolean;
  isActive: boolean;
  sortOrder: number;
}

interface Translation {
  id: number;
  siteId: string;
  contentKey: string;
  contentType: string;
  languageCode: string;
  value: string;
  originalValue?: string;
  isAutoTranslated: boolean;
  isApproved: boolean;
  approvedBy?: number;
  approvedAt?: string;
  context?: string;
  createdAt: string;
  updatedAt: string;
}

interface TranslationStat {
  id: number;
  siteId: string;
  languageCode: string;
  totalKeys: number;
  translatedKeys: number;
  approvedKeys: number;
  autoTranslatedKeys: number;
  completionPercentage: number;
  lastUpdated: string;
}

export default function TranslationManager() {
  const [activeTab, setActiveTab] = useState("languages");
  const [selectedLanguage, setSelectedLanguage] = useState<string>("");
  const [apiKey, setApiKey] = useState<string>("");
  const [showAddLanguage, setShowAddLanguage] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteLanguageCode, setDeleteLanguageCode] = useState<string>("");
  const [isTranslating, setIsTranslating] = useState(false);

  // Form state for adding language
  const [newLanguage, setNewLanguage] = useState({
    languageCode: "",
    languageName: "",
    nativeName: "",
    isDefault: false,
    isRTL: false,
    sortOrder: 0,
  });

  // Queries
  const { data: languages, refetch: refetchLanguages } =
    trpc.translationDb.getSupportedLanguages.useQuery();
  const { data: stats } = trpc.translationDb.getStatistics.useQuery();
  const { data: translations, refetch: refetchTranslations } =
    trpc.translationDb.getTranslations.useQuery(
      { languageCode: selectedLanguage },
      { enabled: !!selectedLanguage }
    );

  // Mutations
  const addLanguageMutation = trpc.translationDb.addLanguage.useMutation({
    onSuccess: () => {
      toast.success("Language added successfully");
      setShowAddLanguage(false);
      setNewLanguage({
        languageCode: "",
        languageName: "",
        nativeName: "",
        isDefault: false,
        isRTL: false,
        sortOrder: 0,
      });
      refetchLanguages();
    },
    onError: (error) => {
      toast.error(`Failed to add language: ${error.message}`);
    },
  });

  const autoTranslateMutation =
    trpc.translationDb.autoTranslateLanguage.useMutation({
      onSuccess: (result) => {
        toast.success(
          `Translated ${result.translated} of ${result.total} items`
        );
        if (result.errors && result.errors.length > 0) {
          toast.error(`${result.errors.length} items failed to translate`);
        }
        refetchTranslations();
      },
      onError: (error) => {
        toast.error(`Translation failed: ${error.message}`);
      },
    });

  const approveMutation = trpc.translationDb.approveTranslation.useMutation({
    onSuccess: () => {
      toast.success("Translation approved");
      refetchTranslations();
    },
    onError: (error) => {
      toast.error(`Failed to approve: ${error.message}`);
    },
  });

  const rejectMutation = trpc.translationDb.rejectTranslation.useMutation({
    onSuccess: () => {
      toast.success("Translation rejected");
      refetchTranslations();
    },
    onError: (error) => {
      toast.error(`Failed to reject: ${error.message}`);
    },
  });

  const handleAddLanguage = async () => {
    if (!newLanguage.languageCode || !newLanguage.languageName) {
      toast.error("Please fill in all required fields");
      return;
    }
    await addLanguageMutation.mutateAsync(newLanguage);
  };

  const handleAutoTranslate = async () => {
    if (!selectedLanguage) {
      toast.error("Please select a target language");
      return;
    }
    if (!apiKey) {
      toast.error("Please enter your Google Translate API key");
      return;
    }

    setIsTranslating(true);
    try {
      await autoTranslateMutation.mutateAsync({
        sourceLanguageCode: "en",
        targetLanguageCode: selectedLanguage,
        apiKey,
      });
    } finally {
      setIsTranslating(false);
    }
  };

  const getLanguageName = (code: string) => {
    return languages?.find((l) => l.languageCode === code)?.nativeName || code;
  };

  const getLanguageStat = (code: string) => {
    return stats?.find((s) => s.languageCode === code);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Translation Manager</h1>
          <p className="text-gray-400 mt-2">
            Manage multilingual content with database-backed translations
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="languages" className="flex items-center gap-2">
            <Globe className="w-4 h-4" />
            Languages
          </TabsTrigger>
          <TabsTrigger value="translations" className="flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Translations
          </TabsTrigger>
          <TabsTrigger value="statistics" className="flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Statistics
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Upload className="w-4 h-4" />
            Settings
          </TabsTrigger>
        </TabsList>

        {/* Languages Tab */}
        <TabsContent value="languages" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Supported Languages</h2>
            <Dialog open={showAddLanguage} onOpenChange={setShowAddLanguage}>
              <DialogTrigger asChild>
                <Button className="gap-2">
                  <Plus className="w-4 h-4" />
                  Add Language
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Add New Language</DialogTitle>
                  <DialogDescription>
                    Add a new language to your translation system
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Language Code (e.g., en, ar, sq, de)
                    </label>
                    <Input
                      placeholder="en"
                      value={newLanguage.languageCode}
                      onChange={(e) =>
                        setNewLanguage({
                          ...newLanguage,
                          languageCode: e.target.value.toLowerCase(),
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Language Name (English)
                    </label>
                    <Input
                      placeholder="English"
                      value={newLanguage.languageName}
                      onChange={(e) =>
                        setNewLanguage({
                          ...newLanguage,
                          languageName: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Native Name
                    </label>
                    <Input
                      placeholder="English"
                      value={newLanguage.nativeName}
                      onChange={(e) =>
                        setNewLanguage({
                          ...newLanguage,
                          nativeName: e.target.value,
                        })
                      }
                    />
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newLanguage.isDefault}
                        onChange={(e) =>
                          setNewLanguage({
                            ...newLanguage,
                            isDefault: e.target.checked,
                          })
                        }
                      />
                      <span className="text-sm">Set as Default</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={newLanguage.isRTL}
                        onChange={(e) =>
                          setNewLanguage({
                            ...newLanguage,
                            isRTL: e.target.checked,
                          })
                        }
                      />
                      <span className="text-sm">Right-to-Left (RTL)</span>
                    </label>
                  </div>
                  <Button
                    onClick={handleAddLanguage}
                    disabled={addLanguageMutation.isPending}
                    className="w-full"
                  >
                    {addLanguageMutation.isPending
                      ? "Adding..."
                      : "Add Language"}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid gap-4">
            {languages?.map((lang) => {
              const stat = getLanguageStat(lang.languageCode);
              return (
                <div
                  key={lang.id}
                  className="border border-gray-700 rounded-lg p-4 flex items-center justify-between hover:bg-gray-900/50 transition"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <div>
                        <h3 className="font-semibold">
                          {lang.nativeName}{" "}
                          {lang.isDefault && (
                            <span className="text-xs bg-purple-500/20 text-purple-300 px-2 py-1 rounded ml-2">
                              Default
                            </span>
                          )}
                        </h3>
                        <p className="text-sm text-gray-400">
                          Code: {lang.languageCode}
                          {lang.isRTL && " • RTL"}
                        </p>
                      </div>
                    </div>
                    {stat && (
                      <div className="mt-2 text-sm text-gray-400">
                        <div className="flex items-center gap-4">
                          <span>
                            {stat.approvedKeys} / {stat.totalKeys} approved
                          </span>
                          <div className="w-32 bg-gray-700 rounded-full h-2">
                            <div
                              className="bg-purple-500 h-2 rounded-full transition"
                              style={{
                                width: `${stat.completionPercentage}%`,
                              }}
                            />
                          </div>
                          <span className="font-semibold">
                            {stat.completionPercentage}%
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {!lang.isDefault && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setDeleteLanguageCode(lang.languageCode);
                          setShowDeleteConfirm(true);
                        }}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          <AlertDialog open={showDeleteConfirm} onOpenChange={setShowDeleteConfirm}>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Language</AlertDialogTitle>
                <AlertDialogDescription>
                  Are you sure you want to delete this language? This action
                  cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction className="bg-red-600 hover:bg-red-700">
                Delete
              </AlertDialogAction>
            </AlertDialogContent>
          </AlertDialog>
        </TabsContent>

        {/* Translations Tab */}
        <TabsContent value="translations" className="space-y-4">
          <div className="space-y-4">
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium mb-2">
                  Select Language
                </label>
                <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a language" />
                  </SelectTrigger>
                  <SelectContent>
                    {languages?.map((lang) => (
                      <SelectItem key={lang.id} value={lang.languageCode}>
                        {lang.nativeName} ({lang.languageCode})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              {selectedLanguage && selectedLanguage !== "en" && (
                <Button
                  onClick={handleAutoTranslate}
                  disabled={isTranslating || !apiKey}
                  className="gap-2"
                >
                  <Zap className="w-4 h-4" />
                  {isTranslating ? "Translating..." : "Auto-Translate"}
                </Button>
              )}
            </div>

            {selectedLanguage && selectedLanguage !== "en" && (
              <div>
                <label className="block text-sm font-medium mb-2">
                  Google Translate API Key
                </label>
                <Input
                  type="password"
                  placeholder="Enter your Google Translate API key"
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                />
                <p className="text-xs text-gray-400 mt-1">
                  Your API key is only used for this session and not stored
                </p>
              </div>
            )}
          </div>

          {selectedLanguage && (
            <div className="border border-gray-700 rounded-lg overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Content Key</TableHead>
                    <TableHead>Translation</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {translations &&
                    Object.entries(translations).map(([key, value]) => (
                      <TableRow key={key}>
                        <TableCell className="font-mono text-sm">
                          {key}
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {typeof value === "string" ? value : JSON.stringify(value)}
                        </TableCell>
                        <TableCell>
                          <span className="text-xs bg-green-500/20 text-green-300 px-2 py-1 rounded">
                            Translated
                          </span>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm">
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </div>
          )}
        </TabsContent>

        {/* Statistics Tab */}
        <TabsContent value="statistics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats?.map((stat) => (
              <div
                key={stat.id}
                className="border border-gray-700 rounded-lg p-4"
              >
                <h3 className="font-semibold mb-3">
                  {getLanguageName(stat.languageCode)}
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Keys:</span>
                    <span className="font-semibold">{stat.totalKeys}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Translated:</span>
                    <span className="font-semibold">{stat.translatedKeys}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Approved:</span>
                    <span className="font-semibold">{stat.approvedKeys}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Auto-Translated:</span>
                    <span className="font-semibold">
                      {stat.autoTranslatedKeys}
                    </span>
                  </div>
                  <div className="pt-2 border-t border-gray-700">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-400">Completion:</span>
                      <span className="font-semibold text-purple-400">
                        {stat.completionPercentage}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2 mt-2">
                      <div
                        className="bg-gradient-to-r from-purple-500 to-cyan-500 h-2 rounded-full transition"
                        style={{
                          width: `${stat.completionPercentage}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-4">
          <div className="border border-gray-700 rounded-lg p-6">
            <h3 className="text-lg font-semibold mb-4">
              Translation System Settings
            </h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Default Language
                </label>
                <Select
                  value={languages?.find((l) => l.isDefault)?.languageCode || ""}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select default language" />
                  </SelectTrigger>
                  <SelectContent>
                    {languages?.map((lang) => (
                      <SelectItem key={lang.id} value={lang.languageCode}>
                        {lang.nativeName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <p className="text-sm text-gray-400">
                Configure your translation system settings here. All translations
                are stored in the database and can be managed through this interface.
              </p>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

