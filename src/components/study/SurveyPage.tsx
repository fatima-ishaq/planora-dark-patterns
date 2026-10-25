import React, { useMemo, useState } from 'react';
import { CheckCircle2, ClipboardList, Send } from 'lucide-react';
import surveyConfig from '../../survey.config.json';
import { StudyVariant } from '../../study.config';
import { insertSurveyResponsesRecord } from '../../lib/supabase';

type Answer = string | string[] | Record<string, string>;
type Answers = Record<string, Answer>;

interface SurveyQuestion {
  id: string;
  code: string;
  title?: string;
  text: string;
  type: 'single_choice' | 'rating_1_7' | 'matrix' | 'multi_select' | 'open_text';
  required?: boolean;
  options?: string[];
  columns?: string[];
  extraOptions?: string[];
  useElementRows?: boolean;
  maxSelections?: number;
  minLabel?: string;
  maxLabel?: string;
  show_if?: { questionId: string; equals: string };
  isAttentionCheck?: boolean;
  correctAnswer?: string;
}

interface SurveySection {
  id: string;
  code: string;
  title: string;
  description: string;
  questions: SurveyQuestion[];
}

interface SurveyConfig {
  ELEMENT_ROWS: string[];
  sections: SurveySection[];
}

interface SurveyPageProps {
  sessionId: string;
  variant: StudyVariant;
  startTimeMs: number;
  onSurveyComplete: () => void;
}

const config = surveyConfig as SurveyConfig;

