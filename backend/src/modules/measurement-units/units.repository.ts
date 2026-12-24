import { query } from "../../config/database";

export interface UnitRow {
  unit_id: number;
  unit_name: string;
  unit_symbol: string;
  description: string | null;
}

export const unitsRepository = {
  async listAll(): Promise<UnitRow[]> {
    const res = await query<UnitRow>(
      `SELECT unit_id, unit_name, unit_symbol, description
       FROM measurement_units
       ORDER BY unit_id ASC`
    );
    return res.rows;
  },
};
