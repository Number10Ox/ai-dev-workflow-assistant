import { google, drive_v3 } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';

export interface FetchedFile {
  bytes: Uint8Array;
  mimeType: string;
  name?: string;
}

export class DriveApi {
  private drive: drive_v3.Drive;

  constructor(authClient: OAuth2Client) {
    this.drive = google.drive({ version: 'v3', auth: authClient });
  }

  async fetchFile(fileId: string): Promise<FetchedFile> {
    try {
      // First get file metadata
      const metadataResponse = await this.drive.files.get({
        fileId: fileId,
        fields: 'name,mimeType'
      });

      const metadata = metadataResponse.data;

      // Then fetch file content
      const contentResponse = await this.drive.files.get({
        fileId: fileId,
        alt: 'media'
      }, {
        responseType: 'arraybuffer'
      });

      const bytes = new Uint8Array(contentResponse.data as ArrayBuffer);

      return {
        bytes,
        mimeType: metadata.mimeType || 'application/octet-stream',
        name: metadata.name || undefined
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to fetch file ${fileId}: ${error.message}`);
      }
      throw error;
    }
  }

  async fetchByUrl(url: string): Promise<FetchedFile> {
    try {
      // Extract file ID from Google Drive/Docs URLs
      const fileId = this.extractFileIdFromUrl(url);

      if (!fileId) {
        throw new Error(`Could not extract file ID from URL: ${url}`);
      }

      return await this.fetchFile(fileId);
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to fetch file by URL ${url}: ${error.message}`);
      }
      throw error;
    }
  }

  private extractFileIdFromUrl(url: string): string | null {
    // Handle various Google Drive/Docs URL formats:
    // - https://drive.google.com/file/d/{fileId}/...
    // - https://docs.google.com/document/d/{docId}/...
    // - https://drive.google.com/open?id={fileId}
    // - https://drive.google.com/uc?id={fileId}
    // - Direct image URLs from Google Docs API (may contain fileId in path or query)

    // Try path-based extraction
    const pathMatch = url.match(/\/(file|document|spreadsheets|presentation)\/d\/([^/]+)/);
    if (pathMatch) {
      return pathMatch[2];
    }

    // Try query parameter extraction
    const urlObj = new URL(url);
    const idParam = urlObj.searchParams.get('id');
    if (idParam) {
      return idParam;
    }

    // For Google Docs API inline object URLs (e.g., https://lh3.googleusercontent.com/...)
    // These may not contain a standard file ID - return null and let caller handle
    if (url.includes('googleusercontent.com')) {
      // Try to extract any ID-like string from the path
      const idMatch = url.match(/([a-zA-Z0-9_-]{25,})/);
      if (idMatch) {
        return idMatch[1];
      }
    }

    return null;
  }
}
