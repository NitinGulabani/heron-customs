import { lockRow, transaction } from "@/providers/database";

// Runs the change while nobody else can change the declaration, or the
// rules and settings that it depends on
const changeDeclaration = async <T>(
  id: number,
  organisationId: number,
  change: () => Promise<T>,
): Promise<T> => {
  return transaction(
    async () => {
      await lockRow({ table: "organisations", id: organisationId, organisationId, mode: "share" });
      await lockRow({ table: "declarations", id, organisationId, mode: "update" });
      return change();
    },
    { timeout: 30_000 },
  );
};

export { changeDeclaration };
