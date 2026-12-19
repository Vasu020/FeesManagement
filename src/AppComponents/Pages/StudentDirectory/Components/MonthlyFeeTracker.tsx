import type { MonthlyFeeStatus } from "../types";
import { T } from "../utils/theme";

const money = (amount: number) =>
  `₹${Number(amount || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

export const MonthlyFeeTracker = ({
  months,
  onChange,
  loading,
  session,
}: {
  months: MonthlyFeeStatus[];
  onChange: (
    monthName: string,
    field: "is_paid" | "late_fee_paid",
    value: boolean,
  ) => void;
  loading: boolean;
  session: string;
}) => {
  const totalDue = months.reduce((sum, month) => sum + month.fee_amount, 0);
  const totalPaid = months.reduce(
    (sum, month) => sum + (month.is_paid ? month.fee_amount : 0),
    0,
  );
  const remaining = Math.max(totalDue - totalPaid, 0);
  const lateFeeTotal = months.reduce(
    (sum, month) => sum + month.late_fee_charges,
    0,
  );
  const lateFeePaid = months.reduce(
    (sum, month) =>
      sum + (month.late_fee_paid ? month.late_fee_charges : 0),
    0,
  );

  return (
    <section
      aria-label="Monthly fee tracking"
      style={{
        border: `1px solid ${T.line}`,
        borderRadius: 10,
        overflow: "hidden",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 10,
          padding: "12px 14px",
          background: T.subtle,
          borderBottom: `1px solid ${T.line}`,
        }}
      >
        <div>
          <div style={{ color: T.text, fontSize: 13, fontWeight: 700 }}>
            Monthly fee status
          </div>
          <div style={{ color: T.muted, fontSize: 11, marginTop: 3 }}>
            Session {session || "—"} · Mark a month paid to calculate totals.
          </div>
        </div>
        {loading && (
          <span style={{ color: T.muted, fontSize: 11 }}>Loading months…</span>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))",
          gap: 8,
          padding: 12,
        }}
      >
        {[
          { label: "Tuition billed", value: totalDue, color: T.text },
          { label: "Tuition paid", value: totalPaid, color: "#047857" },
          {
            label: "Tuition balance",
            value: remaining,
            color: remaining > 0 ? "#B91C1C" : "#047857",
          },
          {
            label: "Late fees pending",
            value: Math.max(lateFeeTotal - lateFeePaid, 0),
            color: lateFeeTotal > lateFeePaid ? "#B45309" : "#047857",
          },
        ].map((item) => (
          <div
            key={item.label}
            style={{
              border: `1px solid ${T.line}`,
              borderRadius: 8,
              padding: "9px 10px",
            }}
          >
            <div
              style={{
                color: T.muted,
                fontSize: 9,
                textTransform: "uppercase",
                letterSpacing: ".04em",
              }}
            >
              {item.label}
            </div>
            <div style={{ color: item.color, fontSize: 14, fontWeight: 700, marginTop: 3 }}>
              {money(item.value)}
            </div>
          </div>
        ))}
      </div>

      <div style={{ overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            minWidth: 590,
            borderCollapse: "collapse",
            fontSize: 12,
          }}
        >
          <thead>
            <tr style={{ background: "#F8FAFC", color: T.muted, textAlign: "left" }}>
              {["Month / due date", "Tuition", "Paid", "Late fee", "Late fee paid"].map(
                (heading) => (
                  <th
                    key={heading}
                    scope="col"
                    style={{
                      padding: "9px 10px",
                      fontSize: 10,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {heading}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {months.map((month) => (
              <tr
                key={`${month.due_year}-${month.due_month}`}
                style={{ borderTop: `1px solid ${T.line}` }}
              >
                <td style={{ padding: "9px 10px", color: T.text, whiteSpace: "nowrap" }}>
                  <strong>{month.due_month}</strong> {month.due_year}
                  <div style={{ color: T.muted, fontSize: 10, marginTop: 2 }}>
                    Due {month.due_date}
                  </div>
                </td>
                <td style={{ padding: "9px 10px", whiteSpace: "nowrap" }}>
                  {money(month.fee_amount)}
                </td>
                <td style={{ padding: "9px 10px" }}>
                  <label
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      cursor: loading ? "not-allowed" : "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={month.is_paid}
                      disabled={loading}
                      aria-label={`${month.is_paid ? "Mark" : "Mark"} ${month.due_month} ${month.due_year} tuition as ${month.is_paid ? "unpaid" : "paid"}`}
                      onChange={(event) =>
                        onChange(month.due_month, "is_paid", event.target.checked)
                      }
                    />
                    <span style={{ color: month.is_paid ? "#047857" : T.muted }}>
                      {month.is_paid
                        ? `Paid${month.paid_at ? ` · ${month.paid_at}` : ""}`
                        : "Pending"}
                    </span>
                  </label>
                </td>
                <td style={{ padding: "9px 10px", color: "#92400E", whiteSpace: "nowrap" }}>
                  {month.late_fee_charges > 0 ? money(month.late_fee_charges) : "—"}
                </td>
                <td style={{ padding: "9px 10px" }}>
                  {month.late_fee_charges > 0 ? (
                    <label
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        cursor: loading ? "not-allowed" : "pointer",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={month.late_fee_paid}
                        disabled={loading}
                        aria-label={`Mark ${month.due_month} ${month.due_year} late fee ${month.late_fee_paid ? "unpaid" : "paid"}`}
                        onChange={(event) =>
                          onChange(
                            month.due_month,
                            "late_fee_paid",
                            event.target.checked,
                          )
                        }
                      />
                      <span
                        style={{
                          color: month.late_fee_paid ? "#047857" : T.muted,
                        }}
                      >
                        {month.late_fee_paid ? "Paid" : "Pending"}
                      </span>
                    </label>
                  ) : (
                    <span style={{ color: T.muted }}>—</span>
                  )}
                </td>
              </tr>
            ))}
            {months.length === 0 && (
              <tr>
                <td
                  colSpan={5}
                  style={{ padding: 16, textAlign: "center", color: T.muted }}
                >
                  Monthly schedule will appear after selecting a class.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div
        style={{
          padding: "9px 12px",
          borderTop: `1px solid ${T.line}`,
          color: T.muted,
          fontSize: 10,
        }}
      >
        Checking a month records full payment for that month. Partial amounts are
        not supported in this view.
      </div>
    </section>
  );
};
