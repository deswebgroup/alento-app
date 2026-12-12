ALTER TABLE "ComboPizzaRule" ADD COLUMN "ingredientCount" INTEGER NOT NULL DEFAULT 0;
ALTER TABLE "ComboPizzaSizeOption" ADD COLUMN "fixedComboPrice" DECIMAL(12,2);
