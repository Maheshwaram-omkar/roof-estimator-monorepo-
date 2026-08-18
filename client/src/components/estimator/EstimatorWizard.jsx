import { useMemo, useState } from "react";
import NumberInput from "../dynamic/NumberInput";
import SelectInput from "../dynamic/SelectInput";
import ContactFields from "../dynamic/ContactFields";
import Progress from "./Progress";

const defaultContactFields = [
  { key: "name", label: "Your name", type: "text", required: true },
  { key: "phone", label: "Phone number", type: "tel", required: true },
  { key: "email", label: "Email address", type: "email", required: true }
];

export default function EstimatorWizard({ config, onSubmit, loading }) {
  const questions = config.questions.filter((q) => q.active);
  const contactFields = config.contactFields?.length ? config.contactFields : defaultContactFields;
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [contact, setContact] = useState({});
  const [errors, setErrors] = useState({});

  const total = questions.length + 1;
  const current = step + 1;
  const currentQuestion = questions[step];
  const isContactStep = step === questions.length;

  const updateAnswer = (key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: "" }));
  };

  const validateQuestion = () => {
    if (!currentQuestion) return true;
    const value = answers[currentQuestion.key];
    if (currentQuestion.required && (value === undefined || value === "")) {
      setErrors({ [currentQuestion.key]: "Please answer this question." });
      return false;
    }
    if (currentQuestion.type === "number" && value !== "" && value !== undefined) {
      if (currentQuestion.min != null && value < currentQuestion.min) {
        setErrors({ [currentQuestion.key]: `Enter at least ${currentQuestion.min.toLocaleString()}.` });
        return false;
      }
      if (currentQuestion.max != null && value > currentQuestion.max) {
        setErrors({ [currentQuestion.key]: `Enter no more than ${currentQuestion.max.toLocaleString()}.` });
        return false;
      }
    }
    return true;
  };

  const validateContact = () => {
    const next = {};
    for (const field of contactFields) {
      const value = (contact[field.key] || "").trim();
      if (field.required && !value) next[field.key] = "This field is required.";
      if (field.key === "email" && value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
        next[field.key] = "Enter a valid email address.";
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const next = () => {
    if (!validateQuestion()) return;
    setErrors({});
    setStep((s) => Math.min(s + 1, total - 1));
  };

  const back = () => {
    setErrors({});
    setStep((s) => Math.max(0, s - 1));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!validateContact()) return;
    await onSubmit({ configVersion: config.config_version, answers, contact });
  };

  const questionInput = useMemo(() => {
    if (!currentQuestion) return null;
    const props = {
      question: currentQuestion,
      value: answers[currentQuestion.key],
      onChange: (value) => updateAnswer(currentQuestion.key, value),
      error: errors[currentQuestion.key]
    };
    if (currentQuestion.type === "number") return <NumberInput {...props} />;
    if (currentQuestion.type === "select") return <SelectInput {...props} />;
    return <p className="text-red-600">Unsupported field type.</p>;
  }, [currentQuestion, answers, errors]);

  return (
    <form onSubmit={submit} className="card">
      <Progress current={current} total={total} />

      {!isContactStep ? (
        <div className="min-h-[190px]">
          <span className="badge">Roof details</span>
          <div className="mt-6">{questionInput}</div>
        </div>
      ) : (
        <div className="min-h-[190px]">
          <span className="badge">Almost there</span>
          <h2 className="mt-4 text-2xl font-bold text-slate-900">Where should we send your estimate?</h2>
          <p className="mt-2 mb-6 text-slate-600">We'll save your answers with the estimate so the team can follow up.</p>
          <ContactFields
            fields={contactFields}
            values={contact}
            errors={errors}
            onChange={(key, value) => {
              setContact((prev) => ({ ...prev, [key]: value }));
              setErrors((prev) => ({ ...prev, [key]: "" }));
            }}
          />
        </div>
      )}

      <div className="mt-8 flex justify-between gap-3">
        <button type="button" className="btn-secondary" onClick={back} disabled={step === 0 || loading}>
          Back
        </button>
        {!isContactStep ? (
          <button type="button" className="btn-primary" onClick={next}>Continue</button>
        ) : (
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Calculating..." : "Get my estimate"}
          </button>
        )}
      </div>
    </form>
  );
}
