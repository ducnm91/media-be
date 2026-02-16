import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  GetObjectCommand,
  PutObjectCommand,
  HeadObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { Readable } from 'stream';

@Injectable()
export class R2Service {
  private readonly client: S3Client | null = null;
  private readonly bucket: string;
  private readonly publicBaseUrl: string | undefined;

  constructor(private readonly config: ConfigService) {
    const accountId = this.config.get<string>('R2_ACCOUNT_ID');
    const accessKeyId = this.config.get<string>('R2_ACCESS_KEY_ID');
    const secretAccessKey = this.config.get<string>('R2_SECRET_ACCESS_KEY');
    this.bucket = this.config.get<string>('R2_BUCKET_NAME') ?? '';
    this.publicBaseUrl = this.config.get<string>('R2_PUBLIC_URL'); // optional: https://pub-xxx.r2.dev hoặc custom domain

    if (accountId && accessKeyId && secretAccessKey && this.bucket) {
      this.client = new S3Client({
        region: 'auto',
        endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
        credentials: {
          accessKeyId,
          secretAccessKey,
        },
      });
    }
  }

  isConfigured(): boolean {
    return this.client !== null;
  }

  /** URL công khai đến manifest (nếu bucket public). Dùng cho HLS.js khi R2_PUBLIC_URL được cấu hình. */
  getPublicUrl(key: string): string | null {
    if (!this.publicBaseUrl) return null;
    const base = this.publicBaseUrl.replace(/\/$/, '');
    return `${base}/${key}`;
  }

  /** Lấy object từ R2 dưới dạng stream (để proxy). */
  async getObjectStream(
    key: string,
  ): Promise<{ stream: Readable; contentType?: string; contentLength?: number } | null> {
    if (!this.client) return null;
    try {
      const cmd = new GetObjectCommand({ Bucket: this.bucket, Key: key });
      const res = await this.client.send(cmd);
      if (!res.Body) return null;
      return {
        stream: res.Body as Readable,
        contentType: res.ContentType ?? undefined,
        contentLength: res.ContentLength ?? undefined,
      };
    } catch {
      return null;
    }
  }

  /** Kiểm tra object có tồn tại không. */
  async headObject(key: string): Promise<boolean> {
    if (!this.client) return false;
    try {
      await this.client.send(new HeadObjectCommand({ Bucket: this.bucket, Key: key }));
      return true;
    } catch {
      return false;
    }
  }

  /** Upload buffer lên R2 (dùng từ backend). */
  async putObject(key: string, body: Buffer | Uint8Array, contentType?: string): Promise<boolean> {
    if (!this.client) return false;
    try {
      await this.client.send(
        new PutObjectCommand({
          Bucket: this.bucket,
          Key: key,
          Body: body,
          ContentType: contentType,
        }),
      );
      return true;
    } catch {
      return false;
    }
  }

  /** Presigned URL để upload (PUT) từ client. Thời hạn mặc định 15 phút. */
  async getPresignedUploadUrl(
    key: string,
    expiresInSeconds = 900,
    contentType?: string,
  ): Promise<string | null> {
    if (!this.client) return null;
    try {
      const { PutObjectCommand } = await import('@aws-sdk/client-s3');
      const cmd = new PutObjectCommand({
        Bucket: this.bucket,
        Key: key,
        ContentType: contentType ?? 'application/octet-stream',
      });
      return getSignedUrl(this.client, cmd, { expiresIn: expiresInSeconds });
    } catch {
      return null;
    }
  }

  /** Presigned URL để tải (GET). Dùng khi bucket private và cần link tải trực tiếp. */
  async getPresignedGetUrl(key: string, expiresInSeconds = 3600): Promise<string | null> {
    if (!this.client) return null;
    try {
      const cmd = new GetObjectCommand({ Bucket: this.bucket, Key: key });
      return getSignedUrl(this.client, cmd, { expiresIn: expiresInSeconds });
    } catch {
      return null;
    }
  }
}
