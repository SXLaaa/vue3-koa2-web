/*
 * @Author: shixl shixl@dist.com.cn
 * @Date: 2024-06-26 10:11:51
 * @LastEditors: shixiaolei
 * @LastEditTime: 2026-01-14 09:37:43
 * @FilePath: /vue3.0-koa2/vue3-koa2-web/src/router/index.js
 * @Description: 页面路由与登录守卫；图片OCR使用独立懒加载页面。
 */
import { createRouter, createWebHashHistory } from "vue-router";
import Home from "@/components/Home.vue";
import storage from "./../utils/storage";
import API from "./../api";
import utils from "./../utils/utils";
import mapAgentRoute from "@/views/OtherFunction/MapAgent/route";
import { ROUTE_WHITELIST } from "@/utils/ConfigFile.js"; // 引入全局白名单

const routes = [
  {
    name: "home",
    path: "/",
    meta: {
      title: "首页",
    },
    component: Home,
    redirect: "/welcome",
    children: [
      {
        name: "photoOcr",
        path: "/other-function/photo-ocr",
        meta: { title: "图片导入OCR" },
        component: () => import("@/views/OtherFunction/PhotoOcr.vue"),
      },
      {
        name: "welcome",
        path: "/welcome",
        meta: {
          title: "欢迎登录",
        },
        component: () => import("@/views/Welcome.vue"),
      },
      {
        name: "cesiumLayer",
        path: "/three/cesium/cesiumLayer",
        meta: {
          title: "三维一张图(cesium)",
        },
        component: () => import("@/views/cesium/cesiumLayer.vue"),
      },
      {
        name: "mapBoxLayer",
        path: "/three/mapBox/mapBoxLayer",
        meta: {
          title: "三维一张图(mapBox)",
        },
        component: () => import("@/views/MapBox/MapBox.vue"),
      },
      {
        name: "deepSeek",
        path: "/deepSeek",
        meta: {
          title: "deepSeek",
        },
        component: () => import("@/components/OtherFunction/deepSeek.vue"),
      },
      mapAgentRoute,
      {
        name: "PowerChart",
        path: "/PowerChart",
        meta: {
          title: "PowerChart",
        },
        component: () => import("@/components/OtherFunction/PowerChart.vue"),
      },
      {
        name: "DandelionPretext",
        path: "/DandelionPretext",
        alias: "/other-function/dandelion-pretext",
        meta: {
          title: "动态蒲公英页面",
        },
        component: () =>
          import("@/components/OtherFunction/DandelionPretext.vue"),
      },
      {
        name: "imageWatermark",
        path: "/imageWatermark",
        alias: "/other-function/image-watermark",
        meta: {
          title: "图片加水印",
        },
        component: () => import("@/views/OtherFunction/ImageWatermark.vue"),
      },
      {
        name: "CodeLab",
        path: "/other-function/code-lab",
        alias: "/code-lab",
        meta: {
          title: "代码练习台",
        },
        component: () => import("@/views/OtherFunction/CodeLab.vue"),
      },
    ],
  },
  {
    name: "login",
    path: "/login",
    meta: {
      title: "登录",
    },
    component: () => import("@/views/Login.vue"),
  },
  {
    name: "404",
    path: "/404",
    meta: {
      title: "页面不存在",
    },
    component: () => import("@/views/404.vue"),
  },
];
const router = createRouter({
  history: createWebHashHistory(),
  routes,
});

// 修复线上部署不能访问问题
async function loadAsyncRoutes() {
  let userInfo = storage.getItem("userInfo") || {};
  if (userInfo.token) {
    try {
      const { menuList } = await API.getPermissionList();

      let routes = utils.generateRoute(menuList);
      const modules = import.meta.glob("../views/*.vue"); // view下第一层级vue文件
      const topLevelModules = import.meta.glob("../views/*/*.vue"); // view下第二层级vue文件
      const topLevelTwoModules = import.meta.glob("../views/*/*/*.vue"); // view下第三层级vue文件
      let concatModules = {
        ...modules,
        ...topLevelModules,
        ...topLevelTwoModules,
      };
      routes.forEach((route) => {
        // 静态页面及其别名保留原组件，避免后台菜单重复覆盖。
        if (router.getRoutes().some((record) => record.path === route.path)) {
          return;
        }
        const component = concatModules[`../views/${route.component}.vue`];
        if (!component) {
          console.warn("菜单组件不存在，已跳过路由:", route.path, route.component);
          return;
        }
        router.addRoute("home", { ...route, component });
      });
    } catch (error) {
      // token 失效时清理本地登录态，避免登录页反复触发权限接口报错提示
      storage.clearItem("userInfo");
    }
  }
}
// 判断当前地址是否可以访问
/*
function checkPermission(path) {
  let hasPermission = router.getRoutes().filter(route => route.path == path).length;
  if (hasPermission) {
      return true;
  } else {
      return false;
  }
}
*/
// 导航守卫
// 假设我们有以下白名单路由名称或路径

router.beforeEach(async (to, from, next) => {
  console.log(ROUTE_WHITELIST, "ROUTE_WHITELIST");
  if (ROUTE_WHITELIST.includes(to.path)) {
    document.title = to.meta.title;
    next();
  } else {
    if (to.name && router.hasRoute(to.name)) {
      document.title = to.meta.title;
      // 检查用户是否已登录
      let userInfo =
        JSON.parse(window.localStorage.getItem("manager")) &&
        JSON.parse(window.localStorage.getItem("manager")).userInfo;
      if (!userInfo) {
        next("/login");
      } else {
        next();
      }
    } else {
      await loadAsyncRoutes();
      let curRoute = router.getRoutes().find((item) => item.path === to.path);
      if (curRoute) {
        document.title = curRoute.meta.title;
        next({ ...to, replace: true });
      } else {
        next("/404");
      }
    }
  }
});

export default router;
