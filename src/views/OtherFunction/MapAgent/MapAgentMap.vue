<!-- @Description: 二维地图问答模块的底图、样点展示和定位。 -->
<template>
  <div class="map-agent-map">
    <div ref="map" class="map-agent-map__canvas" aria-label="二维样点地图"></div>
    <p v-if="tileError" class="map-agent-map__notice" role="status">部分底图未加载，仍可查看样点。</p>
  </div>
</template>

<script>
import { markRaw } from "vue";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

const qingdao = [36.0671, 120.3826];

export default {
  name: "MapAgentMap",
  props: {
    items: { type: Array, default: () => [] },
    selectedId: { type: String, default: "" },
    focusPoint: { type: Object, default: null },
    focusRequest: { type: Number, default: 0 },
  },
  emits: ["select"],
  data() {
    return {
      map: null,
      pointLayer: null,
      pointButtons: [],
      resizeObserver: null,
      tileError: false,
    };
  },
  watch: {
    items: "showPoints",
    selectedId: "updateSelection",
    focusRequest: "focusMap",
  },
  mounted() {
    this.map = markRaw(L.map(this.$refs.map).setView(qingdao, 9));
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    })
      .on("loading", () => { this.tileError = false; })
      .on("tileerror", () => { this.tileError = true; })
      .addTo(this.map);
    this.pointLayer = markRaw(L.layerGroup().addTo(this.map));
    this.resizeObserver = new ResizeObserver(() => {
      this.map.invalidateSize({ pan: false });
      if (this.focusPoint) this.focusMap();
      else this.fitPoints();
    });
    this.resizeObserver.observe(this.$refs.map);
    this.showPoints();
    this.focusMap();
  },
  beforeUnmount() {
    this.resizeObserver.disconnect();
    this.map.remove();
  },
  methods: {
    showPoints() {
      this.pointLayer.clearLayers();
      this.pointButtons = this.items.map((item, index) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "map-agent-marker__button";
        button.textContent = index + 1;
        button.title = item.name;
        button.setAttribute("aria-label", `定位样点 ${item.name}`);
        button.onclick = (event) => {
          event.stopPropagation();
          this.$emit("select", item.id);
        };
        L.marker([item.latitude, item.longitude], {
          keyboard: false,
          icon: L.divIcon({
            className: "map-agent-marker",
            html: button,
            iconSize: [20, 20],
            iconAnchor: [10, 10],
          }),
        }).addTo(this.pointLayer);
        return { id: item.id, button };
      });
      this.updateSelection();
      this.fitPoints();
    },

    fitPoints() {
      if (this.items.length) {
        const bounds = this.items.map((item) => [item.latitude, item.longitude]);
        this.map.stop().fitBounds(bounds, { padding: [28, 28], maxZoom: 12 });
      }
    },
    updateSelection() {
      this.pointButtons.forEach(({ id, button }) => {
        button.setAttribute("aria-pressed", String(id === this.selectedId));
      });
    },
    focusMap() {
      if (!this.focusPoint) return;
      const { longitude, latitude } = this.focusPoint;
      this.map.stop().setView([latitude, longitude], 12);
    },
  },
};
</script>

<style scoped>
.map-agent-map {
  position: relative;
  isolation: isolate;
  height: clamp(340px, 48vh, 390px);
  background: var(--app-subtle);
}

.map-agent-map__canvas {
  position: absolute;
  inset: 0;
  background: var(--app-subtle);
}

.map-agent-map__notice {
  position: absolute;
  left: 14px;
  bottom: 35px;
  z-index: 500;
  margin: 0;
  padding: 6px 10px;
  border-radius: 6px;
  background: var(--app-surface);
  color: var(--app-muted);
  font-size: 12px;
  pointer-events: none;
}

.map-agent-map :deep(.map-agent-marker__button) {
  width: 20px;
  height: 20px;
  padding: 0;
  border: 2px solid var(--app-surface);
  border-radius: 50%;
  background: var(--app-accent);
  color: var(--app-surface);
  box-shadow: var(--app-shadow);
  font: 700 12px/1 sans-serif;
  cursor: pointer;
}

.map-agent-map :deep(.map-agent-marker__button[aria-pressed="true"]),
.map-agent-map :deep(.map-agent-marker__button:focus-visible) {
  outline: 2px solid var(--app-focus);
  outline-offset: 2px;
}
</style>
