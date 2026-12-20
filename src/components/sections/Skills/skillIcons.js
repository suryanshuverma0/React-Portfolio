import {
  SiAngular, SiBootstrap, SiC, SiCloudinary, SiCplusplus, SiCss, SiDart, SiDjango, SiDocker,
  SiEthereum, SiExpress, SiFastapi, SiFigma, SiFirebase, SiFlutter, SiFramer, SiGit, SiGithub,
  SiGo, SiGraphql, SiHtml5, SiJavascript, SiJest, SiKotlin, SiKubernetes, SiLinux, SiMongodb,
  SiMysql, SiNextdotjs, SiNginx, SiNodedotjs, SiOpenjdk, SiPhp, SiPostgresql, SiPostman, SiPrisma,
  SiPython, SiPytorch, SiReact, SiRedis, SiRedux, SiRust, SiSass, SiSocketdotio, SiSolidity,
  SiSqlite, SiSupabase, SiSvelte, SiSwift, SiTailwindcss, SiTensorflow, SiTypescript, SiVercel,
  SiVite, SiVuedotjs, SiWeb3Dotjs,
} from "react-icons/si";

// Skill name (lower-cased, punctuation stripped) → brand icon.
const ICONS = {
  angular: SiAngular, bootstrap: SiBootstrap, c: SiC, cloudinary: SiCloudinary, "c++": SiCplusplus,
  cpp: SiCplusplus, css: SiCss, css3: SiCss, dart: SiDart, django: SiDjango, docker: SiDocker,
  ethereum: SiEthereum, express: SiExpress, expressjs: SiExpress, fastapi: SiFastapi, figma: SiFigma,
  firebase: SiFirebase, flutter: SiFlutter, framermotion: SiFramer, git: SiGit, github: SiGithub,
  go: SiGo, golang: SiGo, graphql: SiGraphql, html: SiHtml5, html5: SiHtml5, javascript: SiJavascript,
  js: SiJavascript, jest: SiJest, java: SiOpenjdk, kotlin: SiKotlin, kubernetes: SiKubernetes,
  linux: SiLinux, mongodb: SiMongodb, mysql: SiMysql, nextjs: SiNextdotjs, nginx: SiNginx,
  node: SiNodedotjs, nodejs: SiNodedotjs, php: SiPhp, postgresql: SiPostgresql, postgres: SiPostgresql,
  postman: SiPostman, prisma: SiPrisma, python: SiPython, pytorch: SiPytorch, react: SiReact,
  reactjs: SiReact, reactnative: SiReact, redis: SiRedis, redux: SiRedux, rust: SiRust, sass: SiSass,
  socketio: SiSocketdotio, solidity: SiSolidity, sqlite: SiSqlite, supabase: SiSupabase,
  svelte: SiSvelte, swift: SiSwift, tailwind: SiTailwindcss, tailwindcss: SiTailwindcss,
  tensorflow: SiTensorflow, typescript: SiTypescript, ts: SiTypescript, vercel: SiVercel, vite: SiVite,
  vue: SiVuedotjs, vuejs: SiVuedotjs, web3js: SiWeb3Dotjs,
};

export const skillIcon = (name = "") =>
  ICONS[name.toLowerCase().replace(/[\s.\-_]/g, "")] || null;
