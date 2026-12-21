import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { mxcadAssetsPlugin } from "mxcad-app/vite";

// mxcad-app 官方集成：mxcadAssetsPlugin 负责打包 wasm/字体等静态资产
export default defineConfig({
  plugins: [vue(), mxcadAssetsPlugin()],
  build: { outDir: "dist", sourcemap: false },
});
