import { useState, useEffect, useCallback } from "react";
import { useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Phone, Mail, Menu, X, ArrowRight, Clock, Anchor, CheckCircle2, MapPin, Users, Star, Briefcase, HeartHandshake } from "lucide-react";
import { useGetSiteContent, useListPackages, useUpdateSiteContent, useUpdatePackage, useListSpots, useUpdateSpot } from "@workspace/api-client-react";
import { EditableText } from "@/components/inline-admin/editable-text";
import { EditableImage } from "@/components/inline-admin/editable-image";
import { EditableList } from "@/components/inline-admin/editable-list";
import { AdminToolbar } from "@/components/inline-admin/admin-toolbar";
import { AdminLoginModal } from "@/components/inline-admin/admin-login-modal";
import { useAdmin } from "@/components/inline-admin/admin-context";

export default function Home() {
  const [, navigate] = useLocation();
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);

  const { isAdmin } = useAdmin();
  const { data: siteContent, refetch: refetchContent } = useGetSiteContent();
  const { data: packages, refetch: refetchPackages } = useListPackages();
  const { data: spots, refetch: refetchSpots } = useListSpots();
  const updateContent = useUpdateSiteContent();
  const updatePackage = useUpdatePackage();
  const updateSpot = useUpdateSpot();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  const saveContent = useCallback(
    (field: string, value: string) => {
      updateContent.mutate(
        { data: { [field]: value } },
        { onSuccess: () => refetchContent() }
      );
    },
    [updateContent, refetchContent]
  );

  const savePackageField = useCallback(
    (pkgId: number, field: string, value: string | string[]) => {
      updatePackage.mutate(
        { id: pkgId, data: { [field]: value } },
        { onSuccess: () => refetchPackages() }
      );
    },
    [updatePackage, refetchPackages]
  );

  const saveSpotField = useCallback(
    (spotId: number, field: string, value: string | string[]) => {
      updateSpot.mutate(
        { id: spotId, data: { [field]: value } },
        { onSuccess: () => refetchSpots() }
      );
    },
    [updateSpot, refetchSpots]
  );

  const fadeIn = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const heroHeading = siteContent?.heroHeading ?? "Land-Based Fishing Adventures";
  const heroSubtext = siteContent?.heroSubtext ?? "Explore the best local fishing spots by bus with expert guidance.";
  const heroCtaText = siteContent?.heroCtaText ?? "View Packages";
  const heroImageUrl = siteContent?.heroImageUrl ?? "/hero-bg.png";
  const aboutHeading = siteContent?.aboutHeading ?? "More than just fishing. It's about the connection.";
  const aboutText = siteContent?.aboutText ?? "Cast & Connect offers unique land-based fishing tours.";
  const contactHeading = siteContent?.contactHeading ?? "Book Your Trip";
  const contactEmail = siteContent?.contactEmail ?? "bookings@castandconnect.com";
  const contactPhone = siteContent?.contactPhone ?? "0400 000 000";
  const footerText = siteContent?.footerText ?? "\u00A9 2026 Cast & Connect. All rights reserved.";
  const packagesHeading = siteContent?.packagesHeading ?? "Our Packages";
  const packagesSubtext = siteContent?.packagesSubtext ?? "Whether you're a seasoned angler or a complete beginner, we have a guided experience tailored for you.";
  const spotsHeading = siteContent?.spotsHeading ?? "Top Fishing Spots in Cairns";
  const spotsSubtext = siteContent?.spotsSubtext ?? "Discover the best land-based fishing locations around Cairns and Far North Queensland.";
  const contactBodyText = siteContent?.contactBodyText ?? "Ready to drop a line? Get in touch with our friendly team to reserve your spot on the bus. Spaces are limited, so book early!";
  const contactImageUrl = siteContent?.contactImageUrl ?? "/package-family.jpg";
  const stat1Value = siteContent?.stat1Value ?? "100%";
  const stat1Label = siteContent?.stat1Label ?? "Expert Guides";
  const stat2Value = siteContent?.stat2Value ?? "Land-Based";
  const stat2Label = siteContent?.stat2Label ?? "No Boats Needed";
  const stat3Value = siteContent?.stat3Value ?? "Fully Equipped";
  const stat3Label = siteContent?.stat3Label ?? "All Gear Provided";
  const stat4Value = siteContent?.stat4Value ?? "Family Friendly";
  const stat4Label = siteContent?.stat4Label ?? "Smiles Guaranteed";
  const juniorGuidesHeading = siteContent?.juniorGuidesHeading ?? "Become a Junior Guide";
  const juniorGuidesSubtext = siteContent?.juniorGuidesSubtext ?? "A unique opportunity for young people aged 14-18 to develop real-world skills while enjoying the great outdoors.";
  const juniorGuidesBody = siteContent?.juniorGuidesBody ?? "Our Junior Guides program gives young people the chance to work alongside our experienced guides, learning leadership, teamwork, and collaboration in a hands-on outdoor setting.";
  const juniorGuidesCta = siteContent?.juniorGuidesCta ?? "Express Interest";

  const heroHeadingParts = heroHeading.split("\n");
  const firstLine = heroHeadingParts[0] || heroHeading;
  const secondLine = heroHeadingParts[1] || "";

  return (
    <div className="min-h-screen bg-background font-sans selection:bg-primary/30">
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          isScrolled ? "bg-[#0d2b45]/95 backdrop-blur-sm shadow-lg py-4" : "bg-transparent py-6"
        }`}
      >
        <div className="container mx-auto px-6 flex items-center justify-between">
          <button 
            onClick={() => scrollTo("home")}
            className="flex items-center gap-2 group"
          >
            <Anchor className={`w-8 h-8 ${isScrolled ? "text-primary" : "text-white"} transition-colors`} />
            <span className={`text-2xl font-serif font-bold tracking-tight ${isScrolled ? "text-white" : "text-white"}`}>
              Cast & Connect
            </span>
          </button>

          <nav className="hidden md:flex items-center gap-8">
            {["Home", "Packages", "Spots", "About"].map((item) => (
              <button
                key={item}
                onClick={() => scrollTo(item.toLowerCase())}
                className="text-white/90 hover:text-primary transition-colors text-sm font-medium uppercase tracking-wider"
              >
                {item}
              </button>
            ))}
            <Button 
              onClick={() => navigate("/book")}
              className="bg-primary text-white hover:bg-primary/90 rounded-full px-8 font-medium shadow-lg shadow-primary/20"
            >
              Book Now
            </Button>
          </nav>

          <button 
            className="md:hidden text-white"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </header>

      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 bg-[#0d2b45] pt-24 px-6 md:hidden flex flex-col gap-6"
          >
            {["Home", "Packages", "Spots", "About"].map((item) => (
              <button
                key={item}
                onClick={() => scrollTo(item.toLowerCase())}
                className="text-white text-2xl font-serif text-left py-4 border-b border-white/10"
              >
                {item}
              </button>
            ))}
            <Button 
              onClick={() => navigate("/book")}
              size="lg"
              className="bg-primary text-white hover:bg-primary/90 rounded-full mt-8 text-lg h-14"
            >
              Book Now
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      <section id="home" className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0">
          <EditableImage
            src={heroImageUrl}
            alt="Scenic Australian river at dawn"
            onSave={(url) => saveContent("heroImageUrl", url)}
            className="w-full h-full object-cover scale-105 transform motion-safe:animate-[pulse_20s_ease-in-out_infinite_alternate]"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0d2b45]/60 via-[#0d2b45]/40 to-[#0d2b45]/80" />
        </div>
        
        <div className="container mx-auto px-6 relative z-10 text-center mt-20">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="max-w-4xl mx-auto"
          >
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif font-bold text-white leading-tight mb-6 drop-shadow-lg">
              {isAdmin ? (
                <EditableText
                  value={heroHeading}
                  onSave={(v) => saveContent("heroHeading", v)}
                  as="span"
                  className="block"
                  multiline
                >
                  {secondLine ? (
                    <>
                      {firstLine} <br className="hidden md:block" />
                      <span className="text-primary italic">{secondLine}</span>
                    </>
                  ) : (
                    heroHeading
                  )}
                </EditableText>
              ) : (
                secondLine ? (
                  <>
                    {firstLine} <br className="hidden md:block" />
                    <span className="text-primary italic">{secondLine}</span>
                  </>
                ) : (
                  heroHeading
                )
              )}
            </h1>
            <EditableText
              value={heroSubtext}
              onSave={(v) => saveContent("heroSubtext", v)}
              as="p"
              className="text-lg md:text-2xl text-white/90 mb-10 max-w-2xl mx-auto font-light drop-shadow-md"
            />
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Button 
                onClick={() => scrollTo("packages")}
                size="lg"
                className="bg-primary text-white hover:bg-primary/90 rounded-full px-10 h-14 text-lg font-medium shadow-[0_0_40px_rgba(0,170,255,0.4)] transition-all"
              >
                <EditableText
                  value={heroCtaText}
                  onSave={(v) => saveContent("heroCtaText", v)}
                  as="span"
                /> <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
            </motion.div>
          </motion.div>
        </div>

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/70"
        >
          <span className="text-sm tracking-widest uppercase">Scroll</span>
          <div className="w-[1px] h-12 bg-white/30 relative overflow-hidden">
            <motion.div 
              className="absolute top-0 left-0 w-full h-1/2 bg-white"
              animate={{ y: ["0%", "200%"] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
            />
          </div>
        </motion.div>
      </section>

      <section id="packages" className="py-24 md:py-32 bg-background relative">
        <div className="container mx-auto px-6">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeIn}
            className="text-center mb-16 md:mb-24"
          >
            <EditableText
              value={packagesHeading}
              onSave={(v) => saveContent("packagesHeading", v)}
              as="h2"
              className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4"
            />
            <div className="w-24 h-1 bg-primary mx-auto rounded-full mb-6" />
            <EditableText
              value={packagesSubtext}
              onSave={(v) => saveContent("packagesSubtext", v)}
              as="p"
              className="text-lg text-muted-foreground max-w-2xl mx-auto"
              multiline
            />
          </motion.div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12"
          >
            {(packages ?? []).map((pkg) => (
              <motion.div key={pkg.id} variants={fadeIn} className="group h-full">
                <Card className="h-full overflow-hidden border-0 bg-card shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl group-hover:-translate-y-1">
                  <div className="relative h-72 md:h-80 overflow-hidden">
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
                    <EditableImage
                      src={pkg.imageUrl}
                      alt={pkg.title}
                      onSave={(url) => savePackageField(pkg.id, "imageUrl", url)}
                      className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute bottom-4 right-4 z-20 bg-white/90 backdrop-blur-sm text-foreground px-4 py-2 rounded-full text-sm font-medium shadow-sm flex items-center gap-2">
                      <Clock className="w-4 h-4 text-primary" />
                      <EditableText
                        value={pkg.duration}
                        onSave={(v) => savePackageField(pkg.id, "duration", v)}
                        as="span"
                      />
                    </div>
                  </div>
                  <CardContent className="p-8">
                    <EditableText
                      value={pkg.title}
                      onSave={(v) => savePackageField(pkg.id, "title", v)}
                      as="h3"
                      className="text-2xl font-serif font-bold mb-3 group-hover:text-primary transition-colors"
                    />
                    <EditableText
                      value={pkg.description}
                      onSave={(v) => savePackageField(pkg.id, "description", v)}
                      as="p"
                      className="text-muted-foreground mb-6 line-clamp-2"
                      multiline
                    />
                    <EditableList
                      items={pkg.features}
                      onSave={(items) => savePackageField(pkg.id, "features", items)}
                      icon={<CheckCircle2 className="w-5 h-5 text-secondary shrink-0 mt-0.5" />}
                      className="space-y-3 mb-8"
                      itemClassName="flex items-start gap-3 text-sm md:text-base"
                    />
                    <Button 
                      variant="outline" 
                      className="w-full rounded-full border-primary text-primary hover:bg-primary hover:text-white transition-all h-12"
                      onClick={() => navigate(`/book?package=${encodeURIComponent(pkg.title)}`)}
                    >
                      Enquire Now
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="spots" className="py-24 md:py-32 bg-[#f0f5f3] relative">
        <div className="container mx-auto px-6">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeIn}
            className="text-center mb-16 md:mb-24"
          >
            <EditableText
              value={spotsHeading}
              onSave={(v) => saveContent("spotsHeading", v)}
              as="h2"
              className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4"
            />
            <div className="w-24 h-1 bg-primary mx-auto rounded-full mb-6" />
            <EditableText
              value={spotsSubtext}
              onSave={(v) => saveContent("spotsSubtext", v)}
              as="p"
              className="text-lg text-muted-foreground max-w-2xl mx-auto"
              multiline
            />
          </motion.div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12"
          >
            {(spots ?? []).map((spot) => (
              <motion.div key={spot.id} variants={fadeIn} className="group h-full">
                <Card className="h-full overflow-hidden border-0 bg-card shadow-lg hover:shadow-xl transition-all duration-300 rounded-2xl group-hover:-translate-y-1">
                  <div className="relative h-64 md:h-72 overflow-hidden">
                    <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors z-10" />
                    <EditableImage
                      src={spot.imageUrl}
                      alt={spot.name}
                      onSave={(url) => saveSpotField(spot.id, "imageUrl", url)}
                      className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                    <div className="absolute bottom-4 right-4 z-20 bg-white/90 backdrop-blur-sm text-foreground px-4 py-2 rounded-full text-sm font-medium shadow-sm flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-primary" />
                      <EditableText
                        value={spot.location}
                        onSave={(v) => saveSpotField(spot.id, "location", v)}
                        as="span"
                      />
                    </div>
                  </div>
                  <CardContent className="p-8">
                    <EditableText
                      value={spot.name}
                      onSave={(v) => saveSpotField(spot.id, "name", v)}
                      as="h3"
                      className="text-2xl font-serif font-bold mb-3 group-hover:text-primary transition-colors"
                    />
                    <EditableText
                      value={spot.description}
                      onSave={(v) => saveSpotField(spot.id, "description", v)}
                      as="p"
                      className="text-muted-foreground mb-6"
                      multiline
                    />
                    <EditableList
                      items={spot.highlights}
                      onSave={(items) => saveSpotField(spot.id, "highlights", items)}
                      icon={<CheckCircle2 className="w-5 h-5 text-secondary shrink-0 mt-0.5" />}
                      className="space-y-3 mb-8"
                      itemClassName="flex items-start gap-3 text-sm md:text-base"
                    />
                    <Button 
                      variant="outline" 
                      className="w-full rounded-full border-primary text-primary hover:bg-primary hover:text-white transition-all h-12"
                      onClick={() => navigate(`/book?spot=${encodeURIComponent(spot.name)}`)}
                    >
                      Book a Trip Here
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section id="about" className="py-24 md:py-32 bg-secondary relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-black/10 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />
        
        <div className="container mx-auto px-6 relative z-10">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            variants={fadeIn}
            className="max-w-4xl mx-auto text-center"
          >
            <Anchor className="w-12 h-12 text-primary mx-auto mb-8 opacity-80" />
            <EditableText
              value={aboutHeading}
              onSave={(v) => saveContent("aboutHeading", v)}
              as="h2"
              className="text-3xl md:text-5xl font-serif font-bold text-white mb-8 leading-tight"
            />
            <EditableText
              value={aboutText}
              onSave={(v) => saveContent("aboutText", v)}
              as="p"
              className="text-lg md:text-2xl text-white/80 leading-relaxed font-light mb-12"
              multiline
            />
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center pt-8 border-t border-white/10">
              <div>
                <EditableText value={stat1Value} onSave={(v) => saveContent("stat1Value", v)} as="div" className="text-xl md:text-2xl font-serif font-bold text-white mb-1" />
                <EditableText value={stat1Label} onSave={(v) => saveContent("stat1Label", v)} as="div" className="text-sm text-primary uppercase tracking-wider" />
              </div>
              <div>
                <EditableText value={stat2Value} onSave={(v) => saveContent("stat2Value", v)} as="div" className="text-xl md:text-2xl font-serif font-bold text-white mb-1" />
                <EditableText value={stat2Label} onSave={(v) => saveContent("stat2Label", v)} as="div" className="text-sm text-primary uppercase tracking-wider" />
              </div>
              <div>
                <EditableText value={stat3Value} onSave={(v) => saveContent("stat3Value", v)} as="div" className="text-xl md:text-2xl font-serif font-bold text-white mb-1" />
                <EditableText value={stat3Label} onSave={(v) => saveContent("stat3Label", v)} as="div" className="text-sm text-primary uppercase tracking-wider" />
              </div>
              <div>
                <EditableText value={stat4Value} onSave={(v) => saveContent("stat4Value", v)} as="div" className="text-xl md:text-2xl font-serif font-bold text-white mb-1" />
                <EditableText value={stat4Label} onSave={(v) => saveContent("stat4Label", v)} as="div" className="text-sm text-primary uppercase tracking-wider" />
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      <section id="junior-guides" className="py-24 md:py-32 bg-background relative">
        <div className="container mx-auto px-6">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={fadeIn}
            className="text-center mb-16"
          >
            <EditableText
              value={juniorGuidesHeading}
              onSave={(v) => saveContent("juniorGuidesHeading", v)}
              as="h2"
              className="text-4xl md:text-5xl font-serif font-bold text-foreground mb-4"
            />
            <div className="w-24 h-1 bg-primary mx-auto rounded-full mb-6" />
            <EditableText
              value={juniorGuidesSubtext}
              onSave={(v) => saveContent("juniorGuidesSubtext", v)}
              as="p"
              className="text-lg text-muted-foreground max-w-2xl mx-auto"
              multiline
            />
          </motion.div>

          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            variants={staggerContainer}
            className="max-w-5xl mx-auto"
          >
            <motion.div variants={fadeIn} className="bg-gradient-to-br from-[#0d2b45] to-[#1a4a6e] rounded-3xl overflow-hidden shadow-xl">
              <div className="p-8 md:p-12">
                <div className="grid md:grid-cols-2 gap-10 items-center">
                  <div>
                    <EditableText
                      value={juniorGuidesBody}
                      onSave={(v) => saveContent("juniorGuidesBody", v)}
                      as="p"
                      className="text-white/85 text-lg leading-relaxed mb-8"
                      multiline
                    />
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 border border-white/10">
                      <div className="flex items-center gap-3 mb-2">
                        <Mail className="w-5 h-5 text-primary shrink-0" />
                        <span className="text-white/90 text-sm font-medium">Interested? Get in touch!</span>
                      </div>
                      <a href="mailto:mentors@thriveconnectaus.com" className="text-primary hover:text-primary/80 transition-colors text-lg font-medium break-all">
                        mentors@thriveconnectaus.com
                      </a>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center">
                      <Users className="w-8 h-8 text-primary mx-auto mb-3" />
                      <h4 className="text-white font-serif font-bold text-lg mb-1">Leadership</h4>
                      <p className="text-white/60 text-sm">Build confidence and take initiative</p>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center">
                      <HeartHandshake className="w-8 h-8 text-primary mx-auto mb-3" />
                      <h4 className="text-white font-serif font-bold text-lg mb-1">Teamwork</h4>
                      <p className="text-white/60 text-sm">Collaborate in a real work setting</p>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center">
                      <Briefcase className="w-8 h-8 text-primary mx-auto mb-3" />
                      <h4 className="text-white font-serif font-bold text-lg mb-1">Work Experience</h4>
                      <p className="text-white/60 text-sm">Gain practical hands-on skills</p>
                    </div>
                    <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 text-center">
                      <Star className="w-8 h-8 text-primary mx-auto mb-3" />
                      <h4 className="text-white font-serif font-bold text-lg mb-1">Growth</h4>
                      <p className="text-white/60 text-sm">Personal development outdoors</p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section id="book" className="py-24 md:py-32 bg-[#0d2b45] text-white">
        <div className="container mx-auto px-6">
          <div className="grid md:grid-cols-2 gap-16 items-center max-w-5xl mx-auto">
            <motion.div 
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              variants={fadeIn}
            >
              <EditableText
                value={contactHeading}
                onSave={(v) => saveContent("contactHeading", v)}
                as="h2"
                className="text-4xl md:text-6xl font-serif font-bold mb-6"
              />
              <EditableText
                value={contactBodyText}
                onSave={(v) => saveContent("contactBodyText", v)}
                as="p"
                className="text-white/70 text-lg mb-10 max-w-md"
                multiline
              />
              
              <div className="space-y-8">
                <a href={`mailto:${contactEmail}`} className="flex items-center gap-6 group p-4 rounded-2xl hover:bg-white/5 transition-colors -ml-4">
                  <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all">
                    <Mail className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="text-sm text-white/50 mb-1 uppercase tracking-wider">Email Us</div>
                    <EditableText
                      value={contactEmail}
                      onSave={(v) => saveContent("contactEmail", v)}
                      as="div"
                      className="text-xl md:text-2xl font-medium"
                    />
                  </div>
                </a>
                
                <a href={`tel:${contactPhone.replace(/\s/g, '')}`} className="flex items-center gap-6 group p-4 rounded-2xl hover:bg-white/5 transition-colors -ml-4">
                  <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center text-primary group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all">
                    <Phone className="w-7 h-7" />
                  </div>
                  <div>
                    <div className="text-sm text-white/50 mb-1 uppercase tracking-wider">Call Us</div>
                    <EditableText
                      value={contactPhone}
                      onSave={(v) => saveContent("contactPhone", v)}
                      as="div"
                      className="text-xl md:text-2xl font-medium"
                    />
                  </div>
                </a>

                <Button
                  onClick={() => navigate("/book")}
                  className="bg-primary text-white hover:bg-primary/90 rounded-full h-14 px-10 text-lg font-medium shadow-lg shadow-primary/20 mt-4"
                >
                  Book Online
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </div>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="relative hidden md:block"
            >
              <div className="absolute inset-0 bg-primary rounded-3xl translate-x-4 translate-y-4 opacity-50" />
              <EditableImage
                src={contactImageUrl}
                alt="Happy fishing customers"
                onSave={(url) => saveContent("contactImageUrl", url)}
                className="relative z-10 rounded-3xl object-cover w-full h-[500px] shadow-2xl"
              />
            </motion.div>
          </div>
        </div>
      </section>

      <footer className="bg-[#081b2e] py-12 text-center text-white/50">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2">
            <Anchor className="w-6 h-6 text-primary" />
            <span className="text-xl font-serif font-bold text-white">Cast & Connect</span>
          </div>
          <EditableText
            value={footerText}
            onSave={(v) => saveContent("footerText", v)}
            as="p"
          />
          <div className="flex gap-6 text-sm">
            <button className="hover:text-primary transition-colors">Privacy Policy</button>
            <button className="hover:text-primary transition-colors">Terms of Service</button>
          </div>
        </div>
      </footer>

      <AdminToolbar onLoginClick={() => setLoginOpen(true)} />
      <AdminLoginModal open={loginOpen} onClose={() => setLoginOpen(false)} />
    </div>
  );
}
