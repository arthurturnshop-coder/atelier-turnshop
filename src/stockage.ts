// Zone de stockage de fichiers (bucket S3 Railway). Sans configuration, les fichiers restent dans la base.
import { S3Client } from "bun";

const ok = !!(process.env.S3_ENDPOINT && process.env.S3_BUCKET && process.env.S3_ACCESS_KEY_ID && process.env.S3_SECRET_ACCESS_KEY);
const client = ok
  ? new S3Client({
      endpoint: process.env.S3_ENDPOINT,
      bucket: process.env.S3_BUCKET,
      region: process.env.S3_REGION || "auto",
      accessKeyId: process.env.S3_ACCESS_KEY_ID,
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
    })
  : null;

export const stockageActif = () => ok;

export async function stockerFichier(cle: string, data: Uint8Array | Buffer, mime: string): Promise<void> {
  if (!client) throw new Error("Stockage non configuré");
  await client.write(cle, data, { type: mime });
}

export async function lireFichier(cle: string): Promise<Buffer> {
  if (!client) throw new Error("Stockage non configuré");
  return Buffer.from(await client.file(cle).arrayBuffer());
}

export async function supprimerFichier(cle: string): Promise<void> {
  if (!client) return;
  try { await client.delete(cle); } catch { /* déjà absent */ }
}
