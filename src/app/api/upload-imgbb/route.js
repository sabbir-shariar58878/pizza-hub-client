import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const key = process.env.IMGBB_API_KEY;
    if (!key) {
      return NextResponse.json(
        { message: "ImgBB API key is not configured." },
        { status: 500 }
      );
    }

    const formData = await request.formData();
    const file = formData.get("file");
    if (!file || typeof file === "string") {
      return NextResponse.json({ message: "No image file provided." }, { status: 400 });
    }
    if (file.size > 8 * 1024 * 1024) {
      return NextResponse.json(
        { message: "Image must be smaller than 8MB." },
        { status: 400 }
      );
    }
    if (file.type && !file.type.startsWith("image/")) {
      return NextResponse.json(
        { message: "Only image files can be uploaded." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const base64 = buffer.toString("base64");
    const uploadBody = new FormData();
    uploadBody.append("image", base64);
    uploadBody.append("name", file.name || "pizzahub-item");

    const resp = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(key)}`,
      { method: "POST", body: uploadBody }
    );
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || !data?.success) {
      return NextResponse.json(
        { message: data?.error?.message || "Image upload failed." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      url: data.data.url,
      displayUrl: data.data.display_url,
    });
  } catch (err) {
    console.error("upload-imgbb error", err);
    return NextResponse.json({ message: "Image upload failed." }, { status: 500 });
  }
}
