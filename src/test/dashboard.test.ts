import { describe, expect, it } from "vitest";
import { getDashboardMetrics, getInsights, getSpotlightGames } from "@/lib/dashboard";
import { SEED } from "@/lib/store";

describe("Dashboard e lançamentos", () => {
  it("ordena os destaques como Power Ranger, Lineage II e Pato Wings", () => {
    expect(getSpotlightGames(SEED.games).map((game) => game.slug)).toEqual([
      "power-ranger-idle",
      "lineage-ii-preludio",
      "pato-wings",
    ]);
  });

  it("calcula o funil e o caixa a partir dos valores cadastrados", () => {
    const metrics = getDashboardMetrics(SEED, "2026-12-04");
    expect(metrics.revenue).toBe(2200);
    expect(metrics.expenses).toBe(350);
    expect(metrics.balance).toBe(1850);
    expect(metrics.pipeline).toBe(11700);
    expect(metrics.sales).toBe(0);
    expect(metrics.conversion).toBe(0);
    expect(metrics.openTasks).toBe(2);
  });

  it("recomenda configurar o WhatsApp quando o contato está vazio", () => {
    const data = structuredClone(SEED);
    data.settings.whatsapp = "";
    expect(getInsights(data, "2026-12-04").some((insight) => insight.id === "whatsapp")).toBe(true);
  });

  it("não conta tarefa concluída como atrasada", () => {
    const data = structuredClone(SEED);
    data.tasks = [{ ...data.tasks[0]!, due: "2026-12-01", status: "Concluída" }];
    expect(getDashboardMetrics(data, "2026-12-04").overdueTasks).toBe(0);
  });
});
