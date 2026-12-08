// 미리보기 빌드: node preview/build.mjs → preview/out (index.html, app.js, photos/)
import { build } from "esbuild";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

const out = "preview/out";
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });

await build({
  entryPoints: ["preview/main.tsx"],
  bundle: true, minify: true, format: "iife", target: "es2020", jsx: "automatic",
  outfile: `${out}/app.js`,
  logLevel: "warning", logOverride: { "unsupported-directive": "silent" },
  alias: {
    "next/link": "./preview/shims/next-link.tsx",
    "next/navigation": "./preview/shims/next-navigation.ts",
    "next/server": "./preview/shims/stubs.ts",
    "@anthropic-ai/sdk": "./preview/shims/stubs.ts",
    "@supabase/supabase-js": "./preview/shims/stubs.ts",
    "@portone/browser-sdk/v2": "./preview/shims/stubs.ts",
  },
  define: {
    "process.env.NODE_ENV": '"production"',
    "process.env.ANTHROPIC_API_KEY": '""',
    "process.env.ANTHROPIC_MODEL": '""',
    "process.env.NEXT_PUBLIC_SUPABASE_URL": '""',
    "process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY": '""',
    "process.env.NEXT_PUBLIC_SITE_URL": '"https://fitfolio.kr"', // 미리보기용 예시 주소 (실제 도메인은 배포 때 정함)
    "process.env.NEXT_PUBLIC_PORTONE_STORE_ID": '""',
    "process.env.NEXT_PUBLIC_PORTONE_CHANNEL_KEY": '""',
    "process.env.PORTONE_API_SECRET": '""',
    "process.env.SUPABASE_SERVICE_ROLE_KEY": '""',
  },
  loader: { ".css": "empty" },
  plugins: [{
    // 사진 경로 /photos/x.jpg → photos/x.jpg (미리보기 파일 옆에 둔 사진을 읽도록)
    name: "photos-relative",
    setup(b) {
      b.onLoad({ filter: /src[\\/].*\.(tsx|ts)$/ }, (args) => ({
        contents: readFileSync(args.path, "utf8").replaceAll('"/photos/', '"photos/').replaceAll("`/photos/", "`photos/"),
        loader: args.path.endsWith("x") ? "tsx" : "ts",
      }));
    },
  }],
});

cpSync("public/photos", `${out}/photos`, { recursive: true });
const css = readFileSync("src/app/globals.css", "utf8");
writeFileSync(`${out}/index.html`, `<!DOCTYPE html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>핏폴리오 미리보기</title>
<meta name="claude:search" content="핏폴리오 앱을 바로 눌러볼 수 있는 미리보기예요. AI 질문에 답하며 경력을 기록하고, 채용공고를 넣어 맞춤 포트폴리오를 만드는 흐름을 체험해요. 인디고와 남색의 깔끔한 모바일 앱 화면이고, 넓은 화면에서는 사이드바가 있는 웹 앱으로 보여요.">
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/pretendard@1.3.9/dist/web/static/pretendard.min.css">
<style>
${css}
</style>
</head>
<body>
<div id="root"></div>
<script src="app.js"></script>
</body>
</html>
`);
console.log("preview built →", out);
