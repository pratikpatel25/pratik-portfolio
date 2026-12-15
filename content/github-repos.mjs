// Set to true to show the "Open source & code" section and its nav link again.
export const showGithubSection = false;

// "Open source & code" section. To add a repository, append an object to `repos`
// and run `npm run build`. Only the fields below are rendered.

export const githubSection = {
  title: 'Open source & code',
  intro: "Code I've written and shared, from AI chatbots to frontend experiments. More on",
  profileLabel: 'github.com/pratikpatel25',
  profileUrl: 'https://github.com/pratikpatel25',
};

export const repos = [
  {
    name: 'cricket-chatbot',
    description: 'AI chatbot that answers sports rules questions with cited sources, built with RAG',
    tags: ['React', 'FastAPI', 'RAG', 'pgvector', 'Groq'],
    url: 'https://github.com/PratikPatel-bacancy/cricket-chatbot',
  },
];
