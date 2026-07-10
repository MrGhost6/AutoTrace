import { Injectable, OnModuleDestroy, NotFoundException } from '@nestjs/common';
import { Storage } from 'megajs';

@Injectable()
export class MegaStorageService implements OnModuleDestroy {
  private storage: Storage | null = null;
  private lastActivity = 0;

  private async connect(): Promise<Storage> {
    const STALE_MS = 5 * 60 * 1000;
    if (this.storage && Date.now() - this.lastActivity < STALE_MS) {
      return this.storage;
    }
    try {
      if (this.storage) {
        (this.storage as any).close?.();
      }
    } catch {
      // ignore close failure
    }
    this.storage = await new Storage({
      email: process.env.MEGA_EMAIL!,
      password: process.env.MEGA_PASSWORD!,
    }).ready;
    this.lastActivity = Date.now();
    return this.storage;
  }

  private touch() {
    this.lastActivity = Date.now();
  }

  async ensureFolder(path: string): Promise<any> {
    const storage = await this.connect();
    const parts = path.split('/').filter(Boolean);
    let current = storage.root;
    for (const part of parts) {
      let child = (current.children as any[])?.find(
        (c: any) => c.name === part && c.directory,
      );
      if (!child) {
        child = await current.mkdir(part);
      }
      current = child;
    }
    this.touch();
    return current;
  }

  async upload(reservationId: number, filename: string, buffer: Buffer): Promise<string> {
    const folder = await this.ensureFolder('reservations/' + reservationId);
    const file = await folder.upload(filename, buffer).complete;
    this.touch();
    return (file as any).nodeId as string;
  }

  async uploadCatalogImage(filename: string, buffer: Buffer): Promise<string> {
    const folder = await this.ensureFolder('catalog-images');
    const file = await folder.upload(filename, buffer).complete;
    this.touch();
    return (file as any).nodeId as string;
  }

  async getStream(nodeId: string): Promise<NodeJS.ReadableStream> {
    const storage = await this.connect();
    const file = await this.findFileByNodeId(nodeId);
    if (!file) throw new NotFoundException('Fichier non trouvé dans MEGA');
    this.touch();
    return file.download();
  }

  async delete(nodeId: string): Promise<void> {
    const file = await this.findFileByNodeId(nodeId);
    if (file) await file.delete();
    this.touch();
  }

  async findFileByNodeId(nodeId: string): Promise<any> {
    const storage = await this.connect();
    for (const child of storage.root.children || []) {
      if ((child as any).nodeId === nodeId) return child;
      if (child.directory) {
        const sub = (child as any).children?.find((c: any) => (c as any).nodeId === nodeId);
        if (sub) return sub;
      }
    }
    return null;
  }

  async onModuleDestroy() {
    if (this.storage) {
      try {
        (this.storage as any).close?.();
      } catch {
        // ignore
      }
    }
  }
}
