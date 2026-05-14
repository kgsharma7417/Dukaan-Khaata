import { useState, useEffect, useCallback } from "react";
import "./responsive.css";
import "./brand.css";

import { calcByaaj, initials, rupees } from "./lib/girviUtils";
import { cloudLoad, cloudSave } from "./lib/girviStorage";

const COLORS = {
  bg: "#FDFAF5",
  card: "#FFFFFF",
  primary: "#1a472a",
  accent: "#c8a84b",
  danger: "#b91c1c",
  muted: "#6b7280",
  border: "#e5e0d5",
  tagGreen: { bg: "#dcfce7", text: "#166534" },
  tagAmber: { bg: "#fef3c7", text: "#92400e" },
  tagRed: { bg: "#fee2e2", text: "#991b1b" },
};

// utils moved to ./lib

// ─── Components ────────────────────────────────────────────────────────────

function StatusBar({ state, text }) {
  const colors = { ok: "#16a34a", err: "#dc2626", loading: "#d97706" };
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 6,
        fontSize: 12,
        color: COLORS.muted,
        justifyContent: "flex-end",
        padding: "4px 0 12px",
      }}
    >
      <span
        style={{
          width: 7,
          height: 7,
          borderRadius: "50%",
          background: colors[state] || colors.loading,
          display: "inline-block",
          animation: state === "loading" ? "pulse 1s infinite" : "none",
        }}
      />
      {text}
    </div>
  );
}

function Tag({ label, type = "green" }) {
  const c =
    COLORS["tag" + type.charAt(0).toUpperCase() + type.slice(1)] ||
    COLORS.tagGreen;
  return (
    <span
      style={{
        fontSize: 11,
        padding: "3px 10px",
        borderRadius: 20,
        background: c.bg,
        color: c.text,
        fontWeight: 500,
      }}
    >
      {label}
    </span>
  );
}

function Avatar({ name }) {
  return (
    <div
      style={{
        width: 44,
        height: 44,
        borderRadius: "50%",
        background: "#e8f5e9",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 16,
        fontWeight: 600,
        color: COLORS.primary,
        flexShrink: 0,
        border: `2px solid ${COLORS.accent}44`,
      }}
    >
      {initials(name)}
    </div>
  );
}

function TotalBox({ b }) {
  return (
    <div
      style={{
        background: "#fafaf7",
        border: `0.5px solid ${COLORS.border}`,
        borderRadius: 10,
        padding: "10px 12px",
        marginBottom: 10,
        display: "grid",
        gridTemplateColumns: "1fr 1fr 1fr",
        gap: 6,
        textAlign: "center",
      }}
    >
      {[
        { label: "Mool raqam", val: rupees(b.raqam), color: "#166534" },
        { label: "Byaaj ab tak", val: rupees(b.byaaj), color: "#92400e" },
        { label: "Kul dena hai", val: rupees(b.total), color: "#1e40af" },
      ].map((item) => (
        <div key={item.label}>
          <div style={{ fontSize: 10, color: COLORS.muted, marginBottom: 3 }}>
            {item.label}
          </div>
          <div style={{ fontSize: 15, fontWeight: 700, color: item.color }}>
            {item.val}
          </div>
        </div>
      ))}
      <div
        style={{
          gridColumn: "1/-1",
          fontSize: 11,
          color: COLORS.muted,
          marginTop: 2,
        }}
      >
        🕐 {b.days} din se girvi rakha hai
      </div>
    </div>
  );
}

