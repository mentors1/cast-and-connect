import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useGetSiteContent, getGetSiteContentQueryKey, useUpdateSiteContent } from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Save } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

const siteContentSchema = z.object({
  heroHeading: z.string().min(1, "Required"),
  heroSubtext: z.string().min(1, "Required"),
  heroCtaText: z.string().min(1, "Required"),
  heroImageUrl: z.string().min(1, "Required"),
  aboutHeading: z.string().min(1, "Required"),
  aboutText: z.string().min(1, "Required"),
  contactHeading: z.string().min(1, "Required"),
  contactEmail: z.string().email("Invalid email"),
  contactPhone: z.string().min(1, "Required"),
  footerText: z.string().min(1, "Required"),
  packagesHeading: z.string().min(1, "Required"),
  packagesSubtext: z.string().min(1, "Required"),
  spotsHeading: z.string().min(1, "Required"),
  spotsSubtext: z.string().min(1, "Required"),
  contactBodyText: z.string().min(1, "Required"),
  contactImageUrl: z.string().min(1, "Required"),
  stat1Value: z.string().min(1, "Required"),
  stat1Label: z.string().min(1, "Required"),
  stat2Value: z.string().min(1, "Required"),
  stat2Label: z.string().min(1, "Required"),
  stat3Value: z.string().min(1, "Required"),
  stat3Label: z.string().min(1, "Required"),
  stat4Value: z.string().min(1, "Required"),
  stat4Label: z.string().min(1, "Required"),
});

export function SiteContentForm() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const { data: content, isLoading } = useGetSiteContent({
    query: { queryKey: getGetSiteContentQueryKey() }
  });
  
  const updateContent = useUpdateSiteContent();
  
  const form = useForm<z.infer<typeof siteContentSchema>>({
    resolver: zodResolver(siteContentSchema),
    defaultValues: {
      heroHeading: "",
      heroSubtext: "",
      heroCtaText: "",
      heroImageUrl: "",
      aboutHeading: "",
      aboutText: "",
      contactHeading: "",
      contactEmail: "",
      contactPhone: "",
      footerText: "",
      packagesHeading: "",
      packagesSubtext: "",
      spotsHeading: "",
      spotsSubtext: "",
      contactBodyText: "",
      contactImageUrl: "",
      stat1Value: "",
      stat1Label: "",
      stat2Value: "",
      stat2Label: "",
      stat3Value: "",
      stat3Label: "",
      stat4Value: "",
      stat4Label: "",
    }
  });

  useEffect(() => {
    if (content) {
      form.reset(content);
    }
  }, [content, form]);

  function onSubmit(values: z.infer<typeof siteContentSchema>) {
    updateContent.mutate({ data: values }, {
      onSuccess: (updatedData) => {
        toast({ title: "Success", description: "Site content updated successfully." });
        queryClient.setQueryData(getGetSiteContentQueryKey(), updatedData);
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to update site content.", variant: "destructive" });
      }
    });
  }

  if (isLoading) {
    return (
      <Card className="border-border shadow-sm">
        <div className="flex flex-col items-center justify-center p-24 text-muted-foreground">
          <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
          <p>Loading content...</p>
        </div>
      </Card>
    );
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
        <Card className="border-border shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/30 border-b">
            <CardTitle className="text-lg font-serif">Hero Section</CardTitle>
            <CardDescription>The first thing visitors see when they land on the site.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5 p-6">
            <FormField control={form.control} name="heroHeading" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground">Heading</FormLabel>
                <FormControl><Input className="bg-background" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="heroSubtext" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground">Subtext</FormLabel>
                <FormControl><Textarea className="bg-background min-h-[100px] resize-y" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField control={form.control} name="heroCtaText" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Call to Action Text</FormLabel>
                  <FormControl><Input className="bg-background" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="heroImageUrl" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Background Image URL</FormLabel>
                  <FormControl><Input className="bg-background" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/30 border-b">
            <CardTitle className="text-lg font-serif">Packages Section</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 p-6">
            <FormField control={form.control} name="packagesHeading" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground">Section Heading</FormLabel>
                <FormControl><Input className="bg-background" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="packagesSubtext" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground">Section Subtitle</FormLabel>
                <FormControl><Textarea className="bg-background min-h-[80px] resize-y" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/30 border-b">
            <CardTitle className="text-lg font-serif">Spots Section</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 p-6">
            <FormField control={form.control} name="spotsHeading" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground">Section Heading</FormLabel>
                <FormControl><Input className="bg-background" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="spotsSubtext" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground">Section Subtitle</FormLabel>
                <FormControl><Textarea className="bg-background min-h-[80px] resize-y" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/30 border-b">
            <CardTitle className="text-lg font-serif">About Section</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 p-6">
            <FormField control={form.control} name="aboutHeading" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground">Heading</FormLabel>
                <FormControl><Input className="bg-background" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="aboutText" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground">Text</FormLabel>
                <FormControl><Textarea className="bg-background min-h-[150px] resize-y" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <CardDescription className="pt-2 font-medium">Stats Bar</CardDescription>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField control={form.control} name="stat1Value" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Stat 1 Value</FormLabel>
                  <FormControl><Input className="bg-background" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="stat1Label" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Stat 1 Label</FormLabel>
                  <FormControl><Input className="bg-background" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="stat2Value" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Stat 2 Value</FormLabel>
                  <FormControl><Input className="bg-background" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="stat2Label" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Stat 2 Label</FormLabel>
                  <FormControl><Input className="bg-background" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="stat3Value" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Stat 3 Value</FormLabel>
                  <FormControl><Input className="bg-background" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="stat3Label" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Stat 3 Label</FormLabel>
                  <FormControl><Input className="bg-background" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="stat4Value" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Stat 4 Value</FormLabel>
                  <FormControl><Input className="bg-background" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="stat4Label" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Stat 4 Label</FormLabel>
                  <FormControl><Input className="bg-background" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm overflow-hidden">
          <CardHeader className="bg-muted/30 border-b">
            <CardTitle className="text-lg font-serif">Contact & Footer</CardTitle>
          </CardHeader>
          <CardContent className="space-y-5 p-6">
            <FormField control={form.control} name="contactHeading" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground">Contact Heading</FormLabel>
                <FormControl><Input className="bg-background" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="contactBodyText" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground">Contact Body Text</FormLabel>
                <FormControl><Textarea className="bg-background min-h-[100px] resize-y" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <FormField control={form.control} name="contactImageUrl" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground">Contact Section Image URL</FormLabel>
                <FormControl><Input className="bg-background" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <FormField control={form.control} name="contactEmail" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Email</FormLabel>
                  <FormControl><Input className="bg-background" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              <FormField control={form.control} name="contactPhone" render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-foreground">Phone</FormLabel>
                  <FormControl><Input className="bg-background" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
            </div>
            <FormField control={form.control} name="footerText" render={({ field }) => (
              <FormItem>
                <FormLabel className="text-foreground">Footer Text</FormLabel>
                <FormControl><Input className="bg-background" {...field} /></FormControl>
                <FormMessage />
              </FormItem>
            )} />
          </CardContent>
        </Card>

        <div className="flex justify-end sticky bottom-6 z-20">
          <Button type="submit" size="lg" disabled={updateContent.isPending} className="shadow-lg shadow-primary/20">
            {updateContent.isPending ? <Loader2 className="w-5 h-5 mr-2 animate-spin" /> : <Save className="w-5 h-5 mr-2" />}
            Save All Changes
          </Button>
        </div>
      </form>
    </Form>
  );
}
