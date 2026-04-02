import { useState } from "react";
import { Link } from "wouter";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SiteContentForm } from "@/components/admin/site-content-form";
import { PackagesManager } from "@/components/admin/packages-manager";
import { BookingSettingsManager } from "@/components/admin/booking-settings-manager";
import { ArrowLeft, Lock, Loader2 } from "lucide-react";
import { useAdmin } from "@/components/inline-admin/admin-context";

export default function Admin() {
  const { isAdmin, isLoading, login } = useAdmin();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const result = await login(password);
    setSubmitting(false);
    if (!result.success) {
      setError(result.error || "Login failed");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-muted/30">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[100dvh] flex items-center justify-center bg-muted/30">
        <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-sm mx-4">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-primary/10 text-primary w-10 h-10 rounded-full flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </div>
            <h2 className="text-xl font-serif font-bold text-foreground">Admin Login</h2>
          </div>
          <form onSubmit={handleLogin}>
            <label htmlFor="admin-pw" className="block text-sm font-medium text-foreground mb-2">
              Password
            </label>
            <input
              id="admin-pw"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full border border-border rounded-xl px-4 py-3 text-foreground focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all mb-4"
              autoFocus
            />
            {error && <p className="text-sm text-red-500 mb-4">{error}</p>}
            <button
              type="submit"
              disabled={submitting || !password}
              className="w-full bg-primary hover:bg-primary/90 disabled:opacity-50 text-white rounded-xl py-3 font-medium transition-colors flex items-center justify-center gap-2"
            >
              {submitting ? <><Loader2 className="w-4 h-4 animate-spin" /> Signing in...</> : "Sign In"}
            </button>
          </form>
          <Link href="/" className="block text-center text-sm text-muted-foreground hover:text-foreground mt-4 transition-colors">
            Back to Site
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-muted/30 pb-12">
      <header className="border-b bg-background sticky top-0 z-10">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-xl font-serif font-bold text-foreground flex items-center gap-2">
            <span className="bg-primary/10 text-primary w-8 h-8 rounded-md flex items-center justify-center text-sm">
              C&C
            </span>
            Admin Dashboard
          </h1>
          <Link href="/" className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-2 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            Back to Site
          </Link>
        </div>
      </header>
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="mb-8">
          <h2 className="text-3xl font-serif tracking-tight text-foreground">Control Panel</h2>
          <p className="text-muted-foreground mt-2">Manage your website content and tour packages.</p>
        </div>

        <Tabs defaultValue="content" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8 h-12 bg-background border shadow-sm">
            <TabsTrigger value="content" className="text-base data-[state=active]:bg-primary/5 data-[state=active]:text-primary">Site Content</TabsTrigger>
            <TabsTrigger value="packages" className="text-base data-[state=active]:bg-primary/5 data-[state=active]:text-primary">Tour Packages</TabsTrigger>
            <TabsTrigger value="booking" className="text-base data-[state=active]:bg-primary/5 data-[state=active]:text-primary">Booking Settings</TabsTrigger>
          </TabsList>
          
          <TabsContent value="content" className="focus-visible:outline-none focus-visible:ring-0">
            <SiteContentForm />
          </TabsContent>
          
          <TabsContent value="packages" className="focus-visible:outline-none focus-visible:ring-0">
            <PackagesManager />
          </TabsContent>

          <TabsContent value="booking" className="focus-visible:outline-none focus-visible:ring-0">
            <BookingSettingsManager />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
