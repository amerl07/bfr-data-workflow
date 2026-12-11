import Papa from "papaparse";
import type { SimRow } from "./types";
import { parseRawForceValues } from "./rawForceValues";

export const DEFAULT_DATA_URL =
  "https://raw.githubusercontent.com/amerl07/bfr-data-workflow/main/data/results.csv";

function toNumber(v: string | undefined): number | null {
  if (v === undefined || v === null) return null;
  const trimmed = v.trim();
  if (trimmed === "") return null;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : null;
}

function parseDate(yyyymmdd: string | undefined): Date | null {
  if (!yyyymmdd || yyyymmdd.length !== 8) return null;
  const year = Number(yyyymmdd.slice(0, 4));
  const month = Number(yyyymmdd.slice(4, 6));
  const day = Number(yyyymmdd.slice(6, 8));
  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    return null;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  return Number.isNaN(date.getTime()) ? null : date;
}

function splitRefs(v: string | undefined): string[] {
  if (!v) return [];
  return v
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
}

/** Mirrors `sim_filename_parser.py::_SWEEP_TYPE_ALIASES` on the ingestion
 * side (see CONTRIBUTING.md's sweep-type-codes section): case-insensitive,
 * and CORNER/STRAIGHT (the pre-2026-08-01 codes) alias to
 * CORNERING/STRAIGHTLINE. Applied here too, not just at ingestion, because
 * data/results.csv has rows added by hand (see its git history) that never
 * went through the Python parser and so kept their original casing/code --
 * without this, the filter sidebar and detail views split one sweep type
 * into multiple case- or spelling-variant entries. Every other sweep type
 * code is left exactly as written, same "don't invent" rule as the Python
 * side. */
const SWEEP_TYPE_ALIASES: Record<string, string> = {
  CORNER: "CORNERING",
  CORNERING: "CORNERING",
  STRAIGHT: "STRAIGHTLINE",
  STRAIGHTLINE: "STRAIGHTLINE",
};

export function normalizeSweepType(raw: string): string {
  if (!raw) return raw;
  return SWEEP_TYPE_ALIASES[raw.toUpperCase()] ?? raw;
}

/** Pure CSV-text -> SimRow[] parser, split out from fetchResults so it's testable
 * without a network call. */
