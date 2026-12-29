export async function uploadImageToImgbb(file) {
  if (!file) throw new Error("Please choose an image file.");
  if (!file.type.startsWith("image/")) {
    throw new Error("Only image files can be uploaded.");
  }
  if (file.size > 8 * 1024 * 1024) {
    throw new Error("Image must be smaller than 8MB.");
  }
  const fd = new FormData();
  fd.append("file", file);
  const resp = await fetch("/api/upload-imgbb", { method: "POST", body: fd });
  const data = await resp.json().catch(() => ({}));
  if (!resp.ok || !data.url) {
    throw new Error(data.message || "Image upload failed.");
  }
  return data.url;
}
