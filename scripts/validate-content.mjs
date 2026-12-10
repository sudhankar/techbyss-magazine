import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const root = process.cwd();
const categories = new Set([
  'mobile-apps','mobile-tips','pc-tips','technology',
  'cyber-security','gadgets','internet-services','ai-technology',
]);

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((item) => {
    const full = path.join(dir, item.name);
    return item.isDirectory() ? walk(full) : (item.name.endsWith('.md') ? [full] : []);
  });
}
function readPost(file) {
  const raw = fs.readFileSync(file, 'utf8');
  const match = raw.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n([\s\S]*)$/);
  if (!match) throw new Error(`${file}: YAML frontmatter नहीं मिला।`);
  return { raw, fm: match[1], body: match[2] };
}
function field(fm, key) {
  const match = fm.match(new RegExp(`^${key}:\\s*(.*)$`, 'm'));
  return match?.[1]?.trim().replace(/^['"]|['"]$/g, '') ?? '';
}
function validateFile(file, expectedStatus) {
  const { fm, body } = readPost(file);
  const title = field(fm, 'title');
  const description = field(fm, 'description');
  const category = field(fm, 'category');
  const status = field(fm, 'status');
  const qualityGate = field(fm, 'qualityGate');
  const sources = [...fm.matchAll(/^\s+url:\s*["']?(https:\/\/[^"'\s]+)["']?\s*$/gm)].map((m) => m[1]);
  const errors = [];
  if (title.length < 12 || title.length > 110) errors.push('title 12–110 अक्षरों का होना चाहिए');
  if (description.length < 45 || description.length > 180) errors.push('description 45–180 अक्षरों का होना चाहिए');
  if (!categories.has(category)) errors.push(`अमान्य category: ${category}`);
  if (status !== expectedStatus) errors.push(`status ${expectedStatus} होना चाहिए`);
  if (expectedStatus === 'queued' && qualityGate !== 'passed') errors.push('queue लेख में qualityGate: passed होना जरूरी है');
  const wordCount = (body.match(/[\p{L}\p{N}]+(?:[’'\-][\p{L}\p{N}]+)*/gu) || []).length;
  if (wordCount < 1000) errors.push(`लेख 1000 शब्दों से छोटा है (मिले: ${wordCount})`);
  if (sources.length === 0) errors.push('कम-से-कम एक HTTPS reference जरूरी है');
  if (sources.some((url) => !/^https:\/\//i.test(url))) errors.push('हर reference HTTPS होना चाहिए');
  if (errors.length) throw new Error(`${path.relative(root,file)}: ${errors.join('; ')}`);
  const normalBody = body.toLocaleLowerCase('hi-IN').replace(/\s+/g, ' ').trim();
  return {
    file,
    title: title.toLocaleLowerCase('hi-IN').replace(/\s+/g, ' ').trim(),
    hash: crypto.createHash('sha256').update(normalBody).digest('hex'),
  };
}

const publishedFiles = walk(path.join(root, 'src/content/articles'));
const queuedFiles = []; // Daily publishing now generates a source-backed article through Gemma.
const seenTitles = new Map();
const seenHashes = new Map();
let failed = false;
for (const [files, status] of [[publishedFiles, 'published'], [queuedFiles, 'queued']]) {
  for (const file of files) {
    try {
      const record = validateFile(file, status);
      if (seenTitles.has(record.title)) throw new Error(`डुप्लीकेट शीर्षक: ${seenTitles.get(record.title)}`);
      if (seenHashes.has(record.hash)) throw new Error(`बिल्कुल समान लेख-पाठ: ${seenHashes.get(record.hash)}`);
      seenTitles.set(record.title, path.relative(root,file));
      seenHashes.set(record.hash, path.relative(root,file));
      console.log(`✓ ${path.relative(root,file)}`);
    } catch (error) {
      failed = true;
      console.error(`✗ ${error.message}`);
    }
  }
}
if (failed) process.exit(1);
console.log(`\nContent checks passed: ${publishedFiles.length} प्रकाशित लेख, ${queuedFiles.length} queue लेख।`);
console.log('ध्यान दें: ये स्वचालित checks तथ्य-सत्यता या कानूनी non-infringement का प्रमाण नहीं हैं।');
