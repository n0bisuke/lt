#!/usr/bin/env node
// Encrypt mikoukai_* draft folders for storage in the public Git repository.
import {
  createCipheriv,
  createDecipheriv,
  createHash,
  generateKeyPairSync,
  privateDecrypt,
  publicEncrypt,
  randomBytes,
} from 'node:crypto';
import {
  chmodSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { gunzipSync, gzipSync } from 'node:zlib';
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseDeck } from './lib/deck.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const DECKS = join(ROOT, 'decks');
const KEY_DIR = join(ROOT, '.lt-drafts');
const PRIVATE_KEY = join(KEY_DIR, 'private.pem');
const PUBLIC_KEY = join(ROOT, 'scripts', 'draft-encryption', 'public.pem');
const OUTPUT = join(ROOT, 'drafts-encrypted');
const FINGERPRINTS = join(KEY_DIR, 'fingerprints.json');
const command = process.argv[2];

function fail(message) {
  console.error(`エラー: ${message}`);
  process.exit(1);
}

function generateKeys() {
  if (existsSync(PRIVATE_KEY) || existsSync(PUBLIC_KEY)) fail('鍵ファイルがすでにあります。上書きしません');
  mkdirSync(KEY_DIR, { recursive: true, mode: 0o700 });
  mkdirSync(dirname(PUBLIC_KEY), { recursive: true });
  const pair = generateKeyPairSync('rsa', {
    modulusLength: 3072,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
  writeFileSync(PRIVATE_KEY, pair.privateKey, { mode: 0o600, flag: 'wx' });
  chmodSync(PRIVATE_KEY, 0o600);
  writeFileSync(PUBLIC_KEY, pair.publicKey, { mode: 0o644, flag: 'wx' });
  console.log('公開鍵を scripts/draft-encryption/public.pem に保存しました。');
  console.log('復号鍵は .lt-drafts/private.pem に保存しました（Gitには追加されません）。バックアップしてください。');
}

function listFiles(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => a.name.localeCompare(b.name))
    .flatMap((entry) => {
      const path = join(dir, entry.name);
      if (entry.isDirectory()) return listFiles(path);
      if (entry.isFile()) return [path];
      return [];
    });
}

function sourceFolders() {
  const dirs = readdirSync(DECKS, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && entry.name.startsWith('mikoukai_'))
    .map((entry) => join(DECKS, entry.name))
    .filter((dir) => existsSync(join(dir, 'deck.md')) || existsSync(join(dir, 'deck.json')));
  for (const dir of dirs) {
    const md = join(dir, 'deck.md');
    const meta = existsSync(md) ? parseDeck(readFileSync(md, 'utf8')).meta : JSON.parse(readFileSync(join(dir, 'deck.json'), 'utf8'));
    if (meta.published === true) fail(`${relative(ROOT, dir)} が published: true です。公開デッキから mikoukai_ を外してください`);
  }
  return dirs;
}

function digestFiles(files, dir) {
  const hash = createHash('sha256');
  for (const file of files) {
    hash.update(relative(dir, file).split(sep).join('/'));
    hash.update('\0');
    hash.update(readFileSync(file));
    hash.update('\0');
  }
  return hash.digest('hex');
}

function encryptFolder(dir, publicKey, fingerprints) {
  const name = basename(dir);
  const files = listFiles(dir).filter((file) => basename(file) !== 'deck.html');
  const digest = digestFiles(files, dir);
  const target = join(OUTPUT, `${name}.json.enc`);
  if (fingerprints[name] === digest && existsSync(target)) return false;

  const entries = files.map((file) => ({
    path: relative(dir, file).split(sep).join('/'),
    data: readFileSync(file).toString('base64'),
  }));
  const plaintext = gzipSync(Buffer.from(JSON.stringify({ version: 1, files: entries })));
  const contentKey = randomBytes(32);
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', contentKey, iv);
  const ciphertext = Buffer.concat([cipher.update(plaintext), cipher.final()]);
  const envelope = {
    version: 1,
    algorithm: 'RSA-OAEP-SHA256+A256GCM',
    wrappedKey: publicEncrypt({ key: publicKey, oaepHash: 'sha256' }, contentKey).toString('base64'),
    iv: iv.toString('base64'),
    authTag: cipher.getAuthTag().toString('base64'),
    ciphertext: ciphertext.toString('base64'),
  };
  writeFileSync(target, JSON.stringify(envelope) + '\n');
  fingerprints[name] = digest;
  return true;
}

function encryptAll() {
  if (!existsSync(PUBLIC_KEY)) fail('公開鍵がありません。先に npm run draft-keygen を実行してください');
  const dirs = sourceFolders();
  const names = new Set(dirs.map((dir) => basename(dir)));
  mkdirSync(OUTPUT, { recursive: true });
  mkdirSync(KEY_DIR, { recursive: true, mode: 0o700 });
  let fingerprints = {};
  try { fingerprints = JSON.parse(readFileSync(FINGERPRINTS, 'utf8')); } catch {}
  for (const entry of readdirSync(OUTPUT, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.startsWith('mikoukai_') && entry.name.endsWith('.json.enc')
      && !names.has(entry.name.slice(0, -'.json.enc'.length))) {
      rmSync(join(OUTPUT, entry.name));
    }
  }
  const publicKey = readFileSync(PUBLIC_KEY);
  let updated = 0;
  for (const dir of dirs) if (encryptFolder(dir, publicKey, fingerprints)) updated++;
  writeFileSync(FINGERPRINTS, JSON.stringify(fingerprints, null, 2) + '\n', { mode: 0o600 });
  console.log(`未公開デッキ ${dirs.length} 件を暗号化しました${updated ? `（更新 ${updated} 件）` : '（暗号文に変更なし）'}。`);
}

function decryptArchive(archivePath) {
  const archive = resolve(archivePath);
  if (!existsSync(archive)) fail(`暗号化ファイルがありません: ${archivePath}`);
  const keyPath = process.env.LT_DRAFT_PRIVATE_KEY ? resolve(process.env.LT_DRAFT_PRIVATE_KEY) : PRIVATE_KEY;
  if (!existsSync(keyPath)) fail('復号鍵がありません。.lt-drafts/private.pem を復元してください');
  const name = basename(archive).replace(/\.json\.enc$/, '');
  if (!name.startsWith('mikoukai_') || name === basename(archive)) fail('暗号化ファイル名が正しくありません');
  const target = join(DECKS, name);
  if (existsSync(target)) fail(`復号先がすでにあります: decks/${name}`);
  const envelope = JSON.parse(readFileSync(archive, 'utf8'));
  if (envelope.version !== 1 || envelope.algorithm !== 'RSA-OAEP-SHA256+A256GCM') fail('未対応の暗号化形式です');
  const contentKey = privateDecrypt(
    { key: readFileSync(keyPath), oaepHash: 'sha256' },
    Buffer.from(envelope.wrappedKey, 'base64'),
  );
  const decipher = createDecipheriv('aes-256-gcm', contentKey, Buffer.from(envelope.iv, 'base64'));
  decipher.setAuthTag(Buffer.from(envelope.authTag, 'base64'));
  const plaintext = Buffer.concat([
    decipher.update(Buffer.from(envelope.ciphertext, 'base64')),
    decipher.final(),
  ]);
  const payload = JSON.parse(gunzipSync(plaintext).toString('utf8'));
  if (payload.version !== 1 || !Array.isArray(payload.files)) fail('暗号化データの内容が正しくありません');
  mkdirSync(target, { recursive: true });
  for (const entry of payload.files) {
    if (typeof entry.path !== 'string' || isAbsolute(entry.path)) fail('暗号化データに不正なパスがあります');
    const output = resolve(target, entry.path);
    if (output !== target && !output.startsWith(target + sep)) fail('暗号化データに不正なパスがあります');
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(output, Buffer.from(entry.data, 'base64'), { flag: 'wx' });
  }
  console.log(`復号しました: decks/${name}`);
}

if (command === 'keygen') generateKeys();
else if (command === 'encrypt') encryptAll();
else if (command === 'decrypt' && process.argv[3]) decryptArchive(process.argv[3]);
else {
  console.error('使い方: node scripts/private-drafts.mjs keygen | encrypt | decrypt <暗号化ファイル.json.enc>');
  process.exit(1);
}
