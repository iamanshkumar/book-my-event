"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, Loader2, Upload, Trash2 } from "lucide-react";
import { toast } from "sonner";

export default function EditCategoryPage() {
  const router = useRouter();
  const params = useParams();
  const id = params.id as string;

  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [banner, setBanner] = useState("");
  const [thumbnail, setThumbnail] = useState("");
  const [status, setStatus] = useState("1");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDescription, setMetaDescription] = useState("");

  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [uploadingThumbnail, setUploadingThumbnail] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);

  useEffect(() => {
    async function fetchCategory() {
      try {
        const res = await fetch(`/api/admin/categories/${id}`);
        const data = await res.json();
        
        if (!res.ok) throw new Error(data.error || "Failed to fetch category");
        
        const cat = data.category;
        setName(cat.name || "");
        setSlug(cat.slug || "");
        setDescription(cat.description || "");
        setBanner(cat.banner || "");
        setThumbnail(cat.thumbnail || "");
        setStatus(cat.status?.toString() || "1");
        setMetaTitle(cat.metaTitle || "");
        setMetaDescription(cat.metaDescription || "");
      } catch (err: unknown) {
        toast.error("Error loading category", { description: (err as Error).message });
        router.push("/admin/categories");
      } finally {
        setInitialLoading(false);
      }
    }
    
    if (id) {
      fetchCategory();
    }
  }, [id, router]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>, type: "thumbnail" | "banner") => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (type === "thumbnail") setUploadingThumbnail(true);
    else setUploadingBanner(true);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", type);

    try {
      const res = await fetch("/api/events/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Upload failed");

      if (type === "thumbnail") {
        setThumbnail(data.url);
        toast.success("Thumbnail uploaded");
      } else {
        setBanner(data.url);
        toast.success("Banner uploaded");
      }
    } catch (err: unknown) {
      toast.error("Upload failed", { description: (err as Error).message });
    } finally {
      if (type === "thumbnail") setUploadingThumbnail(false);
      else setUploadingBanner(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name) {
      toast.error("Name is required");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          slug,
          description,
          banner,
          thumbnail,
          status,
          metaTitle,
          metaDescription,
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update category");

      toast.success("Category updated successfully");
      router.push("/admin/categories");
    } catch (error: unknown) {
      toast.error("Error", { description: (error as Error).message });
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="flex justify-center items-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-10">
      <div className="flex items-center justify-between">
        <Button
          variant="ghost"
          onClick={() => router.push("/admin/categories")}
          className="h-8 text-xs text-foreground/60 hover:text-foreground hover:bg-foreground/5 px-2 -ml-2 rounded-md gap-1 transition-all"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Categories
        </Button>
      </div>

      <div>
        <h2 className="text-xl font-semibold tracking-tight">Edit Category</h2>
        <p className="text-sm text-foreground/60 font-light mt-0.5">
          Modify event category details
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Card className="border border-border bg-card shadow-sm rounded-xl">
          <CardHeader className="border-b border-border/40 pb-4">
            <CardTitle className="text-sm font-bold tracking-tight uppercase text-foreground/50">
              Basic Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 pt-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="name" className="text-xs font-semibold">Name *</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Light Music"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="slug" className="text-xs font-semibold">Slug *</Label>
                <Input
                  id="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="e.g. light-music"
                  required
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="description" className="text-xs font-semibold">Description</Label>
              <textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Category description..."
                className="min-h-[100px] w-full bg-transparent border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="status" className="text-xs font-semibold">Status</Label>
              <Select value={status} onValueChange={setStatus}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">Enabled</SelectItem>
                  <SelectItem value="0">Disabled</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardContent>
        </Card>

        <Card className="border border-border bg-card shadow-sm rounded-xl">
          <CardHeader className="border-b border-border/40 pb-4">
            <CardTitle className="text-sm font-bold tracking-tight uppercase text-foreground/50">
              Media & SEO
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6 pt-6">
            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label className="text-xs font-semibold">Thumbnail (Optional)</Label>
                {thumbnail ? (
                  <div className="relative border border-border rounded-lg overflow-hidden group h-32 w-full">
                    <img src={thumbnail} alt="Thumbnail Preview" className="h-full w-full object-cover" />
                    <button type="button" onClick={() => setThumbnail("")} className="absolute top-2 right-2 bg-destructive text-destructive-foreground p-1.5 rounded-full hover:bg-destructive/90 opacity-0 group-hover:opacity-100">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-border/60 hover:border-primary/50 rounded-xl h-32 flex flex-col items-center justify-center p-4">
                    <input type="file" id="thumbnail" accept="image/*" onChange={(e) => handleUpload(e, "thumbnail")} className="hidden" />
                    <label htmlFor="thumbnail" className="flex flex-col items-center gap-1 cursor-pointer">
                      {uploadingThumbnail ? <Loader2 className="h-5 w-5 animate-spin" /> : <>
                        <Upload className="h-5 w-5 text-foreground/45" />
                        <span className="text-[11px] font-semibold">Upload Thumbnail</span>
                      </>}
                    </label>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-xs font-semibold">Banner (Optional)</Label>
                {banner ? (
                  <div className="relative border border-border rounded-lg overflow-hidden group h-32 w-full">
                    <img src={banner} alt="Banner Preview" className="h-full w-full object-cover" />
                    <button type="button" onClick={() => setBanner("")} className="absolute top-2 right-2 bg-destructive text-destructive-foreground p-1.5 rounded-full hover:bg-destructive/90 opacity-0 group-hover:opacity-100">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="border-2 border-dashed border-border/60 hover:border-primary/50 rounded-xl h-32 flex flex-col items-center justify-center p-4">
                    <input type="file" id="banner" accept="image/*" onChange={(e) => handleUpload(e, "banner")} className="hidden" />
                    <label htmlFor="banner" className="flex flex-col items-center gap-1 cursor-pointer">
                      {uploadingBanner ? <Loader2 className="h-5 w-5 animate-spin" /> : <>
                        <Upload className="h-5 w-5 text-foreground/45" />
                        <span className="text-[11px] font-semibold">Upload Banner</span>
                      </>}
                    </label>
                  </div>
                )}
              </div>
            </div>

            <div className="space-y-4 pt-4 border-t border-border/40">
              <div className="space-y-1.5">
                <Label htmlFor="metaTitle" className="text-xs font-semibold">Meta Title (Optional)</Label>
                <Input
                  id="metaTitle"
                  value={metaTitle}
                  onChange={(e) => setMetaTitle(e.target.value)}
                  placeholder="SEO Title"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="metaDescription" className="text-xs font-semibold">Meta Description (Optional)</Label>
                <textarea
                  id="metaDescription"
                  value={metaDescription}
                  onChange={(e) => setMetaDescription(e.target.value)}
                  placeholder="SEO Description..."
                  className="min-h-[80px] w-full bg-transparent border border-border rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end gap-3">
          <Button type="button" variant="outline" onClick={() => router.push("/admin/categories")} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
            Update Category
          </Button>
        </div>
      </form>
    </div>
  );
}
