var __getOwnPropNames = Object.getOwnPropertyNames;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};

// src/core.js
var require_core = __commonJS({
  "src/core.js"(exports2, module2) {
    var PLUGIN_ID = "focus-timer";
    var DATA_DIR = `.obsidian/plugins/${PLUGIN_ID}`;
    var DATA_PATH = `${DATA_DIR}/data.json`;
    var LEGACY_DATA_PATH = ".obsidian/plugins/obsidian-focus-timer/data.json";
    var FileLock = class {
      constructor() {
        this._locked = false;
        this._queue = [];
      }
      acquire() {
        return new Promise((resolve) => {
          if (!this._locked) {
            this._locked = true;
            resolve();
          } else {
            this._queue.push(resolve);
          }
        });
      }
      release() {
        if (this._queue.length > 0) {
          const next = this._queue.shift();
          next();
        } else {
          this._locked = false;
        }
      }
      async runWithLock(fn) {
        await this.acquire();
        try {
          return await fn();
        } finally {
          this.release();
        }
      }
    };
    var dataFileLock = new FileLock();
    var TimerManager = class {
      constructor() {
        this._timers = /* @__PURE__ */ new Map();
      }
      scheduleInterval(id, ms, fn) {
        this.clear(id);
        const handle = setInterval(fn, ms);
        this._timers.set(id, { type: "interval", handle });
        return id;
      }
      scheduleTimeout(id, ms, fn) {
        this.clear(id);
        const handle = setTimeout(() => {
          this._timers.delete(id);
          fn();
        }, ms);
        this._timers.set(id, { type: "timeout", handle });
        return id;
      }
      clear(id) {
        const t = this._timers.get(id);
        if (t) {
          if (t.type === "interval") clearInterval(t.handle);
          else clearTimeout(t.handle);
          this._timers.delete(id);
        }
      }
      clearAll() {
        for (const [, t] of this._timers) {
          if (t.type === "interval") clearInterval(t.handle);
          else clearTimeout(t.handle);
        }
        this._timers.clear();
      }
    };
    function getDefaultDataTemplate() {
      return {
        state: { active: false, resting: false },
        sessions: [],
        settings: {
          autoContinue: false,
          defaultMode: "countdown",
          adjustStepMinutes: 5,
          defaultChartRange: "14\u5929",
          defaultDurationMinutes: 25,
          quickTimer1: { name: "", minutes: 25 },
          quickTimer2: { name: "", minutes: 25 },
          quickTimer3: { name: "", minutes: 25 },
          autoRest: false,
          defaultRestMinutes: 5,
          keyboardShortcuts: false,
          statusBarShowFocus: true,
          allowCompleteCountdownEarly: false,
          suggestTasks: [],
          codeBlockChartShowTime: true,
          codeBlockChartShowCount: true
        }
      };
    }
    module2.exports = {
      PLUGIN_ID,
      DATA_DIR,
      DATA_PATH,
      LEGACY_DATA_PATH,
      FileLock,
      dataFileLock,
      TimerManager,
      getDefaultDataTemplate
    };
  }
});

// src/constants.js
var require_constants = __commonJS({
  "src/constants.js"(exports2, module2) {
    var VIEW_TYPE = "focus-timer-view";
    var MAX_SUGGEST_TASKS = 100;
    var FOCUS_NOTE_MAX_ASCII = 100;
    var FOCUS_NOTE_MAX_OTHER = 50;
    var QUICK_TIMER_MAX_ASCII = 40;
    var QUICK_TIMER_MAX_OTHER = 10;
    function nowISO() {
      return (/* @__PURE__ */ new Date()).toISOString();
    }
    function clamp0(n) {
      return Math.max(0, n);
    }
    module2.exports = {
      VIEW_TYPE,
      MAX_SUGGEST_TASKS,
      FOCUS_NOTE_MAX_ASCII,
      FOCUS_NOTE_MAX_OTHER,
      QUICK_TIMER_MAX_ASCII,
      QUICK_TIMER_MAX_OTHER,
      nowISO,
      clamp0
    };
  }
});

// src/i18n.js
var require_i18n = __commonJS({
  "src/i18n.js"(exports2, module2) {
    var obsidian = require("obsidian");
    var translations = {
      zh: {
        cancel: "\u53D6\u6D88",
        delete: "\u5220\u9664",
        deleteSession: "\u5220\u9664\u4E13\u6CE8\u8BB0\u5F55",
        deleteSessionConfirm: "\u5220\u9664\u300C{task}\u300D\u8FD9\u6761\u4E13\u6CE8\u8BB0\u5F55\uFF1F\u65E0\u6CD5\u64A4\u9500\uFF0C\u7EDF\u8BA1\u4E0E\u56FE\u8868\u5C06\u540C\u6B65\u66F4\u65B0\u3002",
        deleteSessionSuccess: "\u4E13\u6CE8\u8BB0\u5F55\u5DF2\u5220\u9664",
        confirm: "\u786E\u8BA4",
        close: "\u5173\u95ED",
        start: "\u5F00\u59CB",
        complete: "\u5B8C\u6210",
        abandon: "\u653E\u5F03",
        pause: "\u6682\u505C",
        resume: "\u7EE7\u7EED",
        paused: "\u5DF2\u6682\u505C",
        focusActionFailed: "\u4E13\u6CE8\u64CD\u4F5C\u4FDD\u5B58\u5931\u8D25\uFF0C\u8BF7\u91CD\u8BD5",
        download: "\u4E0B\u8F7D",
        idle: "\u7A7A\u95F2",
        resting: "\u4F11\u606F\u4E2D",
        focusing: "\u6B63\u5728\u4E13\u6CE8",
        countdown: "\u5012\u8BA1\u65F6",
        stopwatch: "\u6B63\u8BA1\u65F6",
        endRest: "\u7ED3\u675F\u4F11\u606F",
        hour: "\u65F6",
        minute: "\u5206\u949F",
        hourShort: " \u65F6 ",
        minuteShort: " \u5206",
        todayFocus: "\u4ECA\u65E5\u4E13\u6CE8",
        todayCompleted: "\u4ECA\u65E5\u5B8C\u6210",
        monthlyAvgFocus: "\u672C\u6708\u5E73\u5747\u4E13\u6CE8",
        yearlyTotalFocus: "\u5168\u5E74\u603B\u4E13\u6CE8",
        focusHistory: "\u4E13\u6CE8\u6570\u636E",
        recentFocus: "\u4E13\u6CE8\u8BB0\u5F55",
        chart: "\u56FE\u8868",
        tasks: "\u4E2A\u4EFB\u52A1",
        yesterday: "\u6628\u5929",
        lastMonth: "\u4E0A\u6708",
        avg7Days: "7\u5929\u5E73\u5747",
        monthlyAvg: "\u672C\u6708\u5E73\u5747",
        yearlyTotal: "\u5168\u5E74\u7D2F\u8BA1\u5B8C\u6210",
        yearlyTotalCompleted: "\u5168\u5E74\u7D2F\u8BA1\u5B8C\u6210",
        oneTask: "\u4E00\u4E2A\u4EFB\u52A1",
        completed: "\u5B8C\u6210\u4E86",
        abandoned: "\u653E\u5F03\u4E86",
        today: "\u4ECA\u5929",
        timerSettings: "Timer\u8BBE\u7F6E",
        autoContinueAfterCountdown: "\u5012\u8BA1\u65F6\u7ED3\u675F\u540E\u81EA\u52A8\u7EE7\u7EED\u8BA1\u65F6",
        autoContinueDesc: "\u5F00\u542F\uFF1A\u5012\u8BA1\u65F6\u7ED3\u675F\u65F6\u8F6C\u4E3A\u6B63\u8BA1\u65F6\u7EE7\u7EED\u8BA1\u65F6\u3002\u5173\u95ED\uFF1A\u5012\u8BA1\u65F6\u7ED3\u675F\u65F6\u81EA\u52A8\u5B8C\u6210\u8BE5\u6B21\u4E13\u6CE8\u3002",
        statusBarShowFocus: "\u72B6\u6001\u680F\u663E\u793A\u4E13\u6CE8\u60C5\u51B5",
        statusBarShowFocusDesc: "\u5F00\u542F\u65F6\uFF0C\u72B6\u6001\u680F\u4F1A\u663E\u793A\u5F53\u524D\u4E13\u6CE8/\u4F11\u606F\u7684\u8BA1\u65F6\uFF1B\u5173\u95ED\u5219\u4E0D\u663E\u793A\u3002",
        allowCompleteCountdownEarly: "\u5012\u8BA1\u65F6\u5141\u8BB8\u63D0\u524D\u5B8C\u6210",
        allowCompleteCountdownEarlyDesc: "\u5173\u95ED\u65F6\uFF0C\u5012\u8BA1\u65F6\u8FDB\u884C\u4E2D\u53EA\u663E\u793A\u300C\u653E\u5F03\u300D\u6309\u94AE\uFF0C\u547D\u4EE4\u300C\u5B8C\u6210\u300D\u4E5F\u4E0D\u53EF\u63D0\u524D\u5B8C\u6210\u3002",
        keyboardShortcuts: "\u4F7F\u7528\u952E\u76D8\u6309\u952E\u5FEB\u6377\u64CD\u4F5C",
        keyboardShortcutsDesc: "\u5F00\u542F\u540E\uFF0C\u5F53\u4E13\u6CE8\u8BA1\u65F6\u5668\u9762\u677F\u5904\u4E8E\u7126\u70B9\u65F6\uFF1A\u6309 Enter \u7ACB\u5373\u5F00\u59CB\uFF1B\u6309\u300C\u4E0A\u300D\u52A0\u65F6\u95F4\uFF1B\u6309\u300C\u4E0B\u300D\u51CF\u65F6\u95F4\u3002\u5728\u8F93\u5165\u6846\u5185\u8F93\u5165\u65F6\u4E0D\u4F1A\u89E6\u53D1\u3002",
        defaultMode: "\u9ED8\u8BA4\u6A21\u5F0F",
        defaultModeDesc: "\u9009\u62E9\u9ED8\u8BA4\u7684\u8BA1\u65F6\u6A21\u5F0F",
        defaultDurationMinutes: "\u9ED8\u8BA4\u5012\u8BA1\u65F6\u65F6\u95F4\uFF08\u5206\u949F\uFF09",
        defaultDurationMinutesDesc: "\u8BBE\u7F6E\u9ED8\u8BA4\u7684\u5012\u8BA1\u65F6\u65F6\u957F\uFF0C\u4E0D\u586B\u5199\u65F6\u9ED8\u8BA4\u4E3A25\u5206\u949F\u3002\u53EA\u63A5\u53D7\u6B63\u6574\u6570\u3002",
        adjustStepMinutes: "\u52A0/\u51CF\u6309\u94AE\u6B65\u957F\uFF08\u5206\u949F\uFF09",
        adjustStepMinutesDesc: "\u8BBE\u7F6E\u70B9\u51FB + / - \u6309\u94AE\u65F6\u6BCF\u6B21\u589E\u51CF\u7684\u5206\u949F\u6570\u3002\u53EA\u63A5\u53D7 1-60 \u7684\u6574\u6570\u3002",
        autoRest: "\u8BA1\u65F6\u7ED3\u675F\u540E\u81EA\u52A8\u8FDB\u5165\u4F11\u606F",
        autoRestDesc: "\u5F00\u542F\u540E\uFF0C\u4E13\u6CE8\u5B8C\u6210\u65F6\u4F1A\u81EA\u52A8\u5F00\u59CB\u4F11\u606F",
        defaultRestMinutes: "\u9ED8\u8BA4\u4F11\u606F\u65F6\u95F4\uFF08\u5206\u949F\uFF09",
        defaultRestMinutesDesc: "\u5F53\u81EA\u52A8\u4F11\u606F\u5F00\u542F\u65F6\uFF0C\u8BBE\u7F6E\u9ED8\u8BA4\u7684\u4F11\u606F\u65F6\u957F\uFF0C\u4E0D\u586B\u5199\u65F6\u9ED8\u8BA4\u4E3A5\u5206\u949F\u3002\u53EA\u63A5\u53D7\u6B63\u6574\u6570\uFF0C\u6700\u5927600\u3002",
        quickTimer: "\u5FEB\u6377Timer",
        quickTimer1: "\u5FEB\u6377Timer 1",
        quickTimer2: "\u5FEB\u6377Timer 2",
        quickTimer3: "\u5FEB\u6377Timer 3",
        quickTimerDesc: "\u8BBE\u7F6E\u7B2C\u4E00\u4E2A\u5FEB\u6377timer\u7684\u540D\u79F0\u548C\u5012\u8BA1\u65F6\u65F6\u95F4\uFF08\u5206\u949F\uFF09\u3002\u82F1\u6587\u5B57\u7B26\u6700\u591A40\u4E2A\u3002",
        quickTimerDesc2: "\u8BBE\u7F6E\u7B2C\u4E8C\u4E2A\u5FEB\u6377timer\u7684\u540D\u79F0\u548C\u5012\u8BA1\u65F6\u65F6\u95F4\uFF08\u5206\u949F\uFF09\u3002\u82F1\u6587\u5B57\u7B26\u6700\u591A40\u4E2A\u3002",
        quickTimerDesc3: "\u8BBE\u7F6E\u7B2C\u4E09\u4E2A\u5FEB\u6377timer\u7684\u540D\u79F0\u548C\u5012\u8BA1\u65F6\u65F6\u95F4\uFF08\u5206\u949F\uFF09\u3002\u82F1\u6587\u5B57\u7B26\u6700\u591A40\u4E2A\u3002",
        timerName: "Timer\u540D\u79F0",
        codeBlockChartSettings: "Focus \u4EE3\u7801\u5757\u56FE\u8868\u9ED8\u8BA4\u8BBE\u7F6E",
        showFocusTime: "\u663E\u793A\u4E13\u6CE8\u65F6\u95F4\uFF08\u4EE3\u7801\u5757\uFF09",
        showFocusTimeDesc: "\u7528\u4E8E focus \u4EE3\u7801\u5757\u4E2D\u7684\u6298\u7EBF\u56FE\uFF1A\u662F\u5426\u9ED8\u8BA4\u663E\u793A\u4E13\u6CE8\u65F6\u95F4",
        showTaskCount: "\u663E\u793A\u4EFB\u52A1\u5B8C\u6210\u6570\u91CF\uFF08\u4EE3\u7801\u5757\uFF09",
        showTaskCountDesc: "\u7528\u4E8E focus \u4EE3\u7801\u5757\u4E2D\u7684\u6298\u7EBF\u56FE\uFF1A\u662F\u5426\u9ED8\u8BA4\u663E\u793A\u4EFB\u52A1\u6570\u91CF",
        defaultChartRange: "\u9ED8\u8BA4\u56FE\u8868\u663E\u793A\u8303\u56F4",
        defaultChartRangeDesc: "\u9009\u62E9\u9ED8\u8BA4\u663E\u793A\u7684\u56FE\u8868\u65F6\u95F4\u8303\u56F4\uFF0C\u9700\u8981\u70B9\u51FB\u7F16\u8F91\u4EE3\u7801\u5757\u5237\u65B0\u3002",
        days7: "7\u5929",
        days14: "14\u5929",
        days30: "30\u5929",
        thisMonth: "\u672C\u6708",
        thisYear: "\u4ECA\u5E74",
        focusTrendChart: "\u4E13\u6CE8\u8D8B\u52BF\u56FE\u8868",
        showFocusTimeChart: "\u663E\u793A\u4E13\u6CE8\u65F6\u95F4",
        showTaskCountChart: "\u663E\u793A\u4EFB\u52A1\u5B8C\u6210\u6570\u91CF",
        focusTrend: "\u4E13\u6CE8\u8D8B\u52BF",
        chartDownload: "\u4E0B\u8F7D",
        chartError: "\u7ED8\u5236\u56FE\u8868\u5931\u8D25",
        noData: "\u6682\u65E0\u6570\u636E",
        noRecentFocus: "\u65E0\u4E13\u6CE8\u8BB0\u5F55",
        openChartError: "\u6253\u5F00\u56FE\u8868\u5931\u8D25",
        focusTime: "\u4E13\u6CE8\u65F6\u95F4",
        completedTasks: "\u5B8C\u6210\u4EFB\u52A1",
        noItemSelected: "\u672A\u9009\u62E9\u663E\u793A\u9879",
        focusItem: "\u4E13\u6CE8\u4E8B\u9879\uFF08\u53EF\u9009\uFF09",
        clickToInput: "\u70B9\u51FB\u8F93\u5165\u65F6\u95F4",
        overtime: "\u5DF2\u8D85\u65F6",
        totalFocusTime: "\u603B\u65F6\u95F4",
        stopwatchOver10Hours: "\u6B63\u8BA1\u65F6\u8D85\u8FC710\u5C0F\u65F6\uFF0C\u81EA\u52A8\u7ED3\u675F",
        csvHeaders: ["ID", "\u5F00\u59CB\u65F6\u95F4", "\u7ED3\u675F\u65F6\u95F4", "\u8BA1\u5212\u65F6\u957F\uFF08\u79D2\uFF09", "\u8BA1\u5212\u65F6\u957F\uFF08\u5206\u949F\uFF09", "\u5B9E\u9645\u65F6\u957F\uFF08\u79D2\uFF09", "\u5B9E\u9645\u65F6\u957F\uFF08\u5206\u949F\uFF09", "\u72B6\u6001", "\u4EFB\u52A1\u540D\u79F0", "\u521B\u5EFA\u65F6\u95F4"],
        csvFilename: "\u4E13\u6CE8\u6570\u636E",
        completedStatus: "\u5B8C\u6210",
        abandonedStatus: "\u653E\u5F03",
        exportData: "\u5BFC\u51FA\u6570\u636E",
        exportDataDesc: "\u5C06\u4E13\u6CE8\u6570\u636E\u5BFC\u51FA\u4E3ACSV\u683C\u5F0F\u6587\u4EF6",
        exportCSV: "\u5BFC\u51FACSV",
        exportSuccess: "\u6570\u636E\u5BFC\u51FA\u6210\u529F\uFF01",
        exportFailed: "\u5BFC\u51FA\u5931\u8D25",
        noDataToExport: "\u6CA1\u6709\u6570\u636E\u53EF\u5BFC\u51FA",
        deleteAllHistory: "\u5220\u9664\u6240\u6709\u5386\u53F2\u8BB0\u5F55",
        deleteAllHistoryDesc: "\u6E05\u7A7A\u6240\u6709\u4E13\u6CE8\u6570\u636E\uFF0C\u6B64\u64CD\u4F5C\u4E0D\u53EF\u6062\u590D\u3002\u70B9\u51FB\u540E\u9700\u4E8C\u6B21\u786E\u8BA4\u3002",
        deleteAllHistoryConfirm: "\u786E\u5B9A\u8981\u5220\u9664\u6240\u6709\u4E13\u6CE8\u5386\u53F2\u8BB0\u5F55\u5417\uFF1F\u6B64\u64CD\u4F5C\u4E0D\u53EF\u6062\u590D\u3002",
        deleteAllHistorySuccess: "\u5DF2\u5220\u9664\u6240\u6709\u5386\u53F2\u8BB0\u5F55",
        deleteFailed: "\u5220\u9664\u5931\u8D25",
        suggestTasks: "\u8054\u60F3\u4EFB\u52A1\uFF08\u6BCF\u884C\u4E00\u4E2A\uFF09",
        suggestTasksDesc: "\u5728\u4E13\u6CE8\u4E8B\u9879\u8F93\u5165\u65F6\u53EF\u8054\u60F3\u7684\u4EFB\u52A1\u5217\u8868\uFF08\u6700\u591A100\u884C\uFF09\u3002\u6BCF\u884C\u9650\u5236\uFF1A100\u4E2A\u82F1\u6587\u5B57\u7B26\u621650\u4E2A\u5176\u4ED6\u5B57\u7B26\u3002\u8D85\u8FC7100\u884C\u5219\u65E0\u6CD5\u7EE7\u7EED\u8F93\u5165\u3002",
        suggestTasksPlaceholder: "\u5199\u4EE3\u7801\n\u9605\u8BFB\n\u8FD0\u52A8",
        other: "\u5176\u4ED6",
        todayFocusAlt: "\u4ECA\u5929\u4E13\u6CE8",
        yesterdayFocus: "\u6628\u5929\u4E13\u6CE8",
        dayFocus: "\u5F53\u5929\u4E13\u6CE8",
        todayCompletedAlt: "\u4ECA\u5929\u5B8C\u6210",
        yesterdayCompleted: "\u6628\u5929\u5B8C\u6210",
        dayCompleted: "\u5F53\u5929\u5B8C\u6210",
        dayBefore: "\u524D\u4E00\u5929",
        dayBeforeYesterday: "\u524D\u5929",
        noFocusRecordsToday: "\u5F53\u5929\u6CA1\u6709\u4E13\u6CE8\u6570\u636E",
        bothCannotBeNone: "\u9519\u8BEF\uFF1A\u4E0D\u80FD\u4E24\u4E2A\u90FD\u4E3Anone",
        stopwatchStarted: "\u6B63\u8BA1\u65F6\u5F00\u59CB",
        focusStarted: "\u4E13\u6CE8\u5F00\u59CB\uFF1A{minutes} \u5206\u949F",
        focusEnded: "\u4E13\u6CE8\u7ED3\u675F\uFF1A{status}\uFF08{minutes} \u5206\u949F\uFF09",
        restStarted: "\u4F11\u606F\u5F00\u59CB\uFF1A{minutes} \u5206\u949F",
        restEnded: "\u4F11\u606F\u7ED3\u675F",
        focusStartFailed: "\u6B63\u5728\u4E13\u6CE8\u4E2D\uFF0C\u542F\u52A8\u5931\u8D25",
        focusStopFailed: "\u5F53\u524D\u672A\u5728\u6267\u884C\u4EFB\u52A1\uFF0C\u653E\u5F03/\u5B8C\u6210\u4EFB\u52A1\u5931\u8D25",
        completeCountdownEarlyDisabled: "\u5DF2\u5173\u95ED\u300C\u5012\u8BA1\u65F6\u5141\u8BB8\u63D0\u524D\u5B8C\u6210\u300D\uFF0C\u65E0\u6CD5\u63D0\u524D\u5B8C\u6210",
        settingsLoadFailed: "\u52A0\u8F7D\u8BBE\u7F6E\u5931\u8D25\uFF0C\u5DF2\u4F7F\u7528\u9ED8\u8BA4\u503C",
        settingsSaveFailed: "\u4FDD\u5B58\u8BBE\u7F6E\u5931\u8D25\uFF0C\u8BF7\u7A0D\u540E\u91CD\u8BD5"
      },
      en: {
        cancel: "Cancel",
        delete: "Delete",
        deleteSession: "Delete focus record",
        deleteSessionConfirm: "Delete this focus record: {task}? This cannot be undone. Statistics and charts will update.",
        deleteSessionSuccess: "Focus record deleted",
        confirm: "Confirm",
        close: "Close",
        start: "Start",
        complete: "Complete",
        abandon: "Abandon",
        pause: "Pause",
        resume: "Resume",
        paused: "Paused",
        focusActionFailed: "Could not save focus action; please retry",
        download: "Download",
        idle: "Idle",
        resting: "Resting",
        focusing: "Focusing",
        countdown: "Countdown",
        stopwatch: "Stopwatch",
        endRest: "End Rest",
        hour: "h",
        minute: "min",
        hourShort: "h ",
        minuteShort: "m",
        todayFocus: "Today's Focus",
        todayCompleted: "Today Completed",
        monthlyAvgFocus: "Monthly Avg Focus",
        yearlyTotalFocus: "Yearly Total Focus",
        focusHistory: "Focus Data",
        recentFocus: "Focus Records",
        chart: "Chart",
        tasks: "tasks",
        yesterday: "Yesterday",
        lastMonth: "Last Month",
        avg7Days: "7-day Avg",
        monthlyAvg: "Monthly Avg",
        yearlyTotal: "Yearly Total",
        yearlyTotalCompleted: "Yearly Total Completed",
        oneTask: "a task",
        completed: "completed",
        abandoned: "abandoned",
        today: "Today",
        timerSettings: "Timer Settings",
        autoContinueAfterCountdown: "Auto Continue After Countdown",
        autoContinueDesc: "On: Countdown switches to stopwatch when finished. Off: Countdown auto-completes when finished.",
        statusBarShowFocus: "Show focus status in status bar",
        statusBarShowFocusDesc: "When on, the status bar shows current focus/rest timer; when off, it is hidden.",
        allowCompleteCountdownEarly: "Allow completing countdown early",
        allowCompleteCountdownEarlyDesc: 'When off, only "Abandon" is shown during countdown and the Complete command cannot finish early.',
        keyboardShortcuts: "Keyboard Shortcuts",
        keyboardShortcutsDesc: "When enabled, with focus timer panel focused: Press Enter to start; Press Up to add time; Press Down to subtract time. Not triggered when typing in input fields.",
        defaultMode: "Default Mode",
        defaultModeDesc: "Select the default timer mode",
        defaultDurationMinutes: "Default Countdown Duration (minutes)",
        defaultDurationMinutesDesc: "Set the default countdown duration. Defaults to 25 minutes if empty. Only accepts positive integers.",
        adjustStepMinutes: "Adjust Step (minutes)",
        adjustStepMinutesDesc: "Set the minutes to add/subtract when clicking + / - buttons. Only accepts integers from 1-60.",
        autoRest: "Auto Rest After Timer",
        autoRestDesc: "When enabled, automatically starts rest after focus completes",
        defaultRestMinutes: "Default Rest Duration (minutes)",
        defaultRestMinutesDesc: "Applied when auto rest is enabled. Set the default rest duration. Defaults to 5 minutes if empty. Only accepts positive integers, max 600.",
        quickTimer: "Quick Timer",
        quickTimer1: "Quick Timer 1",
        quickTimer2: "Quick Timer 2",
        quickTimer3: "Quick Timer 3",
        quickTimerDesc: "Set the name and countdown duration (minutes) for the first quick timer. Max 40 ASCII characters.",
        quickTimerDesc2: "Set the name and countdown duration (minutes) for the second quick timer. Max 40 ASCII characters.",
        quickTimerDesc3: "Set the name and countdown duration (minutes) for the third quick timer. Max 40 ASCII characters.",
        timerName: "Timer Name",
        codeBlockChartSettings: "Focus Code Block Chart Default Settings",
        showFocusTime: "Show Focus Time (Code Block)",
        showFocusTimeDesc: "For line charts in focus code blocks: whether to show focus time by default",
        showTaskCount: "Show Task Completion Count (Code Block)",
        showTaskCountDesc: "For line charts in focus code blocks: whether to show task count by default",
        defaultChartRange: "Default Chart Range",
        defaultChartRangeDesc: "Select the default chart time range, need to refresh by editing the focus code block",
        days7: "7 Days",
        days14: "14 Days",
        days30: "30 Days",
        thisMonth: "This Month",
        thisYear: "This Year",
        focusTrendChart: "Focus Trend Chart",
        showFocusTimeChart: "Show Focus Time",
        showTaskCountChart: "Show Task Completion Count",
        focusTrend: "Focus Trend",
        chartDownload: "Download",
        chartError: "Failed to draw chart",
        noData: "No Data",
        noRecentFocus: "No focus records",
        openChartError: "Failed to open chart",
        focusTime: "Focus Time",
        completedTasks: "Completed Tasks",
        noItemSelected: "No item selected",
        focusItem: "Focus Item (optional)",
        clickToInput: "Click to input time",
        overtime: "Overtime",
        totalFocusTime: "Total focus",
        stopwatchOver10Hours: "Stopwatch exceeded 10 hours, auto-completed",
        csvHeaders: ["ID", "Start Time", "End Time", "Planned Duration (seconds)", "Planned Duration (minutes)", "Actual Duration (seconds)", "Actual Duration (minutes)", "Status", "Task Name", "Created At"],
        csvFilename: "Focus Data",
        completedStatus: "Completed",
        abandonedStatus: "Abandoned",
        exportData: "Export Data",
        exportDataDesc: "Export focus data as CSV file",
        exportCSV: "Export CSV",
        exportSuccess: "Data exported successfully!",
        exportFailed: "Export failed",
        noDataToExport: "No data to export",
        deleteAllHistory: "Delete All History",
        deleteAllHistoryDesc: "Clear all focus data. This action cannot be undone. Requires confirmation.",
        deleteAllHistoryConfirm: "Are you sure you want to delete all focus history records? This action cannot be undone.",
        deleteAllHistorySuccess: "All history records deleted",
        deleteFailed: "Delete failed",
        suggestTasks: "Suggested Tasks (one per line)",
        suggestTasksDesc: "Task list for autocomplete when entering focus items (max 100 lines). Each line limit: 100 ASCII characters or 50 other characters. Cannot input more than 100 lines.",
        suggestTasksPlaceholder: "Coding\nReading\nExercise",
        other: "Other",
        todayFocusAlt: "Today's Focus",
        yesterdayFocus: "Yesterday's Focus",
        dayFocus: "Day's Focus",
        todayCompletedAlt: "Today Completed",
        yesterdayCompleted: "Yesterday Completed",
        dayCompleted: "Day Completed",
        dayBefore: "Previous Day",
        dayBeforeYesterday: "Previous Day",
        noFocusRecordsToday: "No focus data today",
        bothCannotBeNone: "Error: Both cannot be none",
        stopwatchStarted: "Stopwatch started",
        focusStarted: "Focus started: {minutes} minutes",
        focusEnded: "Focus ended: {status} ({minutes} minutes)",
        restStarted: "Rest started: {minutes} minutes",
        restEnded: "Rest ended",
        focusStartFailed: "You are focusing now, start failed",
        focusStopFailed: "You are not focusing now, nothing to abandon/complete",
        completeCountdownEarlyDisabled: "Early complete is disabled; cannot complete countdown early",
        settingsLoadFailed: "Failed to load settings, using defaults",
        settingsSaveFailed: "Failed to save settings, please try again"
      }
    };
    var cachedLanguage = null;
    function getLanguage() {
      if (cachedLanguage !== null) return cachedLanguage;
      const loc = obsidian.getLanguage().toLowerCase();
      cachedLanguage = loc.startsWith("zh") ? "zh" : loc;
      return cachedLanguage;
    }
    function t(key, lang = null) {
      var _a;
      const currentLang = lang || getLanguage();
      return ((_a = translations[currentLang]) == null ? void 0 : _a[key]) || translations.en[key] || key;
    }
    function getCurrentLanguage() {
      return getLanguage();
    }
    function resetLanguageCache() {
      cachedLanguage = null;
    }
    module2.exports = { getLanguage, t, getCurrentLanguage, resetLanguageCache };
  }
});

