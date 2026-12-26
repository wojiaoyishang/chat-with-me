import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source = fs
  .readFileSync("src/features/chat/ChatPage.jsx", "utf8")
  .replace(/\r\n/g, "\n");

const effectSource = (startMarker, endMarker) => {
  const start = source.indexOf(startMarker);
  assert.notEqual(start, -1);
  const end = source.indexOf(endMarker, start);
  assert.notEqual(end, -1);
  return source.slice(start, end);
};

const runEffect = (body, scope) => {
  const names = Object.keys(scope);
  const evaluate = new Function(
    ...names,
    `const streamBatchRef = {current: null}; let cleanup; const useEffect = (callback) => { cleanup = callback(); };\n${body}\nreturn cleanup;`,
  );
  return evaluate(...Object.values(scope));
};

const resetEffect = effectSource(
  "    useEffect(() => {\n        const previousConversationId = previousConversationIdRef.current;",
  "\n    useEffect(() => {\n        if (!conversationId) return undefined;",
);
const bootstrapEffect = effectSource(
  "    useEffect(() => {\n        if (isNewConversationIdRef.current) {",
  "\n    const handleSidebarClose",
);
const controlsEffect = effectSource(
  "    useEffect(() => {\n        const connection = getBackendConnection();\n        if (isNewConversationIdRef.current)",
  bootstrapEffect.slice(0, bootstrapEffect.indexOf("// The first message")),
);

test("switching an existing conversation clears its visible messages while adopting a new chat ID preserves its first turn", () => {
  const makeScope = (previousId, nextId, adopting = false) => {
    const state = {
      messages: { old: { content: "旧对话" } },
      order: ["old"],
      settings: { model: "draft" },
    };
    const errorToasts = new Map([["old-error", true]]);
    const dismissed = [];
    const scope = {
      previousConversationIdRef: { current: previousId },
      turnSubmissionRef: { current: null },
      setTurnSubmission() {},
      conversationId: nextId,
      isNewConversationIdRef: { current: adopting },
      liveStreamMessageIdsRef: { current: new Set(["old"]) },
      liveStreamRunMessagesRef: { current: new Map([["old", {}]]) },
      lastHydratedConversationIdRef: { current: previousId },
      realtimeVoiceOpenRef: { current: false },
      realtimeVoiceStopRef: { current: null },
      clearWorkspaceTransfers() {},
      setSettingsInstanceKey() {},
      setInitialSettingValues(value) {
        state.initialSettings = value;
      },
      setAdvancedSettingsValues(value) {
        state.settings = value;
      },
      setConversationMeta() {},
      applyContextCompactionState() {},
      setAdvancedSettings() {},
      setMessages(value) {
        state.messages = value;
      },
      messagesRef: { current: state.messages },
      setMessagesOrder(value) {
        state.order = value;
      },
      messagesOrderRef: { current: state.order },
      isMessageLoadedRef: { current: true },
      setIsLoadingError() {},
      errorToastsIds: { current: errorToasts },
      toast: {
        dismiss(id) {
          dismissed.push(id);
        },
      },
    };
    return { state, scope, dismissed };
  };

  const switched = makeScope("old", "next");
  runEffect(resetEffect, switched.scope);
  assert.deepEqual(switched.state.messages, {});
  assert.deepEqual(switched.state.order, []);
  assert.equal(switched.scope.messagesRef.current, switched.state.messages);
  assert.equal(switched.scope.messagesOrderRef.current, switched.state.order);
  assert.equal(switched.scope.lastHydratedConversationIdRef.current, null);
  assert.equal(switched.scope.isMessageLoadedRef.current, false);
  assert.deepEqual(switched.dismissed, ["old-error"]);

  const adopted = makeScope(null, "first-id", true);
  runEffect(resetEffect, adopted.scope);
  assert.deepEqual(adopted.state.order, ["old"]);
  assert.equal(adopted.state.messages.old.content, "旧对话");
  assert.deepEqual(adopted.state.settings, { model: "draft" });
  assert.equal(adopted.state.initialSettings, null);
});

const deferred = () => {
  let resolve;
  let reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
};