function CustomerCard({ c, onEdit, onDelete, onToggleWapas }) {
  const b = calcByaaj(c.raqam, c.byaajDar, c.tarikh);
  const [confirmDel, setConfirmDel] = useState(false);

  // ✅ Yahan edit karo (card UI/labels/icons)
  const CARD_PROPS = {
    header: {
      villagePrefix: "📍",
      nameFontSize: 16,
      nameWeight: 600,
    },
    meta: {
      items: [
        { label: "Raqam diya", value: (x) => rupees(parseFloat(x.raqam) || 0) },
        {
          label: "Byaaj dar",
          value: (x) => (x.byaajDar ? `${x.byaajDar}% / maah` : "—"),
        },
        {
          label: "Tarikh",
          value: (x) =>
            x.tarikh ? new Date(x.tarikh).toLocaleDateString("hi-IN") : "—",
        },
        { label: "Mobile", value: (x) => x.mobile || "—" },
      ],
    },
    saamaan: {
      prefixIcon: "📦",
      label: "Saamaan:",
    },
    notes: {
      prefixIcon: "📝",
    },
    tags: {
      activeLabel: "Girvi chal raha",
      wapasLabel: "✓ Wapas ho gaya",
    },
    actions: {
      editIcon: "✏️",
      deleteIcon: "🗑️",
      wapasIcon: (isWapas) => (isWapas ? "↩️" : "✓"),
      editLabel: "Edit",
      wapasLabel: (isWapas) => (isWapas ? "Reopen" : "Wapas hua"),
      confirmDeleteText: (name) => `${name} ka record delete karna chahte ho?`,
      confirmDeleteBtn: "Haan, delete karo",
      cancelDeleteBtn: "Nahi",
    },
  };

  // "Wapas" values ko separate button se show karne ke liye
  const [showWapasInfo, setShowWapasInfo] = useState(false);
  const wapasInfo = c.wapas
    ? `✓ Wapas ho gaya • updated: ${new Date(c.updatedAt).toLocaleString(
        "hi-IN",
      )}`
    : "";

  const dayTag = () => {
    if (c.wapas) return null;
    if (!b) return null;
    if (b.days > 180) return <Tag label="180+ din" type="red" />;
    if (b.days > 90) return <Tag label="90+ din" type="amber" />;
    return null;
  };

  return (
    <div
      style={{
        background: COLORS.card,
        border: `0.5px solid ${COLORS.border}`,
        borderRadius: 14,
        padding: "14px 16px",
        marginBottom: 10,
        transition: "border-color 0.2s",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 10,
          marginBottom: 10,
        }}
      >
        <Avatar name={c.naam} />
        <div style={{ flex: 1 }}>
          <div
            style={{
              fontSize: CARD_PROPS.header.nameFontSize,
              fontWeight: CARD_PROPS.header.nameWeight,
              color: COLORS.primary,
            }}
          >
            {c.naam}
          </div>
          <div style={{ fontSize: 12, color: COLORS.muted }}>
            {CARD_PROPS.header.villagePrefix} {c.village || "—"}
          </div>
        </div>
      </div>

      {/* Meta */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: "6px 12px",
          marginBottom: 10,
        }}
      >
        {CARD_PROPS.meta.items.map((item) => {
          const val = item.value(c);
          return (
            <div key={item.label}>
              <div
                style={{ fontSize: 10, color: COLORS.muted, marginBottom: 2 }}
              >
                {item.label}
              </div>
              <div style={{ fontSize: 13, fontWeight: 500, color: "#111" }}>
                {val}
              </div>
            </div>
          );
        })}
      </div>

      {/* Saamaan */}
      {c.saamaan && (
        <div
          style={{
            background: "#fafaf7",
            border: `0.5px solid ${COLORS.border}`,
            borderRadius: 8,
            padding: "8px 10px",
            marginBottom: 10,
            fontSize: 13,
            color: COLORS.muted,
          }}
        >
          {CARD_PROPS.saamaan.prefixIcon}{" "}
          <strong style={{ color: "#111" }}>{CARD_PROPS.saamaan.label}</strong>{" "}
          {c.saamaan}
        </div>
      )}

      {/* Notes */}
      {c.notes && (
        <div
          style={{
            fontSize: 12,
            color: COLORS.muted,
            marginBottom: 10,
            fontStyle: "italic",
          }}
        >
          {CARD_PROPS.notes.prefixIcon} {c.notes}
        </div>
      )}

      {/* Total Box */}
      {b && !c.wapas && <TotalBox b={b} />}

      {/* Tags */}
      <div
        style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}
      >
        {c.wapas ? (
          <Tag label={CARD_PROPS.tags.wapasLabel} type="green" />
        ) : (
          <Tag label={CARD_PROPS.tags.activeLabel} type="amber" />
        )}
        {dayTag()}
      </div>

      <hr
        style={{
          border: "none",
          borderTop: `0.5px solid ${COLORS.border}`,
          marginBottom: 10,
        }}
      />

      {/* Actions */}
      {confirmDel ? (
        <div
          style={{
            background: "#fff5f5",
            borderRadius: 8,
            padding: "10px 12px",
            border: `0.5px solid #fca5a5`,
          }}
        >
          <div style={{ fontSize: 13, color: COLORS.danger, marginBottom: 8 }}>
            <strong>{c.naam}</strong>{" "}
            {CARD_PROPS.actions
              .confirmDeleteText(c.naam)
              .replace(`${c.naam} `, "")}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              onClick={() => {
                setConfirmDel(false);
                onDelete(c.id);
              }}
              style={{
                fontSize: 12,
                padding: "0 12px",
                height: 30,
                color: COLORS.danger,
                borderColor: "#fca5a5",
                background: "transparent",
                borderRadius: 8,
                border: `0.5px solid #fca5a5`,
                cursor: "pointer",
              }}
            >
              {CARD_PROPS.actions.confirmDeleteBtn}
            </button>
            <button
              onClick={() => setConfirmDel(false)}
              style={{
                fontSize: 12,
                padding: "0 12px",
                height: 30,
                background: "transparent",
                border: `0.5px solid ${COLORS.border}`,
                borderRadius: 8,
                cursor: "pointer",
                color: "#111",
              }}
            >
              {CARD_PROPS.actions.cancelDeleteBtn}
            </button>
          </div>
        </div>
      ) : (
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Btn
            onClick={() => onEdit(c.id)}
            icon={CARD_PROPS.actions.editIcon}
            label={CARD_PROPS.actions.editLabel}
          />
          <Btn
            onClick={() => onToggleWapas(c.id)}
            icon={CARD_PROPS.actions.wapasIcon(!!c.wapas)}
            label={CARD_PROPS.actions.wapasLabel(!!c.wapas)}
          />

          {c.wapas && (
            <button
              onClick={() => setShowWapasInfo((v) => !v)}
              style={{
                fontSize: 12,
                padding: "0 12px",
                height: 30,
                background: "transparent",
                border: `0.5px solid ${COLORS.border}`,
                borderRadius: 8,
                cursor: "pointer",
                color: "#111",
                display: "flex",
                alignItems: "center",
                gap: 4,
                whiteSpace: "nowrap",
              }}
            >
              ℹ️ Wapas Details
            </button>
          )}

          <Btn
            onClick={() => setConfirmDel(true)}
            icon={CARD_PROPS.actions.deleteIcon}
            label=""
            danger
          />
        </div>
      )}

      {showWapasInfo && c.wapas && (
        <div
          style={{
            marginTop: 10,
            background: "#ecfdf5",
            border: `0.5px solid rgba(16, 185, 129, 0.4)`,
            borderRadius: 10,
            padding: "10px 12px",
            fontSize: 13,
            color: "#065f46",
          }}
        >
          {wapasInfo}
        </div>
      )}
    </div>
  );
}

