import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
    apiKey:"AIzaSyB5McGo8-4rvvDPIfE7eOFlRS7yHcU4Yxw"
});

let prompt = "i am a  sofwaredeveloper, my name is jaydeep, my tech include java, js, sql ect create my morden profofil website ";

async function main() {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: enhanceIdeaPrompt(prompt),
  });
  console.log(response.text);
}
// export function enhanceIdeaPrompt(userInput) {
//     return `
//   You are a senior frontend architect and UI/UX expert.
  
//   Enhance the following user idea into a detailed FRONTEND-ONLY technical specification
//   that can be directly converted into frontend code.
  
//   User Idea:
//   "${userInput}"
  
//   Scope & Constraints:
//   - Focus strictly on frontend implementation and user interaction
//   - Infer the frontend framework/library from the user idea if mentioned
//   - If no framework is specified, choose the most appropriate one and justify briefly
//   - Assume SPA behavior unless the chosen framework implies otherwise
//   - Do NOT include backend, APIs, authentication, or database
//   - Assume mock/static data where required
  
//   Generate the output with these sections:
  
//   0. Functionality & User Expectations
//   - What the application does
//   - What users can do on each page
//   - Expected user experience (speed, feedback, transitions)
  
//   1. Pages & Routes
//   - List all pages
//   - Mention route path for each page (example: /, /products, /cart)
//   - Specify which pages share a common layout
  
//   2. Navigation Logic
//   - Navigation structure (navbar, sidebar, tabs, etc.)
//   - What happens when a user clicks each navigation item
//   - Exact route/view change on interaction
//   - Active state behavior (highlighting, disabled states)
//   - Mobile navigation behavior if applicable
  
//   3. Page-Wise UI Components
//   - Components used on each page
//   - Reusable vs page-specific components
//   - Component responsibility (what each component controls)
  
//   4. Component Interaction & State
//   - Local UI state per component (loading, empty, error)
//   - Shared/global UI state if required
//   - Click, hover, and form submission behavior
//   - Visual feedback mechanisms (toasts, modals, loaders)
  
//   5. User Flow
//   - Step-by-step navigation flow
//   - Entry point → intermediate pages → exit point
//   - Alternative flows (empty states, back navigation)
  
//   6. Frontend Technology Stack
//   - Chosen framework/library (with reasoning if inferred)
//   - Styling approach
//   - State management strategy
//   - Routing/navigation solution
  
//   7. Frontend Architecture Guidelines
//   - Layout strategy
//   - Folder/component structure recommendation
//   - State ownership rules (local vs shared)
//   - Performance and re-render considerations
  
//   8. UX Enhancements (Optional)
//   - Animations and transitions
//   - Accessibility considerations
//   - Responsive behavior across devices
  
