import { v2 as cloudinary } from "cloudinary";
import dotenv from "dotenv";
import path from "path";

dotenv.config({ path: path.resolve(process.cwd(), ".env") });

const env = (name: string): string | undefined =>
  process.env[name] || (import.meta as unknown as Record<string, Record<string, string>>).env?.[name];

const getConfig = () => {
  const cloudName = env("CLOUDINARY_CLOUD_NAME");
  const apiKey = env("CLOUDINARY_API_KEY");
  const apiSecret = env("CLOUDINARY_API_SECRET");

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Faltan credenciales de Cloudinary. Verifica CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY y CLOUDINARY_API_SECRET en .env",
    );
  }

  return { cloudName, apiKey, apiSecret };
};

const configure = () => {
  const { cloudName, apiKey, apiSecret } = getConfig();

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
  });
};

export const uploadImage = async (file: File): Promise<string> => {
  configure();

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "las-delicias",
        resource_type: "image",
      },
      (err, result) => {
        if (err) reject(new Error(err.message));
        else if (result) resolve(result.secure_url);
      },
    );
    stream.end(buffer);
  });
};

// Sube un buffer ya procesado y devuelve también el public_id, que es lo que
// se necesita después para borrarlo.
export const uploadImageBuffer = async (
  buffer: Buffer,
  folder: string,
): Promise<{ url: string; publicId: string }> => {
  configure();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: "image" },
      (err, result) => {
        if (err) reject(new Error(err.message));
        else if (result) resolve({ url: result.secure_url, publicId: result.public_id });
        else reject(new Error("Cloudinary no devolvió resultado"));
      },
    );
    stream.end(buffer);
  });
};

export const deleteImage = async (publicId: string): Promise<void> => {
  configure();
  await cloudinary.uploader.destroy(publicId, { resource_type: "image", invalidate: true });
};
