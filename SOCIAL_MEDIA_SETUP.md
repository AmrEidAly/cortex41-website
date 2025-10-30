# Social Media Auto-Posting Setup Guide

This guide explains how to configure the social media auto-posting feature for the Cortex41 blog system.

## Overview

When you publish a blog post with the "Auto-post to social media" option enabled, the system will automatically share it to:
- **Twitter/X** - Posts as a tweet with title, excerpt, hashtags, and link
- **LinkedIn** - Creates a share with article preview
- **Facebook** - Posts to your Facebook Page with link preview

## Required Environment Variables

Add these environment variables to your `.env` file or deployment configuration:

### Twitter/X API Credentials

```bash
TWITTER_API_KEY=your_api_key_here
TWITTER_API_SECRET=your_api_secret_here
TWITTER_ACCESS_TOKEN=your_access_token_here
TWITTER_ACCESS_SECRET=your_access_secret_here
```

**How to get Twitter credentials:**

1. Go to [Twitter Developer Portal](https://developer.twitter.com/en/portal/dashboard)
2. Create a new App (or use existing)
3. Navigate to "Keys and tokens" tab
4. Generate:
   - API Key and Secret (Consumer Keys)
   - Access Token and Secret
5. Make sure your app has **Read and Write** permissions
6. Copy all four values to your environment variables

### LinkedIn API Credentials

```bash
LINKEDIN_ACCESS_TOKEN=your_access_token_here
LINKEDIN_PERSON_URN=urn:li:person:XXXXXXXXX
```

**How to get LinkedIn credentials:**

1. Go to [LinkedIn Developers](https://www.linkedin.com/developers/)
2. Create a new App
3. Add "Share on LinkedIn" product to your app
4. Request access to the following scopes:
   - `w_member_social` (Share content)
   - `r_liteprofile` (Read profile)
5. Use OAuth 2.0 to get an access token:
   - Authorization URL: `https://www.linkedin.com/oauth/v2/authorization`
   - Token URL: `https://www.linkedin.com/oauth/v2/accessToken`
6. Get your Person URN:
   ```bash
   curl -X GET 'https://api.linkedin.com/v2/me' \
     -H 'Authorization: Bearer YOUR_ACCESS_TOKEN'
   ```
   The response will contain your `id` - format it as `urn:li:person:YOUR_ID`

**Note:** LinkedIn access tokens expire. You'll need to implement token refresh or regenerate periodically.

### Facebook API Credentials

```bash
FACEBOOK_ACCESS_TOKEN=your_page_access_token_here
FACEBOOK_PAGE_ID=your_page_id_here
```

**How to get Facebook credentials:**

1. Go to [Facebook Developers](https://developers.facebook.com/)
2. Create a new App (or use existing)
3. Add "Facebook Login" product
4. Get a User Access Token:
   - Go to Graph API Explorer
   - Select your app
   - Request permissions: `pages_manage_posts`, `pages_read_engagement`
   - Generate token
5. Convert to Page Access Token:
   ```bash
   curl -X GET "https://graph.facebook.com/v18.0/me/accounts?access_token=USER_ACCESS_TOKEN"
   ```
   This returns your pages with their access tokens
6. Copy the `access_token` and `id` for your target page

**Note:** For long-lived tokens, exchange the short-lived token for a long-lived one (60 days).

## Testing the Integration

### Test Individual Platforms

You can test each platform separately using the tRPC endpoints:

```typescript
// Test Twitter posting
const twitterResult = await postToTwitter({
  title: "Test Post",
  excerpt: "This is a test post from Cortex41",
  url: "https://cortex41.com/blog/test",
  tags: ["AI", "ComputerVision", "Tech"]
});

// Test LinkedIn posting
const linkedinResult = await postToLinkedIn({
  title: "Test Post",
  excerpt: "This is a test post from Cortex41",
  url: "https://cortex41.com/blog/test",
  imageUrl: "https://cortex41.com/images/featured.jpg"
});

// Test Facebook posting
const facebookResult = await postToFacebook({
  title: "Test Post",
  excerpt: "This is a test post from Cortex41",
  url: "https://cortex41.com/blog/test"
});
```

### Test via Blog Post

1. Create a new blog post in the admin dashboard
2. Enable "Auto-post to social media" toggle
3. Set status to "Published"
4. Click "Create Post"
5. Check the console logs for posting results
6. Verify posts appear on your social media accounts

## Content Formatting

### Twitter/X
- **Character limit**: 280 characters
- **Format**: Title + Excerpt + Hashtags (max 3) + URL
- **Auto-truncation**: Excerpt is shortened if needed
- **URL shortening**: Twitter auto-shortens URLs to ~23 characters

### LinkedIn
- **Format**: Title + Excerpt + "Read more:" + URL
- **Media**: Supports article preview with image
- **Visibility**: Posts are set to PUBLIC by default

### Facebook
- **Format**: Title + Excerpt + URL
- **Link preview**: Automatically generated from URL
- **Target**: Posts to your Facebook Page (not personal profile)

## Error Handling

The system handles errors gracefully:

- **Missing credentials**: Skips that platform, logs warning
- **API errors**: Logs error, continues with other platforms
- **Rate limits**: Returns error message (implement retry logic if needed)
- **Status tracking**: Saves success/failure status to database

## Monitoring

Check social media posting status:

1. **Console logs**: Check server logs for posting activity
2. **Database**: `blog_posts.socialPostStatus` field contains JSON with results
3. **Admin dashboard**: View posting status in Blog Posts management

## Security Best Practices

1. **Never commit credentials** to version control
2. **Use environment variables** for all API keys
3. **Rotate tokens regularly** (especially LinkedIn and Facebook)
4. **Monitor API usage** to avoid rate limits
5. **Use read-only tokens** where possible
6. **Enable 2FA** on all social media developer accounts

## Troubleshooting

### Twitter Issues
- **Error: "Read-only application"** - Enable write permissions in app settings
- **Error: "Duplicate content"** - Twitter blocks identical tweets; add timestamp or variation
- **Error: "Rate limit exceeded"** - Wait before posting again (Twitter has strict limits)

### LinkedIn Issues
- **Error: "Invalid access token"** - Token expired; regenerate OAuth token
- **Error: "Insufficient permissions"** - Request `w_member_social` scope
- **Error: "Invalid URN"** - Check Person URN format: `urn:li:person:XXXXXXXXX`

### Facebook Issues
- **Error: "Invalid OAuth token"** - Token expired; generate new page access token
- **Error: "Permissions error"** - Ensure `pages_manage_posts` permission is granted
- **Error: "Page not found"** - Verify FACEBOOK_PAGE_ID is correct

## Rate Limits

Be aware of platform rate limits:

- **Twitter**: 300 tweets per 3 hours (user context)
- **LinkedIn**: 100 shares per day per member
- **Facebook**: Varies by page, typically 200-600 posts per day

## Advanced Configuration

### Custom Post Formatting

Edit `/server/services/socialMedia.ts` to customize how posts are formatted for each platform.

### Selective Posting

To post to specific platforms only, modify the `postToAllPlatforms` function to conditionally call platform functions.

### Retry Logic

Implement exponential backoff for failed posts:

```typescript
async function postWithRetry(postFn: Function, maxRetries = 3) {
  for (let i = 0; i < maxRetries; i++) {
    const result = await postFn();
    if (result.success) return result;
    await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i)));
  }
  return { success: false, error: 'Max retries exceeded' };
}
```

## Support

For issues with:
- **Twitter API**: [Twitter Developer Community](https://twittercommunity.com/)
- **LinkedIn API**: [LinkedIn Developer Support](https://www.linkedin.com/help/linkedin/answer/a1342443)
- **Facebook API**: [Facebook Developer Community](https://developers.facebook.com/community/)

## Next Steps

After setup:
1. Test with a draft blog post
2. Monitor first few auto-posts
3. Adjust formatting if needed
4. Set up monitoring/alerts for failures
5. Consider implementing scheduled posting for optimal engagement times

