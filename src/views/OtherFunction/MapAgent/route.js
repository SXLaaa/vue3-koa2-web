/** @Description: 地图问答的独立页面路由，兼容原入口地址。 */
export default {
  name: "MapAgent",
  path: "/map-agent",
  alias: "/other-function/map-agent",
  meta: { title: "地图问答" },
  component: () => import("./index.vue"),
};
