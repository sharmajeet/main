# 🔧 Fix: OpenAI Quota Exceeded

## Problem
Your OpenAI API key has exceeded its quota. The system tried to fallback but no other providers are configured.

## ✅ Quick Fix: Add Another AI Provider

You need to add **at least one more AI API key** to your `server/.env` file.

### Option 1: Anthropic Claude (Recommended - Best Quality)
1. Go to: https://console.anthropic.com/
2. Sign up/login (free tier available)
3. Create API key
4. Add to `server/.env`:
   ```bash
   ANTHROPIC_API_KEY=sk-ant-api03-your-key-here
   ```

### Option 2: Google Gemini (Free Tier Available)
1. Go to: https://aistudio.google.com/apikey
2. Sign up/login
3. Create API key (free tier available)
4. Add to `server/.env`:
   ```bash
   GOOGLE_API_KEY=your-key-here
   ```

### Option 3: Hugging Face (For MiniMax)
1. Go to: https://huggingface.co/settings/tokens
2. Create access token
3. Add to `server/.env`:
   ```bash
   HUGGINGFACE_API_KEY=hf_your-token-here
   ```

## 🎯 After Adding a Key

1. **Restart your server**:
   ```bash
   # Stop current server (Ctrl+C)
   # Then restart
   cd server
   npm run server
   ```

2. **Try creating a project again**

The system will now:
- Try Anthropic first (if you added it)
- Fallback to Google (if you added it)
- Fallback to Hugging Face (if you added it)
- Try OpenAI last (since quota is exceeded)

## 💡 Why This Happened

- OpenAI has usage limits on free/paid tiers
- You've hit your quota limit
- No other providers were configured for fallback

## 🚀 Best Practice

**Add multiple providers** for reliability:
```bash
# In server/.env
ANTHROPIC_API_KEY=sk-ant-api03-...  # Primary (best quality)
GOOGLE_API_KEY=...                   # Fallback (free tier)
OPENAI_API_KEY=sk-...                # Backup (when quota available)
```

This way, if one fails, others automatically take over!

## ✅ Once Fixed

Your site builder will work with the new provider(s) and automatically fallback if needed.
