export async function adminMutate<T = unknown>(params: {
  table: string;
  action: "upsert" | "insert" | "update" | "delete";
  payload?: Record<string, unknown>;
  idField?: string;
  idValue?: string;
}): Promise<{ ok: boolean; data?: T; error?: string }> {
  const res = await fetch("/api/admin/mutate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(params),
  });
  return res.json();
}

export async function adminUploadFile(params: {
  file: File;
  bucket: "cv-pdfs" | "publications" | "assets";
  prefix: string;
}): Promise<{ ok: boolean; publicUrl?: string; error?: string }> {
  const fd = new FormData();
  fd.append("file", params.file);
  fd.append("bucket", params.bucket);
  fd.append("prefix", params.prefix);

  const res = await fetch("/api/admin/upload", {
    method: "POST",
    body: fd,
  });
  return res.json();
}
