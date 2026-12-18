<!-- @Description: 二维地图问答模块入口，管理地图与查询结果的联动。 -->
<template>
  <div class="map-agent">
    <header class="map-agent-header">
      <div>
        <div class="map-agent-title">
          <h2>地图问答</h2>
          <MapAgentGuide />
        </div>
        <span>采样点查询</span>
      </div>
      <router-link to="/deepSeek">返回智能问答</router-link>
    </header>

    <div class="map-agent-workspace">
      <MapAgentChat class="map-agent-panel" @result="showResult" />

      <section class="map-agent-panel" aria-label="二维地图">
        <div class="map-agent-panel-heading">
          <h3>二维地图</h3>
          <span v-if="queried" class="map-agent-count">{{ items.length }} 个样点</span>
        </div>
        <MapAgentMap
          :items="items"
          :selected-id="selectedId"
          :focus-point="focusPoint"
          :focus-request="focusRequest"
          @select="selectPoint"
        />
      </section>

      <section class="map-agent-panel map-agent-results" aria-label="查询结果">
        <div class="map-agent-panel-heading">
          <h3>查询结果</h3>
          <span v-if="mode" class="map-agent-tag">{{ mode === 'model' ? '模型查询' : '本地查询' }}</span>
        </div>
        <p v-if="!items.length" class="map-agent-hint">
          {{ queried ? "暂无匹配的样点。" : "查询后可点击结果定位。" }}
        </p>
        <ul v-else>
          <li v-for="item in items" :key="item.id">
            <button
              type="button"
              :aria-pressed="selectedId === item.id"
              @click="selectPoint(item.id)"
            >
              <strong>{{ item.name }}</strong>
              <span>{{ item.region }} · {{ item.sampledAt }}</span>
            </button>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>

<script>
import MapAgentChat from "./MapAgentChat.vue";
import MapAgentGuide from "./MapAgentGuide.vue";
import MapAgentMap from "./MapAgentMap.vue";

export default {
  name: "MapAgent",
  components: { MapAgentChat, MapAgentGuide, MapAgentMap },
  data() {
    return {
      queried: false,
      mode: "",
      items: [],
      selectedId: "",
      focusPoint: null,
      focusRequest: 0,
    };
  },
  methods: {
    showResult(result) {
      this.mode = result.mode;
      if (!result.query && !result.center) return;
      this.items = result.items;
      this.selectedId = "";
      this.focusPoint = result.center || null;
      this.focusRequest += 1;
      this.queried = Boolean(result.query);
    },
    selectPoint(id) {
      this.selectedId = id;
      this.focusPoint = this.items.find((item) => item.id === id);
      this.focusRequest += 1;
    },
  },
};
</script>

<style scoped lang="scss">
.map-agent {
  color: var(--app-text);
}
.map-agent-header,
.map-agent-panel-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.map-agent-header {
  margin-bottom: 14px;
  padding: 14px 16px;
  border: 1px solid var(--app-edge);
  border-radius: 14px;
  background: var(--app-surface);
}
.map-agent-title {
  display: flex;
  align-items: center;
  gap: 8px;
}
.map-agent h2,
.map-agent h3 {
  margin: 0;
  color: var(--app-heading);
}
.map-agent h2 { font-size: 21px; }
.map-agent h3 { font-size: 15px; }
.map-agent-header span,
.map-agent-count {
  color: var(--app-muted);
  font-size: 12px;
}
.map-agent-header a {
  flex-shrink: 0;
  color: var(--app-accent);
}
.map-agent-workspace {
  display: grid;
  grid-template-columns: minmax(250px, 0.85fr) minmax(0, 1.55fr);
  gap: 14px;
}
.map-agent-panel {
  min-width: 0;
  border: 1px solid var(--app-edge);
  border-radius: 14px;
  background: var(--app-surface);
  overflow: hidden;
}
.map-agent-panel-heading {
  padding: 12px 14px;
  border-bottom: 1px solid var(--app-divider);
}
.map-agent-tag {
  padding: 3px 7px;
  border-radius: 6px;
  color: var(--app-accent);
  background: var(--app-accent-soft);
  font-size: 12px;
}
.map-agent-hint {
  margin: 0;
  color: var(--app-muted);
  font-size: 13px;
}
.map-agent-results button {
  padding: 7px 9px;
  border: 1px solid var(--app-control-edge);
  border-radius: 7px;
  background: var(--app-surface);
  color: var(--app-text);
  font: inherit;
  font-size: 13px;
  cursor: pointer;
}
.map-agent-results button:hover,
.map-agent-results button[aria-pressed="true"] {
  color: var(--app-accent);
  background: var(--app-accent-soft);
}
.map-agent-results button:focus-visible {
  outline: 2px solid var(--app-focus);
  outline-offset: -2px;
}
.map-agent-results { grid-column: 1 / -1; }
.map-agent-results > .map-agent-hint { padding: 13px 14px; }
.map-agent-results ul {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
  gap: 8px;
  margin: 0;
  padding: 12px 14px;
  list-style: none;
}
.map-agent-results button {
  display: grid;
  gap: 4px;
  width: 100%;
  text-align: left;
}
.map-agent-results button span { color: var(--app-muted); }

@media (max-width: 760px) {
  .map-agent-workspace { grid-template-columns: minmax(0, 1fr); }
}
</style>
