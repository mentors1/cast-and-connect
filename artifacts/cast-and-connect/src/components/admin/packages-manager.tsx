import { useState, useEffect } from "react";
import { useListPackages, getListPackagesQueryKey, useDeletePackage, useReorderPackages } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { PackageDialog } from "./package-dialog";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, GripVertical, Pencil, Trash2, Plus, Clock } from "lucide-react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import type { Package } from "@workspace/api-client-react";

export function PackagesManager() {
  const { data: packages, isLoading } = useListPackages({
    query: { queryKey: getListPackagesQueryKey() }
  });
  
  const [localPackages, setLocalPackages] = useState<Package[]>([]);
  
  useEffect(() => {
    if (packages) {
      setLocalPackages([...packages].sort((a, b) => a.sortOrder - b.sortOrder));
    }
  }, [packages]);

  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const deletePackage = useDeletePackage();
  const reorderPackages = useReorderPackages();
  
  const [editingPackage, setEditingPackage] = useState<Package | null>(null);
  const [isDialogOpen, setIsDialogOpen] = useState(false);

  const [draggedIdx, setDraggedIdx] = useState<number | null>(null);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIdx(index);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIdx === null || draggedIdx === index) return;
    
    const newPackages = [...localPackages];
    const draggedItem = newPackages[draggedIdx];
    newPackages.splice(draggedIdx, 1);
    newPackages.splice(index, 0, draggedItem);
    
    setLocalPackages(newPackages);
    setDraggedIdx(index);
  };

  const handleDragEnd = () => {
    setDraggedIdx(null);
    const newOrderIds = localPackages.map(p => p.id);
    reorderPackages.mutate({ data: { packageIds: newOrderIds } }, {
      onSuccess: (updated) => {
        queryClient.setQueryData(getListPackagesQueryKey(), updated);
        toast({ title: "Success", description: "Packages reordered." });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to reorder.", variant: "destructive" });
        if (packages) setLocalPackages([...packages].sort((a, b) => a.sortOrder - b.sortOrder));
      }
    });
  };

  const handleDelete = (id: number) => {
    deletePackage.mutate({ id }, {
      onSuccess: () => {
        queryClient.setQueryData(getListPackagesQueryKey(), (old: Package[] | undefined) => 
          old ? old.filter(p => p.id !== id) : old
        );
        toast({ title: "Success", description: "Package deleted." });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to delete package.", variant: "destructive" });
      }
    });
  };

  if (isLoading) {
    return (
      <Card className="border-border shadow-sm">
        <div className="flex flex-col items-center justify-center p-24 text-muted-foreground">
          <Loader2 className="w-8 h-8 animate-spin mb-4 text-primary" />
          <p>Loading packages...</p>
        </div>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-background p-4 rounded-xl border shadow-sm">
        <div>
          <h2 className="text-lg font-serif font-bold text-foreground">Tour Packages</h2>
          <p className="text-sm text-muted-foreground">Drag to reorder how they appear on the site.</p>
        </div>
        <Button onClick={() => { setEditingPackage(null); setIsDialogOpen(true); }}>
          <Plus className="w-4 h-4 mr-2" />
          Add Package
        </Button>
      </div>

      <div className="space-y-3">
        {localPackages.map((pkg, index) => (
          <div
            key={pkg.id}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragEnd={handleDragEnd}
            className={`transition-all duration-200 ease-in-out ${draggedIdx === index ? 'opacity-40 scale-[0.98]' : 'opacity-100 scale-100'}`}
          >
            <Card className="overflow-hidden group hover:border-primary/40 transition-colors shadow-sm bg-background">
              <CardContent className="p-0 flex items-stretch">
                <div className="px-3 bg-muted/30 flex items-center justify-center cursor-grab active:cursor-grabbing border-r border-border group-hover:bg-primary/5 transition-colors">
                  <GripVertical className="w-5 h-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
                
                <div className="p-4 flex flex-1 items-center gap-4 sm:gap-6">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-lg overflow-hidden bg-muted flex-shrink-0 border border-border shadow-sm">
                    <img src={pkg.imageUrl} alt={pkg.title} className="w-full h-full object-cover" />
                  </div>
                  
                  <div className="flex-grow min-w-0 py-1">
                    <h3 className="font-bold text-lg text-foreground font-serif line-clamp-1">{pkg.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">{pkg.description}</p>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-3 font-medium">
                      <span className="flex items-center gap-1.5 bg-muted/50 px-2 py-1 rounded-md">
                        <Clock className="w-3.5 h-3.5" />
                        {pkg.duration}
                      </span>
                      <span className="bg-primary/10 text-primary px-2 py-1 rounded-md">
                        {pkg.features.length} features
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center gap-2 pl-4 border-l border-border/50">
                    <Button variant="ghost" size="icon" onClick={() => { setEditingPackage(pkg); setIsDialogOpen(true); }} className="hover:bg-primary/10 hover:text-primary transition-colors">
                      <Pencil className="w-4 h-4" />
                    </Button>
                    
                    <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Delete Package?</AlertDialogTitle>
                          <AlertDialogDescription>
                            Are you sure you want to delete <span className="font-bold text-foreground">"{pkg.title}"</span>? This cannot be undone.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={() => handleDelete(pkg.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Delete
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        ))}
        {localPackages.length === 0 && (
          <div className="flex flex-col items-center justify-center p-16 bg-background border border-dashed rounded-xl">
            <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
              <Plus className="w-8 h-8 text-muted-foreground" />
            </div>
            <h3 className="font-serif font-bold text-lg">No Packages Found</h3>
            <p className="text-muted-foreground mt-1 mb-6 text-center max-w-sm">Create your first fishing tour package to start showcasing what you offer.</p>
            <Button onClick={() => { setEditingPackage(null); setIsDialogOpen(true); }}>
              Add Package
            </Button>
          </div>
        )}
      </div>

      <PackageDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        packageToEdit={editingPackage} 
      />
    </div>
  );
}