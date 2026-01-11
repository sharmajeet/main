# Code Generation & UI Display Flow

## 📋 Overview

This document explains how code generation and UI display is implemented in your site builder application.

---

## 🔄 Code Generation Flow

### 1. **User Creates Project** (`userController.ts` - `createUserProject`)

**Step-by-step process:**

1. **User Input** (Frontend: `Home.tsx`)
   ```typescript
   POST /api/user/project
   Body: { initial_prompt: "create e-commerce website" }
   ```

2. **Prompt Enhancement** (Lines 42-45)
   - Uses Google Gemini (`gemini-3-flash-preview`) via `@google/genai`
   - Enhances user prompt using `enhanceIdeaPrompt()` function
   - Creates detailed technical specification

3. **Project Creation** (Lines 62-68)
   - Creates project record in database
   - Deducts 5 credits from user
   - Returns `projectId` immediately (non-blocking)

4. **Code Generation** (Lines 135-151)
   - Uses OpenRouter API with model: `minimax/minimax-m2.1`
   - Generates complete HTML code based on enhanced prompt
   - Code includes Tailwind CSS, JavaScript, and all functionality

5. **Save to Database** (Lines 170-197)
   - Creates a `Version` record with the generated code
   - Updates `WebsiteProject.current_code` field
   - Stores conversation messages for chat history

**Key Code:**
```typescript
// Generate website code
const codeGenerationResponse = await openai.chat.completions.create({
    model: "minimax/minimax-m2.1",
    messages: [  
        {
            role: 'system',
            content: `You are an expert web developer...`
        },
        {
            role: 'user',
            content: `Create a complete website based on: "${response.text}"`
        }
    ]
})

const code = codeGenerationResponse.choices[0].message.content || '';

// Save to database
await prisma.websiteProject.update({
    where: {id: project.id},
    data: {
        current_code: code.replace(/```[a-z]*\n?/gi, '').trim(),
        current_version_index: version.id
    }
})
```

---

## 🖥️ UI Display Flow

### 1. **Fetch Project Data** (`Projects.tsx`)

**Step-by-step process:**

1. **Load Project** (Line 27-37)
   ```typescript
   GET /api/user/project/:projectId
   Response: { project: { current_code: "...", conversation: [...], versions: [...] } }
   ```

2. **Check Generation Status** (Line 31)
   ```typescript
   setIsGenerating(data.project.current_code ? false : true)
   ```
   - If `current_code` exists → Code is ready, show preview
   - If `current_code` is null → Still generating, show loader

3. **Polling for Updates** (Lines 92-97)
   ```typescript
   useEffect(()=>{
       if(project && !project.current_code){
           const intervalId = setInterval(fetchProject, 10000); // Poll every 10 seconds
           return ()=> clearInterval(intervalId)
       }
   },[project])
   ```
   - Polls every 10 seconds until code is generated
   - Stops polling once `current_code` is available

### 2. **Display in Iframe** (`ProjectPreview.tsx`)

**Step-by-step process:**

1. **Receive Project Data** (Line 18)
   ```typescript
   <ProjectPreview 
       project={project}  // Contains current_code
       isGenerating={isGenerating}
       device={device}
   />
   ```

2. **Inject Code into Iframe** (Lines 88-94)
   ```typescript
   {project.current_code ? (
       <iframe 
           ref={iframeRef}
           srcDoc={injectPreview(project.current_code)}  // Direct HTML injection
           className={`h-full ${resolutions[device]} mx-auto`}
       />
   ) : isGenerating && (
       <LoaderSteps />  // Show loading animation
   )}
   ```

3. **Code Injection Function** (Lines 75-84)
   ```typescript
   const injectPreview = (html: string)=>{
       if(!html) return '';
       if(!showEditorPanel) return html
       
       // Inject editor script before </body>
       if(html.includes('</body>')){
           return html.replace('</body>', iframeScript + '</body>')
       }else{
           return html + iframeScript;
       }
   }
   ```

4. **Iframe Script** (`assets.ts` - `iframeScript`)
   - Adds click handlers for element selection
   - Enables Edit Element panel functionality
   - Allows navigation links to work (anchor links)

---

## 🔄 Complete User Journey

### **Creating a Website:**

```
1. User enters prompt: "create e-commerce website"
   ↓
2. Frontend: POST /api/user/project
   ↓
3. Backend: 
   - Enhances prompt with Gemini
   - Creates project (returns projectId immediately)
   - Generates code with minimax/minimax-m2.1
   - Saves code to database
   ↓
4. Frontend: Redirects to /projects/:projectId
   ↓
5. Frontend: GET /api/user/project/:projectId
   ↓
6. If code not ready: Poll every 10 seconds
   ↓
7. When code ready: Display in iframe
   ↓
8. User sees website preview in real-time
```

### **Making Revisions:**

```
1. User types: "change the color to blue"
   ↓
2. Frontend: POST /api/project/revision/:projectId
   ↓
3. Backend:
   - Enhances revision request
   - Generates updated code
   - Creates new Version
   - Updates current_code
   ↓
4. Frontend: Refetches project (code updates automatically)
   ↓
5. Iframe re-renders with new code
```

---

## 🗄️ Database Schema

**WebsiteProject:**
- `id`: Project identifier
- `current_code`: Generated HTML code (displayed in iframe)
- `current_version_index`: Reference to latest version
- `userId`: Owner of the project

**Version:**
- `id`: Version identifier
- `code`: HTML code for this version
- `projectId`: Parent project
- `description`: Version description

**Conversation:**
- `role`: 'user' or 'assistant'
- `content`: Message content
- `projectId`: Related project

---

## 🎨 Key Components

### **Backend:**
- `userController.ts`: Project creation & code generation
- `projectController.ts`: Revisions & code updates
- `configs/openai.ts`: OpenRouter API client

### **Frontend:**
- `Projects.tsx`: Main project page with preview
- `ProjectPreview.tsx`: Iframe component that displays code
- `Sidebar.tsx`: Chat interface for revisions
- `Home.tsx`: Initial project creation

---

## 🔑 Key Features

1. **Non-blocking Generation**: Returns projectId immediately, generates code in background
2. **Real-time Updates**: Polling mechanism checks for code every 10 seconds
3. **Iframe Display**: Uses `srcDoc` to inject HTML directly into iframe
4. **Version Control**: Each generation creates a new Version record
5. **Editor Integration**: Injects scripts for element selection/editing
6. **Responsive Preview**: Supports phone/tablet/desktop view modes

---

## 📝 Current Model Usage

- **Prompt Enhancement**: `gemini-3-flash-preview` (Google GenAI)
- **Code Generation**: `minimax/minimax-m2.1` (OpenRouter)
- **Revision Enhancement**: `kwaipilot/kat-coder-pro:free` (OpenRouter)

---

## 🚀 How It Works End-to-End

1. **User creates project** → Backend generates code asynchronously
2. **Frontend polls** → Checks if `current_code` exists every 10 seconds
3. **Code ready** → `ProjectPreview` component receives `project.current_code`
4. **Iframe renders** → HTML injected via `srcDoc` prop
5. **User sees website** → Fully functional website displayed in iframe
6. **User makes changes** → New code generated, iframe updates automatically
