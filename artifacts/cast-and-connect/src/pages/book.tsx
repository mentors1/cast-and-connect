import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { motion } from "framer-motion";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Anchor, ArrowLeft, CalendarDays, Clock, Users, CheckCircle2, Loader2 } from "lucide-react";
import { useListPackages } from "@workspace/api-client-react";

interface BookingSettings {
  timeSlots: string[];
  closedDays: number[];
  blockedDates: string[];
}

const fadeIn = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6 } },
};

export default function Book() {
  const [, navigate] = useLocation();
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const preselectedPackage = params.get("package") || "";
  const preselectedSpot = params.get("spot") || "";

  const { data: packages } = useListPackages();

  const [bookingSettings, setBookingSettings] = useState<BookingSettings | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [guests, setGuests] = useState("1");
  const [selectedPackage, setSelectedPackage] = useState(preselectedPackage);
  const [message, setMessage] = useState(preselectedSpot ? `Interested in fishing at ${preselectedSpot}` : "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    fetch(`${import.meta.env.BASE_URL}api/booking-settings`)
      .then((r) => r.json())
      .then(setBookingSettings);
  }, []);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const closedDays = bookingSettings?.closedDays ?? [0];
  const blockedDateStrings = bookingSettings?.blockedDates ?? [];
  const timeSlots = (bookingSettings?.timeSlots ?? []).sort((a, b) => {
    const toMin = (t: string) => {
      const [time, period] = t.split(" ");
      let [h, m] = time.split(":").map(Number);
      if (period === "PM" && h !== 12) h += 12;
      if (period === "AM" && h === 12) h = 0;
      return h * 60 + m;
    };
    return toMin(a) - toMin(b);
  });

  const isDateBlocked = (date: Date) => {
    if (date < today) return true;
    if (closedDays.includes(date.getDay())) return true;
    const dateStr = date.toLocaleDateString("en-AU", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
    return blockedDateStrings.includes(dateStr);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDate || !selectedTime || !name || !email || !phone) return;

    setIsSubmitting(true);
    try {
      const dateStr = selectedDate.toLocaleDateString("en-AU", {
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      });

      const res = await fetch(`${import.meta.env.BASE_URL}api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name,
          email,
          phone,
          date: dateStr,
          time: selectedTime,
          packageName: selectedPackage || null,
          spotName: preselectedSpot || null,
          guests,
          message: message || null,
        }),
      });
      if (!res.ok) throw new Error("Failed to submit booking");

      setIsSubmitted(true);
    } catch {
      alert("Something went wrong. Please try again or contact us directly.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSubmitted) {
    return (
      <div className="min-h-screen bg-[#f0f5f3] flex items-center justify-center px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center max-w-md"
        >
          <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
            <CheckCircle2 className="w-10 h-10 text-green-600" />
          </div>
          <h1 className="text-3xl font-serif font-bold text-foreground mb-4">Booking Request Sent</h1>
          <p className="text-muted-foreground text-lg mb-2">
            Thank you, {name}! We've received your booking request for{" "}
            <span className="font-medium text-foreground">
              {selectedDate?.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
            </span>{" "}
            at <span className="font-medium text-foreground">{selectedTime}</span>.
          </p>
          <p className="text-muted-foreground mb-8">
            Our team will be in touch within 24 hours to confirm your spot.
          </p>
          <Button
            onClick={() => navigate("/")}
            className="bg-primary text-white hover:bg-primary/90 rounded-full px-8 h-12"
          >
            Back to Home
          </Button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f0f5f3]">
      <header className="bg-[#0d2b45] py-6">
        <div className="container mx-auto px-6 flex items-center justify-between">
          <button onClick={() => navigate("/")} className="flex items-center gap-2 group">
            <Anchor className="w-7 h-7 text-primary" />
            <span className="text-xl font-serif font-bold text-white">Cast & Connect</span>
          </button>
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-2 text-white/70 hover:text-white transition-colors text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Site
          </button>
        </div>
      </header>

      <div className="container mx-auto px-6 py-12 md:py-16">
        <motion.div initial="hidden" animate="visible" variants={fadeIn} className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4">Book Your Adventure</h1>
          <div className="w-24 h-1 bg-primary mx-auto rounded-full mb-6" />
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Pick your preferred date and time, and we'll confirm your spot on the bus.
          </p>
        </motion.div>

        <form onSubmit={handleSubmit}>
          <div className="grid lg:grid-cols-[1fr_1fr] gap-8 max-w-5xl mx-auto">
            <motion.div initial="hidden" animate="visible" variants={fadeIn} className="space-y-8">
              <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <CalendarDays className="w-5 h-5 text-primary" />
                    </div>
                    <h2 className="text-xl font-serif font-bold">Select a Date</h2>
                  </div>
                  <div className="flex justify-center">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      disabled={isDateBlocked}
                      className="rounded-xl border shadow-sm w-full [--cell-size:3rem] text-base"
                    />
                  </div>
                  {selectedDate && (
                    <p className="text-center mt-4 text-sm text-muted-foreground">
                      Selected:{" "}
                      <span className="font-medium text-foreground">
                        {selectedDate.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                      </span>
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Clock className="w-5 h-5 text-primary" />
                    </div>
                    <h2 className="text-xl font-serif font-bold">Select a Time</h2>
                  </div>
                  <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                    {timeSlots.map((time) => (
                      <button
                        key={time}
                        type="button"
                        onClick={() => setSelectedTime(time)}
                        className={`py-3 px-2 rounded-xl text-sm font-medium transition-all ${
                          selectedTime === time
                            ? "bg-primary text-white shadow-md shadow-primary/20"
                            : "bg-white border border-border hover:border-primary hover:text-primary"
                        }`}
                      >
                        {time}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="space-y-8"
            >
              <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Users className="w-5 h-5 text-primary" />
                    </div>
                    <h2 className="text-xl font-serif font-bold">Your Details</h2>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <Label htmlFor="name" className="text-sm font-medium mb-1.5 block">Full Name</Label>
                      <Input
                        id="name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Your full name"
                        required
                        className="rounded-xl h-12"
                      />
                    </div>
                    <div>
                      <Label htmlFor="email" className="text-sm font-medium mb-1.5 block">Email</Label>
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        required
                        className="rounded-xl h-12"
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone" className="text-sm font-medium mb-1.5 block">Phone Number</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="04XX XXX XXX"
                        required
                        className="rounded-xl h-12"
                      />
                    </div>
                    <div>
                      <Label htmlFor="guests" className="text-sm font-medium mb-1.5 block">Number of Guests</Label>
                      <Input
                        id="guests"
                        type="number"
                        min="1"
                        max="20"
                        value={guests}
                        onChange={(e) => setGuests(e.target.value)}
                        className="rounded-xl h-12"
                      />
                    </div>
                    {(packages ?? []).length > 0 && (
                      <div>
                        <Label htmlFor="package" className="text-sm font-medium mb-1.5 block">Preferred Package</Label>
                        <select
                          id="package"
                          value={selectedPackage}
                          onChange={(e) => setSelectedPackage(e.target.value)}
                          className="w-full h-12 rounded-xl border border-input bg-background px-3 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        >
                          <option value="">No preference</option>
                          {(packages ?? []).map((pkg) => (
                            <option key={pkg.id} value={pkg.title}>
                              {pkg.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                    <div>
                      <Label htmlFor="message" className="text-sm font-medium mb-1.5 block">Message (optional)</Label>
                      <Textarea
                        id="message"
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        placeholder="Any questions or special requests?"
                        rows={3}
                        className="rounded-xl resize-none"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                <CardContent className="p-6 md:p-8">
                  <h3 className="font-serif font-bold text-lg mb-4">Booking Summary</h3>
                  <div className="space-y-3 text-sm mb-6">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date</span>
                      <span className="font-medium">
                        {selectedDate
                          ? selectedDate.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" })
                          : "Not selected"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Time</span>
                      <span className="font-medium">{selectedTime || "Not selected"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Guests</span>
                      <span className="font-medium">{guests}</span>
                    </div>
                    {selectedPackage && (
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Package</span>
                        <span className="font-medium">{selectedPackage}</span>
                      </div>
                    )}
                  </div>

                  <Button
                    type="submit"
                    disabled={!selectedDate || !selectedTime || !name || !email || !phone || isSubmitting}
                    className="w-full bg-primary text-white hover:bg-primary/90 rounded-full h-14 text-lg font-medium shadow-lg shadow-primary/20 disabled:opacity-50"
                  >
                    {isSubmitting ? "Submitting..." : "Confirm Booking"}
                  </Button>
                  <p className="text-xs text-muted-foreground text-center mt-4">
                    Our team will confirm availability and get in touch within 24 hours.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>
        </form>
      </div>
    </div>
  );
}
