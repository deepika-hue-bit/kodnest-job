import { useState } from "react";
import styles from "./Checklist.module.css";

export interface ChecklistItemConfig {
  id: string;
  label: string;
  proofPlaceholder?: string;
}

export interface ChecklistProps {
  items?: ChecklistItemConfig[];
  values?: Partial<Record<string, { checked: boolean; proof?: string }>>;
  onChange?: (
    id: string,
    payload: { checked: boolean; proof?: string }
  ) => void;
}

const DEFAULT_ITEMS: ChecklistItemConfig[] = [
  { id: "ui-built", label: "UI Built", proofPlaceholder: "Link or note" },
  { id: "logic-working", label: "Logic Working", proofPlaceholder: "Link or note" },
  { id: "test-passed", label: "Test Passed", proofPlaceholder: "Link or note" },
  { id: "deployed", label: "Deployed", proofPlaceholder: "Link or note" },
];

export function Checklist({
  items = DEFAULT_ITEMS,
  values = {},
  onChange,
}: ChecklistProps) {
  return (
    <ul className={styles.list} role="list">
      {items.map((item) => (
        <ChecklistItem
          key={item.id}
          item={item}
          checked={values[item.id]?.checked ?? false}
          proof={values[item.id]?.proof ?? ""}
          onChange={onChange}
        />
      ))}
    </ul>
  );
}

function ChecklistItem({
  item,
  checked,
  proof,
  onChange,
}: {
  item: ChecklistItemConfig;
  checked: boolean;
  proof: string;
  onChange?: (id: string, payload: { checked: boolean; proof?: string }) => void;
}) {
  const [localProof, setLocalProof] = useState(proof);

  const handleCheck = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.checked;
    onChange?.(item.id, { checked: next, proof: next ? localProof : undefined });
  };

  const handleProofChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setLocalProof(value);
    onChange?.(item.id, { checked, proof: value });
  };

  return (
    <li className={`${styles.item} ${checked ? styles.checked : ""}`}>
      <input
        type="checkbox"
        id={item.id}
        className={styles.checkbox}
        checked={checked}
        onChange={handleCheck}
        aria-label={item.label}
      />
      <label htmlFor={item.id} className={styles.label}>
        {item.label}
      </label>
      <input
        type="text"
        className={styles.proofInput}
        placeholder={item.proofPlaceholder}
        value={localProof}
        onChange={handleProofChange}
        onBlur={() => onChange?.(item.id, { checked, proof: localProof })}
        aria-label={`Proof for ${item.label}`}
      />
    </li>
  );
}
