import { unitsRepository } from "./units.repository";

export const unitsService = {
  async listUnits() {
    const rows = await unitsRepository.listAll();
    return rows.map((row) => ({
      id: row.unit_id,
      name: row.unit_name,
      symbol: row.unit_symbol,
      description: row.description ?? "",
    }));
  },
};