// src/data.js
var require_data = __commonJS({
  "src/data.js"(exports2, module2) {
    var { DATA_DIR, DATA_PATH, LEGACY_DATA_PATH, dataFileLock, getDefaultDataTemplate } = require_core();
    var DataFileCorruptError = class extends Error {
      constructor(message, cause) {
        super(message);
        this.name = "DataFileCorruptError";
        this.cause = cause;
      }
    };
    async function ensureDataDirExists(app) {
      const adapter = app.vault.adapter;
      if (await adapter.exists(DATA_DIR)) return;
      try {
        await adapter.mkdir(DATA_DIR);
      } catch {
      }
    }
    async function ensureDataFileExists(app) {
      await ensureDataDirExists(app);
      await dataFileLock.runWithLock(async () => {
        const adapter = app.vault.adapter;
        if (await adapter.exists(DATA_PATH)) return;
        if (await adapter.exists(LEGACY_DATA_PATH)) {
          const legacyRaw = await adapter.read(LEGACY_DATA_PATH);
          await adapter.write(DATA_PATH, legacyRaw);
          return;
        }
        await writeJson(app, DATA_PATH, getDefaultDataTemplate());
      });
    }
    async function writeJson(app, path, obj) {
      await app.vault.adapter.write(path, JSON.stringify(obj, null, 2));
    }
    function stripBom(raw) {
      return raw.trim().replace(/^\uFEFF/, "");
    }
    function isValidSession(session) {
      if (!session || typeof session !== "object") return false;
      if (session.id == null) return false;
      if (typeof session.start !== "string" || !session.start) return false;
      if (typeof session.status !== "string") return false;
      return session.status === "completed" || session.status === "abandoned";
    }
    function normalizeDataFile(data) {
      const template = getDefaultDataTemplate();
      const normalized = {
        state: data && data.state && typeof data.state === "object" ? { ...template.state, ...data.state } : { ...template.state },
        sessions: [],
        settings: data && data.settings && typeof data.settings === "object" ? { ...template.settings, ...data.settings } : { ...template.settings }
      };
      if (data && Array.isArray(data.sessions)) {
        normalized.sessions = data.sessions.filter(isValidSession);
      }
      return normalized;
    }
    function tryParseJson(raw) {
      try {
        return { ok: true, data: JSON.parse(raw) };
      } catch (error) {
        return { ok: false, error };
      }
    }
    function salvageJsonByTruncation(raw) {
      for (let i = raw.length; i > 10; i--) {
        const ch = raw[i - 1];
        if (ch !== "}" && ch !== "]") continue;
        try {
          return { data: JSON.parse(raw.slice(0, i)), truncated: true };
        } catch {
        }
      }
      return null;
    }
    function extractJsonObject(raw, key) {
      const idx = raw.indexOf(`"${key}"`);
      if (idx === -1) return null;
      const braceStart = raw.indexOf("{", idx);
      if (braceStart === -1) return null;
      let depth = 0;
      let inString = false;
      let escaped = false;
      for (let i = braceStart; i < raw.length; i++) {
        const c = raw[i];
        if (inString) {
          if (escaped) {
            escaped = false;
          } else if (c === "\\") {
            escaped = true;
          } else if (c === '"') {
            inString = false;
          }
          continue;
        }
        if (c === '"') {
          inString = true;
          continue;
        }
        if (c === "{") depth++;
        else if (c === "}") {
          depth--;
          if (depth === 0) {
            try {
              return JSON.parse(raw.slice(braceStart, i + 1));
            } catch {
              return null;
            }
          }
        }
      }
      return null;
    }
    function extractSessionsFromRaw(raw) {
      const sessions = [];
      const idx = raw.indexOf('"sessions"');
      if (idx === -1) return sessions;
      const arrayStart = raw.indexOf("[", idx);
      if (arrayStart === -1) return sessions;
      let depth = 0;
      let inString = false;
      let escaped = false;
      let objStart = -1;
      for (let i = arrayStart + 1; i < raw.length; i++) {
        const c = raw[i];
        if (inString) {
          if (escaped) {
            escaped = false;
          } else if (c === "\\") {
            escaped = true;
          } else if (c === '"') {
            inString = false;
          }
          continue;
        }
        if (c === '"') {
          inString = true;
          continue;
        }
        if (c === "{") {
          if (depth === 0) objStart = i;
          depth++;
        } else if (c === "}") {
          depth--;
          if (depth === 0 && objStart >= 0) {
            try {
              const obj = JSON.parse(raw.slice(objStart, i + 1));
              if (isValidSession(obj)) sessions.push(obj);
            } catch {
            }
            objStart = -1;
          }
        } else if (c === "]" && depth === 0) {
          break;
        }
      }
      return sessions;
    }
    function salvageDataFile(raw) {
      const trimmed = stripBom(raw);
      const direct = tryParseJson(trimmed);
      if (direct.ok) {
        const normalized = normalizeDataFile(direct.data);
        const originalCount = Array.isArray(direct.data.sessions) ? direct.data.sessions.length : 0;
        return {
          data: normalized,
          salvaged: originalCount !== normalized.sessions.length,
          partial: false
        };
      }
      const truncated = salvageJsonByTruncation(trimmed);
      if (truncated) {
        return {
          data: normalizeDataFile(truncated.data),
          salvaged: true,
          partial: true
        };
      }
      const state = extractJsonObject(trimmed, "state");
      const settings = extractJsonObject(trimmed, "settings");
      const sessions = extractSessionsFromRaw(trimmed);
      if (state || settings || sessions.length > 0) {
        const template = getDefaultDataTemplate();
        return {
          data: normalizeDataFile({
            state: state || template.state,
            settings: settings || template.settings,
            sessions
          }),
          salvaged: true,
          partial: true
        };
      }
      return null;
    }
    async function loadDataFile(app, { allowDefault = true, repair = false } = {}) {
      const exists = await app.vault.adapter.exists(DATA_PATH);
      if (!exists) {
        return {
          data: getDefaultDataTemplate(),
          fileExists: false,
          salvaged: false,
          unrecoverable: false
        };
      }
      let raw;
      try {
        raw = await app.vault.adapter.read(DATA_PATH);
      } catch (error) {
        throw new DataFileCorruptError("\u65E0\u6CD5\u8BFB\u53D6 data.json", error);
      }
      const trimmed = stripBom(raw);
      const direct = tryParseJson(trimmed);
      if (direct.ok) {
        const normalized = normalizeDataFile(direct.data);
        const originalCount = Array.isArray(direct.data.sessions) ? direct.data.sessions.length : 0;
        const salvaged = originalCount !== normalized.sessions.length;
        if (repair && salvaged) {
          await writeJson(app, DATA_PATH, normalized);
        }
        return {
          data: normalized,
          fileExists: true,
          salvaged,
          unrecoverable: false
        };
      }
      const salvageResult = salvageDataFile(raw);
      if (salvageResult) {
        if (repair) {
          await writeJson(app, DATA_PATH, salvageResult.data);
        }
        return {
          data: salvageResult.data,
          fileExists: true,
          salvaged: true,
          unrecoverable: false,
          partial: salvageResult.partial
        };
      }
      if (allowDefault) {
        return {
          data: getDefaultDataTemplate(),
          fileExists: true,
          salvaged: false,
          unrecoverable: true
        };
      }
      throw new DataFileCorruptError("data.json \u5DF2\u635F\u574F\u4E14\u65E0\u6CD5\u81EA\u52A8\u4FEE\u590D\uFF0C\u8BF7\u624B\u52A8\u5907\u4EFD\u540E\u5904\u7406");
    }
    async function readDataFile(app) {
      const result = await loadDataFile(app, { allowDefault: true, repair: true });
      return result.data;
    }
    async function readDataFileForWrite(app) {
      const exists = await app.vault.adapter.exists(DATA_PATH);
      if (!exists) {
        return getDefaultDataTemplate();
      }
      const result = await loadDataFile(app, { allowDefault: false, repair: true });
      return result.data;
    }
    async function writeDataFile(app, data) {
      await dataFileLock.runWithLock(async () => {
        await writeJson(app, DATA_PATH, data);
      });
    }
    async function readState(app) {
      const data = await readDataFile(app);
      return data.state || { active: false, resting: false };
    }
    async function writeState(app, state) {
      await dataFileLock.runWithLock(async () => {
        const data = await readDataFileForWrite(app);
        data.state = { ...data.state, ...state };
        await writeJson(app, DATA_PATH, data);
      });
    }
    async function readSessions(app) {
      const data = await readDataFile(app);
      return Array.isArray(data.sessions) ? data.sessions : [];
    }
    async function writeSessions(app, sessions) {
      await dataFileLock.runWithLock(async () => {
        const data = await readDataFileForWrite(app);
        data.sessions = sessions;
        await writeJson(app, DATA_PATH, data);
      });
      app.workspace.trigger("focus-timer:sessions-changed");
    }
    async function readSettings(app) {
      const data = await readDataFile(app);
      return data.settings || {};
    }
    async function writeSettings(app, settings) {
      await dataFileLock.runWithLock(async () => {
        const data = await readDataFileForWrite(app);
        data.settings = { ...data.settings, ...settings };
        await writeJson(app, DATA_PATH, data);
      });
    }
    async function appendSession(app, session) {
      await ensureDataFileExists(app);
      await dataFileLock.runWithLock(async () => {
        const data = await readDataFileForWrite(app);
        const sessions = Array.isArray(data.sessions) ? data.sessions : [];
        if (session && session.id != null) {
          const exists = sessions.some((item) => item && item.id === session.id);
          if (exists) return;
        }
        sessions.push(session);
        data.sessions = sessions;
        await writeJson(app, DATA_PATH, data);
      });
      app.workspace.trigger("focus-timer:sessions-changed");
    }
    async function deleteSession(app, id) {
      const deleted = await dataFileLock.runWithLock(async () => {
        const data = await readDataFileForWrite(app);
        const remaining = data.sessions.filter((session) => session.id !== id);
        if (remaining.length === data.sessions.length) return false;
        data.sessions = remaining;
        await writeJson(app, DATA_PATH, data);
        return true;
      });
      if (deleted) app.workspace.trigger("focus-timer:sessions-changed");
      return deleted;
    }
    async function finishFocusSession(app, session, nextState) {
      await dataFileLock.runWithLock(async () => {
        const data = await readDataFileForWrite(app);
        if (!data.state.active || data.state.resting || data.state.start !== session.start) return;
        if (!data.sessions.some((item) => item.id === session.id)) data.sessions.push(session);
        data.state = { ...data.state, ...nextState };
        await writeJson(app, DATA_PATH, data);
      });
    }
    module2.exports = {
      DataFileCorruptError,
      ensureDataFileExists,
      readDataFile,
      writeDataFile,
      readState,
      writeState,
      readSessions,
      writeSessions,
      readSettings,
      writeSettings,
      appendSession,
      deleteSession,
      finishFocusSession,
      // exported for testing
      isValidSession,
      normalizeDataFile,
      salvageDataFile
    };
  }
});

