import { useEffect } from "react";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useCreatePackage, useUpdatePackage, getListPackagesQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Loader2, Plus, Trash2, GripVertical } from "lucide-react";
import type { Package } from "@workspace/api-client-react";

const packageSchema = z.object({
  title: z.string().min(1, "Required"),
  description: z.string().min(1, "Required"),
  duration: z.string().min(1, "Required"),
  imageUrl: z.string().url("Must be a valid URL"),
  features: z.array(z.object({ value: z.string().min(1, "Required") })).min(1, "Add at least one feature"),
});

export function PackageDialog({ open, onOpenChange, packageToEdit }: { open: boolean, onOpenChange: (open: boolean) => void, packageToEdit: Package | null }) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const createPackage = useCreatePackage();
  const updatePackage = useUpdatePackage();
  
  const form = useForm<z.infer<typeof packageSchema>>({
    resolver: zodResolver(packageSchema),
    defaultValues: {
      title: "",
      description: "",
      duration: "",
      imageUrl: "",
      features: [{ value: "" }],
    }
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "features",
  });

  useEffect(() => {
    if (open) {
      if (packageToEdit) {
        form.reset({
          title: packageToEdit.title,
          description: packageToEdit.description,
          duration: packageToEdit.duration,
          imageUrl: packageToEdit.imageUrl,
          features: packageToEdit.features.map(f => ({ value: f })),
        });
      } else {
        form.reset({
          title: "",
          description: "",
          duration: "",
          imageUrl: "",
          features: [{ value: "" }],
        });
      }
    }
  }, [open, packageToEdit, form]);

  function onSubmit(values: z.infer<typeof packageSchema>) {
    const formattedData = {
      ...values,
      features: values.features.map(f => f.value),
    };

    if (packageToEdit) {
      updatePackage.mutate({ id: packageToEdit.id, data: formattedData }, {
        onSuccess: (updated) => {
          queryClient.setQueryData(getListPackagesQueryKey(), (old: Package[] | undefined) => 
            old ? old.map(p => p.id === updated.id ? updated : p) : old
          );
          toast({ title: "Success", description: "Package updated." });
          onOpenChange(false);
        },
        onError: () => toast({ title: "Error", description: "Failed to update package.", variant: "destructive" })
      });
    } else {
      createPackage.mutate({ data: formattedData }, {
        onSuccess: (created) => {
          queryClient.setQueryData(getListPackagesQueryKey(), (old: Package[] | undefined) => 
            old ? [...old, created] : [created]
          );
          toast({ title: "Success", description: "Package created." });
          onOpenChange(false);
        },
        onError: () => toast({ title: "Error", description: "Failed to create package.", variant: "destructive" })
      });
    }
  }

  const isPending = createPackage.isPending || updatePackage.isPending;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto bg-background p-0 gap-0">
        <DialogHeader className="p-6 pb-4 border-b bg-muted/20 sticky top-0 z-10">
          <DialogTitle className="text-xl font-serif">{packageToEdit ? "Edit Tour Package" : "Create New Tour Package"}</DialogTitle>
          <DialogDescription>Fill out the details for this fishing package below.</DialogDescription>
        </DialogHeader>
        
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="p-6 space-y-6">
            <div className="space-y-4">
              <FormField control={form.control} name="title" render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl><Input className="font-medium" placeholder="e.g. Guided Flats Fishing" {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              
              <FormField control={form.control} name="description" render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl><Textarea className="min-h-[100px] resize-y" placeholder="Describe the experience..." {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )} />
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField control={form.control} name="duration" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Duration</FormLabel>
                    <FormControl><Input placeholder="e.g. 4 Hours" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                
                <FormField control={form.control} name="imageUrl" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image URL</FormLabel>
                    <FormControl><Input placeholder="https://..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-border/50">
              <div className="flex justify-between items-center">
                <div>
                  <FormLabel className="text-base">Features</FormLabel>
                  <p className="text-xs text-muted-foreground">What's included in this package?</p>
                </div>
                <Button type="button" variant="outline" size="sm" onClick={() => append({ value: "" })}>
                  <Plus className="w-4 h-4 mr-1.5" /> Add Feature
                </Button>
              </div>
              
              <div className="space-y-2.5">
                {fields.map((field, index) => (
                  <FormField key={field.id} control={form.control} name={`features.${index}.value`} render={({ field: inputField }) => (
                    <FormItem>
                      <FormControl>
                        <div className="flex gap-2 items-center bg-muted/20 p-1.5 rounded-lg border border-border/50 transition-colors focus-within:border-primary/50 focus-within:bg-background">
                          <div className="text-muted-foreground/50 px-1 cursor-not-allowed">
                            <span className="text-xs font-mono w-4 inline-block text-center">{index + 1}</span>
                          </div>
                          <Input className="border-0 bg-transparent focus-visible:ring-0 shadow-none px-2 h-9" placeholder={`Feature ${index + 1}`} {...inputField} />
                          <Button type="button" variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive hover:bg-destructive/10" onClick={() => remove(index)} disabled={fields.length === 1}>
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )} />
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-6 border-t mt-8">
              <Button type="submit" disabled={isPending} className="w-full sm:w-auto">
                {isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                {packageToEdit ? "Save Changes" : "Create Package"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}