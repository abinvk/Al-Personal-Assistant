import { CalendarCheck, Code2, Lightbulb, ListTodo } from 'lucide-react'

export const SUGGESTED_PROMPTS = [
  {
    id: 'prompt-plan-day',
    text: 'Help me plan my day.',
    hint: 'Structure priorities, focus blocks, and breaks',
    icon: CalendarCheck,
  },
  {
    id: 'prompt-js-concepts',
    text: 'Explain JavaScript concepts.',
    hint: 'Break down closures, promises, and async patterns',
    icon: Code2,
  },
  {
    id: 'prompt-task-list',
    text: 'Create a task list.',
    hint: 'Turn goals into clear actionable steps',
    icon: ListTodo,
  },
  {
    id: 'prompt-productivity',
    text: 'Give me productivity tips.',
    hint: 'Improve deep work and time management habits',
    icon: Lightbulb,
  },
]

export const SAMPLE_CONVERSATIONS = [
  {
    id: 'sample-1',
    title: 'Daily Schedule & Focus Plan',
    updatedAt: 'Today, 10:15 AM',
    messages: [
      {
        id: 's1-m1',
        sender: 'user',
        text: 'Help me plan my day around two engineering meetings and deep coding work.',
        timestamp: '10:15 AM',
      },
      {
        id: 's1-m2',
        sender: 'assistant',
        isNotice: true,
        text: 'Sample conversation preview: AI responses are not connected yet. Connect the Gemini API in a later step to generate live daily schedules here.',
        timestamp: '10:15 AM',
      },
    ],
  },
  {
    id: 'sample-2',
    title: 'JavaScript Async & Promises',
    updatedAt: 'Yesterday',
    messages: [
      {
        id: 's2-m1',
        sender: 'user',
        text: 'Explain JavaScript concepts like closures and async/await simply.',
        timestamp: 'Yesterday',
      },
      {
        id: 's2-m2',
        sender: 'assistant',
        isNotice: true,
        text: 'Sample conversation preview: AI responses are not connected yet. Once Gemini is integrated, explanations and code examples will appear in this assistant message style.',
        timestamp: 'Yesterday',
      },
    ],
  },
  {
    id: 'sample-3',
    title: 'Weekly Task List Outline',
    updatedAt: 'Nov 27',
    messages: [
      {
        id: 's3-m1',
        sender: 'user',
        text: 'Create a task list for launching the new personal assistant frontend.',
        timestamp: 'Nov 27',
      },
      {
        id: 's3-m2',
        sender: 'assistant',
        isNotice: true,
        text: 'Sample conversation preview: AI responses are not connected yet. Live task breakdowns will be generated here once the AI backend is connected.',
        timestamp: 'Nov 27',
      },
    ],
  },
]
