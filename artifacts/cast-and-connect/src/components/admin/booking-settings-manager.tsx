import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Trash2, Loader2, Save, Clock, CalendarDays, Ban } from "lucide-react";

const DAY_NAMES = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

interface BookingSettingsData {
  timeSlots: string[];
  closedDays: number[];
  blockedDates: string[];
}

export function BookingSettingsManager() {
  const [settings, setSettings] = useState<BookingSettingsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [newTimeSlot, setNewTimeSlot] = useState("");
  const [newBlockedDate, setNewBlockedDate] = useState<Date | undefined>(undefined);

  const BASE = import.meta.env.BASE_URL;

  useEffect(() => {
    fetch(`${BASE}api/booking-settings`, { credentials: "include" })
      .then((r) => r.json())
      .then((data) => {
        setSettings(data);
        setLoading(false);
      });
  }, []);

  const handleSave = async () => {
    if (!settings) return;
    setSaving(true);
    setSaved(false);
    try {
      const res = await fetch(`${BASE}api/booking-settings`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(settings),
      });
      if (res.ok) {
        const data = await res.json();
        setSettings(data);
        setSaved(true);
        setTimeout(() => setSaved(false), 3000);
      }
    } finally {
      setSaving(false);
    }
  };

  const addTimeSlot = () => {
    if (!settings || !newTimeSlot.trim()) return;
    if (settings.timeSlots.includes(newTimeSlot.trim())) return;
    setSettings({ ...settings, timeSlots: [...settings.timeSlots, newTimeSlot.trim()] });
    setNewTimeSlot("");
  };

  const removeTimeSlot = (slot: string) => {
    if (!settings) return;
    setSettings({ ...settings, timeSlots: settings.timeSlots.filter((s) => s !== slot) });
  };

  const toggleClosedDay = (day: number) => {
    if (!settings) return;
    const closedDays = settings.closedDays.includes(day)
      ? settings.closedDays.filter((d) => d !== day)
      : [...settings.closedDays, day];
    setSettings({ ...settings, closedDays });
  };

  const addBlockedDate = () => {
    if (!settings || !newBlockedDate) return;
    const dateStr = newBlockedDate.toLocaleDateString("en-AU", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    if (settings.blockedDates.includes(dateStr)) return;
    setSettings({ ...settings, blockedDates: [...settings.blockedDates, dateStr] });
    setNewBlockedDate(undefined);
  };

  const removeBlockedDate = (date: string) => {
    if (!settings) return;
    setSettings({ ...settings, blockedDates: settings.blockedDates.filter((d) => d !== date) });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (!settings) return null;

  return (
    <div className="space-y-8">
      <Card className="border shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Clock className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-serif font-bold">Available Time Slots</h3>
              <p className="text-sm text-muted-foreground">Times customers can choose when booking</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mb-4">
            {settings.timeSlots
              .sort((a, b) => {
                const toMin = (t: string) => {
                  const [time, period] = t.split(" ");
                  let [h, m] = time.split(":").map(Number);
                  if (period === "PM" && h !== 12) h += 12;
                  if (period === "AM" && h === 12) h = 0;
                  return h * 60 + m;
                };
                return toMin(a) - toMin(b);
              })
              .map((slot) => (
                <div
                  key={slot}
                  className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2 text-sm"
                >
                  <span>{slot}</span>
                  <button
                    onClick={() => removeTimeSlot(slot)}
                    className="text-muted-foreground hover:text-red-500 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
          </div>

          <div className="flex gap-2">
            <Input
              value={newTimeSlot}
              onChange={(e) => setNewTimeSlot(e.target.value)}
              placeholder="e.g. 5:00 PM"
              className="max-w-[200px]"
              onKeyDown={(e) => e.key === "Enter" && addTimeSlot()}
            />
            <Button variant="outline" size="sm" onClick={addTimeSlot} disabled={!newTimeSlot.trim()}>
              <Plus className="w-4 h-4 mr-1" />
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <CalendarDays className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-serif font-bold">Closed Days</h3>
              <p className="text-sm text-muted-foreground">Days of the week you don't operate</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {DAY_NAMES.map((dayName, idx) => (
              <button
                key={idx}
                onClick={() => toggleClosedDay(idx)}
                className={`py-3 px-4 rounded-xl text-sm font-medium transition-all border ${
                  settings.closedDays.includes(idx)
                    ? "bg-red-50 border-red-200 text-red-700"
                    : "bg-green-50 border-green-200 text-green-700"
                }`}
              >
                {dayName}
                <div className="text-xs mt-1 opacity-70">
                  {settings.closedDays.includes(idx) ? "Closed" : "Open"}
                </div>
              </button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border shadow-sm">
        <CardContent className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Ban className="w-5 h-5 text-primary" />
            </div>
            <div>
              <h3 className="text-lg font-serif font-bold">Blocked Dates</h3>
              <p className="text-sm text-muted-foreground">Specific dates that are unavailable (holidays, fully booked, etc.)</p>
            </div>
          </div>

          {settings.blockedDates.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {settings.blockedDates.sort().map((date) => (
                <div
                  key={date}
                  className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-lg px-3 py-2 text-sm text-red-700"
                >
                  <span>{date}</span>
                  <button
                    onClick={() => removeBlockedDate(date)}
                    className="hover:text-red-900 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-4 items-start">
            <Calendar
              mode="single"
              selected={newBlockedDate}
              onSelect={setNewBlockedDate}
              disabled={(date) => {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                return date < today;
              }}
              className="rounded-xl border shadow-sm"
            />
            <Button
              variant="outline"
              onClick={addBlockedDate}
              disabled={!newBlockedDate}
              className="whitespace-nowrap"
            >
              <Plus className="w-4 h-4 mr-1" />
              Block This Date
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="flex items-center gap-4">
        <Button
          onClick={handleSave}
          disabled={saving}
          className="bg-primary text-white hover:bg-primary/90 px-8 h-12"
        >
          {saving ? (
            <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Saving...</>
          ) : (
            <><Save className="w-4 h-4 mr-2" /> Save Booking Settings</>
          )}
        </Button>
        {saved && <span className="text-sm text-green-600 font-medium">Settings saved successfully</span>}
      </div>
    </div>
  );
}
