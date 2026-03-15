import { TemplateSection } from '../models/types';

export const DAILY_TEMPLATE: TemplateSection[] = [
  {
    key: 'completed',
    label: 'What I completed today',
    placeholder: 'List the tasks and activities you finished today...',
  },
  {
    key: 'achievements',
    label: 'Key achievements',
    placeholder: 'What are you most proud of today?',
  },
  {
    key: 'challenges',
    label: 'Challenges or blockers',
    placeholder: 'What got in the way? What was difficult?',
  },
  {
    key: 'lessons',
    label: 'Lessons learned',
    placeholder: 'What did you learn or discover today?',
  },
  {
    key: 'tomorrow',
    label: 'Priorities for tomorrow',
    placeholder: 'What are the top 3 things to focus on tomorrow?',
  },
];

export const WEEKLY_TEMPLATE: TemplateSection[] = [
  {
    key: 'accomplished',
    label: 'What I accomplished this week',
    placeholder: 'Summarize the key work and activities this week...',
  },
  {
    key: 'wins',
    label: 'Major wins',
    placeholder: 'What went really well? Celebrate your successes.',
  },
  {
    key: 'challenges',
    label: 'Challenges or risks',
    placeholder: 'What obstacles came up? Any risks to watch?',
  },
  {
    key: 'lessons',
    label: 'Lessons learned',
    placeholder: 'What key insights or lessons came from this week?',
  },
  {
    key: 'next_week',
    label: 'Focus areas for next week',
    placeholder: 'What are the most important priorities for next week?',
  },
];

export function getTemplate(type: 'daily' | 'weekly') {
  return type === 'daily' ? DAILY_TEMPLATE : WEEKLY_TEMPLATE;
}

export function getEmptyContent(type: 'daily' | 'weekly'): Record<string, string> {
  const template = getTemplate(type);
  return template.reduce(
    (acc, section) => ({ ...acc, [section.key]: '' }),
    {} as Record<string, string>
  );
}
