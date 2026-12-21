<script setup>
// MxCAD 画布容器：工具栏与画布由 main.js/demo.js 驱动，App.vue 只留结构
</script>

<template>
  <div class="app-root">
    <div class="toolbar" id="toolbar"></div>
    <div class="viewer" id="mxcad-viewer"></div>
  </div>
</template>

<style>
html, body, #app { margin: 0; height: 100%; }
.app-root { display: flex; flex-direction: column; height: 100%; }
.toolbar { padding: 8px; display: flex; gap: 8px; background: #f5f5f5; border-bottom: 1px solid #ddd; flex-wrap: wrap; }
.toolbar button { padding: 6px 12px; cursor: pointer; }
.viewer { flex: 1; position: relative; }
</style>
