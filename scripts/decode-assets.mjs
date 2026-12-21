// 이미지 자산 복원 스크립트 (prebuild/predev에서 자동 실행)
//
// 배경: GitHub 커넥터(snapshot push)는 UTF-8 텍스트 파일만 올릴 수 있어
// 바이너리 이미지(public/ui, public/sprites)를 직접 커밋할 수 없었다.
// 그래서 이미지를 assets-encoded/**/*.b64 (base64 텍스트)로 커밋해 두고,
// 빌드 전에 이 스크립트가 public/ 아래 원래 경로로 디코딩해 복원한다.
//
// - 멱등: 이미 같은 내용의 파일이 있으면 건너뛴다.
// - 실패 시 예외를 던져 빌드가 실패로 드러난다 (조용히 빈 자산으로 배포 방지).
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const encodedDir = join(root, "assets-encoded");
const publicDir = join(root, "public");

function walk(dir) {
  const out = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.isFile() && entry.name.endsWith(".b64")) out.push(full);
  }
  return out;
}

if (!existsSync(encodedDir)) {
  throw new Error(`assets-encoded 폴더가 없습니다: ${encodedDir}`);
}

const files = walk(encodedDir);
if (files.length === 0) {
  throw new Error("assets-encoded 아래 .b64 파일이 하나도 없습니다.");
}

let written = 0;
let skipped = 0;
for (const file of files) {
  const rel = relative(encodedDir, file).replace(/\.b64$/, "");
  const dest = join(publicDir, rel);
  const data = Buffer.from(readFileSync(file, "utf8").replace(/\s+/g, ""), "base64");
  if (data.length === 0) {
    throw new Error(`디코딩 결과가 비어 있습니다: ${file}`);
  }
  if (existsSync(dest) && readFileSync(dest).equals(data)) {
    skipped += 1;
    continue;
  }
  mkdirSync(dirname(dest), { recursive: true });
  writeFileSync(dest, data);
  written += 1;
}

console.log(
  `[decode-assets] 자산 ${files.length}개 확인 (복원 ${written}개, 이미 동일 ${skipped}개) -> public/`
);
