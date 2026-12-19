import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
  SheetFooter,
} from "@/components/ui/sheet";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { settingsApi } from "@/AppComponents/Utilities/apis/api";

const MONTHS = [
  "January", "February", "March", "April",
  "May", "June", "July", "August",
  "September", "October", "November", "December",
];

const GeneralSettings = ({ openSheet, setOpenSheet }: any) => {
  const [dateFormat, setDateFormat] = useState("DD/MM/YYYY");
  const [theme, setTheme] = useState("Light");
  const [sessionStartMonth, setSessionStartMonth] = useState("4"); // April default (1-indexed)
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;
    const fetchSettings = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await settingsApi.getAll();
        if (!response.success) {
          throw new Error("The settings request was not successful.");
        }
        if (cancelled) return;
        setDateFormat(response.data.date_format ?? "DD/MM/YYYY");
        setTheme(response.data.theme ?? "Light");
        setSessionStartMonth(response.data.session_start_month ?? "4");
      } catch (err) {
        console.error("Failed to load general settings:", err);
        if (!cancelled) {
          setError("Unable to load settings. Please check your access and try again.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    void fetchSettings();
    return () => {
      cancelled = true;
    };
  }, []);

  const saveGeneralSettings = async () => {
    setSaving(true);
    setError("");
    try {
      const response = await settingsApi.update({
        date_format: dateFormat,
        theme,
        session_start_month: sessionStartMonth,
      });
      if (!response.success) {
        throw new Error(response.message || "The settings update failed.");
      }
      setOpenSheet(null);
    } catch (err) {
      console.error("Failed to save general settings:", err);
      setError("Unable to save settings. Please check your access and try again.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <Sheet
        open={openSheet === "general"}
        onOpenChange={(open) => !open && setOpenSheet(null)}
      >
        <SheetContent className="flex flex-col h-full overflow-hidden">
          <SheetHeader>
            <SheetTitle>General Settings</SheetTitle>
            <SheetDescription>
              Configure your application preferences
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto space-y-4 p-4">
            {loading && (
              <p role="status" className="text-sm text-muted-foreground">
                Loading settings…
              </p>
            )}
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
             {/* Session Start Month */}
            <div className="space-y-2">
              <Label htmlFor="session-start-month">Session Start Month</Label>
              <Select value={sessionStartMonth} onValueChange={setSessionStartMonth}>
                <SelectTrigger id="session-start-month">
                  <SelectValue placeholder="Select session start month" />
                </SelectTrigger>
                <SelectContent>
                  {MONTHS.map((month, index) => (
                    <SelectItem key={index} value={String(index + 1)}>
                      {month}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="date-format">Date Format</Label>
              <Select value={dateFormat} onValueChange={setDateFormat}>
                <SelectTrigger id="date-format">
                  <SelectValue placeholder="Select date format" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                  <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                  <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="theme">Theme</Label>
              <Select value={theme} onValueChange={setTheme}>
                <SelectTrigger id="theme">
                  <SelectValue placeholder="Select theme" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Light">Light</SelectItem>
                  <SelectItem value="Dark">Dark</SelectItem>
                  <SelectItem value="System">System</SelectItem>
                </SelectContent>
              </Select>
            </div>           
          </div>
          <SheetFooter>
            <Button onClick={saveGeneralSettings} disabled={loading || saving}>
              {saving ? "Saving…" : "Save"}
            </Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default GeneralSettings;