// src/format.js
var require_format = __commonJS({
  "src/format.js"(exports2, module2) {
    var { getLanguage } = require_i18n();
    function msBetween(aIso, bIso) {
      const a = new Date(aIso).getTime();
      const b = new Date(bIso).getTime();
      if (!Number.isFinite(a) || !Number.isFinite(b)) return 0;
      return b - a;
    }
    function formatTime(seconds) {
      const h = Math.floor(seconds / 3600);
      const m = Math.floor(seconds % 3600 / 60);
      const s = seconds % 60;
      if (h > 0) {
        return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
      }
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }
    function formatDate(isoString) {
      const date = new Date(isoString);
      const lang = getLanguage();
      const locale = lang === "zh" ? "zh-CN" : "en-US";
      return date.toLocaleString(locale, {
        month: "short",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
      });
    }
    function formatHours(seconds) {
      return (seconds / 3600).toFixed(1);
    }
    function formatTimeChinese(seconds) {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor(seconds % 3600 / 60);
      const lang = getLanguage();
      if (hours > 0) {
        return { number: `${hours}`, unit: lang === "zh" ? " \u65F6 " : "h ", number2: `${minutes}`, unit2: lang === "zh" ? " \u5206" : "m" };
      }
      return { number: `${minutes}`, unit: lang === "zh" ? " \u5206\u949F" : " min" };
    }
    function formatTimeShort(seconds) {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor(seconds % 3600 / 60);
      const lang = getLanguage();
      if (hours > 0) {
        return lang === "zh" ? `${hours}\u65F6${minutes}\u5206` : `${hours}h ${minutes}m`;
      }
      return lang === "zh" ? `${minutes}\u5206\u949F` : `${minutes} min`;
    }
    function getDateKey(date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const day = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${day}`;
    }
    module2.exports = {
      msBetween,
      formatTime,
      formatDate,
      formatHours,
      formatTimeChinese,
      formatTimeShort,
      getDateKey
    };
  }
});

// src/chart.js
var require_chart = __commonJS({
  "src/chart.js"(exports2, module2) {
    var { t, getLanguage } = require_i18n();
    var { getDateKey } = require_format();
    var CHART_RANGE_CONFIG = [
      { shortKey: "7", settingValues: ["7\u5929", "7 Days"], labelKey: "days7", calcValue: "7\u5929" },
      { shortKey: "14", settingValues: ["14\u5929", "14 Days"], labelKey: "days14", calcValue: "14\u5929" },
      { shortKey: "30", settingValues: ["30\u5929", "30 Days"], labelKey: "days30", calcValue: "30\u5929" },
      { shortKey: "month", settingValues: ["\u672C\u6708", "This Month"], labelKey: "thisMonth", calcValue: "\u672C\u6708" },
      { shortKey: "year", settingValues: ["\u4ECA\u5E74", "This Year"], labelKey: "thisYear", calcValue: "\u4ECA\u5E74" }
    ];
    var DEFAULT_CHART_RANGE_SHORT = "14";
    function defaultChartRangeToShortKey(defaultRange) {
      if (!defaultRange) return DEFAULT_CHART_RANGE_SHORT;
      const found = CHART_RANGE_CONFIG.find((c) => c.settingValues.includes(defaultRange));
      return found ? found.shortKey : DEFAULT_CHART_RANGE_SHORT;
    }
    function chartRangeToLabelAndCalculation(shortKey) {
      const found = CHART_RANGE_CONFIG.find((c) => c.shortKey === shortKey);
      if (found) return { rangeLabel: t(found.labelKey), rangeForCalculation: found.calcValue };
      const fallback = CHART_RANGE_CONFIG.find((c) => c.shortKey === DEFAULT_CHART_RANGE_SHORT);
      return { rangeLabel: t(fallback.labelKey), rangeForCalculation: fallback.calcValue };
    }
    function calculateChartData(sessions, range) {
      var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
      const now = /* @__PURE__ */ new Date();
      const today = new Date(now);
      today.setHours(0, 0, 0, 0);
      const byDate = {};
      sessions.forEach((s) => {
        const dateKey = getDateKey(s.start);
        if (!byDate[dateKey]) {
          byDate[dateKey] = { value: 0, completed: 0 };
        }
        if (s.status === "completed") {
          byDate[dateKey].value += s.actualSec || 0;
          byDate[dateKey].completed += 1;
        }
      });
      let data = [];
      if (range === "7\u5929") {
        for (let i = 6; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          const key = getDateKey(date);
          data.push({
            date: key,
            value: ((_a = byDate[key]) == null ? void 0 : _a.value) || 0,
            completed: ((_b = byDate[key]) == null ? void 0 : _b.completed) || 0
          });
        }
      } else if (range === "14\u5929") {
        for (let i = 13; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          const key = getDateKey(date);
          data.push({
            date: key,
            value: ((_c = byDate[key]) == null ? void 0 : _c.value) || 0,
            completed: ((_d = byDate[key]) == null ? void 0 : _d.completed) || 0
          });
        }
      } else if (range === "30\u5929") {
        for (let i = 29; i >= 0; i--) {
          const date = new Date(today);
          date.setDate(date.getDate() - i);
          const key = getDateKey(date);
          data.push({
            date: key,
            value: ((_e = byDate[key]) == null ? void 0 : _e.value) || 0,
            completed: ((_f = byDate[key]) == null ? void 0 : _f.completed) || 0
          });
        }
      } else if (range === "\u672C\u6708") {
        const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        currentMonthStart.setHours(0, 0, 0, 0);
        const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
        currentMonthEnd.setHours(23, 59, 59, 999);
        const daysInMonth = currentMonthEnd.getDate();
        for (let i = 0; i < daysInMonth; i++) {
          const date = new Date(currentMonthStart);
          date.setDate(date.getDate() + i);
          const key = getDateKey(date);
          data.push({
            date: key,
            value: ((_g = byDate[key]) == null ? void 0 : _g.value) || 0,
            completed: ((_h = byDate[key]) == null ? void 0 : _h.completed) || 0
          });
        }
      } else if (range === "\u4ECA\u5E74") {
        const yearStart = new Date(now.getFullYear(), 0, 1);
        yearStart.setHours(0, 0, 0, 0);
        const yearEnd = new Date(now.getFullYear(), 11, 31);
        yearEnd.setHours(23, 59, 59, 999);
        let currentWeekStart = new Date(yearStart);
        const dayOfWeek = currentWeekStart.getDay();
        const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;
        currentWeekStart.setDate(currentWeekStart.getDate() - daysToMonday);
        while (currentWeekStart <= yearEnd) {
          let weekEnd = new Date(currentWeekStart);
          weekEnd.setDate(weekEnd.getDate() + 6);
          let weekValue = 0;
          let weekCompleted = 0;
          let d = new Date(currentWeekStart);
          const weekEndCopy = new Date(weekEnd);
          while (d <= weekEndCopy && d <= yearEnd) {
            const key = getDateKey(d);
            weekValue += ((_i = byDate[key]) == null ? void 0 : _i.value) || 0;
            weekCompleted += ((_j = byDate[key]) == null ? void 0 : _j.completed) || 0;
            d = new Date(d);
            d.setDate(d.getDate() + 1);
          }
          data.push({
            date: getDateKey(currentWeekStart),
            value: weekValue,
            completed: weekCompleted
          });
          currentWeekStart.setDate(currentWeekStart.getDate() + 7);
        }
      }
      return data;
    }
    function createLineChart(container, data, opts = { showTime: true, showCount: true, interactive: true }) {
      if (!container || !(container instanceof Element || container instanceof HTMLElement)) return;
      if (!data || !Array.isArray(data) || data.length === 0) return;
      const existingCanvas = container.querySelector("canvas");
      if (existingCanvas) existingCanvas.remove();
      const existingTooltip = container.querySelector(".focus-timer-plugin-chart-tooltip");
      if (existingTooltip) existingTooltip.remove();
      const interactive = opts.interactive !== false;
      const canvas = document.createElement("canvas");
      canvas.className = "focus-timer-plugin-line-chart";
      const dpr = window.devicePixelRatio || 1;
      const width = 600;
      const height = 200;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.setProperty("--focus-canvas-width", width + "px");
      canvas.style.setProperty("--focus-canvas-height", height + "px");
      canvas.classList.add(interactive ? "focus-timer-plugin-line-chart-interactive" : "focus-timer-plugin-line-chart-static");
      container.appendChild(canvas);
      let tooltip = null;
      if (interactive) {
        tooltip = document.createElement("div");
        tooltip.className = "focus-timer-plugin-chart-tooltip focus-timer-plugin-chart-tooltip-hidden";
        container.appendChild(tooltip);
      }
      const ctx = canvas.getContext("2d");
      ctx.scale(dpr, dpr);
      const leftPadding = 40;
      const rightPadding = 70;
      const bottomPadding = 50;
      const topPadding = 20;
      const chartWidth = width - leftPadding - rightPadding;
      const chartHeight = height - topPadding - bottomPadding;
      const showTime = opts.showTime !== false;
      const showCount = opts.showCount !== false;
      const maxValue = Math.max(...data.map((d) => d.value || 0), 1);
      const maxHours = showTime ? Math.ceil(maxValue / 3600) || 1 : 1;
      const maxCompleted = showCount ? Math.max(...data.map((d) => d.completed || 0), 1) : 1;
      const timePoints = [];
      const countPoints = [];
      function getAccentColor() {
        let accentColor = getComputedStyle(document.documentElement).getPropertyValue("--text-accent");
        if (accentColor) accentColor = accentColor.trim();
        if (!accentColor || accentColor === "") {
          accentColor = getComputedStyle(document.documentElement).getPropertyValue("--interactive-accent");
          if (accentColor) accentColor = accentColor.trim();
        }
        if (!accentColor || accentColor === "") {
          accentColor = getComputedStyle(document.documentElement).getPropertyValue("--accent");
          if (accentColor) accentColor = accentColor.trim();
        }
        if (!accentColor || accentColor === "") {
          try {
            const testEl = document.createElement("div");
            testEl.className = "focus-timer-plugin-test-element";
            document.body.appendChild(testEl);
            const computedColor = getComputedStyle(testEl).color;
            document.body.removeChild(testEl);
            if (computedColor && computedColor !== "rgba(0, 0, 0, 0)" && computedColor !== "transparent") accentColor = computedColor;
          } catch (e) {
          }
        }
        if (!accentColor || accentColor === "") accentColor = "#008f32";
        return accentColor;
      }
      const countColor = "#ff9800";
      function drawChart() {
        ctx.clearRect(0, 0, width, height);
        if (!showTime && !showCount) {
          ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--text-muted") || "#999";
          ctx.font = "14px var(--font-text)";
          ctx.textAlign = "center";
          ctx.fillText(t("noItemSelected"), width / 2, height / 2);
          ctx.textAlign = "left";
          return;
        }
        ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue("--background-modifier-border") || "#e0e0e0";
        ctx.lineWidth = 1;
        ctx.font = "11px var(--font-text)";
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--text-muted") || "#999";
        for (let i = 0; i <= 5; i++) {
          const y = topPadding + chartHeight / 5 * i;
          if (showTime) {
            ctx.textAlign = "left";
            ctx.fillText((maxHours * (1 - i / 5)).toFixed(1) + "h", 5, y + 4);
          }
          if (showCount) {
            const valueC = Math.round(maxCompleted * (1 - i / 5));
            ctx.textAlign = "left";
            ctx.fillText(getLanguage() === "zh" ? valueC + "\u4E2A" : valueC.toString(), width - rightPadding + 6, y + 4);
          }
          ctx.beginPath();
          ctx.moveTo(leftPadding, y);
          ctx.lineTo(width - rightPadding, y);
          ctx.stroke();
        }
        ctx.textAlign = "left";
        const accentColor = getAccentColor();
        timePoints.length = 0;
        if (showTime) {
          ctx.strokeStyle = accentColor;
          ctx.lineWidth = 2.5;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          data.forEach((point, index) => {
            const x = leftPadding + chartWidth / Math.max(1, data.length - 1) * index;
            const y = topPadding + chartHeight - point.value / 3600 / maxHours * chartHeight;
            timePoints.push({ x, y, point, index });
            if (index === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
          ctx.fillStyle = accentColor;
          timePoints.forEach(({ x, y }) => {
            ctx.beginPath();
            ctx.arc(x, y, 5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(x, y, 2.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = accentColor;
          });
        }
        countPoints.length = 0;
        if (showCount) {
          ctx.strokeStyle = countColor;
          ctx.lineWidth = 2.5;
          ctx.lineCap = "round";
          ctx.lineJoin = "round";
          ctx.beginPath();
          data.forEach((point, index) => {
            const x = leftPadding + chartWidth / Math.max(1, data.length - 1) * index;
            const c = point.completed || 0;
            const y = topPadding + chartHeight - c / maxCompleted * chartHeight;
            countPoints.push({ x, y, point, index });
            if (index === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          });
          ctx.stroke();
          ctx.fillStyle = countColor;
          countPoints.forEach(({ x, y }) => {
            ctx.beginPath();
            ctx.arc(x, y, 4, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = "#fff";
            ctx.beginPath();
            ctx.arc(x, y, 2, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = countColor;
          });
        }
        ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue("--text-muted") || "#999";
        ctx.font = "10px var(--font-text)";
        const xLabelStep = 2;
        data.forEach((point, index) => {
          if (index % xLabelStep === 0 || !interactive && index === data.length - 1) {
            const x = leftPadding + chartWidth / Math.max(1, data.length - 1) * index;
            const date = new Date(point.date);
            ctx.save();
            ctx.translate(x, height - bottomPadding + 15);
            ctx.rotate(-Math.PI / 4);
            ctx.fillText(`${date.getMonth() + 1}/${date.getDate()}`, 0, 0);
            ctx.restore();
          }
        });
      }
      drawChart();
      if (interactive && tooltip) {
        canvas.addEventListener("mousemove", (e) => {
          const rect = canvas.getBoundingClientRect();
          const x = e.clientX - rect.left;
          const y = e.clientY - rect.top;
          let nearestPoint = null;
          let minDistance = Infinity;
          [...timePoints, ...countPoints].forEach(({ x: px, y: py, point }) => {
            const distance = Math.sqrt((x - px) ** 2 + (y - py) ** 2);
            if (distance < 15 && distance < minDistance) {
              minDistance = distance;
              nearestPoint = { x: px, y: py, point };
            }
          });
          if (nearestPoint) {
            tooltip.classList.remove("focus-timer-plugin-chart-tooltip-right");
            const date = new Date(nearestPoint.point.date);
            const lang = getLanguage();
            const dateStr = lang === "zh" ? `${date.getFullYear()}\u5E74${date.getMonth() + 1}\u6708${date.getDate()}\u65E5` : `${date.getMonth() + 1}/${date.getDate()}/${date.getFullYear()}`;
            const hours = Math.floor(nearestPoint.point.value / 3600);
            const minutes = Math.floor(nearestPoint.point.value % 3600 / 60);
            const timeStr = lang === "zh" ? hours > 0 ? `${hours}\u65F6${minutes}\u5206` : `${minutes}\u5206` : hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
            const completedCount = nearestPoint.point.completed || 0;
            while (tooltip.firstChild) tooltip.removeChild(tooltip.firstChild);
            const titleDiv = document.createElement("div");
            titleDiv.className = "focus-timer-plugin-chart-tooltip-title";
            titleDiv.textContent = dateStr;
            tooltip.appendChild(titleDiv);
            if (showTime) {
              const timeDiv = document.createElement("div");
              timeDiv.className = "focus-timer-plugin-chart-tooltip-line";
              timeDiv.textContent = `${t("focusTime")}: ${timeStr}`;
              tooltip.appendChild(timeDiv);
            }
            if (showCount) {
              const countDiv = document.createElement("div");
              countDiv.className = "focus-timer-plugin-chart-tooltip-line";
              countDiv.textContent = `${t("completedTasks")}: ${completedCount}${lang === "zh" ? "\u4E2A" : ""}`;
              tooltip.appendChild(countDiv);
            }
            tooltip.classList.remove("focus-timer-plugin-chart-tooltip-hidden");
            tooltip.classList.add("focus-timer-plugin-chart-tooltip-measuring");
            const tooltipRect = tooltip.getBoundingClientRect();
            tooltip.classList.remove("focus-timer-plugin-chart-tooltip-measuring");
            let tooltipX = nearestPoint.x;
            let tooltipY = nearestPoint.y - tooltipRect.height - 15;
            if (tooltipY < 0) tooltipY = nearestPoint.y + 20;
            const tooltipHalfWidth = tooltipRect.width / 2;
            tooltipX = Math.max(tooltipHalfWidth, Math.min(width - tooltipHalfWidth, tooltipX));
            if (tooltipX + tooltipHalfWidth > width - 5) tooltipX = Math.max(tooltipHalfWidth, width - tooltipHalfWidth - 5);
            if (tooltipX - tooltipHalfWidth < 5) tooltipX = Math.min(width - tooltipHalfWidth, tooltipHalfWidth + 5);
            tooltip.style.setProperty("--focus-tooltip-left", tooltipX + "px");
            tooltip.style.setProperty("--focus-tooltip-top", tooltipY + "px");
            tooltip.classList.add("focus-timer-plugin-chart-tooltip-centered");
          } else {
            tooltip.classList.add("focus-timer-plugin-chart-tooltip-hidden");
            tooltip.classList.remove("focus-timer-plugin-chart-tooltip-right", "focus-timer-plugin-chart-tooltip-centered");
          }
        });
        canvas.addEventListener("mouseleave", () => {
          tooltip.classList.add("focus-timer-plugin-chart-tooltip-hidden");
          tooltip.classList.remove("focus-timer-plugin-chart-tooltip-centered");
        });
      }
    }
    module2.exports = {
      CHART_RANGE_CONFIG,
      DEFAULT_CHART_RANGE_SHORT,
      defaultChartRangeToShortKey,
      chartRangeToLabelAndCalculation,
      calculateChartData,
      createLineChart
    };
  }
});

// src/stats.js
var require_stats = __commonJS({
  "src/stats.js"(exports2, module2) {
    var { getDateKey } = require_format();
    function calculateStats(sessions, baseDate = null) {
      let now, today;
      if (baseDate) {
        const [year, month, day] = baseDate.split("-").map(Number);
        now = new Date(year, month - 1, day);
        today = new Date(year, month - 1, day);
        today.setHours(0, 0, 0, 0);
      } else {
        now = /* @__PURE__ */ new Date();
        today = new Date(now);
        today.setHours(0, 0, 0, 0);
      }
      const yesterday = new Date(today);
      yesterday.setDate(yesterday.getDate() - 1);
      const yearStart = new Date(now.getFullYear(), 0, 1);
      const byDate = {};
      sessions.forEach((s) => {
        if (s.status !== "completed") return;
        const dateKey = getDateKey(s.start);
        if (!byDate[dateKey]) {
          byDate[dateKey] = 0;
        }
        byDate[dateKey] += s.actualSec || 0;
      });
      const todayKey = getDateKey(now);
      const todayTotal = byDate[todayKey] || 0;
      const todayCompleted = sessions.filter((s) => {
        const sessionDate = getDateKey(new Date(s.start));
        return sessionDate === todayKey && s.status === "completed";
      }).length;
      const yesterdayKey = getDateKey(yesterday);
      const yesterdayTotal = byDate[yesterdayKey] || 0;
      const yesterdayDiff = todayTotal - yesterdayTotal;
      const yesterdayCompleted = sessions.filter((s) => {
        const sessionDate = getDateKey(new Date(s.start));
        return sessionDate === yesterdayKey && s.status === "completed";
      }).length;
      const yesterdayCompletedDiff = todayCompleted - yesterdayCompleted;
      const last7Days = [];
      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const key = getDateKey(date);
        last7Days.push(byDate[key] || 0);
      }
      const avg7Days = last7Days.reduce((a, b) => a + b, 0) / 7;
      const avg7DaysDiff = todayTotal - avg7Days;
      const movingAvg = avg7Days;
      const movingAvgDiff = todayTotal - movingAvg;
      const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
      currentMonthStart.setHours(0, 0, 0, 0);
      const currentMonthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      currentMonthEnd.setHours(23, 59, 59, 999);
      const currentMonthDays = currentMonthEnd.getDate();
      const currentMonthSessions = sessions.filter((s) => {
        const sessionDate = new Date(s.start);
        return sessionDate >= currentMonthStart && sessionDate <= currentMonthEnd;
      });
      const currentMonthTotal = currentMonthSessions.filter((s) => s.status === "completed").reduce((sum, s) => sum + (s.actualSec || 0), 0);
      const avgCurrentMonth = currentMonthDays > 0 ? currentMonthTotal / currentMonthDays : 0;
      const currentMonthCompleted = currentMonthSessions.filter((s) => s.status === "completed").length;
      const avgCurrentMonthCompleted = currentMonthDays > 0 ? currentMonthCompleted / currentMonthDays : 0;
      const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
      lastMonthStart.setHours(0, 0, 0, 0);
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);
      lastMonthEnd.setHours(23, 59, 59, 999);
      const lastMonthDays = lastMonthEnd.getDate();
      const lastMonthSessions = sessions.filter((s) => {
        const sessionDate = new Date(s.start);
        return sessionDate >= lastMonthStart && sessionDate <= lastMonthEnd;
      });
      const lastMonthTotal = lastMonthSessions.filter((s) => s.status === "completed").reduce((sum, s) => sum + (s.actualSec || 0), 0);
      const avgLastMonth = lastMonthDays > 0 ? lastMonthTotal / lastMonthDays : 0;
      const lastMonthCompleted = lastMonthSessions.filter((s) => s.status === "completed").length;
      const avgLastMonthCompleted = lastMonthDays > 0 ? lastMonthCompleted / lastMonthDays : 0;
      const monthDiff = avgCurrentMonth - avgLastMonth;
      const monthCompletedDiff = avgCurrentMonthCompleted - avgLastMonthCompleted;
      const last30Days = [];
      for (let i = 0; i < 30; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const key = getDateKey(date);
        last30Days.push(byDate[key] || 0);
      }
      const avg30Days = last30Days.reduce((a, b) => a + b, 0) / 30;
      const yearSessions = sessions.filter((s) => new Date(s.start) >= yearStart);
      const yearTotal = yearSessions.filter((s) => s.status === "completed").reduce((sum, s) => sum + (s.actualSec || 0), 0);
      const daysInYear = Math.floor((now - yearStart) / (1e3 * 60 * 60 * 24)) + 1;
      const avgYear = yearTotal / daysInYear;
      const last14Days = [];
      for (let i = 13; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const key = getDateKey(date);
        const completedCount = sessions.filter((s) => {
          const sessionDate = getDateKey(new Date(s.start));
          return sessionDate === key && s.status === "completed";
        }).length;
        last14Days.push({
          date: key,
          value: byDate[key] || 0,
          completed: completedCount
        });
      }
      const last7DaysCompleted = [];
      for (let i = 0; i < 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const key = getDateKey(date);
        const completed = sessions.filter((s) => {
          const sessionDate = getDateKey(new Date(s.start));
          return sessionDate === key && s.status === "completed";
        }).length;
        last7DaysCompleted.push(completed);
      }
      const avg7DaysCompleted = last7DaysCompleted.reduce((a, b) => a + b, 0) / 7;
      const last30DaysCompleted = [];
      for (let i = 0; i < 30; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        const key = getDateKey(date);
        const completed = sessions.filter((s) => {
          const sessionDate = getDateKey(new Date(s.start));
          return sessionDate === key && s.status === "completed";
        }).length;
        last30DaysCompleted.push(completed);
      }
      const avg30DaysCompleted = last30DaysCompleted.reduce((a, b) => a + b, 0) / 30;
      const yearCompleted = sessions.filter((s) => {
        const sessionDate = new Date(s.start);
        return sessionDate >= yearStart && s.status === "completed";
      }).length;
      const avgYearCompleted = yearCompleted / daysInYear;
      return {
        today: todayTotal,
        todayCompleted,
        yesterdayDiff,
        yesterdayCompletedDiff,
        avg7Days,
        avg7DaysDiff,
        avg7DaysCompleted,
        movingAvg,
        movingAvgDiff,
        avg30Days,
        avg30DaysCompleted,
        avgCurrentMonth,
        avgCurrentMonthCompleted,
        avgLastMonth,
        avgLastMonthCompleted,
        monthDiff,
        monthCompletedDiff,
        avgYear,
        yearTotal,
        yearCompleted,
        avgYearCompleted,
        last14Days
      };
    }
    module2.exports = { calculateStats };
  }
});

// src/timer-state.js
var require_timer_state = __commonJS({
  "src/timer-state.js"(exports2, module2) {
    function focusElapsedMs(state, now = Date.now()) {
      const start = Date.parse(state.start);
      if (!Number.isFinite(start)) return 0;
      const pausedAt = Date.parse(state.pausedAt);
      const end = state.paused === true && Number.isFinite(pausedAt) ? pausedAt : now;
      const pausedMs = Number.isFinite(state.pausedMs) ? Math.max(0, state.pausedMs) : 0;
      return Math.max(0, end - start - pausedMs);
    }
    function pauseFocusState(state, now = Date.now()) {
      if (!state.active || state.resting || state.paused) return null;
      return { ...state, paused: true, pausedAt: new Date(now).toISOString() };
    }
    function resumeFocusState(state, now = Date.now()) {
      if (!state.active || state.resting || !state.paused) return null;
      const pausedAt = Date.parse(state.pausedAt);
      const pausedMs = (Number.isFinite(state.pausedMs) ? Math.max(0, state.pausedMs) : 0) + (Number.isFinite(pausedAt) ? Math.max(0, now - pausedAt) : 0);
      const next = { ...state, paused: false, pausedAt: null, pausedMs };
      if (state.plannedSec != null) {
        next.end = new Date(now + Math.max(0, state.plannedSec * 1e3 - focusElapsedMs(next, now))).toISOString();
      }
      return next;
    }
    module2.exports = { focusElapsedMs, pauseFocusState, resumeFocusState };
  }
});

// src/modal.js
var require_modal = __commonJS({
  "src/modal.js"(exports2, module2) {
    var obsidian = require("obsidian");
    var { Modal } = obsidian;
    var { t } = require_i18n();
    var ConfirmModal = class extends Modal {
      constructor(app, title, message, onConfirm) {
        super(app);
        this.titleText = title;
        this.messageText = message;
        this.onConfirm = onConfirm;
      }
      onOpen() {
        const { contentEl, titleEl } = this;
        titleEl.setText(this.titleText);
        contentEl.empty();
        contentEl.createEl("p", { text: this.messageText, cls: "focus-timer-plugin-confirm-message" });
        const buttons = contentEl.createDiv({ cls: "focus-timer-plugin-confirm-buttons" });
        const cancelBtn = buttons.createEl("button", { text: t("cancel") });
        cancelBtn.onclick = () => this.close();
        const confirmBtn = buttons.createEl("button", { text: t("delete") });
        confirmBtn.addClass("mod-warning");
        confirmBtn.onclick = async () => {
          try {
            if (this.onConfirm) {
              await this.onConfirm();
            }
          } finally {
            this.close();
          }
        };
      }
      onClose() {
        this.contentEl.empty();
      }
    };
    module2.exports = { ConfirmModal };
  }
});

// src/utils.js
var require_utils = __commonJS({
  "src/utils.js"(exports2, module2) {
    function isAsciiChar(char) {
      return char.charCodeAt(0) <= 127;
    }
    function countChars(text) {
      let asciiCount = 0;
      let otherCount = 0;
      for (let i = 0; i < text.length; i++) {
        if (isAsciiChar(text[i])) {
          asciiCount++;
        } else {
          otherCount++;
        }
      }
      return { asciiCount, otherCount, total: text.length };
    }
    function truncateForButton(text, maxLength = 10) {
      if (!text || text.length <= maxLength) {
        return text || "";
      }
      return text.substring(0, maxLength) + "...";
    }
    function limitInputLength(text, maxAscii = 40, maxOther = 10) {
      if (!text) return "";
      let asciiCount = 0;
      let otherCount = 0;
      let result = "";
      for (let i = 0; i < text.length; i++) {
        const char = text[i];
        if (isAsciiChar(char)) {
          if (asciiCount >= maxAscii) break;
          asciiCount++;
          result += char;
        } else {
          if (otherCount >= maxOther) break;
          otherCount++;
          result += char;
        }
      }
      return result;
    }
    module2.exports = { isAsciiChar, countChars, truncateForButton, limitInputLength };
  }
});

// src/view.js
var require_view = __commonJS({
  "src/view.js"(exports2, module2) {
    var obsidian = require("obsidian");
    var { ItemView, Notice, setIcon, Component } = obsidian;
    var {
      VIEW_TYPE,
      MAX_SUGGEST_TASKS,
      FOCUS_NOTE_MAX_ASCII,
      FOCUS_NOTE_MAX_OTHER
    } = require_constants();
    var { t, getLanguage } = require_i18n();
    var { ConfirmModal } = require_modal();
    var { readState, readSessions, deleteSession } = require_data();
    var { focusElapsedMs } = require_timer_state();
    var { formatTime, formatTimeChinese, formatTimeShort, getDateKey } = require_format();
    var { calculateStats } = require_stats();
    var { createLineChart, calculateChartData, chartRangeToLabelAndCalculation, defaultChartRangeToShortKey, CHART_RANGE_CONFIG } = require_chart();
    var { limitInputLength, truncateForButton } = require_utils();
    var FocusTimerView = class extends ItemView {
      constructor(leaf, plugin) {
        super(leaf);
        this.plugin = plugin;
        this.timerElements = null;
        this._resizeTimerId = "view-resize-" + (leaf.id ?? "view-" + Date.now());
        this.startTime = null;
        this.plannedSec = null;
        this.timerMode = "countdown";
        this.noteInput = null;
        this.currentView = "stats";
        this.restStartTime = null;
        this.restSec = null;
        this._renderGeneration = 0;
        this._renderChain = Promise.resolve();
      }
      getViewType() {
        return VIEW_TYPE;
      }
      getDisplayText() {
        return getLanguage() === "zh" ? "\u4E13\u6CE8\u8BA1\u65F6\u5668" : "Focus Timer";
      }
      getIcon() {
        return "timer";
      }
      async onOpen() {
        this.registerEvent(this.plugin.app.workspace.on("focus-timer:sessions-changed", () => {
          this.render().catch((error) => console.error("Focus view refresh failed", error));
        }));
        await this.render();
        this.startTimer();
        const container = this.containerEl.children[1];
        let lastHeight = container.clientHeight || this.containerEl.clientHeight || 400;
        let lastWidth = container.clientWidth || container.offsetWidth || this.containerEl.clientWidth || 400;
        if (container && window.ResizeObserver) {
          this.resizeObserver = new ResizeObserver(() => {
            const mgr = this.plugin.timerManager;
            mgr.clear(this._resizeTimerId);
            mgr.scheduleTimeout(this._resizeTimerId, 100, () => {
              const currentHeight = container.clientHeight || this.containerEl.clientHeight;
              const currentWidth = container.clientWidth || container.offsetWidth || this.containerEl.clientWidth;
              const heightChanged = lastHeight < 400 && currentHeight >= 400 || lastHeight >= 400 && currentHeight < 400;
              const widthChanged = lastWidth < 400 && currentWidth >= 400 || lastWidth >= 400 && currentWidth < 400;
              if (heightChanged || widthChanged) {
                lastHeight = currentHeight;
                lastWidth = currentWidth;
                this.render();
              } else {
                lastHeight = currentHeight;
                lastWidth = currentWidth;
              }
            });
          });
          this.resizeObserver.observe(container);
          if (this.containerEl) {
            this.resizeObserver.observe(this.containerEl);
          }
        }
      }
      startTimer() {
        this._wasOvertime = false;
        this.plugin.updateTickingState();
        this.updateTimerDisplay();
      }
      stopTimer() {
      }
      updateTimerDisplay() {
        if (!this.timerElements) return;
        const { timeEl, circleEl, overtimeLabel } = this.timerElements;
        if (!timeEl) return;
        if (this.restStartTime !== null && this.restSec !== null) {
          const now = Date.now();
          const elapsed = Math.floor((now - this.restStartTime) / 1e3);
          const remaining = Math.max(0, this.restSec - elapsed);
          timeEl.textContent = formatTime(remaining);
          if (circleEl) {
            const remainingRatio = this.restSec > 0 ? Math.min(1, remaining / this.restSec) : 0;
            const circumference = 2 * Math.PI * 45;
            const offset = circumference * (1 - remainingRatio);
            circleEl.style.setProperty("--focus-circle-offset", offset);
          }
        } else if (this.startTime !== null) {
          const now = Date.now();
          const elapsed = Math.floor(focusElapsedMs(this.focusState, now) / 1e3);
          if (this.timerMode === "stopwatch") {
            timeEl.textContent = formatTime(elapsed);
          } else if (this.plannedSec !== null) {
            const remaining = Math.max(0, this.plannedSec - elapsed);
            const isOvertime = remaining === 0 && this.plannedSec > 0;
            if (isOvertime && this.plugin.settings.autoContinue) {
              if (!this._wasOvertime) {
                this._wasOvertime = true;
                this.render();
                return;
              }
              const overtimeSec = elapsed - this.plannedSec;
              timeEl.textContent = t("overtime") + " " + formatTime(overtimeSec);
              if (overtimeLabel) {
                overtimeLabel.textContent = t("totalFocusTime") + " " + formatTime(elapsed);
              }
            } else if (isOvertime) {
              timeEl.textContent = formatTime(0);
            } else {
              timeEl.textContent = formatTime(remaining);
            }
            if (circleEl && !isOvertime) {
              const remainingRatio = this.plannedSec > 0 ? Math.min(1, remaining / this.plannedSec) : 0;
              const circumference = 2 * Math.PI * 45;
              const offset = circumference * (1 - remainingRatio);
              circleEl.style.setProperty("--focus-circle-offset", offset);
            }
          }
        }
      }
      async onClose() {
        this._renderGeneration++;
        this.stopTimer();
        this.plugin.timerManager.clear(this._resizeTimerId);
        if (this.resizeObserver) {
          this.resizeObserver.disconnect();
          this.resizeObserver = null;
        }
        if (this._autocompleteClickOutsideHandler) {
          document.removeEventListener("click", this._autocompleteClickOutsideHandler);
          this._autocompleteClickOutsideHandler = null;
        }
      }
      handleKeyboardEnter() {
        if (!this._idle) return;
        let note = this.noteInput && this.noteInput.value ? this.noteInput.value.trim() : "";
        note = limitInputLength(note, FOCUS_NOTE_MAX_ASCII, FOCUS_NOTE_MAX_OTHER);
        if (this._isStopwatch) {
          this.plugin.startFocus(null, "stopwatch", note);
        } else {
          if (this.timeEditorOpen && this.editingTimeDigits) {
            const hh = parseInt(this.editingTimeDigits.slice(0, 2), 10) || 0;
            const mm = parseInt(this.editingTimeDigits.slice(2, 4), 10) || 0;
            let totalMinutes = hh * 60 + mm;
            totalMinutes = Math.max(1, Math.min(600, totalMinutes));
            this.defaultDuration = totalMinutes * 60;
            if (this._timeEditorClose) this._timeEditorClose(false);
          }
          this.plugin.startFocus(this.defaultDuration, "countdown", note);
        }
        if (this.noteInput) this.noteInput.value = "";
      }
      handleKeyboardArrowUp() {
        if (!this._idle || this._isStopwatch) return;
        const stepSec = (this.plugin.settings.adjustStepMinutes || 5) * 60;
        this.defaultDuration = Math.min(this.defaultDuration + stepSec, 600 * 60);
        if (this.defaultTimeEl) this.defaultTimeEl.textContent = formatTime(this.defaultDuration);
      }
      handleKeyboardArrowDown() {
        if (!this._idle || this._isStopwatch) return;
        const stepSec = (this.plugin.settings.adjustStepMinutes || 5) * 60;
        this.defaultDuration = Math.max(this.defaultDuration - stepSec, 1 * 60);
        if (this.defaultTimeEl) this.defaultTimeEl.textContent = formatTime(this.defaultDuration);
      }
      async render() {
        const generation = ++this._renderGeneration;
        const isStale = () => generation !== this._renderGeneration;
        let releaseRender;
        const renderTurn = new Promise((resolve) => {
          releaseRender = resolve;
        });
        const previousRender = this._renderChain;
        this._renderChain = renderTurn;
        await previousRender;
        try {
          if (isStale()) return;
          const savedNoteValue = this.noteInput ? this.noteInput.value : "";
          await new Promise((resolve) => requestAnimationFrame(resolve));
          if (isStale()) return;
          const container = this.containerEl.children[1];
          const containerHeight = container.clientHeight || container.offsetHeight || this.containerEl.clientHeight || 400;
          const containerWidth = container.clientWidth || container.offsetWidth || this.containerEl.clientWidth || 400;
          const isCompact = containerHeight < 400;
          const isNarrow = containerWidth < 400;
          const state = await readState(this.plugin.app);
          if (isStale()) return;
          const sessions = await readSessions(this.plugin.app);
          if (isStale()) return;
          container.empty();
          this.timerElements = null;
          this.noteInput = null;
          this._idle = !state.active && !state.resting;
          const sessionsForStats = sessions;
          const stats = calculateStats(sessionsForStats);
          const timerSection = container.createDiv("focus-timer-plugin-timer-section-top-status");
          const statusContainer = timerSection.createDiv("focus-timer-plugin-status-container");
          const breathingLight = statusContainer.createDiv("focus-timer-plugin-timer-section-top-status-breathing-light");
          if (state.resting) {
            breathingLight.classList.add("focus-timer-plugin-timer-section-top-status-breathing-rest");
          } else if (state.active) {
            if (state.paused) {
              breathingLight.classList.add("focus-timer-plugin-timer-section-top-status-breathing-paused");
            } else {
              breathingLight.classList.add("focus-timer-plugin-timer-section-top-status-breathing-active");
            }
          } else {
            breathingLight.classList.add("focus-timer-plugin-timer-section-top-status-breathing-idle");
          }
          const statusTextContainer = statusContainer.createDiv("focus-timer-plugin-timer-section-top-status-text-container");
          const statusText = statusTextContainer.createEl("div", { cls: "focus-timer-plugin-timer-section-top-status-text" });
          if (state.resting) {
            statusText.textContent = t("resting");
            breathingLight.classList.remove("focus-timer-plugin-breathing-active", "focus-timer-plugin-breathing-idle");
            breathingLight.classList.add("focus-timer-plugin-breathing-rest");
          } else if (state.active) {
            const mode = state.mode || "countdown";
            const modeText = mode === "stopwatch" ? t("stopwatch") : t("countdown");
            if (state.note && state.note.trim()) {
              statusText.textContent = `${state.note.trim()}-${modeText}`;
            } else {
              statusText.textContent = `${t("focusing")}-${modeText}`;
            }
          } else {
            statusText.textContent = t("idle");
            const quickTimers = [
              this.plugin.settings.quickTimer1,
              this.plugin.settings.quickTimer2,
              this.plugin.settings.quickTimer3
            ];
            quickTimers.forEach((timer, index) => {
              if (timer && timer.name && timer.name.trim()) {
                const timerName = timer.name.trim();
                const displayName = truncateForButton(timerName, 15);
                const quickBtn = statusTextContainer.createEl("button", {
                  text: displayName,
                  cls: "focus-timer-plugin-quick-timer-btn"
                });
                if (timerName.length > 15) {
                  quickBtn.setAttribute("title", timerName);
                }
                quickBtn.onclick = () => {
                  const minutes = timer.minutes || 25;
                  this.plugin.startFocus(minutes * 60, "countdown", timerName);
                };
              }
            });
          }
          if (state.active && state.paused) statusText.textContent = `${t("paused")} \xB7 ${statusText.textContent}`;
          const circleContainer = timerSection.createDiv("focus-timer-plugin-circle-container");
          this.restStartTime = null;
          this.restSec = null;
          if (state.resting) {
            const restStartTime = new Date(state.restStart).getTime();
            const restSec = state.restSec || 300;
            this.restStartTime = restStartTime;
            this.restSec = restSec;
            const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
            svg.setAttribute("class", "focus-timer-plugin-circle-svg");
            svg.setAttribute("viewBox", "0 0 100 100");
            const bgCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            bgCircle.setAttribute("cx", "50");
            bgCircle.setAttribute("cy", "50");
            bgCircle.setAttribute("r", "45");
            bgCircle.setAttribute("fill", "none");
            bgCircle.setAttribute("stroke", "var(--background-modifier-border)");
            bgCircle.setAttribute("stroke-width", "8");
            svg.appendChild(bgCircle);
            const progressCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
            progressCircle.setAttribute("cx", "50");
            progressCircle.setAttribute("cy", "50");
            progressCircle.setAttribute("r", "45");
            progressCircle.setAttribute("fill", "none");
            progressCircle.setAttribute("stroke", "var(--text-accent)");
            progressCircle.setAttribute("stroke-width", "8");
            progressCircle.setAttribute("stroke-linecap", "round");
            progressCircle.setAttribute("stroke-dasharray", "283");
            progressCircle.setAttribute("transform", "rotate(-90 50 50)");
            progressCircle.setAttribute("class", "focus-timer-plugin-progress-circle");
            svg.appendChild(progressCircle);
            circleContainer.appendChild(svg);
            this.timerElements = {};
            this.timerElements.circleEl = progressCircle;
            const timeDisplay = circleContainer.createDiv("focus-timer-plugin-time-display");
            const now = Date.now();
            const elapsed = Math.floor((now - restStartTime) / 1e3);
            const remaining = Math.max(0, restSec - elapsed);
            const timeEl = timeDisplay.createEl("div", {
              text: formatTime(remaining),
              cls: "focus-timer-plugin-elapsed-time"
            });
            this.timerElements.timeEl = timeEl;
            const btnContainer = timerSection.createDiv("focus-timer-plugin-btn-container");
            const endRestBtn = btnContainer.createEl("button", { text: t("endRest"), cls: "focus-timer-plugin-btn-primary" });
            endRestBtn.onclick = () => this.plugin.stopRest();
          } else if (state.active) {
            this.focusState = state;
            this.startTime = new Date(state.start).getTime();
            this.plannedSec = state.plannedSec;
            this.timerMode = state.mode || "countdown";
            const isStopwatch = this.timerMode === "stopwatch";
            const now = Date.now();
            const elapsed = Math.floor(focusElapsedMs(this.focusState, now) / 1e3);
            let isOvertime = false;
            let overtimeSec = 0;
            let remaining = 0;
            let remainingRatio = 1;
            if (isStopwatch) {
              remaining = elapsed;
            } else {
              remaining = Math.max(0, this.plannedSec - elapsed);
              remainingRatio = this.plannedSec > 0 ? Math.min(1, remaining / this.plannedSec) : 0;
              if (remaining === 0 && this.plannedSec > 0) {
                isOvertime = true;
                overtimeSec = elapsed - this.plannedSec;
                if (this.plugin.settings.autoContinue) {
                }
              }
            }
            if (!isStopwatch && !isOvertime) {
              const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
              svg.setAttribute("class", "focus-timer-plugin-circle-svg");
              svg.setAttribute("viewBox", "0 0 100 100");
              const bgCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
              bgCircle.setAttribute("cx", "50");
              bgCircle.setAttribute("cy", "50");
              bgCircle.setAttribute("r", "45");
              bgCircle.setAttribute("fill", "none");
              bgCircle.setAttribute("stroke", "var(--background-modifier-border)");
              bgCircle.setAttribute("stroke-width", "8");
              svg.appendChild(bgCircle);
              const progressCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
              progressCircle.setAttribute("cx", "50");
              progressCircle.setAttribute("cy", "50");
              progressCircle.setAttribute("r", "45");
              progressCircle.setAttribute("fill", "none");
              progressCircle.setAttribute("stroke", "var(--text-accent)");
              progressCircle.setAttribute("stroke-width", "8");
              progressCircle.setAttribute("stroke-linecap", "round");
              progressCircle.setAttribute("stroke-dasharray", "283");
              progressCircle.setAttribute("stroke-dashoffset", 283 * (1 - remainingRatio));
              progressCircle.setAttribute("transform", "rotate(-90 50 50)");
              progressCircle.setAttribute("class", "focus-timer-plugin-progress-circle");
              svg.appendChild(progressCircle);
              circleContainer.appendChild(svg);
              this.timerElements = {};
              this.timerElements.circleEl = progressCircle;
            } else {
              this.timerElements = {};
            }
            const timeDisplay = circleContainer.createDiv("focus-timer-plugin-time-display");
            let timeText = "";
            if (isStopwatch) {
              timeText = formatTime(elapsed);
            } else if (isOvertime) {
              if (this.plugin.settings.autoContinue) {
                timeText = t("overtime") + " " + formatTime(overtimeSec);
              } else {
                timeText = "00:00";
              }
            } else {
              timeText = formatTime(remaining);
            }
            const timeEl = timeDisplay.createEl("div", {
              text: timeText,
              cls: "focus-timer-plugin-elapsed-time"
            });
            if (isOvertime) {
              const overtimeLabel = timeDisplay.createEl("div", {
                text: `${t("totalFocusTime")} ${formatTime(elapsed)}`,
                cls: "focus-timer-plugin-overtime-label"
              });
              this.timerElements.overtimeLabel = overtimeLabel;
            }
            this.timerElements.timeEl = timeEl;
            const btnContainer = timerSection.createDiv("focus-timer-plugin-btn-container");
            const allowEarly = this.plugin.settings.allowCompleteCountdownEarly !== false;
            const isCountdown = this.timerMode === "countdown";
            const showComplete = allowEarly || !isCountdown || isOvertime;
            const pauseBtn = btnContainer.createEl("button", {
              text: t(state.paused ? "resume" : "pause"),
              cls: "focus-timer-plugin-btn-secondary"
            });
            pauseBtn.onclick = () => this.plugin.setFocusPaused(!state.paused);
            if (showComplete) {
              const completeBtn = btnContainer.createEl("button", { text: t("complete"), cls: "focus-timer-plugin-btn-primary" });
              completeBtn.onclick = () => this.plugin.stopFocus("completed");
            }
            const abandonBtn = btnContainer.createEl("button", { text: t("abandon"), cls: "focus-timer-plugin-btn-danger" });
            abandonBtn.onclick = () => this.plugin.stopFocus("abandoned");
          } else {
            this.startTime = null;
            this.plannedSec = null;
            this.timerMode = this.plugin.settings.defaultMode || "countdown";
            const defaultMinutes = this.plugin.settings.defaultDurationMinutes || 25;
            this.defaultDuration = defaultMinutes * 60;
            const isStopwatch = this.timerMode === "stopwatch";
            this._isStopwatch = isStopwatch;
            if (!isStopwatch) {
              const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
              svg.setAttribute("class", "focus-timer-plugin-circle-svg");
              svg.setAttribute("viewBox", "0 0 100 100");
              const bgCircle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
              bgCircle.setAttribute("cx", "50");
              bgCircle.setAttribute("cy", "50");
              bgCircle.setAttribute("r", "45");
              bgCircle.setAttribute("fill", "none");
              bgCircle.setAttribute("stroke", "var(--background-modifier-border)");
              bgCircle.setAttribute("stroke-width", "8");
              svg.appendChild(bgCircle);
              circleContainer.appendChild(svg);
            }
            const timeDisplay = circleContainer.createDiv("focus-timer-plugin-time-display");
            if (isStopwatch) {
              const stopwatchLabel = timeDisplay.createEl("div", {
                text: "00:00",
                cls: "focus-timer-plugin-elapsed-time"
              });
              this.defaultTimeEl = stopwatchLabel;
            } else {
              const timeWrapper = timeDisplay.createDiv("focus-timer-plugin-time-wrapper");
              const defaultTimeEl = timeWrapper.createEl("div", {
                text: formatTime(this.defaultDuration),
                cls: "focus-timer-plugin-elapsed-time focus-timer-plugin-time-clickable"
              });
              defaultTimeEl.setAttribute("title", t("clickToInput"));
              this.defaultTimeEl = defaultTimeEl;
              const editorContainer = timeWrapper.createDiv("focus-timer-plugin-time-editor focus-timer-plugin-time-editor-hidden");
              const editBoxes = editorContainer.createDiv("focus-timer-plugin-time-edit-boxes");
              const hoursInput = editBoxes.createEl("input", { type: "text", cls: "focus-timer-plugin-time-box focus-timer-plugin-time-box-input" });
              hoursInput.maxLength = 2;
              hoursInput.setAttribute("inputmode", "numeric");
              hoursInput.setAttribute("placeholder", "00");
              editBoxes.appendText(" h ");
              const minutesInput = editBoxes.createEl("input", { type: "text", cls: "focus-timer-plugin-time-box focus-timer-plugin-time-box-input" });
              minutesInput.maxLength = 2;
              minutesInput.setAttribute("inputmode", "numeric");
              minutesInput.setAttribute("placeholder", "00");
              editBoxes.appendText(" m ");
              let timeDigits = "0000";
              const syncInputsFromDigits = () => {
                hoursInput.value = timeDigits.slice(0, 2);
                minutesInput.value = timeDigits.slice(2, 4);
              };
              const openEditor = () => {
                timeDigits = "0000";
                defaultTimeEl.classList.add("focus-timer-plugin-time-display-hidden");
                editorContainer.classList.remove("focus-timer-plugin-time-editor-hidden");
                syncInputsFromDigits();
                this.timeEditorOpen = true;
                this.editingTimeDigits = timeDigits;
                this._timeEditorClose = (apply) => {
                  if (apply) {
                    const hh = parseInt(timeDigits.slice(0, 2), 10) || 0;
                    const mm = parseInt(timeDigits.slice(2, 4), 10) || 0;
                    let totalMinutes = hh * 60 + mm;
                    totalMinutes = Math.max(1, Math.min(600, totalMinutes));
                    this.defaultDuration = totalMinutes * 60;
                    defaultTimeEl.textContent = formatTime(this.defaultDuration);
                  }
                  editorContainer.classList.add("focus-timer-plugin-time-editor-hidden");
                  defaultTimeEl.classList.remove("focus-timer-plugin-time-display-hidden");
                  this.timeEditorOpen = false;
                  if (this._timeEditorClickOutside) {
                    document.removeEventListener("click", this._timeEditorClickOutside);
                    this._timeEditorClickOutside = null;
                  }
                };
                const closeEditor = this._timeEditorClose;
                this._timeEditorClickOutside = (e) => {
                  if (!editorContainer.contains(e.target) && !defaultTimeEl.contains(e.target)) {
                    closeEditor(true);
                  }
                };
                document.addEventListener("click", this._timeEditorClickOutside);
                minutesInput.focus();
              };
              hoursInput.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  this._timeEditorClose(true);
                  return;
                }
                if (e.key === "Escape") {
                  e.preventDefault();
                  this._timeEditorClose(false);
                  return;
                }
                if (e.key >= "0" && e.key <= "9") {
                  e.preventDefault();
                  timeDigits = (timeDigits.slice(0, 2) + e.key).slice(-2) + timeDigits.slice(2, 4);
                  syncInputsFromDigits();
                  this.editingTimeDigits = timeDigits;
                  return;
                }
                if (e.key === "Backspace") {
                  e.preventDefault();
                  const hh = ("0" + timeDigits.slice(0, 2).slice(0, -1)).slice(-2);
                  timeDigits = hh + timeDigits.slice(2, 4);
                  syncInputsFromDigits();
                  this.editingTimeDigits = timeDigits;
                }
              });
              minutesInput.addEventListener("keydown", (e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  this._timeEditorClose(true);
                  return;
                }
                if (e.key === "Escape") {
                  e.preventDefault();
                  this._timeEditorClose(false);
                  return;
                }
                if (e.key >= "0" && e.key <= "9") {
                  e.preventDefault();
                  timeDigits = (timeDigits + e.key).slice(-4);
                  syncInputsFromDigits();
                  this.editingTimeDigits = timeDigits;
                  return;
                }
                if (e.key === "Backspace") {
                  e.preventDefault();
                  timeDigits = ("0" + timeDigits.slice(0, -1)).slice(-4);
                  syncInputsFromDigits();
                  this.editingTimeDigits = timeDigits;
                }
              });
              defaultTimeEl.addEventListener("click", openEditor);
            }
            const noteInputContainer = timerSection.createDiv("focus-timer-plugin-note-input-container");
            const noteInput = noteInputContainer.createEl("input", {
              type: "text",
              placeholder: t("focusItem"),
              cls: "focus-timer-plugin-note-input"
            });
            if (savedNoteValue) {
              noteInput.value = savedNoteValue;
            }
            this.noteInput = noteInput;
            const autocompleteList = noteInputContainer.createDiv("focus-timer-plugin-autocomplete-list focus-timer-plugin-autocomplete-list-hidden");
            let selectedIndex = -1;
            let filteredSuggestions = [];
            const getSuggestNotes = () => {
              const list = this.plugin.settings.suggestTasks || [];
              return Array.isArray(list) ? [...list] : [];
            };
            const updateAutocomplete = (query) => {
              if (!query || query.trim() === "") {
                autocompleteList.classList.add("focus-timer-plugin-autocomplete-list-hidden");
                selectedIndex = -1;
                return;
              }
              const list = getSuggestNotes();
              const lowerQuery = query.toLowerCase();
              filteredSuggestions = list.filter(
                (note) => note.toLowerCase().includes(lowerQuery) && note !== query
              );
              if (filteredSuggestions.length === 0) {
                autocompleteList.classList.add("focus-timer-plugin-autocomplete-list-hidden");
                selectedIndex = -1;
                return;
              }
              autocompleteList.empty();
              filteredSuggestions.slice(0, 5).forEach((suggestion, index) => {
                const item = autocompleteList.createDiv("focus-timer-plugin-autocomplete-item");
                item.textContent = suggestion;
                if (index === selectedIndex) {
                  item.classList.add("focus-timer-plugin-autocomplete-item-selected");
                }
                item.onclick = () => {
                  noteInput.value = suggestion;
                  this.plugin.moveSuggestToFront(suggestion);
                  autocompleteList.classList.add("focus-timer-plugin-autocomplete-list-hidden");
                  selectedIndex = -1;
                  noteInput.focus();
                };
              });
              autocompleteList.classList.remove("focus-timer-plugin-autocomplete-list-hidden");
            };
            noteInput.addEventListener("input", (e) => {
              const value = e.target.value;
              const limited = limitInputLength(value, FOCUS_NOTE_MAX_ASCII, FOCUS_NOTE_MAX_OTHER);
              if (value !== limited) {
                e.target.value = limited;
              }
              updateAutocomplete(e.target.value);
              selectedIndex = -1;
            });
            noteInput.addEventListener("keydown", (e) => {
              if (autocompleteList.classList.contains("focus-timer-plugin-autocomplete-list-hidden")) return;
              if (e.key === "ArrowDown") {
                e.preventDefault();
                selectedIndex = Math.min(selectedIndex + 1, filteredSuggestions.length - 1);
                updateAutocomplete(noteInput.value);
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                selectedIndex = Math.max(selectedIndex - 1, -1);
                updateAutocomplete(noteInput.value);
              } else if (e.key === "Enter" && selectedIndex >= 0 && selectedIndex < filteredSuggestions.length) {
                e.preventDefault();
                const chosen = filteredSuggestions[selectedIndex];
                noteInput.value = chosen;
                this.plugin.moveSuggestToFront(chosen);
                autocompleteList.classList.add("focus-timer-plugin-autocomplete-list-hidden");
                selectedIndex = -1;
              } else if (e.key === "Escape") {
                autocompleteList.classList.add("focus-timer-plugin-autocomplete-list-hidden");
                selectedIndex = -1;
              }
            });
            if (this._autocompleteClickOutsideHandler) {
              document.removeEventListener("click", this._autocompleteClickOutsideHandler);
              this._autocompleteClickOutsideHandler = null;
            }
            this._autocompleteClickOutsideHandler = (e) => {
              if (!noteInputContainer.contains(e.target)) {
                autocompleteList.classList.add("focus-timer-plugin-autocomplete-list-hidden");
                selectedIndex = -1;
              }
            };
            document.addEventListener("click", this._autocompleteClickOutsideHandler);
            const btnContainer = timerSection.createDiv("focus-timer-plugin-btn-container");
            const modeToggleBtn = btnContainer.createEl("button", {
              text: isStopwatch ? t("stopwatch") : t("countdown"),
              cls: "focus-timer-plugin-mode-toggle-btn"
            });
            modeToggleBtn.onclick = async () => {
              const newMode = isStopwatch ? "countdown" : "stopwatch";
              this.plugin.settings.defaultMode = newMode;
              await this.plugin.saveSettings();
              this.render();
            };
            const startBtn = btnContainer.createEl("button", { text: t("start"), cls: "focus-timer-plugin-btn-start" });
            startBtn.onclick = () => {
              let note = noteInput.value.trim() || "";
              const limitedNote = limitInputLength(note, FOCUS_NOTE_MAX_ASCII, FOCUS_NOTE_MAX_OTHER);
              if (note !== limitedNote) {
                note = limitedNote;
                noteInput.value = note;
              }
              if (isStopwatch) {
                this.plugin.startFocus(null, "stopwatch", note);
              } else {
                if (this.timeEditorOpen && this.editingTimeDigits) {
                  const hh = parseInt(this.editingTimeDigits.slice(0, 2), 10) || 0;
                  const mm = parseInt(this.editingTimeDigits.slice(2, 4), 10) || 0;
                  let totalMinutes = hh * 60 + mm;
                  totalMinutes = Math.max(1, Math.min(600, totalMinutes));
                  this.defaultDuration = totalMinutes * 60;
                  if (this._timeEditorClose) this._timeEditorClose(false);
                }
                this.plugin.startFocus(this.defaultDuration, "countdown", note);
              }
              noteInput.value = "";
            };
            if (!isStopwatch) {
              const addBtn = btnContainer.createEl("button", { text: "+", cls: "focus-timer-plugin-btn-control" });
              addBtn.onclick = () => {
                const stepSec = (this.plugin.settings.adjustStepMinutes || 5) * 60;
                this.defaultDuration = Math.min(this.defaultDuration + stepSec, 600 * 60);
                if (this.defaultTimeEl) this.defaultTimeEl.textContent = formatTime(this.defaultDuration);
              };
              const minusBtn = btnContainer.createEl("button", { text: "-", cls: "focus-timer-plugin-btn-control" });
              minusBtn.onclick = () => {
                const stepSec = (this.plugin.settings.adjustStepMinutes || 5) * 60;
                this.defaultDuration = Math.max(this.defaultDuration - stepSec, 1 * 60);
                if (this.defaultTimeEl) this.defaultTimeEl.textContent = formatTime(this.defaultDuration);
              };
            }
          }
          if (!isCompact) {
            const viewToggleContainer = container.createDiv("focus-timer-plugin-view-toggle-container");
            const statsToggleBtn = viewToggleContainer.createEl("button", {
              text: t("focusHistory"),
              cls: "focus-timer-plugin-view-toggle-btn"
            });
            const historyToggleBtn = viewToggleContainer.createEl("button", {
              text: t("recentFocus"),
              cls: "focus-timer-plugin-view-toggle-btn"
            });
            const chartBtn = viewToggleContainer.createEl("button", { text: t("chart"), cls: "focus-timer-plugin-chart-btn" });
            chartBtn.onclick = async () => {
              try {
                await this.showChart();
              } catch (error) {
                new Notice(`${t("openChartError")}: ${error.message}`, 5e3);
              }
            };
            const viewContainer = container.createDiv("focus-timer-plugin-view-container");
            const statsSection = viewContainer.createDiv("focus-timer-plugin-stats-section");
            if (this.currentView !== "stats") {
              statsSection.classList.add("focus-timer-plugin-section-hidden");
            }
            const statsHeader = statsSection.createDiv("focus-timer-plugin-stats-header");
            const statsGrid = statsSection.createDiv("focus-timer-plugin-stats-grid");
            if (isNarrow) {
              statsGrid.classList.add("focus-timer-plugin-stats-grid-narrow");
            } else {
              statsGrid.classList.remove("focus-timer-plugin-stats-grid-narrow");
            }
            this.createStatCard(
              statsGrid,
              t("todayFocus"),
              formatTimeChinese(stats.today),
              `${t("yesterday")} ${stats.yesterdayDiff >= 0 ? "+" : "-"}${formatTimeShort(Math.abs(stats.yesterdayDiff))}`,
              `${t("avg7Days")} ${formatTimeShort(stats.avg7Days)}`
            );
            this.createStatCard(
              statsGrid,
              t("todayCompleted"),
              `${stats.todayCompleted} ${t("tasks")}`,
              `${t("yesterday")} ${stats.yesterdayCompletedDiff >= 0 ? "+" : "-"}${Math.abs(stats.yesterdayCompletedDiff)}`,
              `${t("avg7Days")} ${stats.avg7DaysCompleted.toFixed(1)} ${t("tasks")}`
            );
            this.createStatCard(
              statsGrid,
              t("monthlyAvgFocus"),
              formatTimeChinese(stats.avgCurrentMonth),
              `${t("lastMonth")} ${stats.monthDiff >= 0 ? "+" : "-"}${formatTimeShort(Math.abs(stats.monthDiff))}`,
              `${t("monthlyAvg")} ${stats.avgCurrentMonthCompleted.toFixed(1)} ${t("tasks")}`
            );
            this.createStatCard(
              statsGrid,
              t("yearlyTotalFocus"),
              formatTimeChinese(stats.yearTotal),
              null,
              // 不显示对比数据
              `${t("yearlyTotalCompleted")} ${stats.yearCompleted} ${t("tasks")}`
            );
            const historySection = viewContainer.createDiv("focus-timer-plugin-history-section");
            if (this.currentView !== "history") {
              historySection.classList.add("focus-timer-plugin-section-hidden");
            }
            const historyContent = historySection.createDiv("focus-timer-plugin-history-content");
            this.createRecentHistory(historyContent, sessions);
            statsToggleBtn.onclick = () => {
              this.currentView = "stats";
              statsSection.classList.remove("focus-timer-plugin-section-hidden");
              historySection.classList.add("focus-timer-plugin-section-hidden");
              statsToggleBtn.classList.add("focus-timer-plugin-view-toggle-active");
              historyToggleBtn.classList.remove("focus-timer-plugin-view-toggle-active");
            };
            historyToggleBtn.onclick = () => {
              this.currentView = "history";
              statsSection.classList.add("focus-timer-plugin-section-hidden");
              historySection.classList.remove("focus-timer-plugin-section-hidden");
              historyToggleBtn.classList.add("focus-timer-plugin-view-toggle-active");
              statsToggleBtn.classList.remove("focus-timer-plugin-view-toggle-active");
            };
            if (this.currentView === "stats") {
              statsToggleBtn.classList.add("focus-timer-plugin-view-toggle-active");
            } else {
              historyToggleBtn.classList.add("focus-timer-plugin-view-toggle-active");
            }
          }
        } finally {
          releaseRender();
        }
      }
      createStatCard(container, title, mainValue, comparison, average) {
        const card = container.createDiv("focus-timer-plugin-stat-card");
        card.createEl("div", { text: title, cls: "focus-timer-plugin-stat-card-title" });
        const mainValueRow = card.createDiv("focus-timer-plugin-stat-main-row");
        const mainValueEl = mainValueRow.createDiv("focus-timer-plugin-stat-main-value");
        if (typeof mainValue === "object" && mainValue.number) {
          const numberSpan = mainValueEl.createEl("span", { text: mainValue.number, cls: "focus-timer-plugin-stat-number" });
          if (mainValue.unit) {
            mainValueEl.createEl("span", { text: mainValue.unit, cls: "focus-timer-plugin-stat-unit" });
          }
          if (mainValue.number2) {
            mainValueEl.createEl("span", { text: mainValue.number2, cls: "focus-timer-plugin-stat-number" });
          }
          if (mainValue.unit2) {
            mainValueEl.createEl("span", { text: mainValue.unit2, cls: "focus-timer-plugin-stat-unit" });
          }
        } else {
          const parts = String(mainValue).split(/(\d+)/);
          parts.forEach((part) => {
            if (part && !isNaN(part)) {
              mainValueEl.createEl("span", { text: part, cls: "focus-timer-plugin-stat-number" });
            } else if (part) {
              mainValueEl.createEl("span", { text: part, cls: "focus-timer-plugin-stat-unit" });
            }
          });
        }
        if (comparison) {
          const lang = getLanguage();
          let comparisonMatch;
          if (lang === "zh") {
            comparisonMatch = comparison.match(/(昨天|前一天|前天|上月)\s*([+-])([\d.]+.*)/);
          } else {
            comparisonMatch = comparison.match(/(Yesterday|Previous Day|Last Month)\s*([+-])([\d.]+.*)/);
          }
          if (comparisonMatch) {
            const label = comparisonMatch[1];
            const sign = comparisonMatch[2];
            const value = comparisonMatch[3];
            const isPositive = sign === "+";
            const comparisonEl = mainValueRow.createDiv({
              cls: `focus-timer-plugin-stat-comparison ${isPositive ? "focus-timer-plugin-comparison-positive" : "focus-timer-plugin-comparison-negative"}`
            });
            comparisonEl.createEl("div", { text: label, cls: "focus-timer-plugin-comparison-label" });
            comparisonEl.createEl("div", { text: `${sign}${value}`, cls: "focus-timer-plugin-comparison-value" });
          } else {
            const comparisonEl = mainValueRow.createDiv({ text: comparison, cls: "focus-timer-plugin-stat-comparison" });
          }
        }
        if (average) {
          const isYearlyTotal = average.includes(t("yearlyTotalCompleted")) || average.includes("\u5168\u5E74\u7D2F\u8BA1\u5B8C\u6210");
          const averageClasses = isYearlyTotal ? "focus-timer-plugin-stat-average focus-timer-plugin-stat-average-yearly" : "focus-timer-plugin-stat-average";
          const averageEl = card.createEl("div", { text: average, cls: averageClasses });
        }
      }
      createRecentHistory(container, sessions) {
        const sortedSessions = [...sessions].sort((a, b) => {
          return new Date(b.start).getTime() - new Date(a.start).getTime();
        }).slice(0, 10);
        const byDate = {};
        sortedSessions.forEach((s) => {
          const dateKey = getDateKey(new Date(s.start));
          if (!byDate[dateKey]) {
            byDate[dateKey] = [];
          }
          byDate[dateKey].push(s);
        });
        const today = /* @__PURE__ */ new Date();
        today.setHours(0, 0, 0, 0);
        const dates = Object.keys(byDate).sort().reverse().slice(0, 7);
        if (dates.length === 0) {
          const emptyEl = container.createDiv("focus-timer-plugin-history-empty");
          emptyEl.textContent = t("noRecentFocus");
          return;
        }
        dates.forEach((dateKey) => {
          const date = new Date(dateKey);
          const isToday = dateKey === getDateKey(/* @__PURE__ */ new Date());
          const dateLabel = isToday ? t("today") : getLanguage() === "zh" ? `${date.getMonth() + 1}\u6708${date.getDate()}\u65E5` : `${date.getMonth() + 1}/${date.getDate()}`;
          const dateGroup = container.createDiv("focus-timer-plugin-history-date-group");
          dateGroup.createEl("div", { text: dateLabel, cls: "focus-timer-plugin-history-date-label" });
          byDate[dateKey].forEach((session) => {
            const item = dateGroup.createDiv("focus-timer-plugin-history-item");
            const time = new Date(session.end || session.start);
            const timeStr = `${String(time.getHours()).padStart(2, "0")}:${String(time.getMinutes()).padStart(2, "0")}`;
            const noteText = session.note && session.note.trim() ? session.note.trim() : t("oneTask");
            let entryText = "";
            if (session.status === "completed") {
              const lang = getLanguage();
              entryText = lang === "zh" ? `${timeStr} ${t("completed")} ${noteText}\uFF0C${formatTimeShort(session.actualSec)}` : `${timeStr} ${t("completed")} ${noteText}, ${formatTimeShort(session.actualSec)}`;
            } else {
              entryText = `${timeStr} ${t("abandoned")} ${noteText}`;
            }
            item.createEl("div", {
              text: entryText,
              cls: `focus-timer-plugin-history-entry ${session.status === "completed" ? "focus-timer-plugin-status-completed" : "focus-timer-plugin-status-abandoned"}`
            });
            const deleteBtn = item.createEl("button", { cls: "focus-timer-plugin-delete-session" });
            deleteBtn.setAttribute("aria-label", t("deleteSession"));
            deleteBtn.setAttribute("title", t("deleteSession"));
            setIcon(deleteBtn, "trash-2");
            deleteBtn.onclick = () => new ConfirmModal(
              this.plugin.app,
              t("deleteSession"),
              t("deleteSessionConfirm").replace("{task}", noteText),
              async () => {
                try {
                  await deleteSession(this.plugin.app, session.id);
                  new Notice(t("deleteSessionSuccess"));
                } catch (error) {
                  console.error("Focus session delete failed", error);
                  new Notice(t("deleteFailed"));
                }
              }
            ).open();
          });
        });
      }
      async showChart() {
        try {
          const chartModal = document.createElement("div");
          chartModal.className = "focus-timer-plugin-chart-modal";
          const chartContent = document.createElement("div");
          chartContent.className = "focus-timer-plugin-chart-content";
          const chartLifecycle = this.addChild(new Component());
          chartLifecycle.register(() => chartModal.remove());
          const closeChart = () => this.removeChild(chartLifecycle);
          const closeBtn = document.createElement("button");
          closeBtn.textContent = t("close");
          closeBtn.className = "focus-timer-plugin-chart-close-btn";
          closeBtn.onclick = closeChart;
          const title = document.createElement("h3");
          title.textContent = t("focusTrendChart");
          title.className = "focus-timer-plugin-chart-modal-title";
          chartContent.appendChild(closeBtn);
          chartContent.appendChild(title);
          const controls = document.createElement("div");
          controls.className = "focus-timer-plugin-chart-modal-controls";
          const makeCheckbox = (labelText, checked) => {
            const label = document.createElement("label");
            label.className = "focus-timer-plugin-chart-modal-checkbox-label";
            const cb = document.createElement("input");
            cb.type = "checkbox";
            cb.checked = checked;
            label.appendChild(cb);
            label.appendChild(document.createTextNode(labelText));
            return { label, cb };
          };
          const { label: showTimeLabel, cb: showTimeCb } = makeCheckbox(t("showFocusTimeChart"), true);
          const { label: showCountLabel, cb: showCountCb } = makeCheckbox(t("showTaskCountChart"), true);
          controls.appendChild(showTimeLabel);
          controls.appendChild(showCountLabel);
          chartContent.appendChild(controls);
          chartModal.onclick = (e) => {
            if (e.target === chartModal) {
              closeChart();
            }
          };
          chartContent.onclick = (e) => {
            e.stopPropagation();
          };
          const sessions = await readSessions(this.plugin.app);
          const rangeKeys = ["7\u5929", "14\u5929", "30\u5929", "\u672C\u6708", "\u4ECA\u5E74"];
          const chartRangeLabels = [t("days7"), t("days14"), t("days30"), t("thisMonth"), t("thisYear")];
          const charts = [];
          const redrawAll = () => {
            const opts = { showTime: showTimeCb.checked, showCount: showCountCb.checked };
            charts.forEach(({ container, data }) => {
              this.createLineChart(container, data, opts);
            });
          };
          chartLifecycle.registerEvent(this.plugin.app.workspace.on("focus-timer:sessions-changed", async () => {
            try {
              const latest = await readSessions(this.plugin.app);
              if (!chartModal.isConnected) return;
              charts.forEach((chart) => {
                chart.data = calculateChartData(latest, chart.rangeKey);
              });
              redrawAll();
            } catch (error) {
              console.error("Focus chart refresh failed", error);
            }
          }));
          showTimeCb.addEventListener("change", redrawAll);
          showCountCb.addEventListener("change", redrawAll);
          rangeKeys.forEach((rangeKey, index) => {
            const rangeLabel = chartRangeLabels[index];
            try {
              const chartSection = document.createElement("div");
              chartSection.className = "focus-timer-plugin-chart-section";
              const chartTitle = document.createElement("h4");
              chartTitle.textContent = `${t("focusTrend")} (${rangeLabel})`;
              chartTitle.className = "focus-timer-plugin-chart-section-title";
              const chartContainer = document.createElement("div");
              chartContainer.className = "focus-timer-plugin-chart-container";
              const downloadBtn = document.createElement("button");
              downloadBtn.textContent = t("download");
              downloadBtn.className = "focus-timer-plugin-chart-download-btn focus-timer-plugin-chart-download-btn-positioned";
              downloadBtn.onclick = () => {
                const canvas = chartContainer.querySelector("canvas");
                if (canvas) {
                  const link = document.createElement("a");
                  const lang = getLanguage();
                  link.download = lang === "zh" ? `${t("focusTrend")}-${rangeLabel}-${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}.png` : `FocusTrend-${rangeLabel}-${(/* @__PURE__ */ new Date()).toISOString().split("T")[0]}.png`;
                  link.href = canvas.toDataURL("image/png");
                  link.click();
                }
              };
              chartSection.appendChild(chartTitle);
              chartSection.appendChild(chartContainer);
              chartContainer.appendChild(downloadBtn);
              let chartData;
              try {
                chartData = calculateChartData(sessions, rangeKey);
              } catch (calcError) {
                throw calcError;
              }
              if (chartData && Array.isArray(chartData) && chartData.length > 0) {
                try {
                  charts.push({ container: chartContainer, data: chartData, rangeKey });
                  this.createLineChart(chartContainer, chartData, { showTime: showTimeCb.checked, showCount: showCountCb.checked });
                } catch (drawError) {
                  const errorMsg = document.createElement("div");
                  errorMsg.textContent = `${t("chartError")}: ${drawError.message}`;
                  errorMsg.className = "focus-timer-plugin-chart-error-message";
                  chartContainer.appendChild(errorMsg);
                }
              } else {
                const emptyMsg = document.createElement("div");
                emptyMsg.textContent = t("noData");
                emptyMsg.className = "focus-timer-plugin-chart-empty-message";
                chartContainer.appendChild(emptyMsg);
              }
              chartContent.appendChild(chartSection);
            } catch (error) {
              const errorSection = document.createElement("div");
              errorSection.className = "focus-timer-plugin-chart-section";
              const errorMsg = document.createElement("div");
              const lang = getLanguage();
              errorMsg.textContent = lang === "zh" ? `\u521B\u5EFA\u56FE\u8868\uFF08${rangeLabel}\uFF09\u65F6\u51FA\u9519: ${error.message}` : `Error creating chart (${rangeLabel}): ${error.message}`;
              errorMsg.className = "focus-timer-plugin-chart-error-message";
              errorSection.appendChild(errorMsg);
              chartContent.appendChild(errorSection);
            }
          });
          chartModal.appendChild(chartContent);
          document.body.appendChild(chartModal);
        } catch (error) {
          new Notice(`${t("openChartError")}: ${error.message}`, 5e3);
        }
      }
      createLineChart(container, data, opts = { showTime: true, showCount: true }) {
        createLineChart(container, data, { ...opts, interactive: true });
      }
    };
    module2.exports = { FocusTimerView };
  }
});

// src/settings-tab.js
var require_settings_tab = __commonJS({
  "src/settings-tab.js"(exports2, module2) {
    var obsidian = require("obsidian");
    var { PluginSettingTab, Setting, Notice } = obsidian;
    var {
      MAX_SUGGEST_TASKS,
      FOCUS_NOTE_MAX_ASCII,
      FOCUS_NOTE_MAX_OTHER,
      QUICK_TIMER_MAX_ASCII,
      QUICK_TIMER_MAX_OTHER
    } = require_constants();
    var { t, getLanguage } = require_i18n();
    var { readSettings, writeSettings, writeSessions, readSessions } = require_data();
    var { ConfirmModal } = require_modal();
    var { limitInputLength } = require_utils();
    var FocusTimerSettingTab = class extends PluginSettingTab {
      plugin;
      constructor(app, plugin) {
        super(app, plugin);
        this.plugin = plugin;
      }
      display() {
        const { containerEl } = this;
        containerEl.empty();
        new Setting(containerEl).setName(t("timerSettings")).setHeading();
        new Setting(containerEl).setName(t("autoContinueAfterCountdown")).setDesc(t("autoContinueDesc")).addToggle((toggle) => {
          toggle.setValue(this.plugin.settings.autoContinue).onChange(async (value) => {
            this.plugin.settings.autoContinue = value;
            await this.plugin.saveSettings();
          });
        });
        new Setting(containerEl).setName(t("allowCompleteCountdownEarly")).setDesc(t("allowCompleteCountdownEarlyDesc")).addToggle((toggle) => {
          toggle.setValue(this.plugin.settings.allowCompleteCountdownEarly ?? false).onChange(async (value) => {
            this.plugin.settings.allowCompleteCountdownEarly = value;
            await this.plugin.saveSettings();
            this.plugin.updateView();
          });
        });
        new Setting(containerEl).setName(t("keyboardShortcuts")).setDesc(t("keyboardShortcutsDesc")).addToggle((toggle) => {
          toggle.setValue(this.plugin.settings.keyboardShortcuts ?? false).onChange(async (value) => {
            this.plugin.settings.keyboardShortcuts = value;
            await this.plugin.saveSettings();
          });
        });
        new Setting(containerEl).setName(t("statusBarShowFocus")).setDesc(t("statusBarShowFocusDesc")).addToggle((toggle) => {
          toggle.setValue(this.plugin.settings.statusBarShowFocus !== false).onChange(async (value) => {
            this.plugin.settings.statusBarShowFocus = value;
            await this.plugin.saveSettings();
            if (value) {
              if (!this.plugin.statusBarEl) {
                this.plugin.statusBarEl = this.plugin.addStatusBarItem();
                this.plugin.statusBarEl.setText(getLanguage() === "zh" ? "\u4E13\u6CE8\u8BA1\u65F6\u5668" : "Focus Timer");
                this.plugin.statusBarEl.addClass("focus-timer-plugin-timer-statusbar");
                this.plugin.statusBarEl.onClickEvent(() => this.plugin.openView());
              }
              await this.plugin.updateStatusBarDisplay();
            } else if (this.plugin.statusBarEl) {
              this.plugin.statusBarEl.remove();
              this.plugin.statusBarEl = null;
            }
          });
        });
        new Setting(containerEl).setName(t("defaultMode")).setDesc(t("defaultModeDesc")).addDropdown((dropdown) => {
          dropdown.addOption("countdown", t("countdown")).addOption("stopwatch", t("stopwatch")).setValue(this.plugin.settings.defaultMode).onChange(async (value) => {
            this.plugin.settings.defaultMode = value;
            await this.plugin.saveSettings();
            this.plugin.updateView();
          });
        });
        new Setting(containerEl).setName(t("defaultDurationMinutes")).setDesc(t("defaultDurationMinutesDesc")).addText((text) => {
          const currentValue = this.plugin.settings.defaultDurationMinutes || 25;
          text.setPlaceholder("25").setValue(currentValue ? String(currentValue) : "");
          text.inputEl.type = "number";
          text.inputEl.min = "1";
          text.inputEl.max = "600";
          text.inputEl.step = "1";
          text.inputEl.addEventListener("input", (e) => {
            const value = e.target.value;
            if (value.includes(".")) {
              const intValue = Math.floor(parseFloat(value));
              e.target.value = intValue > 0 ? String(intValue) : "";
            }
            const numValue = parseInt(e.target.value, 10);
            if (!isNaN(numValue) && numValue > 600) {
              e.target.value = "600";
            }
          });
          text.onChange(async (value) => {
            if (value === "" || value === null || value === void 0) {
              this.plugin.settings.defaultDurationMinutes = 25;
              text.setValue("");
            } else {
              const numValue = parseInt(value, 10);
              if (!isNaN(numValue) && numValue > 0 && Number.isInteger(numValue)) {
                this.plugin.settings.defaultDurationMinutes = Math.min(numValue, 600);
                if (numValue > 600) {
                  text.setValue("600");
                }
              } else {
                this.plugin.settings.defaultDurationMinutes = 25;
                text.setValue("");
              }
            }
            await this.plugin.saveSettings();
            this.plugin.timerManager.clear("setting-view-debounce");
            this.plugin.timerManager.scheduleTimeout("setting-view-debounce", 500, () => {
              this.plugin.updateView();
            });
          });
        });
        new Setting(containerEl).setName(t("adjustStepMinutes")).setDesc(t("adjustStepMinutesDesc")).addText((text) => {
          const currentValue = this.plugin.settings.adjustStepMinutes || 5;
          text.setPlaceholder("5").setValue(currentValue ? String(currentValue) : "");
          text.inputEl.type = "number";
          text.inputEl.min = "1";
          text.inputEl.max = "60";
          text.inputEl.step = "1";
          text.inputEl.addEventListener("input", (e) => {
            const value = e.target.value;
            if (value.includes(".")) {
              const intValue = Math.floor(parseFloat(value));
              e.target.value = intValue > 0 ? String(intValue) : "";
            }
            const numValue = parseInt(e.target.value, 10);
            if (!isNaN(numValue) && numValue > 60) {
              e.target.value = "60";
            } else if (!isNaN(numValue) && numValue < 1) {
              e.target.value = "1";
            }
          });
          text.onChange(async (value) => {
            if (value === "" || value === null || value === void 0) {
              this.plugin.settings.adjustStepMinutes = 5;
              text.setValue("");
            } else {
              const numValue = parseInt(value, 10);
              if (!isNaN(numValue) && numValue >= 1 && numValue <= 60 && Number.isInteger(numValue)) {
                this.plugin.settings.adjustStepMinutes = numValue;
              } else {
                this.plugin.settings.adjustStepMinutes = 5;
                text.setValue("");
              }
            }
            await this.plugin.saveSettings();
          });
        });
        new Setting(containerEl).setName(t("autoRest")).setDesc(t("autoRestDesc")).addToggle((toggle) => {
          toggle.setValue(this.plugin.settings.autoRest || false).onChange(async (value) => {
            this.plugin.settings.autoRest = value;
            await this.plugin.saveSettings();
          });
        });
        new Setting(containerEl).setName(t("defaultRestMinutes")).setDesc(t("defaultRestMinutesDesc")).addText((text) => {
          const currentValue = this.plugin.settings.defaultRestMinutes || 5;
          text.setPlaceholder("5").setValue(currentValue ? String(currentValue) : "");
          text.inputEl.type = "number";
          text.inputEl.min = "1";
          text.inputEl.max = "600";
          text.inputEl.step = "1";
          text.inputEl.addEventListener("input", (e) => {
            const value = e.target.value;
            if (value.includes(".")) {
              const intValue = Math.floor(parseFloat(value));
              e.target.value = intValue > 0 ? String(intValue) : "";
            }
            const numValue = parseInt(e.target.value, 10);
            if (!isNaN(numValue) && numValue > 600) {
              e.target.value = "600";
            }
          });
          text.onChange(async (value) => {
            if (value === "" || value === null || value === void 0) {
              this.plugin.settings.defaultRestMinutes = 5;
              text.setValue("");
            } else {
              const numValue = parseInt(value, 10);
              if (!isNaN(numValue) && numValue > 0 && Number.isInteger(numValue)) {
                this.plugin.settings.defaultRestMinutes = Math.min(numValue, 600);
                if (numValue > 600) {
                  text.setValue("600");
                }
              } else {
                this.plugin.settings.defaultRestMinutes = 5;
                text.setValue("");
              }
            }
            await this.plugin.saveSettings();
          });
        });
        new Setting(containerEl).setName(t("quickTimer")).setHeading();
        new Setting(containerEl).setName(t("quickTimer1")).setDesc(t("quickTimerDesc")).addText((text) => {
          var _a;
          text.setPlaceholder(t("timerName")).setValue(((_a = this.plugin.settings.quickTimer1) == null ? void 0 : _a.name) || "");
          text.inputEl.addEventListener("input", (e) => {
            const value = e.target.value;
            const limited = limitInputLength(value, QUICK_TIMER_MAX_ASCII, QUICK_TIMER_MAX_OTHER);
            if (value !== limited) {
              e.target.value = limited;
            }
          });
          text.onChange(async (value) => {
            if (!this.plugin.settings.quickTimer1) {
              this.plugin.settings.quickTimer1 = { name: "", minutes: 25 };
            }
            const limitedValue = limitInputLength(value || "", QUICK_TIMER_MAX_ASCII, QUICK_TIMER_MAX_OTHER);
            this.plugin.settings.quickTimer1.name = limitedValue;
            if (value !== limitedValue) {
              text.setValue(limitedValue);
            }
            await this.plugin.saveSettings();
          });
        }).addText((text) => {
          var _a;
          const currentMinutes = ((_a = this.plugin.settings.quickTimer1) == null ? void 0 : _a.minutes) || 25;
          text.setPlaceholder("25").setValue(currentMinutes ? String(currentMinutes) : "");
          text.inputEl.type = "number";
          text.inputEl.min = "1";
          text.inputEl.max = "600";
          text.inputEl.step = "1";
          text.onChange(async (value) => {
            if (!this.plugin.settings.quickTimer1) {
              this.plugin.settings.quickTimer1 = { name: "", minutes: 25 };
            }
            if (value === "" || value === null || value === void 0) {
              this.plugin.settings.quickTimer1.minutes = 25;
              text.setValue("");
            } else {
              const numValue = parseInt(value, 10);
              if (!isNaN(numValue) && numValue > 0 && Number.isInteger(numValue)) {
                this.plugin.settings.quickTimer1.minutes = Math.min(numValue, 600);
                if (numValue > 600) {
                  text.setValue("600");
                }
              } else {
                this.plugin.settings.quickTimer1.minutes = 25;
                text.setValue("");
              }
            }
            await this.plugin.saveSettings();
          });
        });
        new Setting(containerEl).setName(t("quickTimer2")).setDesc(t("quickTimerDesc2")).addText((text) => {
          var _a;
          text.setPlaceholder(t("timerName")).setValue(((_a = this.plugin.settings.quickTimer2) == null ? void 0 : _a.name) || "");
          text.inputEl.addEventListener("input", (e) => {
            const value = e.target.value;
            const limited = limitInputLength(value, QUICK_TIMER_MAX_ASCII, QUICK_TIMER_MAX_OTHER);
            if (value !== limited) {
              e.target.value = limited;
            }
          });
          text.onChange(async (value) => {
            if (!this.plugin.settings.quickTimer2) {
              this.plugin.settings.quickTimer2 = { name: "", minutes: 25 };
            }
            const limitedValue = limitInputLength(value || "", QUICK_TIMER_MAX_ASCII, QUICK_TIMER_MAX_OTHER);
            this.plugin.settings.quickTimer2.name = limitedValue;
            if (value !== limitedValue) {
              text.setValue(limitedValue);
            }
            await this.plugin.saveSettings();
          });
        }).addText((text) => {
          var _a;
          const currentMinutes = ((_a = this.plugin.settings.quickTimer2) == null ? void 0 : _a.minutes) || 25;
          text.setPlaceholder("25").setValue(currentMinutes ? String(currentMinutes) : "");
          text.inputEl.type = "number";
          text.inputEl.min = "1";
          text.inputEl.max = "600";
          text.inputEl.step = "1";
          text.onChange(async (value) => {
            if (!this.plugin.settings.quickTimer2) {
              this.plugin.settings.quickTimer2 = { name: "", minutes: 25 };
            }
            if (value === "" || value === null || value === void 0) {
              this.plugin.settings.quickTimer2.minutes = 25;
              text.setValue("");
            } else {
              const numValue = parseInt(value, 10);
              if (!isNaN(numValue) && numValue > 0 && Number.isInteger(numValue)) {
                this.plugin.settings.quickTimer2.minutes = Math.min(numValue, 600);
                if (numValue > 600) {
                  text.setValue("600");
                }
              } else {
                this.plugin.settings.quickTimer2.minutes = 25;
                text.setValue("");
              }
            }
            await this.plugin.saveSettings();
          });
        });
        new Setting(containerEl).setName(t("quickTimer3")).setDesc(t("quickTimerDesc3")).addText((text) => {
          var _a;
          text.setPlaceholder(t("timerName")).setValue(((_a = this.plugin.settings.quickTimer3) == null ? void 0 : _a.name) || "");
          text.inputEl.addEventListener("input", (e) => {
            const value = e.target.value;
            const limited = limitInputLength(value, QUICK_TIMER_MAX_ASCII, QUICK_TIMER_MAX_OTHER);
            if (value !== limited) {
              e.target.value = limited;
            }
          });
          text.onChange(async (value) => {
            if (!this.plugin.settings.quickTimer3) {
              this.plugin.settings.quickTimer3 = { name: "", minutes: 25 };
            }
            const limitedValue = limitInputLength(value || "", QUICK_TIMER_MAX_ASCII, QUICK_TIMER_MAX_OTHER);
            this.plugin.settings.quickTimer3.name = limitedValue;
            if (value !== limitedValue) {
              text.setValue(limitedValue);
            }
            await this.plugin.saveSettings();
          });
        }).addText((text) => {
          var _a;
          const currentMinutes = ((_a = this.plugin.settings.quickTimer3) == null ? void 0 : _a.minutes) || 25;
          text.setPlaceholder("25").setValue(currentMinutes ? String(currentMinutes) : "");
          text.inputEl.type = "number";
          text.inputEl.min = "1";
          text.inputEl.max = "600";
          text.inputEl.step = "1";
          text.onChange(async (value) => {
            if (!this.plugin.settings.quickTimer3) {
              this.plugin.settings.quickTimer3 = { name: "", minutes: 25 };
            }
            if (value === "" || value === null || value === void 0) {
              this.plugin.settings.quickTimer3.minutes = 25;
              text.setValue("");
            } else {
              const numValue = parseInt(value, 10);
              if (!isNaN(numValue) && numValue > 0 && Number.isInteger(numValue)) {
                this.plugin.settings.quickTimer3.minutes = Math.min(numValue, 600);
                if (numValue > 600) {
                  text.setValue("600");
                }
              } else {
                this.plugin.settings.quickTimer3.minutes = 25;
                text.setValue("");
              }
            }
            await this.plugin.saveSettings();
          });
        });
        new Setting(containerEl).setName(t("codeBlockChartSettings")).setHeading();
        new Setting(containerEl).setName(t("showFocusTime")).setDesc(t("showFocusTimeDesc")).addToggle((toggle) => {
          toggle.setValue(this.plugin.settings.codeBlockChartShowTime ?? true).onChange(async (value) => {
            this.plugin.settings.codeBlockChartShowTime = value;
            await this.plugin.saveSettings();
          });
        });
        new Setting(containerEl).setName(t("showTaskCount")).setDesc(t("showTaskCountDesc")).addToggle((toggle) => {
          toggle.setValue(this.plugin.settings.codeBlockChartShowCount ?? true).onChange(async (value) => {
            this.plugin.settings.codeBlockChartShowCount = value;
            await this.plugin.saveSettings();
          });
        });
        new Setting(containerEl).setName(t("defaultChartRange")).setDesc(t("defaultChartRangeDesc")).addDropdown((dropdown) => {
          dropdown.addOption("7\u5929", t("days7")).addOption("14\u5929", t("days14")).addOption("30\u5929", t("days30")).addOption("\u672C\u6708", t("thisMonth")).addOption("\u4ECA\u5E74", t("thisYear")).setValue(this.plugin.settings.defaultChartRange || "14\u5929").onChange(async (value) => {
            this.plugin.settings.defaultChartRange = value;
            await this.plugin.saveSettings();
          });
        });
        new Setting(containerEl).setName(t("other")).setHeading();
        new Setting(containerEl).setName(t("suggestTasks")).setDesc(t("suggestTasksDesc")).addTextArea((text) => {
          const list = this.plugin.settings.suggestTasks || [];
          text.setPlaceholder(t("suggestTasksPlaceholder")).setValue(Array.isArray(list) ? list.join("\n") : "");
          text.inputEl.rows = 6;
          text.inputEl.classList.add("focus-timer-plugin-settings-textarea");
          text.inputEl.addEventListener("input", (e) => {
            const ta = e.target;
            let v = ta.value;
            let lines = v.split(/\r?\n/);
            if (lines.length > MAX_SUGGEST_TASKS) {
              lines = lines.slice(0, MAX_SUGGEST_TASKS);
              v = lines.join("\n");
              ta.value = v;
            }
            const limited = lines.map(
              (line) => limitInputLength(line, FOCUS_NOTE_MAX_ASCII, FOCUS_NOTE_MAX_OTHER)
            );
            const newV = limited.join("\n");
            if (newV !== v) {
              ta.value = newV;
            }
          });
          text.onChange(async (value) => {
            const arr = (value || "").split(/\r?\n/).map((s) => limitInputLength(s.trim(), FOCUS_NOTE_MAX_ASCII, FOCUS_NOTE_MAX_OTHER)).filter(Boolean).slice(0, MAX_SUGGEST_TASKS);
            this.plugin.settings.suggestTasks = arr;
            await this.plugin.saveSettings();
          });
        });
        new Setting(containerEl).setName(t("exportData")).setDesc(t("exportDataDesc")).addButton((button) => {
          button.setButtonText(t("exportCSV")).setCta().onClick(async () => {
            try {
              await this.exportDataToCSV();
              new Notice(t("exportSuccess"));
            } catch (error) {
              new Notice(`${t("exportFailed")}: ${error.message}`, 5e3);
            }
          });
        });
        new Setting(containerEl).setName(t("deleteAllHistory")).setDesc(t("deleteAllHistoryDesc")).addButton((button) => {
          button.setButtonText(t("deleteAllHistory")).setWarning().onClick(() => {
            const modal = new ConfirmModal(
              this.app,
              t("deleteAllHistory"),
              t("deleteAllHistoryConfirm"),
              async () => {
                try {
                  await writeSessions(this.plugin.app, []);
                  new Notice(t("deleteAllHistorySuccess"));
                } catch (error) {
                  new Notice(`${t("deleteFailed")}: ${error.message}`, 5e3);
                }
              }
            );
            modal.open();
          });
        });
      }
      // 导出数据为CSV
      async exportDataToCSV() {
        const sessions = await readSessions(this.plugin.app);
        if (sessions.length === 0) {
          new Notice(t("noDataToExport"), 3e3);
          return;
        }
        const headers = t("csvHeaders");
        const csvRows = [headers.join(",")];
        sessions.forEach((session) => {
          const plannedMinutes = session.plannedSec ? Math.round(session.plannedSec / 60) : "";
          const actualMinutes = session.actualSec ? Math.round(session.actualSec / 60) : "";
          const statusText = session.status === "completed" ? t("completedStatus") : t("abandonedStatus");
          const escapeCSV = (field) => {
            if (field === null || field === void 0) return "";
            const str = String(field);
            if (str.includes(",") || str.includes('"') || str.includes("\n")) {
              return `"${str.replace(/"/g, '""')}"`;
            }
            return str;
          };
          const row = [
            escapeCSV(session.id),
            escapeCSV(session.start),
            escapeCSV(session.end || ""),
            escapeCSV(session.plannedSec || ""),
            escapeCSV(plannedMinutes),
            escapeCSV(session.actualSec || ""),
            escapeCSV(actualMinutes),
            escapeCSV(statusText),
            escapeCSV(session.note || ""),
            escapeCSV(session.createdAt)
          ];
          csvRows.push(row.join(","));
        });
        const csvContent = csvRows.join("\n");
        const BOM = "\uFEFF";
        const csvWithBOM = BOM + csvContent;
        const blob = new Blob([csvWithBOM], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        const now = /* @__PURE__ */ new Date();
        const dateStr = now.toISOString().split("T")[0];
        link.download = `${t("csvFilename")}-${dateStr}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      }
    };
    module2.exports = { FocusTimerSettingTab };
  }
});

// src/plugin.js
var require_plugin = __commonJS({
  "src/plugin.js"(exports2, module2) {
    var obsidian = require("obsidian");
    var { Plugin, Notice, Component } = obsidian;
    var FocusBlockDailyRefresh = class extends Component {
      constructor(plugin, timerId) {
        super();
        this.plugin = plugin;
        this.timerId = timerId;
      }
      onunload() {
        this.plugin.timerManager.clear(this.timerId);
      }
    };
    var FocusBlockSessionRefresh = class extends Component {
      constructor(app, refresh) {
        super();
        this.app = app;
        this.refresh = refresh;
      }
      onload() {
        this.registerEvent(this.app.workspace.on("focus-timer:sessions-changed", () => {
          this.refresh().catch((error) => console.error("Focus block refresh failed", error));
        }));
      }
    };
    var { TimerManager, FileLock } = require_core();
    var {
      VIEW_TYPE,
      MAX_SUGGEST_TASKS,
      FOCUS_NOTE_MAX_ASCII,
      FOCUS_NOTE_MAX_OTHER,
      QUICK_TIMER_MAX_ASCII,
      QUICK_TIMER_MAX_OTHER,
      nowISO
    } = require_constants();
    var { getLanguage, resetLanguageCache, t } = require_i18n();
    var { ensureDataFileExists, readState, readSessions, writeState, finishFocusSession, readSettings, writeSettings } = require_data();
    var { formatTime, getDateKey, formatTimeChinese, formatTimeShort } = require_format();
    var { defaultChartRangeToShortKey, chartRangeToLabelAndCalculation, calculateChartData, createLineChart, CHART_RANGE_CONFIG } = require_chart();
    var { calculateStats } = require_stats();
    var { focusElapsedMs, pauseFocusState, resumeFocusState } = require_timer_state();
    var { FocusTimerView } = require_view();
    var { FocusTimerSettingTab } = require_settings_tab();
    var { limitInputLength } = require_utils();
    module2.exports = class FocusTimerPlugin extends Plugin {
      focusActionLock = new FileLock();
      focusState = {};
      statusBarEl = null;
      timerManager = new TimerManager();
      statusBarStartTime = null;
      // 本地记录的开始时间
      statusBarPlannedSec = null;
      // 计划时长
      statusBarMode = null;
      // "focus" | "rest" | null
      _timerActive = false;
      _timerResting = false;
      _tickActive = false;
      _tickRunning = false;
      _autoStopInFlight = false;
      _tickTimerId = "focus-tick";
      settings = {
        autoContinue: false,
        // 倒计时结束后是否自动继续计时
        defaultMode: "countdown",
        // 默认模式：countdown（倒计时）或 stopwatch（正计时）
        adjustStepMinutes: 5,
        // 加/减按钮每次增减的分钟数（1-60）
        defaultChartRange: "14\u5929",
        // 默认图表显示范围：7天/14天/30天/本月/今年
        defaultDurationMinutes: 25,
        // 默认倒计时时间（分钟），不填写时默认25分钟
        quickTimer1: { name: "", minutes: 25 },
        // 快捷timer 1
        quickTimer2: { name: "", minutes: 25 },
        // 快捷timer 2
        quickTimer3: { name: "", minutes: 25 },
        // 快捷timer 3
        autoRest: false,
        // 是否在计时结束后自动进入休息
        defaultRestMinutes: 5,
        // 默认休息时间（分钟）
        keyboardShortcuts: false,
        // 聚焦面板时：Enter 开始，上/下 加减时间
        statusBarShowFocus: true,
        // 状态栏是否显示专注/休息计时
        allowCompleteCountdownEarly: false,
        // 倒计时进行时是否允许提前完成（关则只显示放弃、命令完成不可用）
        suggestTasks: [],
        // 联想任务列表（专注事项输入时联想；新任务开始后自动加入）
        codeBlockChartShowTime: true,
        // focus 代码块图表默认：显示专注时间
        codeBlockChartShowCount: true
        // focus 代码块图表默认：显示任务数量
      };
      async onload() {
        await ensureDataFileExists(this.app);
        this.timerManager.scheduleTimeout("init-language", 100, () => {
          resetLanguageCache();
          getLanguage();
        });
        await this.loadSettings();
        await this.syncLocalTimerState();
        this.addSettingTab(new FocusTimerSettingTab(this.app, this));
        this._keydownHandler = (e) => {
          if (!this.settings.keyboardShortcuts) return;
          const leaf = this.app.workspace.getActiveViewOfType(FocusTimerView);
          if (!leaf) return;
          const el = document.activeElement;
          if (el && (el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.tagName === "SELECT" || el.isContentEditable)) return;
          const view = leaf;
          if (e.key === "Enter") {
            view.handleKeyboardEnter();
            e.preventDefault();
          } else if (e.key === "ArrowUp") {
            view.handleKeyboardArrowUp();
            e.preventDefault();
          } else if (e.key === "ArrowDown") {
            view.handleKeyboardArrowDown();
            e.preventDefault();
          }
        };
        document.addEventListener("keydown", this._keydownHandler);
        this.registerMarkdownCodeBlockProcessor("focus", async (source, el, ctx) => {
          let targetDate = null;
          let isToday = false;
          let showRecord = true;
          let showItems = true;
          let height = null;
          let chartRange = null;
          let chartMetric = null;
          if (source && source.trim()) {
            const todayMatch = source.match(/date\s*:\s*today/i);
            const yesterdayMatch = source.match(/date\s*:\s*yesterday/i);
            if (todayMatch) {
              isToday = true;
              const today = /* @__PURE__ */ new Date();
              targetDate = getDateKey(today);
            } else if (yesterdayMatch) {
              const yesterday = /* @__PURE__ */ new Date();
              yesterday.setDate(yesterday.getDate() - 1);
              targetDate = getDateKey(yesterday);
            } else {
              const dateMatch = source.match(/date\s*:\s*(\d{4}-\d{2}-\d{2})/i);
              if (dateMatch) {
                targetDate = dateMatch[1];
              }
            }
            const recordMatch = source.match(/record\s*:\s*none/i);
            if (recordMatch) {
              showRecord = false;
            }
            const itemsMatch = source.match(/items\s*:\s*none/i);
            if (itemsMatch) {
              showItems = false;
            }
            const heightMatch = source.match(/height\s*:\s*(\d+)/i);
            if (heightMatch) {
              const heightValue = parseInt(heightMatch[1], 10);
              if (!isNaN(heightValue) && heightValue > 0) {
                height = heightValue;
              }
            }
            const chartMatch = source.match(/chart\s*:\s*([^\n\r]+)/i);
            if (chartMatch) {
              const chartRaw = chartMatch[1].trim();
              if (chartRaw) {
                const tokens = chartRaw.split(/[,\s]+/).filter(Boolean);
                if (tokens.length > 0) {
                  const first = tokens[0].toLowerCase();
                  if (first === "7" || first === "7d") {
                    chartRange = "7";
                  } else if (first === "14" || first === "14d") {
                    chartRange = "14";
                  } else if (first === "30" || first === "30d") {
                    chartRange = "30";
                  } else if (first === "month" || first === "\u672C\u6708") {
                    chartRange = "month";
                  } else if (first === "year" || first === "\u4ECA\u5E74") {
                    chartRange = "year";
                  } else if (first === "none") {
                    chartRange = "none";
                  }
                }
                if (tokens.length > 1) {
                  const second = tokens[1].toLowerCase();
                  if (second === "time") {
                    chartMetric = "time";
                  } else if (second === "task" || second === "tasks") {
                    chartMetric = "task";
                  }
                }
              }
            }
          }
          if (chartRange === null && showItems && !targetDate) {
            chartRange = defaultChartRangeToShortKey(this.settings.defaultChartRange);
          }
          let shouldShowError = false;
          if (!targetDate) {
            if (!showRecord && chartRange === "none") {
              shouldShowError = true;
            }
          } else {
            if (!showRecord && !showItems) {
              shouldShowError = true;
            }
          }
          if (shouldShowError) {
            while (el.firstChild) {
              el.removeChild(el.firstChild);
            }
            el.className = "focus-timer-plugin-code-block";
            const errorDiv = document.createElement("div");
            errorDiv.className = "focus-timer-plugin-code-error";
            errorDiv.textContent = t("bothCannotBeNone");
            el.appendChild(errorDiv);
            return;
          }
          ctx.addChild(new FocusBlockSessionRefresh(this.app, () => this.renderFocusBlock(
            el,
            ctx,
            isToday ? getDateKey(/* @__PURE__ */ new Date()) : targetDate,
            isToday,
            showRecord,
            showItems,
            height,
            el._chartRange ?? chartRange,
            el._chartMetric ?? chartMetric
          )));
          if (isToday) {
            this.setupDailyRefresh(el, ctx, showRecord, showItems, height, chartRange, chartMetric);
          }
          await this.renderFocusBlock(el, ctx, targetDate, isToday, showRecord, showItems, height, chartRange, chartMetric);
        });
        this.registerView(VIEW_TYPE, (leaf) => new FocusTimerView(leaf, this));
        this.addCommand({
          id: "focus-start-25",
          name: "Start Focus (25m)",
          callback: () => this.startFocus(25 * 60)
        });
        this.addCommand({
          id: "focus-start-50",
          name: "Start Focus (50m)",
          callback: () => this.startFocus(50 * 60)
        });
        this.addCommand({
          id: "focus-stop-complete",
          name: "Stop Focus (Complete)",
          callback: () => this.stopFocus("completed")
          // 内部会根据 allowCompleteCountdownEarly 拒绝倒计时提前完成
        });
        this.addCommand({
          id: "focus-abandon",
          name: "Abandon Focus",
          callback: () => this.stopFocus("abandoned")
        });
        this.addCommand({
          id: "focus-open-view",
          name: "Open Focus Timer View",
          callback: () => this.openView()
        });
        for (const [id, label, paused] of [
          ["focus-pause", "pause", false],
          ["focus-resume", "resume", true]
        ]) {
          this.addCommand({
            id,
            name: t(label),
            checkCallback: (checking) => {
              const state = this.focusState;
              const available = state.active && !state.resting && !!state.paused === paused;
              if (available && !checking) this.setFocusPaused(!paused);
              return !!available;
            }
          });
        }
        this.addRibbonIcon("timer", getLanguage() === "zh" ? "\u6253\u5F00\u4E13\u6CE8\u8BA1\u65F6\u5668" : "Open Focus Timer", () => this.openView());
        this.registerQuickTimerCommands();
        if (this.settings.statusBarShowFocus !== false) {
          this.statusBarEl = this.addStatusBarItem();
          this.statusBarEl.setText(getLanguage() === "zh" ? "\u4E13\u6CE8\u8BA1\u65F6\u5668" : "Focus Timer");
          this.statusBarEl.addClass("focus-timer-plugin-timer-statusbar");
          this.statusBarEl.onClickEvent(() => this.openView());
          this.updateStatusBarDisplay();
        }
      }
      async openView() {
        const { workspace } = this.app;
        let leaf = workspace.getLeavesOfType(VIEW_TYPE)[0];
        if (!leaf) {
          leaf = workspace.getRightLeaf(false);
          await leaf.setViewState({ type: VIEW_TYPE, active: true });
        }
        workspace.revealLeaf(leaf);
      }
      // 从文件读取状态并更新本地计时器数据（只在状态改变时调用）
      async syncLocalTimerState() {
        const state = await readState(this.app);
        this.focusState = state;
        if (state.active && !state.resting) {
          this.statusBarStartTime = state.start ? new Date(state.start).getTime() : null;
          this.statusBarPlannedSec = state.plannedSec ?? null;
          this.statusBarMode = "focus";
          this._timerActive = true;
          this._timerResting = false;
        } else if (state.resting) {
          this.statusBarStartTime = state.restStart ? new Date(state.restStart).getTime() : Date.now();
          this.statusBarPlannedSec = typeof state.restSec === "number" ? state.restSec : 0;
          this.statusBarMode = "rest";
          this._timerActive = false;
          this._timerResting = true;
        } else {
          this.statusBarStartTime = null;
          this.statusBarPlannedSec = null;
          this.statusBarMode = null;
          this._timerActive = false;
          this._timerResting = false;
        }
        this.updateTickingState();
        return state;
      }
      async updateStatusBarDisplay() {
        const state = await this.syncLocalTimerState();
        if (!this.statusBarEl) return;
        if (state.active && !state.resting) {
          this.statusBarEl.addClass("focus-timer-plugin-timer-active");
          this.updateStatusBarText();
        } else if (state.resting) {
          this.statusBarEl.removeClass("focus-timer-plugin-timer-active");
          this.updateStatusBarText();
        } else {
          this.statusBarEl.removeClass("focus-timer-plugin-timer-active");
          this.statusBarEl.setText(getLanguage() === "zh" ? "\u4E13\u6CE8\u8BA1\u65F6\u5668" : "Focus Timer");
        }
      }
      // 只更新状态栏文本（使用本地时间，不读取文件）
      updateStatusBarText() {
        if (!this.statusBarEl) return;
        if (this.statusBarMode === "rest" && this.statusBarStartTime && this.statusBarPlannedSec !== null) {
          const now = Date.now();
          const elapsed = Math.floor((now - this.statusBarStartTime) / 1e3);
          const remaining = Math.max(0, this.statusBarPlannedSec - elapsed);
          const lang = getLanguage();
          this.statusBarEl.setText(`\u23F1\uFE0F ${lang === "zh" ? "\u4F11\u606F" : "Rest"} ${formatTime(remaining)}`);
          return;
        }
        if (this.statusBarStartTime && this.statusBarPlannedSec === null) {
          const now = Date.now();
          const elapsed = Math.floor(focusElapsedMs(this.focusState, now) / 1e3);
          this.statusBarEl.setText(`\u23F1\uFE0F ${this.focusState.paused ? t("paused") + " " : ""}${formatTime(elapsed)}`);
          return;
        }
        if (this.statusBarStartTime && this.statusBarPlannedSec !== null) {
          const now = Date.now();
          const elapsed = Math.floor(focusElapsedMs(this.focusState, now) / 1e3);
          this.statusBarEl.setText(`\u23F1\uFE0F ${this.focusState.paused ? t("paused") + " " : ""}${formatTime(elapsed)} / ${formatTime(this.statusBarPlannedSec)}`);
        }
      }
      updateTickingState() {
        const shouldRun = this._timerActive && !this.focusState.paused || this._timerResting;
        if (shouldRun) {
          this.startUnifiedTimer();
        } else {
          this.stopUnifiedTimer();
        }
      }
      // 启动统一计时器（面板与状态栏共用）
      startUnifiedTimer() {
        if (this._tickActive) return;
        this._tickActive = true;
        this.timerManager.clear(this._tickTimerId);
        this.timerManager.scheduleInterval(this._tickTimerId, 1e3, () => this.tick());
        if (!this._tickRunning) {
          this.tick();
        }
      }
      stopUnifiedTimer() {
        if (!this._tickActive) return;
        this._tickActive = false;
        this.timerManager.clear(this._tickTimerId);
      }
      async tick() {
        if (this._tickRunning) return;
        this._tickRunning = true;
        try {
          await this.handleAutoStop();
          this.updateStatusBarText();
          this.updateOpenViewsTimerDisplay();
        } finally {
          this._tickRunning = false;
        }
      }
      async handleAutoStop() {
        if (this._autoStopInFlight) return;
        if (!this.statusBarStartTime || !this.statusBarMode) return;
        const now = Date.now();
        if (this.statusBarMode === "focus" && this.focusState.paused) return;
        const elapsed = this.statusBarMode === "focus" ? Math.floor(focusElapsedMs(this.focusState, now) / 1e3) : Math.floor((now - this.statusBarStartTime) / 1e3);
        if (this.statusBarMode === "rest") {
          if (this.statusBarPlannedSec != null && elapsed >= this.statusBarPlannedSec) {
            this._autoStopInFlight = true;
            try {
              await this.stopRest();
            } finally {
              this._autoStopInFlight = false;
            }
          }
          return;
        }
        if (this.statusBarMode === "focus") {
          if (this.statusBarPlannedSec === null) {
            if (elapsed >= 600 * 60) {
              this._autoStopInFlight = true;
              try {
                new Notice(t("stopwatchOver10Hours"), 5e3);
                await this.stopFocus("completed", true);
              } finally {
                this._autoStopInFlight = false;
              }
            }
            return;
          }
          if (elapsed >= this.statusBarPlannedSec && !this.settings.autoContinue) {
            this._autoStopInFlight = true;
            try {
              await this.stopFocus("completed", true);
            } finally {
              this._autoStopInFlight = false;
            }
          }
        }
      }
      updateOpenViewsTimerDisplay() {
        const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
        leaves.forEach((leaf) => {
          if (leaf.view instanceof FocusTimerView) {
            leaf.view.updateTimerDisplay();
          }
        });
      }
      async runFocusAction(action) {
        return this.focusActionLock.runWithLock(async () => {
          try {
            return await action();
          } catch (error) {
            console.error("Focus Timer action failed", error);
            new Notice(t("focusActionFailed"));
            return false;
          }
        });
      }
      async setFocusPaused(paused) {
        return this.runFocusAction(async () => {
          const state = await readState(this.app);
          const next = paused ? pauseFocusState(state) : resumeFocusState(state);
          if (!next) return false;
          await writeState(this.app, next);
          await this.updateStatusBarDisplay();
          this.updateView();
          this.app.workspace.trigger("focus-timer:state-changed");
          return true;
        });
      }
      async startFocus(plannedSec, mode = null, note = "") {
        return this.runFocusAction(() => this._startFocus(plannedSec, mode, note));
      }
      async _startFocus(plannedSec, mode = null, note = "") {
        const state = await readState(this.app);
        if (state.active && !state.resting) {
          new Notice(t("focusStartFailed"));
          return;
        }
        const trimmedNote = (note || "").trim();
        const finalNote = limitInputLength(trimmedNote, FOCUS_NOTE_MAX_ASCII, FOCUS_NOTE_MAX_OTHER);
        if (finalNote) {
          let list = this.settings.suggestTasks || [];
          if (!Array.isArray(list)) this.settings.suggestTasks = [];
          list = this.settings.suggestTasks;
          const idx = list.indexOf(finalNote);
          if (idx !== -1) {
            list.splice(idx, 1);
          } else if (list.length >= MAX_SUGGEST_TASKS) {
            list.pop();
          }
          list.unshift(finalNote);
          this.settings.suggestTasks = list.slice(0, MAX_SUGGEST_TASKS);
          await this.saveSettings();
        }
        const s = nowISO();
        const timerMode = mode || this.settings.defaultMode;
        const isStopwatch = timerMode === "stopwatch";
        const end = isStopwatch ? null : new Date(Date.now() + plannedSec * 1e3).toISOString();
        const actualPlannedSec = isStopwatch ? null : plannedSec;
        await writeState(this.app, {
          active: true,
          resting: false,
          start: s,
          paused: false,
          pausedAt: null,
          pausedMs: 0,
          end,
          plannedSec: actualPlannedSec,
          mode: timerMode,
          note: finalNote,
          restStart: null,
          restEnd: null,
          restSec: null
        });
        if (isStopwatch) {
          new Notice(t("stopwatchStarted"));
        } else {
          const minutes = Math.round(plannedSec / 60);
          new Notice(t("focusStarted").replace("{minutes}", minutes));
        }
        await this.updateStatusBarDisplay();
        this.updateView();
      }
      async stopFocus(status, automatic = false) {
        return this.runFocusAction(() => this._stopFocus(status, automatic));
      }
      async _stopFocus(status, automatic) {
        const state = await readState(this.app);
        if (!state.active || state.resting) {
          new Notice(t("focusStopFailed"));
          return;
        }
        const elapsedSecNow = Math.floor(focusElapsedMs(state) / 1e3);
        if (automatic && (state.paused || (state.plannedSec == null ? elapsedSecNow < 600 * 60 : this.settings.autoContinue || elapsedSecNow < state.plannedSec))) return;
        if (status === "completed" && this.settings.allowCompleteCountdownEarly !== true) {
          const isCountdown = state.mode === "countdown" || state.plannedSec != null;
          const elapsedSec = Math.floor(focusElapsedMs(state) / 1e3);
          const isOvertime = state.plannedSec != null && elapsedSec >= state.plannedSec;
          if (isCountdown && !isOvertime) {
            new Notice(t("completeCountdownEarlyDisabled"));
            return;
          }
        }
        const end = nowISO();
        const actualSec = Math.floor(focusElapsedMs(state, Date.parse(end)) / 1e3);
        const session = {
          id: state.start,
          start: state.start,
          end,
          plannedSec: state.plannedSec ?? null,
          actualSec,
          status,
          note: state.note ?? "",
          createdAt: nowISO()
        };
        const autoRest = status === "completed" && this.settings.autoRest === true;
        const restSec = (this.settings.defaultRestMinutes || 5) * 60;
        await finishFocusSession(this.app, session, {
          active: false,
          resting: autoRest,
          paused: false,
          pausedAt: null,
          ...autoRest ? { restStart: end, restEnd: new Date(Date.parse(end) + restSec * 1e3).toISOString(), restSec } : {}
        });
        this.app.workspace.trigger("focus-timer:sessions-changed");
        const mins = Math.round(actualSec / 60);
        const statusText = status === "completed" ? t("completedStatus") : t("abandonedStatus");
        new Notice(t("focusEnded").replace("{status}", statusText).replace("{minutes}", mins));
        if (autoRest) new Notice(t("restStarted").replace("{minutes}", Math.round(restSec / 60)));
        await this.updateStatusBarDisplay();
        this.updateView();
      }
      // 开始休息
      async startRest(restMinutes = null) {
        const restSec = (restMinutes || this.settings.defaultRestMinutes || 5) * 60;
        const restEnd = new Date(Date.now() + restSec * 1e3).toISOString();
        await writeState(this.app, {
          active: false,
          resting: true,
          restStart: nowISO(),
          restEnd,
          restSec
        });
        const restMinutesDisplay = Math.round(restSec / 60);
        new Notice(t("restStarted").replace("{minutes}", restMinutesDisplay));
        await this.updateStatusBarDisplay();
        this.updateView();
      }
      // 结束休息
      async stopRest() {
        const state = await readState(this.app);
        if (!state.resting) {
          return;
        }
        await writeState(this.app, { active: false, resting: false });
        new Notice(t("restEnded"));
        await this.updateStatusBarDisplay();
        this.updateView();
      }
      async moveSuggestToFront(text) {
        if (!text || !text.trim()) return;
        let list = this.settings.suggestTasks || [];
        if (!Array.isArray(list)) this.settings.suggestTasks = [];
        list = [...this.settings.suggestTasks];
        const idx = list.indexOf(text.trim());
        if (idx !== -1) list.splice(idx, 1);
        list.unshift(text.trim());
        this.settings.suggestTasks = list.slice(0, MAX_SUGGEST_TASKS);
        await this.saveSettings();
      }
      updateView() {
        const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
        leaves.forEach((leaf) => {
          if (leaf.view instanceof FocusTimerView) {
            leaf.view.render().then(() => {
              if (leaf.view instanceof FocusTimerView) {
                leaf.view.startTimer();
              }
            });
          }
        });
      }
      async loadSettings() {
        try {
          const settings = await readSettings(this.app);
          const defaultSettings = {
            autoContinue: false,
            defaultMode: "countdown",
            adjustStepMinutes: 5,
            defaultDurationMinutes: 25,
            quickTimer1: { name: "", minutes: 25 },
            quickTimer2: { name: "", minutes: 25 },
            quickTimer3: { name: "", minutes: 25 },
            autoRest: false,
            defaultRestMinutes: 5,
            keyboardShortcuts: false,
            statusBarShowFocus: true,
            allowCompleteCountdownEarly: false,
            suggestTasks: [],
            codeBlockChartShowTime: true,
            codeBlockChartShowCount: true
          };
          const mergedSettings = { ...defaultSettings, ...settings };
          this.settings = { ...this.settings, ...mergedSettings };
          if (this.settings.keyboardShortcuts === void 0) this.settings.keyboardShortcuts = false;
          if (this.settings.statusBarShowFocus === void 0) this.settings.statusBarShowFocus = true;
          if (this.settings.allowCompleteCountdownEarly === void 0) this.settings.allowCompleteCountdownEarly = false;
          if (!Array.isArray(this.settings.suggestTasks)) this.settings.suggestTasks = [];
          this.settings.suggestTasks = this.settings.suggestTasks.slice(0, MAX_SUGGEST_TASKS);
          if (this.settings.codeBlockChartShowTime === void 0) this.settings.codeBlockChartShowTime = true;
          if (this.settings.codeBlockChartShowCount === void 0) this.settings.codeBlockChartShowCount = true;
          if (!this.settings.defaultDurationMinutes || isNaN(this.settings.defaultDurationMinutes) || this.settings.defaultDurationMinutes <= 0) {
            this.settings.defaultDurationMinutes = 25;
          }
          if (!this.settings.adjustStepMinutes || isNaN(this.settings.adjustStepMinutes) || this.settings.adjustStepMinutes < 1 || this.settings.adjustStepMinutes > 60) {
            this.settings.adjustStepMinutes = 5;
          } else {
            this.settings.adjustStepMinutes = Math.min(Math.max(Math.floor(this.settings.adjustStepMinutes), 1), 60);
          }
          if (!this.settings.quickTimer1) this.settings.quickTimer1 = { name: "", minutes: 25 };
          if (!this.settings.quickTimer2) this.settings.quickTimer2 = { name: "", minutes: 25 };
          if (!this.settings.quickTimer3) this.settings.quickTimer3 = { name: "", minutes: 25 };
          if (this.settings.quickTimer1.name) {
            this.settings.quickTimer1.name = limitInputLength(
              this.settings.quickTimer1.name,
              QUICK_TIMER_MAX_ASCII,
              QUICK_TIMER_MAX_OTHER
            );
          }
          if (this.settings.quickTimer2.name) {
            this.settings.quickTimer2.name = limitInputLength(
              this.settings.quickTimer2.name,
              QUICK_TIMER_MAX_ASCII,
              QUICK_TIMER_MAX_OTHER
            );
          }
          if (this.settings.quickTimer3.name) {
            this.settings.quickTimer3.name = limitInputLength(
              this.settings.quickTimer3.name,
              QUICK_TIMER_MAX_ASCII,
              QUICK_TIMER_MAX_OTHER
            );
          }
          if (this.settings.autoRest === void 0) this.settings.autoRest = false;
          if (!this.settings.defaultRestMinutes || isNaN(this.settings.defaultRestMinutes) || this.settings.defaultRestMinutes <= 0) {
            this.settings.defaultRestMinutes = 5;
          }
        } catch (error) {
          console.error("[Focus Timer] Failed to load settings:", error);
          new Notice(t("settingsLoadFailed"), 5e3);
        }
      }
      async saveSettings() {
        try {
          await writeSettings(this.app, this.settings);
          this.registerQuickTimerCommands();
        } catch (error) {
          console.error("[Focus Timer] Failed to save settings:", error);
          new Notice(t("settingsSaveFailed"), 5e3);
        }
      }
      // 注册或更新快捷Timer命令
      registerQuickTimerCommands() {
        const getCommandName = (timerNum, timer) => {
          const timerName = timer && timer.name && timer.name.trim() ? timer.name.trim() : "";
          if (timerName) {
            return `timer ${timerNum} ${timerName}`;
          }
          return `timer ${timerNum}`;
        };
        const timer1 = this.settings.quickTimer1;
        if (timer1 && timer1.name && timer1.name.trim()) {
          this.addCommand({
            id: "focus-quick-timer-1",
            name: getCommandName(1, timer1),
            checkCallback: (checking) => {
              const timer = this.settings.quickTimer1;
              const valid = !!(timer && timer.name && timer.name.trim());
              if (valid && !checking) {
                const minutes = timer.minutes || 25;
                this.startFocus(minutes * 60, "countdown", timer.name.trim());
              }
              return valid;
            }
          });
        }
        const timer2 = this.settings.quickTimer2;
        if (timer2 && timer2.name && timer2.name.trim()) {
          this.addCommand({
            id: "focus-quick-timer-2",
            name: getCommandName(2, timer2),
            checkCallback: (checking) => {
              const timer = this.settings.quickTimer2;
              const valid = !!(timer && timer.name && timer.name.trim());
              if (valid && !checking) {
                const minutes = timer.minutes || 25;
                this.startFocus(minutes * 60, "countdown", timer.name.trim());
              }
              return valid;
            }
          });
        }
        const timer3 = this.settings.quickTimer3;
        if (timer3 && timer3.name && timer3.name.trim()) {
          this.addCommand({
            id: "focus-quick-timer-3",
            name: getCommandName(3, timer3),
            checkCallback: (checking) => {
              const timer = this.settings.quickTimer3;
              const valid = !!(timer && timer.name && timer.name.trim());
              if (valid && !checking) {
                const minutes = timer.minutes || 25;
                this.startFocus(minutes * 60, "countdown", timer.name.trim());
              }
              return valid;
            }
          });
        }
      }
      // 为代码块创建统计卡片的辅助方法（使用标准DOM API）
      createStatCardForCodeBlock(container, title, mainValue, comparison, average) {
        const card = document.createElement("div");
        card.className = "focus-timer-plugin-stat-card";
        const titleEl = document.createElement("div");
        titleEl.className = "focus-timer-plugin-stat-card-title";
        titleEl.textContent = title;
        card.appendChild(titleEl);
        const mainValueRow = document.createElement("div");
        mainValueRow.className = "focus-timer-plugin-stat-main-row";
        const mainValueEl = document.createElement("div");
        mainValueEl.className = "focus-timer-plugin-stat-main-value";
        if (typeof mainValue === "object" && mainValue.number) {
          const numberSpan = document.createElement("span");
          numberSpan.className = "focus-timer-plugin-stat-number";
          numberSpan.textContent = mainValue.number;
          mainValueEl.appendChild(numberSpan);
          if (mainValue.unit) {
            const unitSpan = document.createElement("span");
            unitSpan.className = "focus-timer-plugin-stat-unit";
            unitSpan.textContent = mainValue.unit;
            mainValueEl.appendChild(unitSpan);
          }
          if (mainValue.number2) {
            const number2Span = document.createElement("span");
            number2Span.className = "focus-timer-plugin-stat-number";
            number2Span.textContent = mainValue.number2;
            mainValueEl.appendChild(number2Span);
          }
          if (mainValue.unit2) {
            const unit2Span = document.createElement("span");
            unit2Span.className = "focus-timer-plugin-stat-unit";
            unit2Span.textContent = mainValue.unit2;
            mainValueEl.appendChild(unit2Span);
          }
        } else {
          const parts = String(mainValue).split(/(\d+)/);
          parts.forEach((part) => {
            if (part && !isNaN(part)) {
              const numberSpan = document.createElement("span");
              numberSpan.className = "focus-timer-plugin-stat-number";
              numberSpan.textContent = part;
              mainValueEl.appendChild(numberSpan);
            } else if (part) {
              const unitSpan = document.createElement("span");
              unitSpan.className = "focus-timer-plugin-stat-unit";
              unitSpan.textContent = part;
              mainValueEl.appendChild(unitSpan);
            }
          });
        }
        mainValueRow.appendChild(mainValueEl);
        if (comparison) {
          const lang = getLanguage();
          let comparisonMatch;
          if (lang === "zh") {
            comparisonMatch = comparison.match(/(昨天|前一天|前天|上月)\s*([+-])([\d.]+.*)/);
          } else {
            comparisonMatch = comparison.match(/(Yesterday|Previous Day|Last Month)\s*([+-])([\d.]+.*)/);
          }
          if (comparisonMatch) {
            const label = comparisonMatch[1];
            const sign = comparisonMatch[2];
            const value = comparisonMatch[3];
            const isPositive = sign === "+";
            const comparisonEl = document.createElement("div");
            comparisonEl.className = `focus-timer-plugin-stat-comparison ${isPositive ? "focus-timer-plugin-comparison-positive" : "focus-timer-plugin-comparison-negative"}`;
            const labelEl = document.createElement("div");
            labelEl.className = "focus-timer-plugin-comparison-label";
            labelEl.textContent = label;
            comparisonEl.appendChild(labelEl);
            const valueEl = document.createElement("div");
            valueEl.className = "focus-timer-plugin-comparison-value";
            valueEl.textContent = `${sign}${value}`;
            comparisonEl.appendChild(valueEl);
            mainValueRow.appendChild(comparisonEl);
          } else {
            const comparisonEl = document.createElement("div");
            comparisonEl.className = "focus-timer-plugin-stat-comparison";
            comparisonEl.textContent = comparison;
            mainValueRow.appendChild(comparisonEl);
          }
        }
        card.appendChild(mainValueRow);
        if (average) {
          const isYearlyTotal = average.includes(t("yearlyTotalCompleted")) || average.includes("\u5168\u5E74\u7D2F\u8BA1\u5B8C\u6210");
          const averageClasses = isYearlyTotal ? "focus-timer-plugin-stat-average focus-timer-plugin-stat-average-yearly" : "focus-timer-plugin-stat-average";
          const averageEl = document.createElement("div");
          averageEl.className = averageClasses;
          averageEl.textContent = average;
          card.appendChild(averageEl);
        }
        container.appendChild(card);
      }
      // 设置每天0:00自动刷新（使用统一定时器管理器）
      setupDailyRefresh(el, ctx, showRecord = true, showItems = true, height = null, chartRange = null, chartMetric = null, registerLifecycle = true) {
        if (!el._focusDailyRefreshId) {
          this._dailyRefreshCounter = (this._dailyRefreshCounter ?? 0) + 1;
          el._focusDailyRefreshId = "daily-refresh-" + this._dailyRefreshCounter;
        }
        const id = el._focusDailyRefreshId;
        this.timerManager.clear(id);
        if (registerLifecycle && ctx) {
          ctx.addChild(new FocusBlockDailyRefresh(this, id));
        }
        const now = /* @__PURE__ */ new Date();
        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        tomorrow.setHours(0, 0, 0, 0);
        const msUntilMidnight = tomorrow.getTime() - now.getTime();
        this.timerManager.scheduleTimeout(id, msUntilMidnight, async () => {
          if (!el.isConnected) {
            this.timerManager.clear(id);
            return;
          }
          const todayKey = getDateKey(/* @__PURE__ */ new Date());
          const storedHeight = el._focusBlockHeight || height;
          await this.renderFocusBlock(el, ctx, todayKey, true, showRecord, showItems, storedHeight, chartRange, chartMetric);
          this.setupDailyRefresh(el, ctx, showRecord, showItems, storedHeight, chartRange, chartMetric, false);
        });
      }
      async renderFocusBlock(el, ctx, targetDate = null, isToday = false, showRecord = true, showItems = true, height = null, chartRange = null, chartMetric = null) {
        try {
          while (el.firstChild) {
            el.removeChild(el.firstChild);
          }
          el.className = "focus-timer-plugin-code-block";
          el._chartRange = chartRange;
          el._chartMetric = chartMetric;
          if (height !== null && height > 0) {
            el.style.setProperty("--focus-block-height", height + "px");
            el.classList.add("focus-timer-plugin-code-block-with-height");
            el._focusBlockHeight = height;
          } else {
            el.style.removeProperty("--focus-block-height");
            el.classList.remove("focus-timer-plugin-code-block-with-height");
            el._focusBlockHeight = null;
          }
          let sessions = await readSessions(this.app);
          let dateSessions = sessions;
          let baseDateForStats = null;
          if (targetDate) {
            const [year, month, day] = targetDate.split("-").map(Number);
            const targetDateObj = new Date(year, month - 1, day);
            const targetDateKey = getDateKey(targetDateObj);
            dateSessions = sessions.filter((s) => {
              const sessionDate = new Date(s.start);
              const sessionDateKey = getDateKey(sessionDate);
              return sessionDateKey === targetDateKey;
            });
            const localDateStr = `${year}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            baseDateForStats = localDateStr;
          }
          const stats = calculateStats(sessions, baseDateForStats);
          if (showRecord) {
            const statsSection = document.createElement("div");
            statsSection.className = "focus-timer-plugin-code-stats-section";
            if (height !== null && height > 0) {
              statsSection.classList.add("focus-timer-plugin-code-stats-section-no-shrink");
            }
            const statsHeader = document.createElement("div");
            statsHeader.className = "focus-timer-plugin-code-stats-header";
            const title = document.createElement("h3");
            title.className = "focus-timer-plugin-code-stats-title";
            title.textContent = t("focusHistory");
            statsHeader.appendChild(title);
            const refreshBtn = document.createElement("button");
            refreshBtn.className = "focus-timer-plugin-code-refresh-btn";
            refreshBtn.setAttribute("aria-label", "\u5237\u65B0\u6570\u636E");
            refreshBtn.textContent = "\u21BB";
            refreshBtn.title = "\u5237\u65B0\u6570\u636E";
            refreshBtn.addEventListener("click", async (e) => {
              e.preventDefault();
              refreshBtn.disabled = true;
              refreshBtn.classList.add("focus-timer-plugin-code-refresh-spin");
              try {
                await this.renderFocusBlock(el, ctx, targetDate, isToday, showRecord, showItems, height, el._chartRange, el._chartMetric);
              } finally {
                refreshBtn.disabled = false;
                refreshBtn.classList.remove("focus-timer-plugin-code-refresh-spin");
              }
            });
            statsHeader.appendChild(refreshBtn);
            statsSection.appendChild(statsHeader);
            const statsGrid = document.createElement("div");
            statsGrid.className = "focus-timer-plugin-code-stats-grid";
            let focusTitle, completedTitle, comparisonLabel;
            const yesterday = /* @__PURE__ */ new Date();
            yesterday.setDate(yesterday.getDate() - 1);
            const yesterdayKey = getDateKey(yesterday);
            const isYesterday = targetDate === yesterdayKey;
            const lang = getLanguage();
            if (isToday) {
              focusTitle = t("todayFocusAlt");
              completedTitle = t("todayCompletedAlt");
              comparisonLabel = t("yesterday");
            } else if (isYesterday) {
              focusTitle = t("yesterdayFocus");
              completedTitle = t("yesterdayCompleted");
              comparisonLabel = t("dayBeforeYesterday");
            } else if (targetDate) {
              focusTitle = t("dayFocus");
              completedTitle = t("dayCompleted");
              comparisonLabel = t("dayBefore");
            } else {
              focusTitle = t("todayFocus");
              completedTitle = t("todayCompleted");
              comparisonLabel = t("yesterday");
            }
            this.createStatCardForCodeBlock(
              statsGrid,
              focusTitle,
              formatTimeChinese(stats.today),
              `${comparisonLabel} ${stats.yesterdayDiff >= 0 ? "+" : "-"}${formatTimeShort(Math.abs(stats.yesterdayDiff))}`,
              `${t("avg7Days")} ${formatTimeShort(stats.avg7Days)}`
            );
            this.createStatCardForCodeBlock(
              statsGrid,
              completedTitle,
              `${stats.todayCompleted} ${t("tasks")}`,
              `${comparisonLabel} ${stats.yesterdayCompletedDiff >= 0 ? "+" : "-"}${Math.abs(stats.yesterdayCompletedDiff)}`,
              `${t("avg7Days")} ${stats.avg7DaysCompleted.toFixed(1)} ${t("tasks")}`
            );
            if (!targetDate) {
              this.createStatCardForCodeBlock(
                statsGrid,
                t("monthlyAvgFocus"),
                formatTimeChinese(stats.avgCurrentMonth),
                `${t("lastMonth")} ${stats.monthDiff >= 0 ? "+" : "-"}${formatTimeShort(Math.abs(stats.monthDiff))}`,
                `${t("monthlyAvg")} ${stats.avgCurrentMonthCompleted.toFixed(1)} ${t("tasks")}`
              );
              this.createStatCardForCodeBlock(
                statsGrid,
                t("yearlyTotalFocus"),
                formatTimeChinese(stats.yearTotal),
                null,
                // 不显示对比数据
                `${t("yearlyTotalCompleted")} ${stats.yearCompleted} ${t("tasks")}`
              );
            }
            statsSection.appendChild(statsGrid);
            el.appendChild(statsSection);
          }
          if (targetDate && showItems) {
            const historySection = document.createElement("div");
            historySection.className = "focus-timer-plugin-code-history-section";
            if (height !== null && height > 0) {
              historySection.classList.add("focus-timer-plugin-code-history-section-with-height");
            }
            const historyHeader = document.createElement("div");
            historyHeader.className = "focus-timer-plugin-code-history-header";
            const historyTitle = document.createElement("h3");
            historyTitle.className = "focus-timer-plugin-code-history-title";
            historyTitle.textContent = t("dayFocus");
            historyHeader.appendChild(historyTitle);
            if (!showRecord) {
              const refreshBtnHistory = document.createElement("button");
              refreshBtnHistory.className = "focus-timer-plugin-code-refresh-btn";
              refreshBtnHistory.setAttribute("aria-label", "\u5237\u65B0\u6570\u636E");
              refreshBtnHistory.textContent = "\u21BB";
              refreshBtnHistory.title = "\u5237\u65B0\u6570\u636E";
              refreshBtnHistory.addEventListener("click", async (e) => {
                e.preventDefault();
                refreshBtnHistory.disabled = true;
                refreshBtnHistory.classList.add("focus-timer-plugin-code-refresh-spin");
                try {
                  await this.renderFocusBlock(el, ctx, targetDate, isToday, showRecord, showItems, height, el._chartRange, el._chartMetric);
                } finally {
                  refreshBtnHistory.disabled = false;
                  refreshBtnHistory.classList.remove("focus-timer-plugin-code-refresh-spin");
                }
              });
              historyHeader.appendChild(refreshBtnHistory);
            }
            historySection.appendChild(historyHeader);
            const historyContent = document.createElement("div");
            historyContent.className = "focus-timer-plugin-code-history-content";
            if (height !== null && height > 0) {
              historyContent.classList.add("focus-timer-plugin-code-history-content-scrollable");
            }
            const sortedSessions = [...dateSessions].sort((a, b) => {
              return new Date(b.start).getTime() - new Date(a.start).getTime();
            });
            if (sortedSessions.length === 0) {
              const emptyMsg = document.createElement("div");
              emptyMsg.className = "focus-timer-plugin-code-history-empty";
              emptyMsg.textContent = t("noFocusRecordsToday");
              historyContent.appendChild(emptyMsg);
            } else {
              sortedSessions.forEach((session) => {
                const item = document.createElement("div");
                item.className = "focus-timer-plugin-code-history-item";
                const time = new Date(session.end || session.start);
                const timeStr = `${String(time.getHours()).padStart(2, "0")}:${String(time.getMinutes()).padStart(2, "0")}`;
                const noteText = session.note && session.note.trim() ? session.note.trim() : t("oneTask");
                let entryText = "";
                if (session.status === "completed") {
                  const lang = getLanguage();
                  entryText = lang === "zh" ? `${timeStr} ${t("completed")} ${noteText}\uFF0C${formatTimeShort(session.actualSec)}` : `${timeStr} ${t("completed")} ${noteText}, ${formatTimeShort(session.actualSec)}`;
                } else {
                  entryText = `${timeStr} ${t("abandoned")} ${noteText}`;
                }
                const entry = document.createElement("div");
                entry.className = `focus-timer-plugin-code-history-entry ${session.status === "completed" ? "focus-timer-plugin-status-completed" : "focus-timer-plugin-status-abandoned"}`;
                entry.textContent = entryText;
                item.appendChild(entry);
                historyContent.appendChild(item);
              });
            }
            historySection.appendChild(historyContent);
            el.appendChild(historySection);
          } else if (!targetDate && showItems && chartRange !== "none") {
            const chartContainer = document.createElement("div");
            chartContainer.className = "focus-timer-plugin-code-chart";
            const shortKey = CHART_RANGE_CONFIG.some((c) => c.shortKey === chartRange) ? chartRange : defaultChartRangeToShortKey(this.settings.defaultChartRange);
            const { rangeLabel, rangeForCalculation } = chartRangeToLabelAndCalculation(shortKey);
            const chartHeader = document.createElement("div");
            chartHeader.className = "focus-timer-plugin-code-chart-header";
            const chartTitle = document.createElement("h3");
            chartTitle.className = "focus-timer-plugin-code-chart-title";
            const lang = getLanguage();
            chartTitle.textContent = lang === "zh" ? `${t("focusTrend")}\uFF08${rangeLabel}\uFF09` : `${t("focusTrend")} (${rangeLabel})`;
            chartHeader.appendChild(chartTitle);
            const refreshBtnChart = document.createElement("button");
            refreshBtnChart.className = "focus-timer-plugin-code-refresh-btn";
            refreshBtnChart.setAttribute("aria-label", "\u5237\u65B0\u6570\u636E");
            refreshBtnChart.textContent = "\u21BB";
            refreshBtnChart.title = "\u5237\u65B0\u6570\u636E";
            refreshBtnChart.addEventListener("click", async (e) => {
              e.preventDefault();
              refreshBtnChart.disabled = true;
              refreshBtnChart.classList.add("focus-timer-plugin-code-refresh-spin");
              try {
                await this.renderFocusBlock(el, ctx, targetDate, isToday, showRecord, showItems, height, el._chartRange, el._chartMetric);
              } finally {
                refreshBtnChart.disabled = false;
                refreshBtnChart.classList.remove("focus-timer-plugin-code-refresh-spin");
              }
            });
            chartHeader.appendChild(refreshBtnChart);
            chartContainer.appendChild(chartHeader);
            const chartCanvasContainer = document.createElement("div");
            chartCanvasContainer.className = "focus-timer-plugin-code-chart-canvas";
            chartContainer.appendChild(chartCanvasContainer);
            el.appendChild(chartContainer);
            const chartData = calculateChartData(sessions, rangeForCalculation);
            if (chartData && chartData.length > 0) {
              let showTime = this.settings.codeBlockChartShowTime ?? true;
              let showCount = this.settings.codeBlockChartShowCount ?? true;
              if (chartMetric === "time") {
                showTime = true;
                showCount = false;
              } else if (chartMetric === "task") {
                showTime = false;
                showCount = true;
              }
              createLineChart(chartCanvasContainer, chartData, { showTime, showCount, interactive: false });
            } else {
              const emptyMsg = document.createElement("div");
              emptyMsg.className = "focus-timer-plugin-code-history-empty";
              emptyMsg.textContent = t("noData");
              chartCanvasContainer.appendChild(emptyMsg);
            }
          }
        } catch (error) {
          const errorDiv = document.createElement("div");
          errorDiv.className = "focus-timer-plugin-code-error";
          errorDiv.textContent = `\u9519\u8BEF: ${error.message}`;
          el.appendChild(errorDiv);
        }
      }
      onunload() {
        if (this._keydownHandler) {
          document.removeEventListener("keydown", this._keydownHandler);
          this._keydownHandler = null;
        }
        this.timerManager.clearAll();
      }
    };
  }
});

// src/index.js
module.exports = require_plugin();
