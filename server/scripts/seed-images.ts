import mysql from 'mysql2/promise';
import { readdirSync, existsSync, mkdirSync, readFileSync } from 'fs';
import { extname, join } from 'path';
import { Storage } from 'megajs';

const MODELE_DIR = join(__dirname, '../../client/public/modele');
const UPLOAD_DIR = join(__dirname, '../uploads/catalog-images');
const ALLOWED = ['.jpg', '.jpeg', '.png', '.webp'];

async function connectMega(): Promise<Storage> {
  const email = process.env.MEGA_EMAIL;
  const password = process.env.MEGA_PASSWORD;
  if (!email || !password) {
    console.warn('  MEGA_EMAIL / MEGA_PASSWORD not set — skipping Mega upload');
    return null as any;
  }
  return new Storage({ email, password }).ready;
}

async function ensureFolder(storage: Storage, path: string): Promise<any> {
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
  return current;
}

async function main() {
  if (!existsSync(MODELE_DIR)) {
    console.error('modele directory not found:', MODELE_DIR);
    process.exit(1);
  }

  if (!existsSync(UPLOAD_DIR)) {
    mkdirSync(UPLOAD_DIR, { recursive: true });
  }

  const conn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '3306', 10),
    user: process.env.DB_USERNAME || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'autotrace',
  });

  // Ensure mega_node_hash column exists
  try {
    await conn.execute(
      `ALTER TABLE catalog_images ADD COLUMN mega_node_hash VARCHAR(255) DEFAULT NULL AFTER image_path`,
    );
    console.log('Added mega_node_hash column');
  } catch {
    // column already exists
  }

  const mega = await connectMega();
  let megaFolder: any = null;
  if (mega) {
    megaFolder = await ensureFolder(mega, 'catalog-images');
    console.log('Connected to Mega');
  }

  const files = readdirSync(MODELE_DIR).filter((f) => ALLOWED.includes(extname(f).toLowerCase()));
  console.log(`Found ${files.length} image files in modele/`);

  let imported = 0;
  let skipped = 0;

  for (const file of files) {
    const model = file.slice(0, -extname(file).length);
    const ext = extname(file);

    const [rows] = await conn.execute(
      'SELECT DISTINCT brand FROM vehicle_catalog WHERE model = ?',
      [model],
    ) as [any[], any];

    const brands = rows.map((r: any) => r.brand);

    if (brands.length === 0) {
      console.warn(`  SKIP: no catalog entry for model "${model}"`);
      skipped++;
      continue;
    }

    for (const brand of brands) {
      const [existing] = await conn.execute(
        'SELECT id FROM catalog_images WHERE brand = ? AND model = ? AND version IS NULL',
        [brand, model],
      ) as [any[], any];

      // Upload to Mega
      let megaHash: string | null = null;
      if (megaFolder) {
        try {
          const buffer = readFileSync(join(MODELE_DIR, file));
          const uploaded = await megaFolder.upload(file, buffer).complete;
          megaHash = (uploaded as any).nodeId as string;
          console.log(`  MEGA upload: ${brand} / ${model} -> ${megaHash}`);
        } catch (err) {
          console.warn(`  MEGA upload FAILED for ${brand}/${model}:`, (err as Error).message);
        }
      }

      if (existing.length > 0) {
        if (megaHash) {
          await conn.execute(
            'UPDATE catalog_images SET mega_node_hash = ? WHERE id = ?',
            [megaHash, existing[0].id],
          );
          console.log(`  UPDATE hash: ${brand} / ${model}`);
        } else {
          console.log(`  SKIP (already exists): ${brand} / ${model}`);
        }
      } else {
        await conn.execute(
          'INSERT INTO catalog_images (brand, model, version, image_path, mega_node_hash) VALUES (?, ?, NULL, ?, ?)',
          [brand, model, file, megaHash],
        );
        console.log(`  INSERT: ${brand} / ${model} -> ${file}${megaHash ? ' + Mega' : ''}`);
      }
      imported++;
    }
  }

  console.log(`\nDone: ${imported} imported, ${skipped} skipped`);
  await conn.end();
  process.exit(0);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
