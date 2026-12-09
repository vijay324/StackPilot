"use client";

import { useRouter } from "next/navigation";
import { OptionButton } from "@/components/wizard/option-button";
import { wizardHref } from "@/lib/engine";
import { QUESTIONS, questionCopy } from "@/lib/questions";

export function HeroQuestion() {
  const router = useRouter();
  const question = QUESTIONS[0];

  if (!question) {
    return null;
  }

  const copy = questionCopy(question, undefined);

  return (
    <div>
      <p className="font-mono text-xs text-muted-foreground">
        A short interview — only questions that change the stack
      </p>
      <h2 className="mt-3 text-2xl font-medium tracking-tight sm:text-3xl">
        {copy.prompt}
      </h2>
      {copy.helper ? (
        <p className="mt-3 max-w-prose text-sm leading-relaxed text-muted-foreground">
          {copy.helper}
        </p>
      ) : null}
      <fieldset className="mt-6 m-0 border-0 p-0">
        <legend className="sr-only">{copy.prompt}</legend>
        <div className="flex flex-col gap-2">
          {question.options.map((option, index) => (
            <OptionButton
              key={option.id}
              name={question.id}
              value={option.id}
              index={index + 1}
              label={option.label}
              description={option.description}
              onSelect={() =>
                router.push(wizardHref({ [question.id]: option.id }))
              }
            />
          ))}
        </div>
      </fieldset>
    </div>
  );
}