test('a conversation initialized by WS seeds permits tail recovery without navigating away first', () => {
  const scope = {
    ...bootstrapFixture().scope,
    conversationId: 'first', isNewConversationIdRef: {current: true},
    lastHydratedConversationIdRef: {current: null}, isMessageLoadedRef: {current: false},
    setIsNewConversationId() {},
  };
  runEffect(bootstrapEffect, scope);
  assert.equal(scope.lastHydratedConversationIdRef.current, 'first');
  assert.equal(scope.isMessageLoadedRef.current, true);
});
const flush = async () => {
  for (let index = 0; index < 8; index += 1) await Promise.resolve();
};
const messageData = (id) => ({
  messages: { [id]: { content: id } },
  messagesOrder: [id],
});

function bootstrapFixture() {
  const calls = [];
  const toasts = new Map();
  const activeConversationIdRef = { current: null };
  let backend = { epoch: 1 };
  const state = { messages: {}, order: [], meta: null, controls: null, loading: false, failed: false };
  const launch = (type, options) => {
    const request = deferred();
    calls.push({ type, options, ...request });
    return request.promise;
  };
  const scope = {
    isNewConversationIdRef: { current: false },
    setIsNewConversationId() {},
    activeConversationIdRef,
    getBackendConnection: () => backend,
    isCurrentConnection: (connection) => connection === backend,
    isCancelledChatRead: (error) => error?.name === 'AbortError',
    apiClient: {
      get(url, options) {
        if (url.startsWith("/conversations/")) return launch('settings', options);
        if (url === "/messages") return launch('messages', options);
        throw new Error(`Unexpected URL: ${url}`);
      },
    },
    apiEndpoint: {
      CHAT_CONVERSATIONS_ENDPOINT: "/conversations",
      CHAT_MESSAGES_ENDPOINT: "/messages",
    },
    HISTORY_PAGE_SIZE: 20,
    setConversationMeta(value) {
      state.meta = value;
    },
    applyContextCompactionState() {},
    selectedModelRef: {current: null},
    setSelectedModel(value) { state.model = value; },
    setAdvancedSettings(value) { state.settings = value; },
    setLoadedConversationControls(value) { state.controls = value; },
    getOptionWriter() { return {apply() {}}; },
    toast: {
      error(_message, options) {
        const id = options?.id || `toast-${toasts.size}`;
        toasts.set(id, options);
        return id;
      },
      dismiss(id) { toasts.delete(id); },
    },
    t: (key) => key,
    loadAvailableModels: (options) => launch('models', options),
    setHistoryAutoLoadReady() {},
    decorateMessages: (value) => value,
    lastHydratedConversationIdRef: { current: null },
    historyNavigationLockedRef: { current: false },
    historyWindowReadRef: { current: null },
    retryMessagesRef: { current: null },
    setHasLaterHistory() {},
    liveStreamMessageIdsRef: { current: new Set() },
    reconcileHistorySnapshotWithLiveState() {
      throw new Error("No live stream expected");
    },
    messagesRef: { current: {} },
    messagesOrderRef: { current: [] },
    setMessages(value) {
      state.messages = value;
    },
    setMessagesOrder(value) {
      state.order = value;
    },
    userAutoScrollUnlockUntilRef: { current: 0 },
    isAutoScrollEnabledRef: { current: true },
    pendingScrollRef: { current: false },
    markProgrammaticScroll() {},
    checkScrollPosition() {},
    executePendingScroll() {},
    messagesContainerRef: { current: null },
    setShowScrollToBottomButton() {},
    emitMessagesLoaded(isCurrent) {
      if (isCurrent()) state.loadedFor = activeConversationIdRef.current;
    },
    errorToastsIds: { current: new Map() },
    setIsLoading(value) {
      state.loading = value;
    },
    setIsLoadingError(value) { state.failed = value; },
    setIsFirstMessageSend() {},
    randomMark: null,
    setTimeout() {
      return 0;
    },
  };
  const navigate = (id) => {
    activeConversationIdRef.current = id;
    state.meta = null;
    state.messages = {};
    state.order = [];
    scope.messagesRef.current = state.messages;
    scope.messagesOrderRef.current = state.order;
    const args = {...scope, conversationId: id};
    const stopControls = runEffect(controlsEffect, args);
    const stopMessages = runEffect(bootstrapEffect, args);
    const current = Object.fromEntries(calls.slice(-3).map(call => [call.type, call]));
    return {...current, stop() { stopMessages(); stopControls(); }};
  };
  return {calls, navigate, state, scope, toasts, switchBackend() { backend = { epoch: backend.epoch + 1 }; }};
}

