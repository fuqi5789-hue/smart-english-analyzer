import {defineConfig} from "eslint/config";
import obsidianmd from "eslint-plugin-obsidianmd";
export default defineConfig([
 ...obsidianmd.configs.recommended,
 {files: ["main.js"], languageOptions: {sourceType: "commonjs",globals:{require:"readonly",module:"readonly"},parserOptions:{projectService:{allowDefaultProject:["main.js"]}}}}
]);
