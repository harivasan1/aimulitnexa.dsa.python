import { useState } from 'react';
import { ChevronDown, ChevronRight, Code2, Eye, EyeOff } from 'lucide-react';
import { CategoryStory } from '../types/story';

interface RealWorldStorySectionProps {
  story: CategoryStory;
  defaultOpen?: boolean;
  onOpenInPlayground: (code: string) => void;
}

export function RealWorldStorySection({
  story,
  defaultOpen = false,
  onOpenInPlayground,
}: RealWorldStorySectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const [showAnswer, setShowAnswer] = useState(false);

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50/70 dark:bg-slate-950/60 overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-slate-100/70 dark:hover:bg-slate-800/40 transition-colors"
        aria-expanded={open}
      >
        <div className="min-w-0">
          <div className="text-[11px] font-medium text-sky-700 dark:text-sky-400">
            Real-World Story
          </div>
          <div className="font-display text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100 truncate">
            {story.title}
          </div>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-400 shrink-0">
          <span>{open ? 'Hide story' : 'Read story'}</span>
          {open ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </span>
      </button>

      {open && (
        <div className="px-4 pb-5 pt-2 border-t border-slate-200 dark:border-slate-800 space-y-5 text-sm">
          {/* 1. Story & 2. Problem */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                1. Story
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {story.story}
              </p>
            </div>
            <div className="space-y-1.5">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                2. Problem
              </h3>
              <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {story.problemStatement}
              </p>
              <div className="pt-1 space-y-1 text-xs font-mono">
                <div className="text-slate-600 dark:text-slate-400">
                  <span className="font-sans font-medium text-slate-800 dark:text-slate-200">Input: </span>
                  {story.sampleInput}
                </div>
                <div className="text-sky-800 dark:text-sky-300">
                  <span className="font-sans font-medium text-slate-800 dark:text-slate-200">Output: </span>
                  {story.sampleOutput}
                </div>
              </div>
            </div>
          </div>

          {/* 3. Think */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              3. Think (slow way first, then better way)
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 space-y-1">
                <div className="font-semibold text-amber-700 dark:text-amber-400">Slow way</div>
                <p className="text-slate-800 dark:text-slate-200">{story.slowWay.summary}</p>
                <p className="text-slate-500 dark:text-slate-400">{story.slowWay.whySlow}</p>
              </div>
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3 space-y-1.5">
                <div className="font-semibold text-emerald-700 dark:text-emerald-400">Better way</div>
                <p className="text-slate-800 dark:text-slate-200">{story.betterWay.summary}</p>
                <ol className="list-decimal list-inside text-slate-600 dark:text-slate-400 space-y-0.5">
                  {story.betterWay.steps.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>
            </div>
          </div>

          {/* 4. Answer */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                4. Answer (commented Python)
              </h3>
              <button
                type="button"
                onClick={() => onOpenInPlayground(story.pythonCode)}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-sky-700 dark:text-sky-400 hover:underline"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Run in Playground</span>
              </button>
            </div>
            <pre className="p-3.5 bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-sky-100 overflow-x-auto leading-relaxed">
              {story.pythonCode}
            </pre>
          </div>

          {/* 5. Dry Run */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
              5. Dry run (step by step)
            </h3>
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="py-2 px-3 font-medium">Step</th>
                    <th className="py-2 px-3 font-medium">Code line</th>
                    <th className="py-2 px-3 font-medium">What happens</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {story.dryRun.map((row) => (
                    <tr key={row.step}>
                      <td className="py-1.5 px-3 font-mono tabular-nums text-slate-500">
                        {row.step}
                      </td>
                      <td className="py-1.5 px-3 font-mono text-slate-800 dark:text-slate-200 whitespace-nowrap">
                        {row.line}
                      </td>
                      <td className="py-1.5 px-3 text-slate-600 dark:text-slate-400">
                        {row.state}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* 6. Why it works */}
          <div className="space-y-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 text-xs">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100">
              6. Why it works
            </h3>
            <div className="flex flex-wrap gap-x-5 gap-y-1 font-mono text-slate-700 dark:text-slate-300">
              <span>Time: {story.whyItWorks.timeComplexity}</span>
              <span>Space: {story.whyItWorks.spaceComplexity}</span>
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed pt-0.5">
              {story.whyItWorks.plainExplanation}
            </p>
          </div>

          {/* 7. Try it yourself */}
          <div className="space-y-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-4 text-xs">
            <div className="space-y-1">
              <h3 className="font-semibold text-slate-900 dark:text-slate-100">
                7. Try it yourself
              </h3>
              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                {story.tryItYourself.question}
              </p>
              <div className="font-mono text-slate-600 dark:text-slate-400 pt-1">
                Input: {story.tryItYourself.sampleInput} → Output: {story.tryItYourself.sampleOutput}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenInPlayground(story.tryItYourself.starterCode)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-lg bg-sky-700 hover:bg-sky-800 dark:bg-sky-600 dark:hover:bg-sky-500 text-white transition-colors"
              >
                <Code2 className="w-3.5 h-3.5" />
                <span>Open in Playground</span>
              </button>
              <button
                type="button"
                onClick={() => setShowAnswer((prev) => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                {showAnswer ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                <span>{showAnswer ? 'Hide answer' : 'Reveal answer'}</span>
              </button>
            </div>

            {showAnswer && (
              <pre className="p-3 bg-slate-900 dark:bg-slate-950 border border-slate-800 rounded-lg text-xs font-mono text-emerald-200 overflow-x-auto leading-relaxed">
                {story.tryItYourself.answerCode}
              </pre>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
