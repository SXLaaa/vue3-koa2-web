/** @Description: 在已有权限的智能问答菜单下挂载地图问答入口。 */
import mapAgentRoute from "./route";

const mapAgentMenu = {
  path: mapAgentRoute.path,
  menuType: 1,
  menuName: mapAgentRoute.meta.title,
  icon: "MapLocation",
};

function isMapAgentMenu(menu) {
  return menu.path === mapAgentRoute.path || menu.path === mapAgentRoute.alias;
}

export function addMapAgentMenu(menuList) {
  const group = menuList.find((menu) => menu.path === "/ai-tools");
  const children = group?.children || [];
  const existing = children.find(isMapAgentMenu) || menuList.find(isMapAgentMenu);
  if (!group || (!existing && !children.some((menu) => menu.path === "/deepSeek"))) {
    return menuList;
  }

  const mapMenu = { ...existing, ...mapAgentMenu };
  return menuList
    .filter((menu) => !isMapAgentMenu(menu))
    .map((menu) => menu === group
      ? { ...menu, children: [...children.filter((item) => !isMapAgentMenu(item)), mapMenu] }
      : menu);
}
