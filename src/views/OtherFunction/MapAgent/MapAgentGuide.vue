<!-- @Description: 地图问答页面的智能体学习指南入口。 -->
<template>
  <div class="map-agent-guide">
    <button
      type="button"
      class="map-agent-guide-button"
      aria-label="查看智能体学习指南"
      aria-haspopup="dialog"
      title="智能体学习指南"
      @click="visible = true"
    >
      <el-icon aria-hidden="true"><InfoFilled /></el-icon>
    </button>

    <el-dialog
      v-model="visible"
      title="智能体学习指南"
      width="680px"
      top="5vh"
      custom-class="map-agent-guide-dialog"
      append-to-body
    >
      <div class="map-agent-guide-content">
        <p>用户输入问题，模型通过 <code>tool_calls</code> 提取查询参数，Koa 查询样点，Vue 把结果画到地图上。</p>
        <p class="map-agent-guide-note">第 1 步可在当前页面练习，第 2–4 步是后续练习。</p>

        <ol class="map-agent-guide-steps">
          <li>
            <strong>工具调用</strong>
            <p>读懂 <code>find_samples</code> 的 <code>region</code>、<code>from</code>、<code>to</code>。试「查胶州上个月的采样点」，有模型解析可用时，再用「胶州上月都采了哪些点」比较两句的查询条件。</p>
          </li>
          <li>
            <strong>会话与地图上下文</strong>
            <p>先查胶州上个月的采样点，再问「那即墨呢？」让第二句沿用日期，只换地区。再练「只看我刚框选的范围」，把地图选区传给后端。</p>
          </li>
          <li>
            <strong>多个工具的分工</strong>
            <p>增加「按月统计样点」工具。问明细时返回地图点位，问趋势时返回月度数量，用同一批数据核对两边的总数。</p>
          </li>
          <li>
            <strong>工具组合与验收</strong>
            <p>练习「查胶州上个月的样点，统计后导出」。先展示结果，再确认导出。用正常、空结果和缺少条件三种情况验证。</p>
          </li>
        </ol>

        <section class="map-agent-guide-practice">
          <h3>第一课：看一次实际查询</h3>
          <p>按 F12 打开开发者工具，在 Network 中筛选 <code>map-agent/chat</code>。分别发送「定位青岛」「查胶州上个月的采样点」「查上海的采样点」，查看响应：</p>
          <ul>
            <li><code>mode</code> 为 <code>rules</code> 表示走本地规则，为 <code>model</code> 表示用了模型解析。</li>
            <li><code>query</code> 是查询条件，<code>items</code> 是找到的样点。定位请求可从 <code>center</code> 查看目标坐标。</li>
          </ul>
        </section>

        <section>
          <h3>代码阅读顺序</h3>
          <ol class="map-agent-guide-files">
            <li><code>modules/map-agent/provider.js</code> 定义工具并读取模型参数</li>
            <li><code>modules/map-agent/service.js</code> 选择查询条件并生成结果</li>
            <li><code>src/views/OtherFunction/MapAgent/index.vue</code> 把结果交给地图</li>
          </ol>
          <a href="https://api-docs.deepseek.com/guides/tool_calls/" target="_blank" rel="noopener noreferrer">
            DeepSeek 工具调用文档
          </a>
        </section>
      </div>
      <template #footer>
        <el-button size="small" @click="visible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: "MapAgentGuide",
  data() {
    return {
      visible: false,
    };
  },
};
</script>

<style scoped>
.map-agent-guide {
  display: inline-flex;
  flex: 0 0 auto;
}
.map-agent-guide-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 34px;
  min-height: 34px;
  padding: 0;
  border: 1px solid var(--app-edge);
  border-radius: 8px;
  background: var(--app-subtle);
  color: var(--app-accent);
  font-size: 17px;
  cursor: pointer;
}
.map-agent-guide-button:hover {
  background: var(--app-accent-soft);
}
.map-agent-guide-button:focus-visible {
  outline: 2px solid var(--app-focus);
  outline-offset: 2px;
}
:global(.map-agent-guide-dialog) {
  display: flex;
  flex-direction: column;
  max-width: calc(100% - 24px);
  max-height: 90vh;
  max-height: 90dvh;
  border: 1px solid var(--app-edge);
  border-radius: 12px;
  background: var(--app-surface);
}
:global(.map-agent-guide-dialog .el-dialog__title) {
  color: var(--app-heading);
}
:global(.map-agent-guide-dialog .el-dialog__body) {
  min-height: 0;
  padding: 8px 20px 16px;
  overflow-y: auto;
  overscroll-behavior: contain;
}
.map-agent-guide-content {
  color: var(--app-text);
  font-size: 14px;
  line-height: 1.65;
  overflow-wrap: anywhere;
}
.map-agent-guide-content :is(p, h3, ol, ul) {
  margin: 0;
}
.map-agent-guide-content :is(h3, strong) {
  color: var(--app-heading);
}
.map-agent-guide-content h3 {
  margin-bottom: 6px;
  font-size: 15px;
}
.map-agent-guide-content section {
  margin-top: 16px;
}
.map-agent-guide-content :is(ol, ul) {
  padding-left: 1.5em;
}
.map-agent-guide-content code {
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--app-muted-surface);
}
.map-agent-guide-content a {
  display: inline-block;
  margin-top: 6px;
  color: var(--app-accent);
  text-decoration: underline;
}
.map-agent-guide-content .map-agent-guide-note {
  margin-top: 6px;
  color: var(--app-muted);
}
.map-agent-guide-content .map-agent-guide-steps {
  margin-top: 8px;
}
.map-agent-guide-steps li {
  padding: 8px 0;
  border-bottom: 1px solid var(--app-divider);
}
.map-agent-guide-practice {
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--app-subtle);
}
</style>
