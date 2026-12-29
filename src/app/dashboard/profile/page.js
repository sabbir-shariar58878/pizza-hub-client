"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ImagePlus, Save, UserCircle2 } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { uploadImageToImgbb } from "@/lib/upload";
import { initials } from "@/lib/utils";
import { Badge, Button, Card, Input } from "@/components/ui";
import { withDashboardGuard } from "@/components/DashboardGuard";

function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user) return;
    setName(user.name || "");
    setImage(user.image || "");
    setBusinessName(user.businessName || "");
  }, [user]);

  if (!user) return null;

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadImageToImgbb(file);
      setImage(url);
      toast.success("Image uploaded. Save changes to apply.");
    } catch (err) {
      toast.error(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error("Name cannot be empty.");
      return;
    }
    if (user.role === "vendor" && !businessName.trim()) {
      toast.error("Business name cannot be empty.");
      return;
    }
    setSaving(true);
    try {
      const payload = { name: name.trim(), image: image.trim() };
      if (user.role === "vendor") payload.businessName = businessName.trim();
      await updateProfile(payload);
      toast.success("Profile updated successfully.");
    } catch (err) {
      toast.error(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-zinc-900 dark:text-white">
          Profile Settings
        </h1>
        <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">
          Update your personal details and profile image.
        </p>
      </div>

      <Card className="p-6">
        <div className="mb-6 flex flex-wrap items-center gap-4">
          {image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={name || "Avatar"}
              className="h-20 w-20 rounded-full object-cover"
            />
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-gradient-to-br from-red-600 to-orange-500 text-2xl font-bold text-white">
              {initials(name || user.name)}
            </span>
          )}
          <div>
            <p className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
              {user.name}
            </p>
            <p className="text-sm text-zinc-500">{user.email}</p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              <Badge>{user.role}</Badge>
              {user.role === "vendor" && (
                <Badge variant={user.subscriptionPlan === "premium" ? "premium" : "default"}>
                  {user.subscriptionPlan || "free"} plan
                </Badge>
              )}
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            id="profile-name"
            label="Full Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />

          {user.role === "vendor" && (
            <Input
              id="profile-business"
              label="Business Name"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              required
            />
          )}

          <div className="space-y-2">
            <label
              htmlFor="profile-image"
              className="block text-sm font-medium text-zinc-700 dark:text-zinc-300"
            >
              Profile Image URL
            </label>
            <Input
              id="profile-image"
              value={image}
              onChange={(e) => setImage(e.target.value)}
              placeholder="https://..."
            />
            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-orange-200 bg-white px-4 py-2 text-sm font-semibold text-red-700 hover:bg-orange-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-orange-300">
                <ImagePlus className="h-4 w-4" />
                {uploading ? "Uploading..." : "Upload via ImgBB"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFile}
                  disabled={uploading}
                />
              </label>
              {image && (
                <button
                  type="button"
                  onClick={() => setImage("")}
                  className="text-sm font-medium text-zinc-500 hover:text-red-600"
                >
                  Remove image
                </button>
              )}
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" loading={saving} disabled={uploading}>
              <Save className="h-4 w-4" /> Save Changes
            </Button>
          </div>
        </form>
      </Card>

      <Card className="flex items-start gap-3 p-5 text-sm text-zinc-500 dark:text-zinc-400">
        <UserCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-orange-500" />
        <p>
          Your email address and account role are managed by PizzaHub and cannot be
          changed here. Contact support if you need help.
        </p>
      </Card>
    </div>
  );
}

export default withDashboardGuard(ProfilePage);
