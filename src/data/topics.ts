import type { WritingTopic } from '../types/writing.ts';

export const TEACHER_EMAIL = 'l2806895786@gmail.com';

export const WRITING_TOPICS: WritingTopic[] = [
  {
    id: 'my_university_life',
    title: 'My University Life',
    subtitle: 'Daily study, campus routines, and personal goals',
    cefrLevel: 'A2-B1',
    description:
      'Write 6 to 8 sentences about your university life. Share what you study, what feels challenging or enjoyable, and how you practice or grow.',
    guidingQuestions: [
      'What do you study or do most days at university?',
      'What is one challenge or favorite part of your campus life?',
      'What habit or goal helps you improve this semester?',
    ],
    level1Frames: [
      'My university life is ___ because ___.',
      'I study ___ every week because I want to ___.',
      'Sometimes ___ is difficult for me.',
      'However, I try to ___ every day.',
      'I think ___ is important because ___.',
      'Finally, I hope to ___ this semester.',
    ],
    level1Vocab: ['semester', 'assignment', 'professor', 'library', 'habit', 'future', 'improve', 'practice'],
    level2Keywords: ['university life', 'vocabulary', 'grammar', 'difficult', 'practice', 'goal', 'friends', 'study'],
    level2Connectors: ['because', 'although', 'however', 'first', 'also', 'finally'],
    sampleParagraph:
      'My university life is an important part of my life. I study English because I want to communicate with more people. Sometimes English writing is difficult for me. I often have problems with vocabulary and grammar. However, I try to practice a little every day. I also use AI tools to get some ideas and feedback. I believe that regular practice will help me become a better English writer.',
    fallbackFeedback: {
      targetExcerpt: '',
      issueCategory: 'Organization',
      praise: 'You shared clear ideas about your university life.',
      fix: 'Look closely at how your sentences connect to each other.',
      question: 'Can you add a connector like "because" or "however" to link two ideas?',
      hint1: 'Check the middle sentences of your paragraph.',
      hint2: 'Do your sentences explain why your routine or goal matters to you?',
      hint3: 'Look at this different example: "Studying late is tiring. However, morning review helps me remember."',
    },
  },
  {
    id: 'campus_study_routine',
    title: 'My Study Routine',
    subtitle: 'Where, when, and how you focus on coursework',
    cefrLevel: 'A2-B1',
    description:
      'Write 6 to 8 sentences about how you study during the week. Mention your favorite study spot, your challenges, and one habit that works well.',
    guidingQuestions: [
      'Where and when do you usually study on campus?',
      'Why do you choose that place or time?',
      'What is one thing that distracts you, and how do you handle it?',
    ],
    level1Frames: [
      'First, I usually study at ___ in the ___.',
      'I like this place because ___.',
      'Although ___ can be distracting, I ___.',
      'I also ___ with my classmates.',
      'Finally, this routine helps me ___.',
    ],
    level1Vocab: ['quiet', 'focus', 'café', 'schedule', 'notes', 'review', 'concentrate', 'break'],
    level2Keywords: ['library', 'morning', 'afternoon', 'quiet', 'concentrate', 'schedule', 'smartphone', 'exam'],
    level2Connectors: ['first', 'because', 'although', 'however', 'after that', 'finally'],
    sampleParagraph:
      'First, I usually study in the campus library after my afternoon classes. I choose the third floor because it is very quiet. Although I sometimes feel sleepy, drinking warm tea helps me stay focused. I review my lecture notes for one hour before starting homework. However, checking my phone often wastes my time. Therefore, I turn off notifications while studying. Finally, this simple routine helps me finish assignments calmly.',
    fallbackFeedback: {
      targetExcerpt: '',
      issueCategory: 'Meaning',
      praise: 'You described your study habits clearly.',
      fix: 'Look at one sentence where you can give a clearer reason.',
      question: 'Why does that place or habit help you study better?',
      hint1: 'Find the sentence about where or how you study.',
      hint2: 'Did you explain why it works well for you?',
      hint3: 'Look at this different example: "I wake up early because the house is peaceful."',
    },
  },
  {
    id: 'favorite_campus_spot',
    title: 'My Favorite Place on Campus',
    subtitle: 'A quiet corner, café, lawn, or study lounge',
    cefrLevel: 'A2-B1',
    description:
      'Describe your favorite place at university in 6 to 8 sentences. Explain what it looks like, what you do there, and why it feels special.',
    guidingQuestions: [
      'What is your favorite place on campus and what does it look like?',
      'What do you usually do when you go there?',
      'How do you feel there compared to busy classrooms?',
    ],
    level1Frames: [
      'My favorite place on campus is ___.',
      'It is near ___ and has ___.',
      'I often go there to ___.',
      'Although the campus is busy, this place feels ___.',
      'I like it because ___.',
    ],
    level1Vocab: ['peaceful', 'window', 'sunlight', 'bench', 'relax', 'coffee', 'view', 'comfortable'],
    level2Keywords: ['garden', 'rooftop', 'lounge', 'sunlight', 'relax', 'chat', 'peaceful', 'recharge'],
    level2Connectors: ['because', 'although', 'however', 'when', 'also', 'finally'],
    sampleParagraph:
      'My favorite place on campus is the small garden behind the student union building. It has tall trees and several wooden benches in the shade. I often go there between classes to eat lunch and rest. Although the main walkway is noisy, this garden always feels peaceful. Sometimes I meet my friends there to talk about our classes. However, I also enjoy sitting alone and listening to music. Whenever I feel stressed, spending ten minutes there refreshes my mind.',
    fallbackFeedback: {
      targetExcerpt: '',
      issueCategory: 'Grammar',
      praise: 'Your description paints a nice picture of the place.',
      fix: 'Check one verb or preposition in your sentences.',
      question: 'When you talk about your usual habit there, are all your verbs in the same tense?',
      hint1: 'Look at the verbs that describe what you do at that place.',
      hint2: 'Are you talking about a regular habit right now or one past day?',
      hint3: 'Look at this different example: "I go to the park every Sunday and read a book."',
    },
  },
  {
    id: 'memorable_class_or_club',
    title: 'A Memorable Class or Club',
    subtitle: 'An activity that taught you something new',
    cefrLevel: 'A2-B1',
    description:
      'Write 6 to 8 sentences about a university class, team project, or club activity you remember well. Use past tense for what happened and present tense for what you learned.',
    guidingQuestions: [
      'Which class or club activity did you join, and when?',
      'What did you do there, and what challenge did you face?',
      'What did you learn from that experience?',
    ],
    level1Frames: [
      'Last semester, I joined ___.',
      'First, I felt nervous because ___.',
      'During the activity, we ___.',
      'However, my teammates helped me ___.',
      'Finally, I learned that ___.',
    ],
    level1Vocab: ['club', 'presentation', 'teamwork', 'nervous', 'practice', 'confident', 'experience', 'memory'],
    level2Keywords: ['last semester', 'project', 'nervous', 'teammates', 'practice', 'proud', 'skill', 'memory'],
    level2Connectors: ['first', 'because', 'however', 'although', 'after that', 'finally'],
    sampleParagraph:
      'Last semester, I joined an English discussion club at my university. First, I felt very nervous because speaking in English was unfamiliar to me. During our weekly meetings, we read short news articles and shared opinions. Although I made mistakes, the older students listened patiently and encouraged me. After a few weeks, I started asking questions more comfortably. However, expressing complex ideas is still a goal for me. Finally, that club taught me that confidence grows through small steps.',
    fallbackFeedback: {
      targetExcerpt: '',
      issueCategory: 'Grammar',
      praise: 'You shared a meaningful story about your campus experience.',
      fix: 'Check the time words and verbs in your story.',
      question: 'When you write about something last semester, do your verbs show the past?',
      hint1: 'Look at the sentences describing what happened in the past.',
      hint2: 'Which action happened earlier, and does the verb match that past time?',
      hint3: 'Look at this different example: "Last year, I joined a music club and played guitar."',
    },
  },
];
