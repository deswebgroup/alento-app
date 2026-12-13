import { comboIngredientSections, type ComboIngredientDraft } from "./comboConfiguration";

type RuleShape = { id: number; quantity: number; sizes: readonly unknown[]; flavors: readonly unknown[]; ingredientCount?: number };
type GroupShape = { id: number; name: string; minSelections: number; maxSelections: number; options: readonly unknown[] };
export type PublicComboStep<R extends RuleShape, G extends GroupShape> =
  | { kind: "combo-size"; key: string; rule: R; unit: number; title: string }
  | { kind: "combo-flavor"; ingredientSection?: 0 | 1; key: string; rule: R; unit: number; title: string }
  | { kind: "combo-group"; key: string; group: G; title: string }
  | { kind: "combo-review"; key: string; title: string };

// Public presentation only. The catalog and the existing configuration builder remain authoritative.
export function buildPublicComboSteps<R extends RuleShape, G extends GroupShape>(
  rules: readonly R[], groups: readonly G[], comboIngredientSelections: Record<string, ComboIngredientDraft>,
): PublicComboStep<R, G>[] {
  const steps: PublicComboStep<R, G>[] = [];

  for (const rule of rules) {
    for (let unit = 0; unit < rule.quantity; unit += 1) {
      const selectionKey = String(rule.id) + ":" + String(unit);
      const suffix = rule.quantity > 1 ? " " + String(unit + 1) : "";

      if (rule.sizes.length !== 1) {
        steps.push({
          kind: "combo-size",
          key: "size:" + selectionKey,
          rule,
          unit,
          title: "Tamaño pizza" + suffix,
        });
      }

      if (rule.ingredientCount) {
        const draft = comboIngredientSelections[selectionKey] ?? {};
        for (const [index, section] of comboIngredientSections(draft).entries()) {
          steps.push({
            kind: "combo-flavor",
            key: (index === 0 ? "flavor:" : "second-half:") + selectionKey,
            ingredientSection: index === 0 ? 0 : 1,
            rule,
            unit,
            title: (draft.mode === "HALF_HALF" ? section.label : "Ingredientes de la pizza") + suffix,
          });
        }
      } else if (rule.flavors.length !== 1) {
        steps.push({
          kind: "combo-flavor",
          key: "flavor:" + selectionKey,
          rule,
          unit,
          title: "Sabor pizza" + suffix,
        });
      }
    }
  }

  for (const group of groups) {
    const automaticallySelected =
      group.options.length === 1 &&
      group.minSelections === 1 &&
      group.maxSelections === 1;

    if (!automaticallySelected && !(group.options.length === 0 && group.minSelections === 0)) {
      steps.push({
        kind: "combo-group",
        key: "group:" + String(group.id),
        group,
        title: group.name,
      });
    }
  }

  if (steps.length === 0) {
    steps.push({
      kind: "combo-review",
      key: "ready",
      title: "Combo listo",
    });
  }

  return steps;
}
