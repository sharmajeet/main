# 🔑 How to Get Your Hugging Face API Token

## Step-by-Step Guide

### Step 1: Go to Hugging Face Website
Open this URL in your browser:
**https://huggingface.co/settings/tokens**

### Step 2: Sign Up or Log In
- If you don't have an account: Click "Sign Up" and create a free account
- If you have an account: Click "Log In"

### Step 3: Create a New Token
1. Once logged in, you'll see the "Access Tokens" page
2. Click the **"New token"** button (usually on the right side or top)

### Step 4: Configure Your Token
Fill in the form:
- **Token name**: `site-builder` (or any name you like)
- **Type**: Select **"Read"** (this is enough for using the API)
- Click **"Generate token"**

### Step 5: Copy Your Token
- Your token will appear (it starts with `hf_`)
- **IMPORTANT**: Copy it immediately - you won't be able to see it again!
- It looks like: `hf_xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx`

### Step 6: Add to Your .env File
1. Open `server/.env` file
2. Find the line: `HUGGINGFACE_API_KEY=hf_your_token_here`
3. Replace `hf_your_token_here` with your actual token
4. Save the file

Example:
```bash
HUGGINGFACE_API_KEY=hf_abc123xyz789def456ghi012jkl345mno678pqr901stu234vwx567
```

## Quick Links

- **Direct link to tokens page**: https://huggingface.co/settings/tokens
- **Sign up page**: https://huggingface.co/join
- **Login page**: https://huggingface.co/login

## Important Notes

✅ **Free to use** - Hugging Face offers free API access
✅ **No credit card required** - Just sign up with email
✅ **Read permission is enough** - You don't need write access
✅ **Token starts with `hf_`** - If it doesn't, you copied the wrong thing
✅ **Copy immediately** - You can't see it again after closing the page

## Troubleshooting

**Can't find "New token" button?**
- Make sure you're logged in
- Check you're on the tokens page: https://huggingface.co/settings/tokens

**Token doesn't work?**
- Make sure you copied the entire token (it's long!)
- Check there are no extra spaces
- Verify it starts with `hf_`
- Make sure you saved the .env file

**Need help?**
- Hugging Face docs: https://huggingface.co/docs/hub/security-tokens
