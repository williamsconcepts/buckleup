import crypto from "crypto";
import { GetObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";

export function createR2Client(): S3Client | null {
  const accountId = process.env.R2_ACCOUNT_ID;
  const accessKeyId = process.env.R2_ACCESS_KEY_ID;
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

  if (!accountId || !accessKeyId || !secretAccessKey) {
    return null;
  }

  return new S3Client({
    region: "auto",
    endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId, secretAccessKey },
  });
}

/**
 * Generate a non-guessable private storage key so user filenames are never exposed or traversed.
 */
export function buildSafeStorageKey(
  namespace: "materials" | "submissions" | "certificates",
  extension: string
): string {
  const safeExt = extension.replace(/[^a-zA-Z0-9]/g, "").toLowerCase() || "bin";
  const randomId = crypto.randomBytes(16).toString("hex");
  const datePrefix = new Date().toISOString().slice(0, 10);
  return `${namespace}/${datePrefix}/${randomId}.${safeExt}`;
}

export interface VirusScanHookResult {
  clean: boolean;
  engine: string;
  threatName?: string;
}

/**
 * Pluggable virus scan hook (defaults to EICAR signature check; wire ClamAV / Cloudflare AV in prod).
 */
export async function scanBufferForMalware(bytes: Uint8Array): Promise<VirusScanHookResult> {
  const textSample = Buffer.from(bytes.slice(0, 1024)).toString("utf8");
  if (textSample.includes("EICAR-STANDARD-ANTIVIRUS-TEST-FILE")) {
    return { clean: false, engine: "built-in-eicar", threatName: "EICAR-Test-Signature" };
  }
  return { clean: true, engine: "built-in-eicar" };
}

export async function getPrivateDownloadUrl(
  storageKey: string,
  expiresInSeconds = 300
): Promise<string> {
  const client = createR2Client();
  const bucket = process.env.R2_BUCKET_NAME;
  if (!client || !bucket) {
    throw new Error("Cloudflare R2 storage is not configured.");
  }

  const command = new GetObjectCommand({ Bucket: bucket, Key: storageKey });
  return getSignedUrl(client, command, { expiresIn: expiresInSeconds });
}

export async function uploadPrivateBuffer(
  storageKey: string,
  body: Uint8Array | Buffer,
  contentType: string
): Promise<void> {
  const client = createR2Client();
  const bucket = process.env.R2_BUCKET_NAME;
  if (!client || !bucket) {
    throw new Error("Cloudflare R2 storage is not configured.");
  }

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: storageKey,
    Body: body,
    ContentType: contentType,
  });
  await client.send(command);
}
