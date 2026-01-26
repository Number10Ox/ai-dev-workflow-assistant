import { google, docs_v1 } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';

export interface GoogleDocContent {
  id: string;
  title: string;
  revisionId?: string;
  etag?: string;
  modifiedTime?: string;
  body: {
    content: docs_v1.Schema$StructuralElement[];
  };
  inlineObjects?: Record<string, docs_v1.Schema$InlineObject>;
  documentStyle?: docs_v1.Schema$DocumentStyle;
}

export interface DocumentInfo {
  id: string;
  title: string;
  revisionId?: string;
  etag?: string;
  modifiedTime?: string;
}

export class DocsApi {
  private docs: docs_v1.Docs;

  constructor(authClient: OAuth2Client) {
    this.docs = google.docs({ version: 'v1', auth: authClient });
  }

  async readDocument(docId: string): Promise<GoogleDocContent> {
    try {
      const response = await this.docs.documents.get({
        documentId: docId
      });

      const doc = response.data;

      if (!doc.documentId || !doc.title) {
        throw new Error('Invalid document response: missing documentId or title');
      }

      return {
        id: doc.documentId,
        title: doc.title,
        revisionId: doc.revisionId || undefined,
        etag: response.headers.etag || undefined,
        modifiedTime: response.headers['last-modified'] || undefined,
        body: {
          content: doc.body?.content || []
        },
        inlineObjects: doc.inlineObjects || undefined,
        documentStyle: doc.documentStyle || undefined
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to read document ${docId}: ${error.message}`);
      }
      throw error;
    }
  }

  async getDocumentInfo(docId: string): Promise<DocumentInfo> {
    try {
      // Use fields parameter to only fetch metadata (not full content)
      const response = await this.docs.documents.get({
        documentId: docId,
        fields: 'documentId,title,revisionId'
      });

      const doc = response.data;

      if (!doc.documentId || !doc.title) {
        throw new Error('Invalid document response: missing documentId or title');
      }

      return {
        id: doc.documentId,
        title: doc.title,
        revisionId: doc.revisionId || undefined,
        etag: response.headers.etag || undefined,
        modifiedTime: response.headers['last-modified'] || undefined
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new Error(`Failed to get document info for ${docId}: ${error.message}`);
      }
      throw error;
    }
  }
}
