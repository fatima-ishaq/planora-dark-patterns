import React, { useState, useMemo } from 'react';
import surveyConfig from '../../survey.config.json';
import { StudyVariant } from '../../study.config';
import { insertSurveyResponsesRecord, updateSessionRecord } from '../../lib/supabase';
import { ArrowRight, ArrowLeft, CheckCircle2, AlertCircle } from 'lucide-react';

interface SurveyPageProps {
  sessionId: string;
  variant: StudyVariant;
  startTimeMs: number;
  onSurveyComplete: () => void;
}

export const SurveyPage: React.FC<SurveyPageProps> = ({
  sessionId,
  variant,
  startTimeMs,
  onSurveyComplete,
}) => {
  const [answers, setAnswers] = useState<Record<string, any>>({});
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter sections based on section-level show_if
  const activeSections = useMemo(() => {
    return surveyConfig.sections.filter((sec: any) => {
      if (!sec.show_if) return true;
      if (sec.show_if.variant && sec.show_if.variant !== variant) {
        return false;
      }
      return true;
    });
  }, [variant]);

  const currentSection = activeSections[currentSectionIndex];

  // Helper to check if a specific question should be visible
  const isQuestionVisible = (q: any): boolean => {
    if (!q.show_if) return true;
    if (q.show_if.variant && q.show_if.variant !== variant) {
      return false;
    }
    if (q.show_if.questionId) {
      const parentVal = answers[q.show_if.questionId];
      if (parentVal !== q.show_if.equals) {
        return false;
      }
    }
    return true;
  };

  const visibleQuestions = useMemo(() => {
    if (!currentSection) return [];
    return currentSection.questions.filter(isQuestionVisible);
  }, [currentSection, answers, variant]);

  // Handle single choice / rating
  const handleSelect = (questionId: string, value: any) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: value,
    }));
    setValidationError(null);
  };

  // Handle multi-select
  const handleToggleMulti = (questionId: string, value: string, maxSelections?: number) => {
    const current: string[] = answers[questionId] || [];
    let updated: string[];

    if (value === 'None') {
      updated = current.includes('None') ? [] : ['None'];
    } else {
      const filtered = current.filter((v) => v !== 'None');
      if (filtered.includes(value)) {
        updated = filtered.filter((v) => v !== value);
      } else {
        if (maxSelections && filtered.length >= maxSelections) {
          setValidationError(`You may select up to ${maxSelections} options.`);
          return;
        }
        updated = [...filtered, value];
      }
    }

    setAnswers((prev) => ({
      ...prev,
      [questionId]: updated,
    }));
    setValidationError(null);
  };

  // Handle matrix row selection
  const handleMatrixSelect = (questionId: string, rowKey: string, columnVal: string) => {
    const currentMatrix = answers[questionId] || {};
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...currentMatrix,
        [rowKey]: columnVal,
      },
    }));
    setValidationError(null);
  };

  // Validate all visible questions in this section
  const validateCurrentSection = (): boolean => {
    for (const q of visibleQuestions) {
      const val = answers[q.id];

      if (q.type === 'matrix') {
        const rows = surveyConfig.ELEMENT_ROWS;
        const matrixVals = val || {};
        for (const row of rows) {
          if (!matrixVals[row]) {
            setValidationError(`Please answer all rows in the matrix question "${q.text}".`);
            return false;
          }
        }
      } else if (q.type === 'multi_select') {
        if (!val || val.length === 0) {
          setValidationError(`Please select at least one option for "${q.text}".`);
          return false;
        }
      } else {
        if (val === undefined || val === null || val === '') {
          setValidationError(`Please answer question "${q.text}".`);
          return false;
        }
      }
    }
    return true;
  };

  const handleNextSection = async () => {
    if (!validateCurrentSection()) {
      return;
    }

    if (currentSectionIndex < activeSections.length - 1) {
      setCurrentSectionIndex((prev) => prev + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      // Final submission
      await submitAllSurveyData();
    }
  };

  const handlePrevSection = () => {
    if (currentSectionIndex > 0) {
      setCurrentSectionIndex((prev) => prev - 1);
      setValidationError(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const submitAllSurveyData = async () => {
    setIsSubmitting(true);

    // Evaluate attention check in Section C (C10)
    const attentionAnswer = answers['C10_attention'];
    const attentionPassed = attentionAnswer === 'Agree';

    const durationMs = Math.round(performance.now() - startTimeMs);

    try {
      // 1. Insert survey responses
      await insertSurveyResponsesRecord({
        session_id: sessionId,
        variant,
        responses: answers,
        attention_check_passed: attentionPassed,
      });

      // 2. Mark session completed
      await updateSessionRecord(sessionId, {
        completed_at: new Date().toISOString(),
        duration_ms: durationMs,
        status: 'completed',
        attention_check_passed: attentionPassed,
      });
    } catch (err) {
      console.error('Error saving survey responses:', err);
    } finally {
      setIsSubmitting(false);
      onSurveyComplete();
    }
  };

  const progressPercent = Math.round(
    ((currentSectionIndex + 1) / activeSections.length) * 100
  );

  return (
    <div 
      id="page-survey"
      data-testid="page-survey"
      className="min-h-screen bg-[#FAF8F5] text-[#2D2A32] py-12 px-4 sm:px-6 flex justify-center"
    >
      <div className="max-w-3xl w-full space-y-8">
        {/* Progress Bar & Header */}
        <div className="bg-white p-6 rounded-2xl border border-[#EBE7DF] shadow-[0_2px_12px_rgba(45,42,50,0.03)] space-y-4">
          <div className="flex items-center justify-between text-xs font-semibold text-[#7E7972]">
            <span className="uppercase tracking-wider">
              Section {currentSection.code} of {activeSections.length} — {currentSection.title}
            </span>
            <span className="text-[#8B7FD9]">{progressPercent}% Completed</span>
          </div>

          <div className="w-full h-2 bg-[#F0EDE6] rounded-full overflow-hidden">
            <div 
              className="h-full bg-[#8B7FD9] transition-all duration-300 rounded-full"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <p className="text-xs text-[#706B62]">
            {currentSection.description}
          </p>
        </div>

        {/* Questions List for Current Section */}
        <div className="space-y-6">
          {visibleQuestions.map((q: any, qIdx: number) => {
            const currentVal = answers[q.id];

            return (
              <div
                key={q.id}
                id={`survey-q-${q.id}`}
                data-testid={`survey-q-${q.id}`}
                className="bg-white p-6 rounded-2xl border border-[#EBE7DF] shadow-[0_2px_12px_rgba(45,42,50,0.03)] space-y-4"
              >
                <div className="space-y-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xs font-bold text-[#8B7FD9] bg-[#F2EFFB] px-2 py-0.5 rounded-md">
                      {q.code || `Q${qIdx + 1}`}
                    </span>
                    <h3 className="text-sm font-semibold text-[#2D2A32]">
                      {q.text}
                    </h3>
                  </div>
                  {q.type === 'multi_select' && q.maxSelections && (
                    <p className="text-[11px] text-[#8C867F] pl-8">
                      (Select up to {q.maxSelections} choices)
                    </p>
                  )}
                </div>

                {/* 1. Single Choice */}
                {q.type === 'single_choice' && (
                  <div className="space-y-2 pt-1">
                    {q.options.map((opt: string, optIdx: number) => {
                      const isSelected = currentVal === opt;
                      return (
                        <label
                          key={optIdx}
                          className={`flex items-center gap-3 p-3 rounded-xl border text-xs cursor-pointer transition-colors duration-150 ${
                            isSelected
                              ? 'bg-[#F4F1FA] border-[#8B7FD9] text-[#2D2A32] font-medium'
                              : 'bg-white border-[#EBE7DF] text-[#4A4650] hover:bg-[#FAF8F5]'
                          }`}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={isSelected}
                            onChange={() => handleSelect(q.id, opt)}
                            className="w-4 h-4 text-[#8B7FD9] border-[#C4BDB3] focus:ring-[#8B7FD9]"
                          />
                          <span>{opt}</span>
                        </label>
                      );
                    })}
                  </div>
                )}

                {/* 2. Rating 1-7 Scale */}
                {q.type === 'rating_1_7' && (
                  <div className="space-y-2.5 pt-1">
                    <div className="grid grid-cols-7 gap-2">
                      {[1, 2, 3, 4, 5, 6, 7].map((num) => {
                        const isSelected = currentVal === num;
                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() => handleSelect(q.id, num)}
                            className={`py-3 text-xs font-semibold rounded-xl border transition-all duration-150 cursor-pointer ${
                              isSelected
                                ? 'bg-[#8B7FD9] text-white border-[#8B7FD9] shadow-sm'
                                : 'bg-[#FAF8F5] text-[#4A4650] border-[#E5E1D8] hover:bg-[#F0ECE4] hover:text-[#2D2A32]'
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex justify-between text-[11px] text-[#8C867F] px-1">
                      <span>{q.minLabel || '1 - Strongly disagree'}</span>
                      <span>{q.maxLabel || '7 - Strongly agree'}</span>
                    </div>
                  </div>
                )}

                {/* 3. Rating 0-10 Scale (NPS style) */}
                {q.type === 'rating_0_10' && (
                  <div className="space-y-2.5 pt-1">
                    <div className="grid grid-cols-11 gap-1.5">
                      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => {
                        const isSelected = currentVal === num;
                        return (
                          <button
                            key={num}
                            type="button"
                            onClick={() => handleSelect(q.id, num)}
                            className={`py-2.5 text-xs font-semibold rounded-xl border transition-all duration-150 cursor-pointer ${
                              isSelected
                                ? 'bg-[#8B7FD9] text-white border-[#8B7FD9] shadow-sm'
                                : 'bg-[#FAF8F5] text-[#4A4650] border-[#E5E1D8] hover:bg-[#F0ECE4] hover:text-[#2D2A32]'
                            }`}
                          >
                            {num}
                          </button>
                        );
                      })}
                    </div>
                    <div className="flex justify-between text-[11px] text-[#8C867F] px-1">
                      <span>{q.minLabel || '0 - Not likely'}</span>
                      <span>{q.maxLabel || '10 - Extremely likely'}</span>
                    </div>
                  </div>
                )}

                {/* 4. Multi Select */}
                {q.type === 'multi_select' && (
                  <div className="space-y-2 pt-1">
                    {(() => {
                      const allOptions = [
                        ...(q.useElementRows ? surveyConfig.ELEMENT_ROWS : []),
                        ...(q.extraOptions || []),
                      ];
                      const selectedList: string[] = currentVal || [];

                      return allOptions.map((opt: string, optIdx: number) => {
                        const isChecked = selectedList.includes(opt);
                        return (
                          <label
                            key={optIdx}
                            className={`flex items-center gap-3 p-3 rounded-xl border text-xs cursor-pointer transition-colors duration-150 ${
                              isChecked
                                ? 'bg-[#F4F1FA] border-[#8B7FD9] text-[#2D2A32] font-medium'
                                : 'bg-white border-[#EBE7DF] text-[#4A4650] hover:bg-[#FAF8F5]'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={isChecked}
                              onChange={() => handleToggleMulti(q.id, opt, q.maxSelections)}
                              className="w-4 h-4 rounded text-[#8B7FD9] border-[#C4BDB3] focus:ring-[#8B7FD9]"
                            />
                            <span>{opt}</span>
                          </label>
                        );
                      });
                    })()}
                  </div>
                )}

                {/* 5. Matrix Table */}
                {q.type === 'matrix' && (
                  <div className="overflow-x-auto pt-2">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-[#EBE7DF] text-[#7E7972]">
                          <th className="py-2.5 pr-4 font-semibold w-2/5">Feature / Element</th>
                          {q.columns.map((col: string, cIdx: number) => (
                            <th key={cIdx} className="py-2.5 px-2 text-center font-medium text-[11px] leading-tight">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#F0ECE4]">
                        {surveyConfig.ELEMENT_ROWS.map((row: string, rIdx: number) => {
                          const matrixRowVal = (currentVal || {})[row];
                          return (
                            <tr key={rIdx} className="hover:bg-[#FAF8F5]">
                              <td className="py-3 pr-4 text-[#2D2A32] font-medium leading-relaxed">
                                {row}
                              </td>
                              {q.columns.map((col: string, cIdx: number) => {
                                const isChecked = matrixRowVal === col;
                                return (
                                  <td key={cIdx} className="py-3 px-2 text-center">
                                    <input
                                      type="radio"
                                      name={`matrix-${q.id}-${rIdx}`}
                                      checked={isChecked}
                                      onChange={() => handleMatrixSelect(q.id, row, col)}
                                      className="w-4 h-4 text-[#8B7FD9] border-[#C4BDB3] focus:ring-[#8B7FD9] cursor-pointer"
                                    />
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Validation Error Banner */}
        {validationError && (
          <div 
            id="survey-validation-error"
            data-testid="survey-validation-error"
            className="p-4 rounded-xl bg-[#FFF1F0] border border-[#FFCCC7] text-xs text-[#CF1322] flex items-center gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Pagination Controls */}
        <div className="flex items-center justify-between pt-2">
          {currentSectionIndex > 0 ? (
            <button
              id="btn-survey-back"
              data-testid="btn-survey-back"
              type="button"
              onClick={handlePrevSection}
              disabled={isSubmitting}
              className="py-2.5 px-5 text-xs font-medium text-[#4A4650] hover:text-[#2D2A32] bg-white border border-[#D5D0C6] rounded-full transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Previous Section</span>
            </button>
          ) : (
            <div />
          )}

          <button
            id="btn-survey-next"
            data-testid="btn-survey-next"
            type="button"
            onClick={handleNextSection}
            disabled={isSubmitting}
            className="py-3 px-7 text-xs font-semibold text-white bg-[#2D2A32] hover:bg-[#433E4A] rounded-full transition-colors flex items-center gap-2 cursor-pointer shadow-sm"
          >
            <span>
              {isSubmitting
                ? 'Submitting responses...'
                : currentSectionIndex === activeSections.length - 1
                ? 'Complete Survey'
                : 'Next Section'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
