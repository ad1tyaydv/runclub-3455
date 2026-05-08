import { S3Client, PutObjectCommand, DeleteObjectCommand, GetObjectCommand } from "@aws-sdk/client-s3";

export function getS3(keyId: string, appKey: string, endpoint: string, region: string) {
  return new S3Client({
    endpoint,
    region,
    credentials: { accessKeyId: keyId, secretAccessKey: appKey },
  });
}

export async function uploadToB2(
  keyId: string,
  appKey: string,
  endpoint: string,
  region: string,
  bucket: string,
  key: string,
  body: Buffer,
  contentType: string
): Promise<string> {
  const s3 = getS3(keyId, appKey, endpoint, region);
  await s3.send(new PutObjectCommand({ Bucket: bucket, Key: key, Body: body, ContentType: contentType }));
  return `${endpoint}/${bucket}/${key}`;
}

export async function deleteFromB2(
  keyId: string,
  appKey: string,
  endpoint: string,
  region: string,
  bucket: string,
  key: string
): Promise<void> {
  const s3 = getS3(keyId, appKey, endpoint, region);
  await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
}

export async function getFromB2(
  keyId: string,
  appKey: string,
  endpoint: string,
  region: string,
  bucket: string,
  key: string
): Promise<{ body: Uint8Array; contentType: string }> {
  const s3 = getS3(keyId, appKey, endpoint, region);
  const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: key }));
  if (!res.Body) throw new Error("Empty response from B2");
  const bytes = await (res.Body as any).transformToByteArray();
  return {
    body: bytes,
    contentType: res.ContentType ?? "application/octet-stream",
  };
}
