import { supabase } from "./supabase.js";
import { uploadProductImage } from "./cloudinary.js";
import { logAdminActivity } from "./audit.js";

export async function getMediaLibrary({ search = "" } = {}) {
  let query = supabase
    .from("media_library")
    .select("id, title, public_id, url, width, height, format, bytes, uploaded_by, created_at")
    .order("created_at", { ascending: false });

  if (search) {
    query = query.ilike("title", `%${search}%`);
  }

  const { data, error } = await query;
  if (error) return { data: [], error: error.message };
  return { data: data || [], error: null };
}

export async function uploadToMediaLibrary(files, onProgress) {
  const fileList = Array.from(files || []).filter((f) => f && f.type.startsWith("image/"));
  if (fileList.length === 0) {
    return { uploaded: [], failed: [{ name: "Selection", error: "No valid image files selected." }] };
  }

  const { data: sessionData } = await supabase.auth.getSession();
  const adminId = sessionData?.session?.user?.id || null;

  const uploaded = [];
  const failed = [];

  for (let i = 0; i < fileList.length; i++) {
    const file = fileList[i];
    const cleanTitle = file.name.replace(/\.[^/.]+$/, "").replace(/[-_]+/g, " ").trim() || "Untitled Image";

    try {
      const cloudRes = await uploadProductImage(file);
      const record = {
        title: cleanTitle,
        public_id: cloudRes.public_id,
        url: cloudRes.secure_url,
        width: cloudRes.width || null,
        height: cloudRes.height || null,
        format: cloudRes.format || null,
        bytes: cloudRes.bytes || null,
        uploaded_by: adminId,
      };

      const { data: inserted, error: dbErr } = await supabase
        .from("media_library")
        .upsert([record], { onConflict: "url" })
        .select()
        .single();

      if (dbErr) throw new Error(dbErr.message);

      uploaded.push(inserted);
      onProgress?.({ current: i + 1, total: fileList.length, fileName: file.name, ok: true });
    } catch (err) {
      failed.push({ name: file.name, error: err.message });
      onProgress?.({ current: i + 1, total: fileList.length, fileName: file.name, ok: false, error: err.message });
    }
  }

  if (uploaded.length > 0) {
    await logAdminActivity("upload_media", { count: uploaded.length });
  }

  return { uploaded, failed };
}

export async function deleteMediaItem(id, title) {
  const { error } = await supabase.from("media_library").delete().eq("id", id);
  if (!error) {
    await logAdminActivity("delete_media", { media_id: id, title }, { entityType: "media_library", entityId: id });
  }
  return { error: error?.message || null };
}
