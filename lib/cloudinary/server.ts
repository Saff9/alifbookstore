import { v2 as cloudinary } from "cloudinary";

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export async function uploadImageToCloudinary(params: {
  buffer: Buffer;
  folder: string;
}): Promise<string> {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  configureCloudinary();

  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: `alif-bookstore/${params.folder}`,
        resource_type: "image",
        transformation: [{ quality: "auto:good", fetch_format: "auto" }],
      },
      (error, result) => {
        if (error || !result?.secure_url) {
          reject(error || new Error("Cloudinary upload failed."));
        } else {
          resolve(result.secure_url);
        }
      }
    );

    uploadStream.end(params.buffer);
  });
}

function extractCloudinaryPublicId(url: string): string | null {
  if (!url || !url.includes("res.cloudinary.com")) return null;
  const match = url.match(/\/image\/upload\/(?:v\d+\/)?(.+?)(?:\.[a-zA-Z0-9]+)?(?:\?.*)?$/);
  return match?.[1] ? decodeURIComponent(match[1]) : null;
}

export async function deleteCloudinaryImagesByUrls(urls: Array<string | null | undefined>): Promise<void> {
  if (!isCloudinaryConfigured()) return;

  const publicIds = Array.from(
    new Set(
      urls
        .filter((u): u is string => typeof u === "string" && u.length > 0)
        .map(extractCloudinaryPublicId)
        .filter((id): id is string => Boolean(id))
    )
  );

  if (publicIds.length === 0) return;

  configureCloudinary();
  await Promise.allSettled(
    publicIds.map((id) => cloudinary.uploader.destroy(id, { resource_type: "image" }))
  );
}