export function parseResultsCsv(csvText: string): SimRow[] {
  // Normalize line endings first: Papa auto-detects the newline from the
  // first line, so a single bare "\n" row in a CRLF file (e.g. left by a
  // hand edit) gets merged with the following row and silently disappears.
  const { data } = Papa.parse<Record<string, string>>(csvText.replace(/\r\n?/g, "\n"), {
    header: true,
    skipEmptyLines: true,
  });

  return data
    .filter((row) => (row.job_name ?? "").trim() !== "")
    .map((row) => {
      // Fallback to raw_force_values for rows ingested before B27 report
      // renames / FW breakdown columns were added to results.csv.
      const raw = parseRawForceValues(row.raw_force_values ?? "");
      const fromRaw = (key: string) => raw.get(key)?.value ?? null;
      return {
      job_name: row.job_name.trim(),
      post_zip_name: row.post_zip_name ?? "",
      component: row.component ?? "",
      sweep_type: normalizeSweepType(row.sweep_type ?? ""),
      isolated_vs_fullcar: row.isolated_vs_fullcar ?? "",
      date: row.date ?? "",
      dateObj: parseDate(row.date),
      owner_initials: row.owner_initials ?? "",
      raw_force_values: row.raw_force_values ?? "",

      // Downforce panel
      full_car_df: toNumber(row.full_car_df),
      total_aero_df: toNumber(row.total_aero_df),
      body_df: toNumber(row.body_df) ?? fromRaw("chassis df"),
      fw_df: toNumber(row.fw_df),
      rw_df: toNumber(row.rw_df),
      ut_df: toNumber(row.ut_df),
      wheel_df: toNumber(row.wheel_df),
      endplate_df: toNumber(row.endplate_df),
      swan_neck_df: toNumber(row.swan_neck_df),
      carbon_rod_df: toNumber(row.carbon_rod_df),
      EL4_df: toNumber(row.EL4_df),
      EL5_df: toNumber(row.EL5_df),
      EL6_df: toNumber(row.EL6_df),
      EL7_df: toNumber(row.EL7_df),

      // Front Wing breakdown
      EL1_df: toNumber(row.EL1_df) ?? fromRaw("el1 df"),
      EL2_df: toNumber(row.EL2_df) ?? fromRaw("el2 df"),
      EL3_df: toNumber(row.EL3_df) ?? fromRaw("el3 df"),
      footplate_df: toNumber(row.footplate_df) ?? fromRaw("footplate df"),
      tusk_df: toNumber(row.tusk_df) ?? fromRaw("tusk df"),
      flag_df: toNumber(row.flag_df) ?? fromRaw("flag df"),
      EL1_drag: toNumber(row.EL1_drag) ?? fromRaw("el1 drag"),
      EL2_drag: toNumber(row.EL2_drag) ?? fromRaw("el2 drag"),
      EL3_drag: toNumber(row.EL3_drag) ?? fromRaw("el3 drag"),
      footplate_drag: toNumber(row.footplate_drag) ?? fromRaw("footplate drag"),
      tusk_drag: toNumber(row.tusk_drag) ?? fromRaw("tusk drag"),
      flag_drag: toNumber(row.flag_drag) ?? fromRaw("flag drag"),

      // Drag panel
      full_car_drag: toNumber(row.full_car_drag),
      body_drag: toNumber(row.body_drag) ?? fromRaw("chassis drag"),
      fw_drag: toNumber(row.fw_drag),
      rw_drag: toNumber(row.rw_drag),
      ut_drag: toNumber(row.ut_drag),
      wheel_drag: toNumber(row.wheel_drag),
      endplate_drag: toNumber(row.endplate_drag),
      swan_neck_dragf: toNumber(row.swan_neck_dragf),
      carbon_rod_drag: toNumber(row.carbon_rod_drag),
      EL4_drag: toNumber(row.EL4_drag),
      EL5_drag: toNumber(row.EL5_drag),
      EL6_drag: toNumber(row.EL6_drag),
      EL7_drag: toNumber(row.EL7_drag),

      // Area and Coefficients panel
      frontal_area: toNumber(row.frontal_area),
      RW_area: toNumber(row.RW_area),
      FW_area: toNumber(row.FW_area),
      UT_area: toNumber(row.UT_area),
      ClA: toNumber(row.ClA),
      CdA: toNumber(row.CdA),

      // Center of Pressure panel
      full_car_CoP: toNumber(row.full_car_CoP),
      full_car_CoP_meters: toNumber(row.full_car_CoP_meters) ?? fromRaw("full car cop m"),
      UT_CoP_meters: toNumber(row.UT_CoP_meters) ?? fromRaw("ut cop m"),
      RW_CoP_meters: toNumber(row.RW_CoP_meters) ?? fromRaw("rw cop m"),

      // Radiator panel
      radiator_MFR: toNumber(row.radiator_MFR),
      inlet_MF_averaged_pressure: toNumber(row.inlet_MF_averaged_pressure),
      outlet_MF_averaged_pressure: toNumber(row.outlet_MF_averaged_pressure),
      pressure_drop: toNumber(row.pressure_drop),

      // Sim Metadata panel
      cell_count: toNumber(row.cell_count),

      swept_variable: row.swept_variable ?? "",
      swept_range: row.swept_range ?? "",
      swept_value: toNumber(row.swept_value),
      swept_value_unit: row.swept_value_unit ?? "",

      scene_image_refs: splitRefs(row.scene_image_refs),
      source_drive_folder: row.source_drive_folder ?? "",
      field_data_refs: (row.field_data_refs ?? "").trim(),
      };
    });
}

export async function fetchResults(url: string = DEFAULT_DATA_URL): Promise<SimRow[]> {
  const res = await fetch(url, { cache: "no-store" });
  if (!res.ok) {
    throw new Error(`Failed to fetch results.csv (${res.status} ${res.statusText})`);
  }
  const text = await res.text();
  return parseResultsCsv(text);
}
