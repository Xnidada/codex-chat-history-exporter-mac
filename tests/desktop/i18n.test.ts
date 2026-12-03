import { Script } from "node:vm";
import { describe, expect, it } from "vitest";
import { createTranslator, localizeProfile, resolveLocale } from "../../src/desktop/i18n";
import { renderExportWizardHtml } from "../../src/desktop/export-wizard";
import { getBuiltinProfiles } from "../../src/core/profile";
import { getAllSectionDefinitions } from "../../src/core/section-groups";
import { InMemoryMemento } from "../../src/desktop/state/profile-store";
import { UiStateStore } from "../../src/desktop/state/ui-state-store";

describe("desktop languages", () => {
  it.each(["zh", "zh-CN", "zh-Hans-CN", "zh-Hant-TW", "zh_HK"])("uses Chinese for %s", language => {
    expect(resolveLocale("system", [language])).toBe("zh");
  });
  it("uses the first preferred system language and falls back to English", () => {
    expect(resolveLocale("system", ["en-US", "zh-CN"])).toBe("en");
    expect(resolveLocale("system", ["fr-FR"])).toBe("en");
    expect(resolveLocale("system", [])).toBe("en");
    expect(resolveLocale("zh", ["en-US"])).toBe("zh");
    expect(resolveLocale("en", ["zh-CN"])).toBe("en");
  });
  it("persists a manual preference without losing session selection", async () => {
    const memento = new InMemoryMemento();
    const store = new UiStateStore(memento);
    await store.updateState({ selectedSessionIds: ["example"], language: "en" });
    await store.updateState({ outputDir: "/tmp/example" });
    expect(new UiStateStore(memento).getState()).toMatchObject({ language: "en", selectedSessionIds: ["example"] });
  });
  it("translates built-in profiles and validation messages, preserving custom names", () => {
    const profile = getBuiltinProfiles()[0]!;
    expect(localizeProfile(profile, "en").name).toBe("Reading");
    expect(localizeProfile({...profile, builtin: false, name: "阅读版"}, "en").name).toBe("阅读版");
    expect(createTranslator("zh")("At least one export section must be selected.")).toBe("请至少选择一种导出内容。");
  });
  it.each(["en", "zh"] as const)("renders valid scripts and preserves user text in %s", locale => {
    const html = renderExportWizardHtml({
      locale,
      profiles: getBuiltinProfiles(), sections: getAllSectionDefinitions(),
      sessions: [{ sessionId: "test", title: "导出完成", cwd: "/tmp/主会话", kind: "desktop", originator: "Codex Desktop", source: "exec", timestamp: "", updatedAt: "", path: "/tmp/log.jsonl" }],
      childPreviewMap: {}, uiState: { selectedProfileId: "reading", selectedSessionIds: [] },
      appShell: { mode: "desktop", codexRoot: "/tmp/主会话" }
    });
    expect(html).toContain(`<html lang="${locale === "zh" ? "zh-CN" : "en"}">`);
    expect(html).toContain(locale === "en" ? ">Select sessions<" : ">会话选择<");
    expect(html).toContain('class="session-title">导出完成</div>');
    expect(html).toContain('/tmp/主会话');
    expect(html).toContain('id="language-select"');
    const scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    expect(scripts).toHaveLength(1);
    expect(() => new Script(scripts[0]![1]!)).not.toThrow();
  });
});