test('a rejected chain cannot restore a deleted live tail from before disconnection', async () => {
  const {scope, state, navigate} = bootstrapFixture();
  const view = navigate('chat');
  const stale = {parent: {content: 'old parent'}, deleted: {prevMessage: 'parent', content: 'deleted'}};
  scope.messagesRef.current = stale;
  scope.messagesOrderRef.current = ['parent', 'deleted'];
  scope.lastHydratedConversationIdRef.current = 'chat';
  scope.liveStreamMessageIdsRef.current.add('deleted');
  const liveRuns = {current: new Map([['run', new Set(['deleted'])]])};
  const retire = effectSource('        const reloadActiveBranch = () => {', '        const appendSync = createAppendSynchronizer');
  runEffect(retire + '\nreloadActiveBranch();', {
    ...scope, liveStreamRunMessagesRef: liveRuns, isMessageLoadedRef: {current: true},
    generateUUID: () => 'new', setRandomMark() {},
  });
  view.messages.resolve(messageData('parent'));
  await flush();
  assert.deepEqual(state.order, ['parent']);
  assert.equal(state.messages.deleted, undefined);
  assert.equal(liveRuns.current.size, 0);
  assert.equal(scope.liveStreamMessageIdsRef.current.size, 0);
  view.stop();
});

test("the transcript renders before unresolved metadata or models; controls use the saved model when both arrive", async () => {
  const {calls, navigate, state} = bootstrapFixture();
  const view = navigate('current');
  assert.deepEqual(calls.map(call => call.type).sort(), ['messages', 'models', 'settings'],
    "all independent reads start before any response settles");
  assert.equal(state.loading, true);
  assert.equal(view.messages.options.timeout, undefined);
  assert.equal(view.settings.options.timeout, undefined);
  assert.equal(view.messages.options.params.executionTimeline, 1);
  view.messages.resolve(messageData('latest'));
  await flush();
  assert.deepEqual(state.order, ['latest']);
  assert.equal(state.loading, false);
  assert.equal(state.controls, null);
  view.models.resolve([{id: 'default'}, {id: 'saved'}]);
  await flush();
  assert.equal(state.controls, null);
  view.settings.resolve({model: 'saved', options: ['conversation-option']});
  await flush();
  assert.equal(state.controls.conversationId, 'current');
  assert.equal(state.model.id, 'saved');
  assert.deepEqual(state.settings, ['conversation-option']);
  view.stop();
});

test("navigation retires older requests, including those that resolve despite abort", async () => {
  const {calls, navigate, state} = bootstrapFixture();
  const first = navigate('first');
  first.stop();
  const second = navigate('second');
  second.stop();
  const third = navigate('third');
  assert.equal(calls.filter(call => call.type === 'messages').length, 3);
  for (const view of [first, second]) {
    assert.ok(view.messages.options.signal.aborted);
    assert.ok(view.settings.options.signal.aborted);
    assert.ok(view.models.options.signal.aborted);
    view.messages.resolve(messageData('stale'));
    view.settings.resolve({ id: 'stale' });
  }
  third.messages.resolve(messageData('third'));
  third.settings.resolve({id: 'third'});
  await flush();
  assert.deepEqual(state.order, ['third']);
  assert.equal(state.meta.id, 'third');
  assert.equal(state.loadedFor, 'third');
  third.stop();
});

test("a real transcript failure retries only the transcript and coalesces repeated retry actions", async () => {
  const {calls, navigate, state, scope, toasts} = bootstrapFixture();
  const view = navigate('attempt');
  view.messages.reject(new Error('offline'));
  await flush();
  assert.equal(state.failed, true);
  assert.equal(state.loading, false);
  toasts.values().next().value.action.onClick();
  void scope.retryMessagesRef.current();
  assert.deepEqual(calls.map(call => call.type), ['settings', 'models', 'messages', 'messages']);
  calls.at(-1).resolve(messageData('retry'));
  await flush();
  assert.deepEqual(state.order, ['retry']);
  assert.equal(state.failed, false);
  assert.equal(state.loading, false);
  view.stop();
});

test("a backend switch retires pending results even when the conversation ID matches", async () => {
  const {navigate, state, switchBackend, toasts} = bootstrapFixture();
  const view = navigate('same-id');
  switchBackend();
  view.messages.reject(new Error('old backend is offline'));
  view.settings.resolve({id: 'same-id'});
  view.models.resolve([{id: 'old'}]);
  await flush();
  assert.deepEqual(state.order, []);
  assert.equal(state.meta, null);
  assert.equal(state.controls, null);
  assert.equal(toasts.size, 0);
  view.stop();
});
