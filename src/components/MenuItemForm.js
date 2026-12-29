"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ImagePlus, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { apiFetch } from "@/lib/api";
import { uploadImageToImgbb } from "@/lib/upload";
import { useAuth } from "@/context/AuthContext";
import { MENU_CATEGORIES } from "@/lib/constants";
import { Button, Card, Input, Select, Textarea } from "@/components/ui";

export default function MenuItemForm({ item = null }) {
  const router = useRouter();
  const { user } = useAuth();
  const isEdit = Boolean(item?._id);
  const [itemName, setItemName] = useState(item?.itemName || "");
  const [category, setCategory] = useState(item?.category || MENU_CATEGORIES[0]);
  const [description, setDescription] = useState(item?.description || "");
  const [price, setPrice] = useState(item?.price ?? "");
  const [location, setLocation] = useState(item?.location || "");
  const [images, setImages] = useState(
    Array.isArray(item?.images) ? item.images : []
  );
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const addImageUrl = () => {
    const url = imageUrl.trim();
    if (!url) return;
    if (!/^https?:\/\//i.test(url)) {
      toast.error("Image URL must start with http:// or https://");
      return;
    }
    setImages((prev) => [...prev, url]);
    setImageUrl("");
  };

  const handleUpload = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    if (!files.length) return;
    setUploading(true);
    try {
      for (const file of files) {
        const url = await uploadImageToImgbb(file);
        setImages((prev) => [...prev, url]);
      }
      toast.success("Image uploaded to ImgBB.");
    } catch (err) {
      toast.error(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const removeImage = (idx) => {
    setImages((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!itemName.trim()) return toast.error("Item name is required.");
    if (!MENU_CATEGORIES.includes(category)) return toast.error("Choose a valid category.");
    const numPrice = Number(price);
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      return toast.error("Price must be a positive number.");
    }
    if (!description.trim()) return toast.error("Description is required.");
    if (!location.trim()) return toast.error("Location is required.");

    setSaving(true);
    try {
      const payload = {
        itemName: itemName.trim(),
        category,
        description: description.trim(),
        price: numPrice,
        location: location.trim(),
        images,
      };
      if (isEdit) {
        await apiFetch(`/api/menu/${item._id}`, { method: "PATCH", body: payload });
        toast.success("Menu item updated.");
      } else {
        await apiFetch("/api/menu", { method: "POST", body: payload });
        toast.success("Menu item submitted for admin approval.");
      }
      router.push("/dashboard/vendor/menu");
    } catch (err) {
      toast.error(err.message || "Failed to save menu item.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {!isEdit && user?.subscriptionPlan !== "premium" && (
        <Card className="border-amber-200 bg-amber-50 p-4 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
          Free plan vendors can have up to 3 pending or approved menu items. Upgrade to
          Premium for unlimited items.
        </Card>
      )}

      <Card className="space-y-5 p-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            id="itemName"
            label="Item Name"
            placeholder="Margherita Pizza"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            required
          />
          <Select
            id="category"
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {MENU_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          <Input
            id="price"
            type="number"
            step="0.01"
            min="0.01"
            label="Price (USD)"
            placeholder="12.99"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            required
          />
          <Input
            id="location"
            label="Location"
            placeholder="Downtown, New York"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            required
          />
        </div>
        <Textarea
          id="description"
          label="Description"
          placeholder="Describe your pizza, ingredients, and what makes it special..."
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />
      </Card>

      <Card className="space-y-4 p-6">
        <h2 className="text-base font-bold text-zinc-900 dark:text-zinc-100">
          Images
        </h2>
        <div className="flex flex-wrap gap-3">
          {images.map((img, idx) => (
            <div
              key={`${img}-${idx}`}
              className="relative h-24 w-24 overflow-hidden rounded-xl border border-orange-100 dark:border-zinc-700"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={img}
                alt={`Item image ${idx + 1}`}
                className="h-full w-full object-cover"
              />
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute right-1 top-1 flex h-6 w-6 items-center justify-center rounded-full bg-black/60 text-white hover:bg-red-600"
                aria-label="Remove image"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </div>
          ))}
          {images.length === 0 && (
            <p className="text-sm text-zinc-400">
              No images yet. Upload a photo or paste an image URL below.
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div className="min-w-[240px] flex-1">
            <Input
              id="imageUrl"
              label="Image URL"
              placeholder="https://example.com/pizza.jpg"
              value={imageUrl}
              onChange={(e) => setImageUrl(e.target.value)}
            />
          </div>
          <Button type="button" variant="outline" onClick={addImageUrl}>
            <Plus className="h-4 w-4" /> Add URL
          </Button>
          <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-xl bg-orange-100 px-4 text-sm font-semibold text-orange-800 hover:bg-orange-200 dark:bg-orange-950 dark:text-orange-200">
            {uploading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ImagePlus className="h-4 w-4" />
            )}
            {uploading ? "Uploading..." : "Upload Image"}
            <input
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleUpload}
              disabled={uploading}
            />
          </label>
        </div>
        <p className="text-xs text-zinc-400">
          Images are uploaded to ImgBB using the server-side API key.
        </p>
      </Card>

      <div className="flex flex-wrap justify-end gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.push("/dashboard/vendor/menu")}
        >
          Cancel
        </Button>
        <Button type="submit" loading={saving} disabled={uploading}>
          <Save className="h-4 w-4" />
          {isEdit ? "Save Changes" : "Submit Item"}
        </Button>
      </div>
    </form>
  );
}
