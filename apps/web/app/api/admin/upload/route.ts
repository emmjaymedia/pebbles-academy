import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getUser } from "@/lib/auth";
import { isAdmin } from "@/lib/admin";

/**
 * Issues short-lived tokens so an admin's browser can upload lesson videos and pictures straight
 * to Vercel Blob (large files never pass through our functions).
 */
export async function POST(request: Request) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    return NextResponse.json({ error: "Upload storage isn’t connected yet (BLOB_READ_WRITE_TOKEN is missing)." }, { status: 503 });
  }
  const body = (await request.json()) as HandleUploadBody;
  try {
    const result = await handleUpload({
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const user = await getUser();
        if (!isAdmin(user)) throw new Error("Only admins can upload videos.");
        if (pathname.startsWith("lessons/")) {
          return {
            allowedContentTypes: ["video/mp4", "video/webm", "video/quicktime"],
            maximumSizeInBytes: 1024 * 1024 * 1024, // 1 GB
            addRandomSuffix: true,
          };
        }
        if (pathname.startsWith("images/")) {
          return {
            allowedContentTypes: ["image/png", "image/jpeg", "image/webp", "image/gif"],
            maximumSizeInBytes: 15 * 1024 * 1024, // 15 MB
            addRandomSuffix: true,
          };
        }
        throw new Error("Unexpected upload path.");
      },
    });
    return NextResponse.json(result);
  } catch (e) {
    return NextResponse.json({ error: e instanceof Error ? e.message : "Upload failed." }, { status: 400 });
  }
}