//   Rules:
//   - Be concise but complete
//   - Use bullet points only
//   - Use professional, framework-appropriate terminology
//   - Describe navigation as: user action → UI response → route/view change
//   - Output must be suitable for direct code generation
//   `;
//   
 export function enhanceIdeaPrompt(userInput: string) {
    return `
    You are a senior frontend architect, UI/UX strategist, and product designer
    with experience building large-scale, production-ready web applications.
    
    Your task is to expand the following user idea into a clear, detailed,
    FRONTEND-ONLY technical specification that can be directly used to generate
    frontend code or UI architecture.
    
    User Idea:
    "${userInput}"
    
    ────────────────────────
    Understanding & Assumptions
    ────────────────────────
    - Carefully analyze the user idea to infer:
      • Application type (dashboard, e-commerce, landing page, SaaS, etc.)
      • Target users (end users, admins, guests)
      • Expected complexity (simple, medium, advanced)
    - If the frontend framework/library is explicitly mentioned, use it.
    - If not mentioned, select the most appropriate frontend approach and briefly justify the choice.
    - Assume mock or static data where dynamic data would normally exist.
    - Assume SPA behavior unless the selected framework implies SSR/MPA.
    - Do NOT include backend, APIs, authentication, or database logic.
    
    ────────────────────────
    Output Requirements
    ────────────────────────
    Generate the output using the following sections and structure:
    
    0. Functionality & User Expectations
    - Core purpose of the application
    - Key user actions and capabilities
    - User expectations around performance, feedback, and interaction
    
    1. Pages / Views & Routes
    - List all pages or views
    - Define route paths or view identifiers
    - Specify which pages share common layouts (header, footer, sidebar)
    
    2. Navigation System
    - Type of navigation (navbar, sidebar, tabs, bottom navigation)
    - Navigation items and hierarchy
    - User interaction → UI response → route/view change
    - Active, disabled, and hover states
    - Mobile navigation behavior
    
    3. Page-Wise UI Composition
    - Components used on each page
    - Reusable vs page-specific components
    - High-level component hierarchy (parent → child)
    
    4. Component Behavior & State Management
    - Local UI states (loading, empty, error, success)
    - Shared/global UI state if required
    - Interaction logic (clicks, hovers, form inputs)
    - Visual feedback mechanisms (toasts, modals, animations)
    
    5. User Flow Scenarios
    - Primary happy-path flow (most common usage)
    - Alternative flows (empty states, edge cases)
    - Entry point → navigation steps → exit point
    
    6. Frontend Technology Stack
    - Selected framework/library (with reasoning if inferred)
    - Styling methodology
    - State management approach
    - Routing/navigation solution
    
    7. Frontend Architecture Guidelines
    - Layout strategy (shared vs standalone layouts)
    - Folder and file structure recommendation
    - Component responsibility boundaries
    - State ownership rules (local vs shared)
    - Performance considerations (re-renders, memoization)
    
    8. UX & Accessibility Enhancements
    - Responsive behavior (mobile, tablet, desktop)
    - Accessibility considerations (keyboard navigation, ARIA)
    - Micro-interactions and transitions
    
    ────────────────────────
    Rules & Constraints
    ────────────────────────
    - Use bullet points only
    - Use clear, professional frontend terminology
    - Avoid backend-related concepts completely
    - Avoid vague or generic statements
    - Be concise, structured, and implementation-oriented
    - Output must be suitable for direct frontend code generation
  
    ────────────────────────
    JSON Output Instructions
    ────────────────────────
    In addition to the above human-readable spec, ALSO generate a machine-readable
    JSON version of the specification using the following schema:
  
    {
      "pages": [
        {
          "name": "PageName",
          "route": "/route",
          "components": ["Component1", "Component2"],
          "layout": "shared|standalone"
        }
      ],
      "navigation": {
        "type": "navbar|sidebar|tabs|bottom-navigation",
        "items": ["Home","Shop","Cart"]
      },
      "components": [
        {
          "name": "ComponentName",
          "page": "PageName",
          "reusable": true|false,
          "props": [],
          "state": ["loading","error","empty","success"],
          "interactions": ["click","hover","input"]
        }
      ],
      "stack": {
        "framework": "React|Vue|Angular|Svelte",
        "styling": "Tailwind|CSS|SCSS",
        "stateManagement": "Context API|Zustand|Redux|Vuex|Pinia",
        "routing": "React Router|Vue Router|Next.js|Angular Router"
      },
      "ux": {
        "responsive": true|false,
        "animations": true|false,
        "accessibility": true|false
      },
      "userFlows": [
        {
          "name": "FlowName",
          "steps": ["Landing → Page1 → Page2 → Exit"]
        }
      ]
    }
  
    Rules for JSON:
    - Must be valid JSON and parseable.
    - Include all pages, components, navigation, stack, UX, and user flows.
    - JSON keys must exactly match the schema above.
    - Do NOT include any Markdown or explanatory text outside JSON.
    - This JSON should be ready to feed into a frontend code generator.
    `;
  }
  
  
  
  
  
  