import { v2 as cloudinary } from "cloudinary";

/** True when the three Cloudinary settings exist in the environment. */
export function cloudinaryEnabled(): boolean {
    return Boolean(
        process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
    );
}

/** Uploads a local file to Cloudinary and returns its permanent https link. */
export async function uploadToCloudinary(filePath: string, folder: string): Promise<string> {
    cloudinary.config({
        cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
        api_key: process.env.CLOUDINARY_API_KEY,
        api_secret: process.env.CLOUDINARY_API_SECRET,
        secure: true,
    });
    const result = await cloudinary.uploader.upload(filePath, {
        folder: `foodflow/${folder}`,
        resource_type: "image",
    });
    return result.secure_url;
}