function Btn({ onClick, icon, label, danger }) {
  return (
    <button
      onClick={onClick}
      style={{
        fontSize: 12,
        padding: "0 12px",
        height: 30,
        background: "transparent",
        border: `0.5px solid ${danger ? "#fca5a5" : COLORS.border}`,
        borderRadius: 8,
        cursor: "pointer",
        color: danger ? COLORS.danger : "#111",
        display: "flex",
        alignItems: "center",
        gap: 4,
      }}
    >
      {icon} {label}
    </button>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label
        style={{
          fontSize: 12,
          color: COLORS.muted,
          display: "block",
          marginBottom: 4,
        }}
      >
        {label}
      </label>
      {children}
    </div>
  );
}

function inputStyle() {
  return {
    width: "100%",
    fontSize: 13,
    padding: "8px 10px",
    border: `0.5px solid ${COLORS.border}`,
    borderRadius: 8,
    background: COLORS.bg,
    color: "#111",
    outline: "none",
    boxSizing: "border-box",
  };
}

function CustomerForm({ editId, customers, onSave, onCancel }) {
  const existing = editId ? customers.find((c) => c.id === editId) : {};
  const [form, setForm] = useState({
    naam: existing?.naam || "",
    village: existing?.village || "",
    mobile: existing?.mobile || "",
    tarikh: existing?.tarikh || "",
    raqam: existing?.raqam || "",
    byaajDar: existing?.byaajDar || "",
    saamaan: existing?.saamaan || "",
    notes: existing?.notes || "",
  });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handleSave = () => {
    if (!form.naam.trim() || !form.village.trim()) {
      alert("Naam aur Village zaroori hai!");
      return;
    }
    const obj = {
      id: editId || Date.now().toString(),
      ...form,
      raqam: Math.round(parseFloat(form.raqam) || 0).toString(),
      wapas: editId ? existing?.wapas || false : false,
      updatedAt: new Date().toISOString(),
    };
    onSave(obj);
  };

  return (
    <div
      style={{
        background: COLORS.card,
        border: `0.5px solid ${COLORS.border}`,
        borderRadius: 14,
        padding: 16,
        marginBottom: 14,
      }}
    >
      <div
        style={{
          fontSize: 16,
          fontWeight: 600,
          color: COLORS.primary,
          marginBottom: 14,
        }}
      >
        {editId ? "✏️ Customer Edit Karo" : "➕ Naya Customer Jodo"}
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 8,
          marginBottom: 8,
        }}
      >
        <Field label="Naam *">
          <input
            style={inputStyle()}
            value={form.naam}
            onChange={set("naam")}
            placeholder="Ramesh Kumar"
          />
        </Field>
        <Field label="Village *">
          <input
            style={inputStyle()}
            value={form.village}
            onChange={set("village")}
            placeholder="Khandoli"
          />
        </Field>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 8,
          marginBottom: 8,
        }}
      >
        <Field label="Mobile">
          <input
            style={inputStyle()}
            value={form.mobile}
            onChange={set("mobile")}
            placeholder="9876543210"
          />
        </Field>
        <Field label="Tarikh">
          <input
            type="date"
            style={inputStyle()}
            value={form.tarikh}
            onChange={set("tarikh")}
          />
        </Field>
      </div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 8,
          marginBottom: 8,
        }}
      >
        <Field label="Raqam diya (₹)">
          <input
            type="number"
            step="1"
            style={inputStyle()}
            value={form.raqam}
            onChange={set("raqam")}
            placeholder="2000"
          />
        </Field>
        <Field label="Byaaj dar (% / maah)">
          <input
            type="number"
            step="0.1"
            style={inputStyle()}
            value={form.byaajDar}
            onChange={set("byaajDar")}
            placeholder="2"
          />
        </Field>
      </div>
      <div style={{ marginBottom: 8 }}>
        <Field label="Saamaan girvi rakha">
          <textarea
            style={{ ...inputStyle(), height: 60, resize: "vertical" }}
            value={form.saamaan}
            onChange={set("saamaan")}
            placeholder="Sona ki anguthi, chandi ki payal…"
          />
        </Field>
      </div>
      <div style={{ marginBottom: 12 }}>
        <Field label="Notes">
          <textarea
            style={{ ...inputStyle(), height: 50, resize: "vertical" }}
            value={form.notes}
            onChange={set("notes")}
            placeholder="Koi zaruri baat…"
          />
        </Field>
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <button
          onClick={handleSave}
          style={{
            fontSize: 13,
            padding: "0 18px",
            height: 36,
            background: COLORS.primary,
            color: "#fff",
            border: "none",
            borderRadius: 8,
            cursor: "pointer",
            fontWeight: 500,
          }}
        >
          ✓ {editId ? "Update" : "Save"}
        </button>
        <button
          onClick={onCancel}
          style={{
            fontSize: 13,
            padding: "0 14px",
            height: 36,
            background: "transparent",
            border: `0.5px solid ${COLORS.border}`,
            borderRadius: 8,
            cursor: "pointer",
            color: "#111",
          }}
        >
          Raho jane do
        </button>
      </div>
    </div>
  );
}

