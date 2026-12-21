import { createApp } from "vue";
import App from "./App.vue";
import "mxcad-app/style";
import { MxCADView } from "mxcad-app";
import { setupDemo } from "./demo";

// MxCADView 创建画布（官方 3 分钟集成），挂到 #mxcad-viewer
const view = new MxCADView();
view.create();

// demo 逻辑注册：工具栏按钮 + 命令（各知识点实现见 src/demo.js）
createApp(App).mount("#app");
setupDemo(view);
