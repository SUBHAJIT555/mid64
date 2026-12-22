"use client";
import {
  MAX_GRAMS,
  MIN_GRAMS,
  WEIGHT_PRESETS,
  formatWeight,
  parseWeight,
  weightProblem,
} from "@/libs/weight";
import { useId, useState } from "react";

// Quick weight buttons plus a box to type any weight in grams or kg.
// onChange(grams, problem): problem is "" when the chosen weight can be ordered.
const ProductWeightPicker = ({ grams, onChange }) => {
  const [text, setText] = useState("");
  const [unit, setUnit] = useState("g");
  const [problem, setProblem] = useState("");
  const inputId = useId();

  const pick = (g) => {
    setText("");
    setProblem("");
    onChange(g, "");
  };

  const type = (value, nextUnit) => {
    setText(value);
    setUnit(nextUnit);
    if (!value.trim()) {
      setProblem("");
      onChange(grams, "");
      return;
    }
    const parsed = parseWeight(value, nextUnit);
    const issue = weightProblem(parsed);
    setProblem(issue);
    onChange(issue ? grams : parsed, issue);
  };

  return (
    <div className="weight-picker">
      <p className="weight-picker-title">
        Choose your weight <small>({formatWeight(MIN_GRAMS)} to {formatWeight(MAX_GRAMS)})</small>
      </p>
      <div className="weight-presets" role="group" aria-label="Quick weights">
        {WEIGHT_PRESETS.map((g) => (
          <button
            key={g}
            type="button"
            className={`weight-chip${!text && grams === g ? " is-active" : ""}`}
            onClick={() => pick(g)}
          >
            {formatWeight(g)}
          </button>
        ))}
      </div>
      <div className="weight-custom">
        <label htmlFor={inputId}>Or enter any weight</label>
        <div className="weight-custom-row">
          <input
            id={inputId}
            type="number"
            inputMode="decimal"
            min="0"
            step={unit === "kg" ? "0.05" : "50"}
            placeholder={unit === "kg" ? "e.g. 1.5" : "e.g. 750"}
            value={text}
            onChange={(e) => type(e.target.value, unit)}
            aria-invalid={problem ? "true" : "false"}
          />
          <select
            className="weight-unit-select"
            value={unit}
            onChange={(e) => type(text, e.target.value)}
            aria-label="Unit"
          >
            <option value="g">g</option>
            <option value="kg">kg</option>
          </select>
        </div>
        {problem && <span className="weight-error">{problem}</span>}
      </div>
    </div>
  );
};

export default ProductWeightPicker;