// ─── Main App ──────────────────────────────────────────────────────────────

export default function GirviLedger({ onGoWapas, onWapasCustomersReady }) {
  const [customers, setCustomers] = useState([]);
  const [status, setStatus] = useState({
    state: "loading",
    text: "Load ho raha hai…",
  });
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [showWapasAll, setShowWapasAll] = useState(false);
  const [toast, setToast] = useState("");

  const FILTERS = {
    wapas: "Chuti hui Chize",
    active: "Active Girvi",
    old: "1 Saal se Jyada Purani",
    all: "Sabhi Records",
  };

  const [filterMode] = useState("all"); // all | wapas | active | old

  useEffect(() => {
    cloudLoad()
      .then((data) => {
        setCustomers(data);
        setStatus({
          state: "ok",
          text: `${data.length} customers · Cloud synced`,
        });
      })
      .catch(() => {
        setStatus({ state: "err", text: "Load nahi hua" });
      });
  }, []);

  const fireToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  };

  const persist = useCallback(async (newList) => {
    setStatus({ state: "loading", text: "Save ho raha hai…" });
    try {
      await cloudSave(newList);
      setStatus({
        state: "ok",
        text: `${newList.length} customers · Cloud synced`,
      });
      fireToast("Saved! ✓");
    } catch {
      setStatus({ state: "err", text: "Save nahi hua" });
      fireToast("Error: save nahi hua");
    }
  }, []);

  const handleSave = async (obj) => {
    let updated;
    if (editId) {
      updated = customers.map((c) => (c.id === editId ? obj : c));
    } else {
      updated = [obj, ...customers];
    }
    setCustomers(updated);
    setShowForm(false);
    setEditId(null);
    await persist(updated);
  };

  const handleDelete = async (id) => {
    const updated = customers.filter((c) => c.id !== id);
    setCustomers(updated);
    await persist(updated);
  };

  const handleToggleWapas = async (id) => {
    const updated = customers.map((c) =>
      c.id === id
        ? { ...c, wapas: !c.wapas, updatedAt: new Date().toISOString() }
        : c,
    );
    setCustomers(updated);
    await persist(updated);
  };

  const filtered = customers
    .filter(
      (c) =>
        c.naam.toLowerCase().includes(search.toLowerCase()) ||
        (c.village || "").toLowerCase().includes(search.toLowerCase()),
    )
    .filter((c) => {
      if (filterMode === "all") return true;

      if (filterMode === "wapas") return !!c.wapas;
      if (filterMode === "active") return !c.wapas;

      // old: 1 saal se jyada purani
      if (filterMode === "old") {
        if (!c.tarikh) return false;
        const itemTime = new Date(c.tarikh).getTime();
        if (Number.isNaN(itemTime)) return false;
        const now = new Date().getTime();
        const daysOld = (now - itemTime) / 86400000;
        return daysOld > 365;
      }

      return true;
    });

  return (
    <div
      style={{
        background: COLORS.bg,
        minHeight: "100vh",
        fontFamily: "'Segoe UI', sans-serif",
      }}
    >
      <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:.3}} @keyframes slideUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}`}</style>

      {/* Header */}
      <div
        style={{
          background: COLORS.primary,
          padding: "16px 16px 14px",
          position: "sticky",
          top: 0,
          zIndex: 10,
        }}
      >
        <div
          style={{
            fontSize: 20,
            fontWeight: 700,
            color: "#fff",
            letterSpacing: 0.5,
          }}
        >
          🏪 Girvi Ledger
        </div>
        <div style={{ fontSize: 12, color: "#a7c4a0", marginTop: 2 }}>
          Customer ka pura hisaab
        </div>
        <div
          style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}
        >
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Naam ya village se dhundho…"
            style={{
              flex: "1 1 220px",
              fontSize: 14,
              padding: "8px 12px",
              borderRadius: 8,
              border: "none",
              background: "rgba(255,255,255,0.12)",
              color: "#fff",
              outline: "none",
            }}
          />

          <button
            onClick={() => {
              if (onGoWapas) {
                onWapasCustomersReady?.(customers.filter((c) => !!c.wapas));
                onGoWapas();
              } else {
                setShowWapasAll((v) => !v);
              }
            }}
            style={{
              fontSize: 13,
              padding: "0 16px",
              height: 38,
              background: "rgba(255,255,255,0.14)",
              color: "#fff",
              border: "1px solid rgba(255,255,255,0.22)",
              borderRadius: 8,
              cursor: "pointer",
              fontWeight: 600,
              whiteSpace: "nowrap",
              display: "flex",
              alignItems: "center",
              gap: 6,
            }}
          >
            <span>✓</span> Wapas Details
          </button>

          <button
            onClick={() => {
              setShowForm(true);
              setEditId(null);
            }}
            style={{
              fontSize: 13,
              padding: "0 16px",
              height: 38,
              background: COLORS.accent,
              color: "#1a1a1a",
              border: "none",
              borderRadius: 8,
              cursor: "pointer",
              fontWeight: 600,
              whiteSpace: "nowrap",
            }}
          >
            + Naya
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="gl-page" style={{ padding: 16, marginLeft: 276 }}>
        <StatusBar state={status.state} text={status.text} />

        {/* Wapas All Panel */}
        {showWapasAll && (
          <div
            style={{
              margin: "10px 0 14px",
              background: "#ecfdf5",
              border: "0.5px solid rgba(16, 185, 129, 0.35)",
              borderRadius: 12,
              padding: 14,
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 12,
                marginBottom: 12,
              }}
            >
              <div style={{ color: "#065f46", fontWeight: 700, fontSize: 14 }}>
                ✓ Wapas ho chuke saare records
              </div>
              <button
                onClick={() => setShowWapasAll(false)}
                style={{
                  fontSize: 12,
                  padding: "0 12px",
                  height: 30,
                  background: "transparent",
                  border: `0.5px solid rgba(16, 185, 129, 0.35)`,
                  borderRadius: 8,
                  cursor: "pointer",
                  color: "#065f46",
                }}
              >
                Close
              </button>
            </div>

            {customers.filter((c) => !!c.wapas).length === 0 ? (
              <div style={{ color: "#065f46", fontSize: 13 }}>
                Abhi koi wapas record nahi hai.
              </div>
            ) : (
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr",
                  gap: 10,
                  maxHeight: "55vh",
                  overflow: "auto",
                  paddingRight: 4,
                }}
              >
                {customers
                  .filter((c) => !!c.wapas)
                  .map((c) => (
                    <div
                      key={c.id}
                      style={{
                        background: "rgba(255,255,255,0.7)",
                        border: `0.5px solid rgba(16, 185, 129, 0.25)`,
                        borderRadius: 12,
                        padding: 12,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "flex-start",
                          gap: 10,
                          marginBottom: 8,
                        }}
                      >
                        <div>
                          <div
                            style={{
                              color: COLORS.primary,
                              fontWeight: 800,
                              fontSize: 14,
                            }}
                          >
                            {c.naam}
                          </div>
                          <div style={{ fontSize: 12, color: COLORS.muted }}>
                            📍 {c.village || "—"}
                          </div>
                        </div>
                        <div style={{ fontSize: 12, color: "#065f46" }}>
                          Updated:{" "}
                          {c.updatedAt
                            ? new Date(c.updatedAt).toLocaleString("hi-IN")
                            : "—"}
                        </div>
                      </div>

                      <div
                        style={{
                          display: "grid",
                          gridTemplateColumns: "1fr 1fr",
                          gap: "6px 12px",
                          marginBottom: 8,
                        }}
                      >
                        <div>
                          <div style={{ fontSize: 10, color: COLORS.muted }}>
                            Raqam
                          </div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>
                            {rupees(parseFloat(c.raqam) || 0)}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: 10, color: COLORS.muted }}>
                            Byaaj dar
                          </div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>
                            {c.byaajDar ? `${c.byaajDar}% / maah` : "—"}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: 10, color: COLORS.muted }}>
                            Tarikh
                          </div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>
                            {c.tarikh
                              ? new Date(c.tarikh).toLocaleDateString("hi-IN")
                              : "—"}
                          </div>
                        </div>
                        <div>
                          <div style={{ fontSize: 10, color: COLORS.muted }}>
                            Mobile
                          </div>
                          <div style={{ fontSize: 13, fontWeight: 600 }}>
                            {c.mobile || "—"}
                          </div>
                        </div>
                      </div>

                      {c.saamaan && (
                        <div
                          style={{
                            background: "#f7fee7",
                            border: `0.5px solid rgba(234, 179, 8, 0.25)`,
                            borderRadius: 10,
                            padding: "8px 10px",
                            marginBottom: c.notes ? 8 : 0,
                            color: "#92400e",
                            fontSize: 13,
                          }}
                        >
                          📦 <strong>Saamaan:</strong> {c.saamaan}
                        </div>
                      )}

                      {c.notes && (
                        <div
                          style={{
                            color: COLORS.muted,
                            fontStyle: "italic",
                            fontSize: 12,
                          }}
                        >
                          📝 {c.notes}
                        </div>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* Form */}
        {showForm && (
          <CustomerForm
            editId={editId}
            customers={customers}
            onSave={handleSave}
            onCancel={() => {
              setShowForm(false);
              setEditId(null);
            }}
          />
        )}

        {/* List */}
        {filtered.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "48px 16px",
              color: COLORS.muted,
            }}
          >
            <div style={{ fontSize: 36, marginBottom: 8 }}>👥</div>
            <div style={{ fontSize: 15 }}>Koi customer nahi mila</div>
            <div style={{ fontSize: 12, marginTop: 6 }}>
              Upar "+ Naya" button dabao
            </div>
          </div>
        ) : (
          <div className="gl-cards-grid" aria-label="Customers grid">
            {filtered.map((c) => (
              <CustomerCard
                key={c.id}
                c={c}
                onEdit={(id) => {
                  setEditId(id);
                  setShowForm(true);
                }}
                onDelete={handleDelete}
                onToggleWapas={handleToggleWapas}
              />
            ))}
          </div>
        )}
      </div>

      {/* Toast */}
      {toast && (
        <div
          style={{
            position: "fixed",
            bottom: 20,
            left: "50%",
            transform: "translateX(-50%)",
            background: COLORS.primary,
            color: "#fff",
            padding: "8px 20px",
            borderRadius: 8,
            fontSize: 13,
            animation: "slideUp 0.2s ease",
            zIndex: 99,
            whiteSpace: "nowrap",
          }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
