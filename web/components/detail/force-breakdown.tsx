import type { NumericMetricKey, SimRow } from "@/lib/types";
import { METRICS } from "@/lib/metrics";
import { formatNumber } from "@/lib/format";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-slate-100 py-2 text-sm last:border-0 dark:border-slate-800">
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

interface WingPart {
  label: string;
  dfKey: NumericMetricKey;
  dragKey: NumericMetricKey;
}

const FW_PARTS: WingPart[] = [
  { label: "EL1", dfKey: "EL1_df", dragKey: "EL1_drag" },
  { label: "EL2", dfKey: "EL2_df", dragKey: "EL2_drag" },
  { label: "EL3", dfKey: "EL3_df", dragKey: "EL3_drag" },
  { label: "Footplate", dfKey: "footplate_df", dragKey: "footplate_drag" },
  { label: "Tusk", dfKey: "tusk_df", dragKey: "tusk_drag" },
  { label: "Flag", dfKey: "flag_df", dragKey: "flag_drag" },
];

const RW_PARTS: WingPart[] = [
  { label: "EL4", dfKey: "EL4_df", dragKey: "EL4_drag" },
  { label: "EL5", dfKey: "EL5_df", dragKey: "EL5_drag" },
  { label: "EL6", dfKey: "EL6_df", dragKey: "EL6_drag" },
  { label: "EL7", dfKey: "EL7_df", dragKey: "EL7_drag" },
  { label: "Endplate", dfKey: "endplate_df", dragKey: "endplate_drag" },
  { label: "Swan Neck", dfKey: "swan_neck_df", dragKey: "swan_neck_dragf" },
  { label: "Carbon Rod", dfKey: "carbon_rod_df", dragKey: "carbon_rod_drag" },
];

function WingBreakdownCard({
  title,
  parts,
  row,
}: {
  title: string;
  parts: WingPart[];
  row: SimRow;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-[1fr_auto_auto] gap-x-4 border-b border-slate-100 pb-2 text-xs font-medium text-slate-400 dark:border-slate-800 dark:text-slate-500">
          <span>Part</span>
          <span className="text-right">DF</span>
          <span className="text-right">Drag</span>
        </div>
        {parts.map((p) => (
          <div
            key={p.label}
            className="grid grid-cols-[1fr_auto_auto] items-center gap-x-4 border-b border-slate-100 py-2 text-sm last:border-0 dark:border-slate-800"
          >
            <span className="text-slate-500 dark:text-slate-400">{p.label}</span>
            <span className="text-right font-medium">
              {formatNumber(row[p.dfKey], { unit: "N" })}
            </span>
            <span className="text-right font-medium">
              {formatNumber(row[p.dragKey], { unit: "N" })}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

export function ForceBreakdown({ row }: { row: SimRow }) {
  const downforce = METRICS.filter((m) => m.group === "downforce");
  const drag = METRICS.filter((m) => m.group === "drag");
  const areaCoefficient = METRICS.filter((m) => m.group === "area-coefficient");
  const cop = METRICS.filter((m) => m.group === "cop");
  const radiator = METRICS.filter((m) => m.group === "radiator");
  const mesh = METRICS.filter((m) => m.group === "mesh");

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Card>
        <CardHeader>
          <CardTitle>Downforce</CardTitle>
        </CardHeader>
        <CardContent>
          {downforce.map((m) => (
            <Row key={m.key} label={m.label} value={formatNumber(row[m.key], { unit: m.unit })} />
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Drag</CardTitle>
        </CardHeader>
        <CardContent>
          {drag.map((m) => (
            <Row key={m.key} label={m.label} value={formatNumber(row[m.key], { unit: m.unit })} />
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Area and Coefficients</CardTitle>
        </CardHeader>
        <CardContent>
          {areaCoefficient.map((m) => (
            <Row key={m.key} label={m.label} value={formatNumber(row[m.key], { unit: m.unit })} />
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Center of Pressure</CardTitle>
        </CardHeader>
        <CardContent>
          {cop.map((m) => (
            <Row key={m.key} label={m.label} value={formatNumber(row[m.key], { unit: m.unit })} />
          ))}
        </CardContent>
      </Card>
      <WingBreakdownCard title="Front Wing Breakdown" parts={FW_PARTS} row={row} />
      <WingBreakdownCard title="Rear Wing Breakdown" parts={RW_PARTS} row={row} />
      <Card>
        <CardHeader>
          <CardTitle>Radiator</CardTitle>
        </CardHeader>
        <CardContent>
          {radiator.map((m) => (
            <Row key={m.key} label={m.label} value={formatNumber(row[m.key], { unit: m.unit })} />
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Sim Metadata</CardTitle>
        </CardHeader>
        <CardContent>
          {mesh.map((m) => (
            <Row key={m.key} label={m.label} value={formatNumber(row[m.key], { unit: m.unit })} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
