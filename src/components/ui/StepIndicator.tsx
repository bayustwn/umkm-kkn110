import { Check } from 'lucide-react';

interface Step {
  label: string;
  hint?: string;
}

interface StepIndicatorProps {
  steps: Step[];
  currentStep: number;
  variant?: 'default' | 'site';
  className?: string;
}

const CIRCLE_STATE_CLASS: Record<'done' | 'active' | 'upcoming', string> = {
  active:
    'border-site-blue-500 bg-site-blue-500 text-white shadow-[0_10px_22px_-14px_--alpha(var(--color-site-blue-500)/95%)]',
  done: 'border-site-blue-100 bg-site-blue-100 text-site-blue-600',
  upcoming: 'border-site-line bg-white text-site-slate',
};

const LABEL_STATE_CLASS: Record<'done' | 'active' | 'upcoming', string> = {
  active: 'text-site-navy',
  done: 'text-site-ink',
  upcoming: 'text-site-slate',
};

export default function StepIndicator({
  steps,
  currentStep,
  variant = 'default',
  className = '',
}: StepIndicatorProps) {
  if (variant === 'site') {
    return (
      <ol
        className={`grid list-none grid-cols-3 p-0 ${className}`}
        aria-label="Tahapan pendaftaran"
      >
        {steps.map((step, index) => {
          const number = index + 1;
          const state =
            number < currentStep ? 'done' : number === currentStep ? 'active' : 'upcoming';

          return (
            <li
              key={step.label}
              className="relative flex min-w-0 flex-col items-center gap-2 text-center"
              aria-current={number === currentStep ? 'step' : undefined}
            >
              {index < steps.length - 1 && (
                <span
                  className={`pointer-events-none absolute top-[19px] left-1/2 h-0 w-full border-t-2 border-dashed below-640:top-[15px] ${
                    number < currentStep ? 'border-site-blue-400' : 'border-site-line'
                  }`}
                  aria-hidden="true"
                />
              )}

              <span
                className={`relative z-[1] inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 text-[13px] leading-none font-extrabold tabular-nums transition-colors below-640:h-8 below-640:w-8 below-640:text-[12px] [&_svg]:h-[17px] [&_svg]:w-[17px] [&_svg]:stroke-[2.8] ${CIRCLE_STATE_CLASS[state]}`}
                aria-hidden="true"
              >
                {state === 'done' ? <Check /> : number}
              </span>

              <span className="flex min-w-0 flex-col gap-0.5">
                <span
                  className={`truncate text-[13px] leading-[1.35] font-bold below-640:text-[12px] ${LABEL_STATE_CLASS[state]}`}
                >
                  {step.label}
                </span>
                {step.hint && (
                  <span
                    className={`truncate text-[11.5px] leading-[1.35] below-640:hidden ${
                      state === 'active'
                        ? 'font-semibold text-site-blue-600'
                        : 'font-medium text-site-muted'
                    }`}
                  >
                    {step.hint}
                  </span>
                )}
              </span>
            </li>
          );
        })}
      </ol>
    );
  }

  return (
    <ol
      className="my-10 flex flex-row items-center justify-between md:px-20"
      aria-label="Tahapan formulir"
    >
      {steps.map((s, i, arr) => {
        const isDone = currentStep > i + 1;
        const isActive = currentStep === i + 1;
        return (
          <li key={s.label} className="contents">
            <div className="z-10 flex flex-col items-center">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
                  isDone || isActive
                    ? 'bg-site-blue-500 text-white'
                    : 'bg-site-skeleton text-site-slate-strong'
                }`}
                aria-current={isActive ? 'step' : undefined}
              >
                {isDone ? <Check className="h-4 w-4" aria-hidden="true" /> : i + 1}
              </div>
              <span
                className={`mt-2 text-xs leading-tight font-semibold ${
                  isActive ? 'text-site-blue-600' : isDone ? 'text-site-ink' : 'text-site-muted'
                }`}
              >
                {s.label}
              </span>
            </div>
            {i < arr.length - 1 && (
              <span
                className={`mx-1 mb-6 flex-1 border-t-2 border-dashed md:mx-2 ${
                  currentStep > i + 1 ? 'border-site-blue-400' : 'border-site-line-strong'
                }`}
                aria-hidden="true"
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
