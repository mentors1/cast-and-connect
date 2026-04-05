import { useState, useEffect } from "react";
import { useLocation, useSearch } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Anchor, ArrowLeft, ArrowRight, CalendarDays, Clock, Users, CheckCircle2, MapPin, DollarSign, Package } from "lucide-react";
import { useListPackages } from "@workspace/api-client-react";

interface BookingSettings {
  timeSlots: string[];
  closedDays: number[];
  blockedDates: string[];
}

interface PackageDetails {
  time: string;
  pickUp: string;
  dropOff: string;
  cost: string;
}

const PACKAGE_DETAILS: Record<string, PackageDetails> = {
  "Gear & Go": {
    time: "8:00 AM - 1:00 PM",
    pickUp: "Cairns CBD & Smithfield Shopping Centre",
    dropOff: "Same as pick-up location",
    cost: "$85 per person",
  },
  "Family Fishing": {
    time: "2:00 PM - 6:00 PM",
    pickUp: "Wharf 1 Fishing Pier / Trinity Inlet Wharf",
    dropOff: "Same as pick-up location",
    cost: "$65 per person",
  },
};

const PACKAGE_TIME_SLOTS: Record<string, string> = {
  "Gear & Go": "8:00 AM",
  "Family Fishing": "2:00 PM",
};