export const SurveyPage: React.FC<SurveyPageProps> = ({
  sessionId,
  variant,
  onSurveyComplete,
}) => {
  const [answers, setAnswers] = useState<Answers>({});
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const questions = useMemo(
    () => config.sections.flatMap((section) => section.questions),
    [],
  );

  const isVisible = (question: SurveyQuestion) => {
    if (!question.show_if) return true;
    return answers[question.show_if.questionId] === question.show_if.equals;
  };

  const setAnswer = (id: string, answer: Answer) => {
    setAnswers((current) => ({ ...current, [id]: answer }));
    setError(null);
  };

  const toggleMultiSelect = (question: SurveyQuestion, option: string) => {
    const current = Array.isArray(answers[question.id]) ? answers[question.id] as string[] : [];
    if (current.includes(option)) {
      setAnswer(question.id, current.filter((item) => item !== option));
      return;
    }
    if (question.maxSelections && current.length >= question.maxSelections) {
      setError(`Please select no more than ${question.maxSelections} options for "${question.text}"`);
      return;
    }
    setAnswer(question.id, [...current, option]);
  };

  const validate = () => {
    for (const question of questions) {
      if (!isVisible(question) || !question.required) continue;
      const answer = answers[question.id];
      const matrixAnswer = question.type === 'matrix'
        && typeof answer === 'object'
        && !Array.isArray(answer)
        ? answer as Record<string, string>
        : null;
      const isEmpty = answer === undefined
        || answer === ''
        || (Array.isArray(answer) && answer.length === 0)
        || (matrixAnswer !== null
          && (config.ELEMENT_ROWS.some((row) => !matrixAnswer[row])
            || Object.keys(matrixAnswer).length !== config.ELEMENT_ROWS.length));
      if (isEmpty) {
        setError(`Please answer "${question.text}" before submitting.`);
        document.getElementById(`question-${question.id}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return false;
      }
    }
    return true;
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    setError(null);
    const attentionCheckPassed = questions
      .filter((question) => question.isAttentionCheck)
      .every((question) => answers[question.id] === question.correctAnswer);
    const result = await insertSurveyResponsesRecord({
      session_id: sessionId,
      variant,
      responses: answers,
      attention_check_passed: attentionCheckPassed,
    });

    if (result.error) {
      setError(typeof result.error === 'string' ? result.error : 'Unable to save your responses. Please try again.');
      setIsSubmitting(false);
      return;
    }
    onSurveyComplete();
  };

  const renderQuestion = (question: SurveyQuestion) => {
    const options = question.options ?? [];
    const rows = question.useElementRows ? config.ELEMENT_ROWS : [];
    const answer = answers[question.id];

    if (question.type === 'rating_1_7') {
      return (
        <div className="space-y-2">
          <div className="grid grid-cols-7 gap-1.5">
            {Array.from({ length: 7 }, (_, index) => String(index + 1)).map((value) => (
              <label key={value} className="text-center text-xs text-[#4A4650]">
                <input
                  type="radio"
                  name={question.id}
                  value={value}
                  checked={answer === value}
                  onChange={() => setAnswer(question.id, value)}
                  className="mb-1 h-4 w-4 accent-[#8B7FD9]"
                />
                <span className="block">{value}</span>
              </label>
            ))}
          </div>
          <div className="flex justify-between text-[11px] text-[#8C867F]">
            <span>{question.minLabel}</span>
            <span>{question.maxLabel}</span>
          </div>
        </div>
      );
    }

    if (question.type === 'matrix') {
      const matrixAnswer = (typeof answer === 'object' && !Array.isArray(answer) ? answer : {}) as Record<string, string>;
      return (
        <div className="space-y-3 overflow-x-auto">
          {rows.map((row) => (
            <div key={row} className="min-w-[620px]">
              <p className="mb-1 text-xs font-medium text-[#4A4650]">{row}</p>
              <select
                value={matrixAnswer[row] ?? ''}
                onChange={(event) => setAnswer(question.id, { ...matrixAnswer, [row]: event.target.value })}
                className="w-full rounded-lg border border-[#D5D0C6] bg-white p-2 text-xs text-[#2D2A32]"
              >
                <option value="">Select an answer</option>
                {(question.columns ?? []).map((column) => <option key={column} value={column}>{column}</option>)}
              </select>
            </div>
          ))}
        </div>
      );
    }

    if (question.type === 'multi_select') {
      const selected = Array.isArray(answer) ? answer : [];
      return (
        <div className="grid gap-2 sm:grid-cols-2">
          {[...rows, ...question.extraOptions ?? []].map((option) => (
            <label key={option} className="flex cursor-pointer items-start gap-2 rounded-lg border border-[#EBE7DF] p-2.5 text-xs text-[#4A4650]">
              <input type="checkbox" checked={selected.includes(option)} onChange={() => toggleMultiSelect(question, option)} className="mt-0.5 accent-[#8B7FD9]" />
              <span>{option}</span>
            </label>
          ))}
        </div>
      );
    }

    if (question.type === 'open_text') {
      return (
        <textarea
          value={typeof answer === 'string' ? answer : ''}
          onChange={(event) => setAnswer(question.id, event.target.value)}
          rows={4}
          className="w-full rounded-lg border border-[#D5D0C6] p-3 text-sm outline-none focus:border-[#8B7FD9]"
        />
      );
    }

    return (
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label key={option} className="flex cursor-pointer items-start gap-2 rounded-lg border border-[#EBE7DF] p-2.5 text-xs text-[#4A4650]">
            <input type="radio" name={question.id} value={option} checked={answer === option} onChange={() => setAnswer(question.id, option)} className="mt-0.5 accent-[#8B7FD9]" />
            <span>{option}</span>
          </label>
        ))}
      </div>
    );
  };

  return (
    <div id="page-survey" data-testid="page-survey" className="min-h-screen bg-[#FAF8F5] p-6 text-[#2D2A32]">
      <form onSubmit={handleSubmit} className="mx-auto max-w-3xl space-y-6">
        <header className="rounded-2xl border border-[#EBE7DF] bg-white p-6 shadow-[0_4px_24px_rgba(45,42,50,0.04)]">
          <div className="flex items-center gap-2 text-[#695CB8]"><ClipboardList className="h-5 w-5" /><span className="text-xs font-semibold uppercase tracking-wider">Study survey</span></div>
          <h1 className="mt-2 text-xl font-bold">Your experience</h1>
          <p className="mt-2 text-sm leading-relaxed text-[#6F6A62]">Please answer every question based on the session you just completed.</p>
        </header>

        {config.sections.map((section) => (
          <section key={section.id} className="space-y-5 rounded-2xl border border-[#EBE7DF] bg-white p-6 shadow-[0_4px_24px_rgba(45,42,50,0.04)]">
            <div className="border-b border-[#F0ECE4] pb-3">
              <h2 className="font-bold">{section.code}. {section.title}</h2>
              <p className="mt-1 text-xs text-[#6F6A62]">{section.description}</p>
            </div>
            {section.questions.filter(isVisible).map((question) => (
              <fieldset id={`question-${question.id}`} key={question.id} className="space-y-2">
                <legend className="text-sm font-semibold">{question.title ? `${question.title}: ` : ''}{question.text}</legend>
                {renderQuestion(question)}
              </fieldset>
            ))}
          </section>
        ))}

        {error && <p role="alert" className="rounded-xl border border-[#FFCCC7] bg-[#FFF1F0] p-3 text-sm text-[#CF1322]">{error}</p>}
        <button type="submit" disabled={isSubmitting} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#2D2A32] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#433E4A] disabled:cursor-not-allowed disabled:opacity-60">
          {isSubmitting ? <CheckCircle2 className="h-4 w-4 animate-pulse" /> : <Send className="h-4 w-4" />}
          {isSubmitting ? 'Submitting...' : 'Submit survey'}
        </button>
      </form>
    </div>
  );
};
