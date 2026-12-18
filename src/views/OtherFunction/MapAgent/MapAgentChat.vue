<!-- @Description: 地图问答的输入、消息和查询请求，完成后将结果交给页面。 -->
<template>
  <section class="map-agent-chat" aria-label="地图对话">
    <div class="map-agent-chat-heading">
      <h3>地图对话</h3>
      <span class="map-agent-tag">示例数据</span>
    </div>
    <div ref="messageList" class="map-agent-messages" aria-live="polite">
      <p v-if="!messages.length" class="map-agent-hint">
        可以直接问「查胶州上个月的采样点」。
      </p>
      <p
        v-for="(message, index) in messages"
        :key="index"
        :class="['map-agent-message', 'is-' + message.role]"
      >
        {{ message.text }}
      </p>
      <p v-if="loading" class="map-agent-hint">正在查询…</p>
      <p v-if="errorText" class="map-agent-error">{{ errorText }}</p>
    </div>
    <div class="map-agent-prompts">
      <button
        v-for="prompt in prompts"
        :key="prompt.label"
        type="button"
        :disabled="loading"
        @click="sendMessage(prompt.message)"
      >
        {{ prompt.label }}
      </button>
    </div>
    <form class="map-agent-input" @submit.prevent="sendMessage(inputMessage)">
      <input v-model="inputMessage" aria-label="输入地图问题" placeholder="输入地图问题" maxlength="300" />
      <button type="submit" :disabled="loading || !inputMessage.trim()">发送</button>
    </form>
  </section>
</template>

<script>
export default {
  name: "MapAgentChat",
  emits: ["result"],
  data() {
    return {
      prompts: [
        { label: "定位青岛", message: "定位青岛" },
        { label: "胶州上月样点", message: "查胶州上个月的采样点" },
        { label: "全部样点", message: "显示全部样点" },
      ],
      inputMessage: "",
      messages: [],
      loading: false,
      errorText: "",
    };
  },
  methods: {
    async sendMessage(value) {
      const message = value.trim();
      if (!message || this.loading) return;
      this.messages.push({ role: "user", text: message });
      this.inputMessage = "";
      this.errorText = "";
      this.loading = true;
      this.scrollMessages();
      try {
        const result = await this.$request.post("/map-agent/chat", { message }, { timeout: 16000 });
        this.messages.push({ role: "assistant", text: result.text });
        this.$emit("result", result);
      } catch (error) {
        this.inputMessage = message;
        this.errorText = typeof error === "string" ? error : "查询失败，请稍后重试。";
      } finally {
        this.loading = false;
        this.scrollMessages();
      }
    },
    scrollMessages() {
      this.$nextTick(() => {
        const list = this.$refs.messageList;
        if (list) list.scrollTop = list.scrollHeight;
      });
    },
  },
};
</script>

<style scoped>
.map-agent-chat {
  display: flex;
  flex-direction: column;
  min-height: 420px;
}
.map-agent-chat-heading {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 12px 14px;
  border-bottom: 1px solid var(--app-divider);
}
.map-agent-chat-heading h3 {
  margin: 0;
  color: var(--app-heading);
  font-size: 15px;
}
.map-agent-tag {
  padding: 3px 7px;
  border-radius: 6px;
  color: var(--app-accent);
  background: var(--app-accent-soft);
  font-size: 12px;
}
.map-agent-messages {
  flex: 1 1 0;
  min-height: 170px;
  overflow-y: auto;
  padding: 12px 14px;
}
.map-agent-hint,
.map-agent-error {
  margin: 0;
  color: var(--app-muted);
  font-size: 13px;
}
.map-agent-error { color: var(--app-error); }
.map-agent-message {
  width: fit-content;
  max-width: 92%;
  margin: 0 0 9px;
  padding: 8px 10px;
  border-radius: 9px;
  background: var(--app-subtle);
  line-height: 1.6;
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
.map-agent-message.is-user {
  margin-left: auto;
  background: var(--app-accent-soft);
}
.map-agent-prompts,
.map-agent-input {
  display: flex;
  gap: 6px;
  padding: 8px 12px;
}
.map-agent-prompts { flex-wrap: wrap; }
.map-agent-input { border-top: 1px solid var(--app-divider); }
.map-agent-input input,
.map-agent-chat button {
  padding: 7px 9px;
  border: 1px solid var(--app-control-edge);
  border-radius: 7px;
  background: var(--app-surface);
  color: var(--app-text);
  font: inherit;
  font-size: 13px;
}
.map-agent-input input { flex: 1; min-width: 0; }
.map-agent-chat button { cursor: pointer; }
.map-agent-chat button:disabled { cursor: default; opacity: 0.55; }
.map-agent-chat button:not(:disabled):hover,
.map-agent-input button {
  color: var(--app-accent);
  background: var(--app-accent-soft);
}
.map-agent-input input:focus-visible,
.map-agent-chat button:focus-visible {
  outline: 2px solid var(--app-focus);
  outline-offset: -2px;
}

@media (max-width: 760px) {
  .map-agent-chat { min-height: 320px; }
}
</style>