const PACKAGE_PAYMENT_LINKS: Record<string, string> = {
  "Gear & Go": "https://square.link/u/oqskqvNF",
  "Family Fishing": "https://square.link/u/Dn6Fi4KX",
};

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
  const [selectedPackage, setSelectedPackage] = useState(preselectedPackage);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [guests, setGuests] = useState("1");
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

  const selectedTime = PACKAGE_TIME_SLOTS[selectedPackage] || "";
  const details = PACKAGE_DETAILS[selectedPackage];
  const selectedPkgData = (packages ?? []).find((p) => p.title === selectedPackage);

  const handlePayAndBook = async () => {
    if (!selectedDate || !selectedTime || !name || !email || !phone || !selectedPackage) return;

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
          packageName: selectedPackage,
          spotName: preselectedSpot || null,
          guests,
          message: message || null,
        }),
      });
      if (!res.ok) throw new Error("Failed to save booking");

      const paymentLink = PACKAGE_PAYMENT_LINKS[selectedPackage];
      if (paymentLink) {
        window.open(paymentLink, "_blank");
      }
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
            <span className="font-medium text-foreground">{selectedPackage}</span> on{" "}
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
            Choose your package to get started. Each package has a set session time.
          </p>
        </motion.div>

        <div>
          <div className="max-w-4xl mx-auto space-y-8">
            <motion.div initial="hidden" animate="visible" variants={fadeIn}>
              <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                <CardContent className="p-6 md:p-8">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Package className="w-5 h-5 text-primary" />
                    </div>
                    <h2 className="text-xl font-serif font-bold">Step 1: Choose Your Package</h2>
                  </div>
                  <p className="text-sm text-muted-foreground mb-6 ml-[52px]">Select a package to see session times, pricing, and pick-up details.</p>

                  <div className="grid md:grid-cols-2 gap-4">
                    {(packages ?? []).map((pkg) => {
                      const isSelected = selectedPackage === pkg.title;
                      const pkgDetails = PACKAGE_DETAILS[pkg.title];
                      return (
                        <button
                          key={pkg.id}
                          type="button"
                          onClick={() => {
                            setSelectedPackage(pkg.title);
                            setSelectedDate(undefined);
                          }}
                          className={`relative text-left p-6 rounded-2xl border-2 transition-all duration-300 ${
                            isSelected
                              ? "border-primary bg-primary/5 shadow-md shadow-primary/10"
                              : "border-border bg-white hover:border-primary/40 hover:shadow-sm"
                          }`}
                        >
                          {isSelected && (
                            <div className="absolute top-4 right-4">
                              <CheckCircle2 className="w-6 h-6 text-primary" />
                            </div>
                          )}
                          <h3 className="text-lg font-serif font-bold mb-1">{pkg.title}</h3>
                          <p className="text-sm text-muted-foreground mb-3">{pkg.description}</p>
                          {pkgDetails && (
                            <div className="space-y-2">
                              <div className="flex items-center gap-2 text-sm">
                                <Clock className="w-4 h-4 text-primary shrink-0" />
                                <span className="font-medium">{pkgDetails.time}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm">
                                <DollarSign className="w-4 h-4 text-primary shrink-0" />
                                <span className="font-medium">{pkgDetails.cost}</span>
                              </div>
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            <AnimatePresence>
              {selectedPackage && details && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.4 }}
                >
                  <Card className="border-0 shadow-lg rounded-2xl overflow-hidden bg-[#0d2b45] text-white">
                    <CardContent className="p-6 md:p-8">
                      <h3 className="text-lg font-serif font-bold mb-5 flex items-center gap-2">
                        <CheckCircle2 className="w-5 h-5 text-primary" />
                        {selectedPackage} — Session Details
                      </h3>
                      <div className="grid sm:grid-cols-2 gap-4">
                        <div className="bg-white/10 rounded-xl p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <Clock className="w-4 h-4 text-primary" />
                            <span className="text-sm text-white/60 uppercase tracking-wider">Session Time</span>
                          </div>
                          <p className="font-medium text-lg">{details.time}</p>
                          <p className="text-sm text-white/60 mt-1">Wednesday, Thursday & Friday</p>
                        </div>
                        <div className="bg-white/10 rounded-xl p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <DollarSign className="w-4 h-4 text-primary" />
                            <span className="text-sm text-white/60 uppercase tracking-wider">Cost</span>
                          </div>
                          <p className="font-medium text-lg">{details.cost}</p>
                          <p className="text-sm text-white/60 mt-1">All gear included</p>
                        </div>
                        <div className="bg-white/10 rounded-xl p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <MapPin className="w-4 h-4 text-primary" />
                            <span className="text-sm text-white/60 uppercase tracking-wider">Pick-up</span>
                          </div>
                          <p className="font-medium">{details.pickUp}</p>
                        </div>
                        <div className="bg-white/10 rounded-xl p-4">
                          <div className="flex items-center gap-2 mb-2">
                            <MapPin className="w-4 h-4 text-primary" />
                            <span className="text-sm text-white/60 uppercase tracking-wider">Drop-off</span>
                          </div>
                          <p className="font-medium">{details.dropOff}</p>
                        </div>
                      </div>
                      {selectedPkgData && (
                        <div className="mt-5 pt-5 border-t border-white/10">
                          <p className="text-sm text-white/60 uppercase tracking-wider mb-3">What's included</p>
                          <ul className="grid sm:grid-cols-2 gap-2">
                            {selectedPkgData.features.map((f, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-white/80">
                                <CheckCircle2 className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                                {f}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </AnimatePresence>

            <AnimatePresence>
              {selectedPackage && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  transition={{ duration: 0.5, delay: 0.1 }}
                >
                  <div className="grid lg:grid-cols-2 gap-8">
                    <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                      <CardContent className="p-6 md:p-8">
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                            <CalendarDays className="w-5 h-5 text-primary" />
                          </div>
                          <h2 className="text-xl font-serif font-bold">Step 2: Pick a Date</h2>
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
                          <div className="text-center mt-4 space-y-1">
                            <p className="text-sm text-muted-foreground">
                              Selected:{" "}
                              <span className="font-medium text-foreground">
                                {selectedDate.toLocaleDateString("en-AU", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
                              </span>
                            </p>
                            <p className="text-sm text-primary font-medium">
                              Session starts at {selectedTime}
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>

                    <div className="space-y-8">
                      <Card className="border-0 shadow-lg rounded-2xl overflow-hidden">
                        <CardContent className="p-6 md:p-8">
                          <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                              <Users className="w-5 h-5 text-primary" />
                            </div>
                            <h2 className="text-xl font-serif font-bold">Step 3: Your Details</h2>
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
                              <span className="text-muted-foreground">Package</span>
                              <span className="font-medium">{selectedPackage}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Session</span>
                              <span className="font-medium">{details?.time || selectedTime}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Date</span>
                              <span className="font-medium">
                                {selectedDate
                                  ? selectedDate.toLocaleDateString("en-AU", { weekday: "short", day: "numeric", month: "short" })
                                  : "Not selected"}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-muted-foreground">Guests</span>
                              <span className="font-medium">{guests}</span>
                            </div>
                            {details && (
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Cost</span>
                                <span className="font-medium text-primary">{details.cost}</span>
                              </div>
                            )}
                            {details && (
                              <div className="flex justify-between">
                                <span className="text-muted-foreground">Pick-up</span>
                                <span className="font-medium text-right max-w-[200px]">{details.pickUp}</span>
                              </div>
                            )}
                          </div>

                          <Button
                            type="button"
                            onClick={handlePayAndBook}
                            disabled={!selectedDate || !selectedPackage || !name || !email || !phone || isSubmitting}
                            className="w-full h-14 text-lg font-medium rounded-full shadow-lg disabled:opacity-50 transition-all"
                            style={{ backgroundColor: "#006aff", color: "#ffffff" }}
                          >
                            {isSubmitting ? (
                              "Processing..."
                            ) : (
                              <>
                                <DollarSign className="w-5 h-5 mr-2" />
                                Pay & Book Now
                                <ArrowRight className="w-5 h-5 ml-2" />
                              </>
                            )}
                          </Button>
                          <p className="text-xs text-muted-foreground text-center mt-4">
                            You'll be redirected to Square to complete your payment securely. Your booking details will be saved automatically.
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
