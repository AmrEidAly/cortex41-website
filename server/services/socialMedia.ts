/**
 * Social Media Auto-Posting Service
 * Automatically posts to Twitter, LinkedIn, and Facebook when blog posts are published
 */

import { TwitterApi } from 'twitter-api-v2';
import axios from 'axios';

interface SocialMediaPost {
  title: string;
  excerpt: string;
  url: string;
  imageUrl?: string;
  tags?: string[];
}

interface SocialMediaResponse {
  platform: string;
  success: boolean;
  postId?: string;
  error?: string;
}

/**
 * Post to Twitter/X using API v2
 */
export async function postToTwitter(post: SocialMediaPost): Promise<SocialMediaResponse> {
  const twitterApiKey = process.env.TWITTER_API_KEY;
  const twitterApiSecret = process.env.TWITTER_API_SECRET;
  const twitterAccessToken = process.env.TWITTER_ACCESS_TOKEN;
  const twitterAccessSecret = process.env.TWITTER_ACCESS_SECRET;

  if (!twitterApiKey || !twitterApiSecret || !twitterAccessToken || !twitterAccessSecret) {
    console.log('[Social Media] Twitter API credentials not configured - skipping');
    return {
      platform: 'Twitter',
      success: false,
      error: 'Twitter API credentials not configured'
    };
  }

  try {
    // Initialize Twitter client
    const client = new TwitterApi({
      appKey: twitterApiKey,
      appSecret: twitterApiSecret,
      accessToken: twitterAccessToken,
      accessSecret: twitterAccessSecret,
    });

    // Format tweet text (max 280 characters)
    const hashtags = post.tags?.slice(0, 3).map(tag => `#${tag.replace(/\s+/g, '')}`).join(' ') || '';
    let tweetText = `${post.title}\n\n${post.excerpt}`;
    
    // Add hashtags if space allows
    if (tweetText.length + hashtags.length + post.url.length + 5 <= 280) {
      tweetText += `\n\n${hashtags}`;
    }
    
    // Add URL
    tweetText += `\n\n${post.url}`;
    
    // Truncate if needed (Twitter auto-shortens URLs to ~23 chars)
    if (tweetText.length > 280) {
      const maxExcerptLength = 280 - post.title.length - post.url.length - hashtags.length - 10;
      tweetText = `${post.title}\n\n${post.excerpt.substring(0, maxExcerptLength)}...\n\n${hashtags}\n\n${post.url}`;
    }

    // Post tweet
    const tweet = await client.v2.tweet(tweetText);

    console.log('[Social Media] Successfully posted to Twitter:', tweet.data.id);

    return {
      platform: 'Twitter',
      success: true,
      postId: tweet.data.id
    };
  } catch (error) {
    console.error('[Social Media] Twitter posting error:', error);
    return {
      platform: 'Twitter',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Post to LinkedIn using LinkedIn Share API
 */
export async function postToLinkedIn(post: SocialMediaPost): Promise<SocialMediaResponse> {
  const linkedinAccessToken = process.env.LINKEDIN_ACCESS_TOKEN;
  const linkedinPersonUrn = process.env.LINKEDIN_PERSON_URN; // Format: urn:li:person:XXXXXXXXX

  if (!linkedinAccessToken || !linkedinPersonUrn) {
    console.log('[Social Media] LinkedIn API credentials not configured - skipping');
    return {
      platform: 'LinkedIn',
      success: false,
      error: 'LinkedIn API credentials not configured'
    };
  }

  try {
    // Format LinkedIn post content
    const postContent = `${post.title}\n\n${post.excerpt}\n\nRead more: ${post.url}`;

    // Create share payload
    const sharePayload = {
      author: linkedinPersonUrn,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: {
            text: postContent
          },
          shareMediaCategory: post.imageUrl ? 'IMAGE' : 'ARTICLE',
          media: post.imageUrl ? [
            {
              status: 'READY',
              description: {
                text: post.excerpt
              },
              media: post.imageUrl,
              title: {
                text: post.title
              }
            }
          ] : [
            {
              status: 'READY',
              description: {
                text: post.excerpt
              },
              originalUrl: post.url,
              title: {
                text: post.title
              }
            }
          ]
        }
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC'
      }
    };

    // Post to LinkedIn UGC API
    const response = await axios.post(
      'https://api.linkedin.com/v2/ugcPosts',
      sharePayload,
      {
        headers: {
          'Authorization': `Bearer ${linkedinAccessToken}`,
          'Content-Type': 'application/json',
          'X-Restli-Protocol-Version': '2.0.0'
        }
      }
    );

    console.log('[Social Media] Successfully posted to LinkedIn:', response.data.id);

    return {
      platform: 'LinkedIn',
      success: true,
      postId: response.data.id
    };
  } catch (error) {
    console.error('[Social Media] LinkedIn posting error:', error);
    return {
      platform: 'LinkedIn',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Post to Facebook using Graph API
 */
export async function postToFacebook(post: SocialMediaPost): Promise<SocialMediaResponse> {
  const facebookAccessToken = process.env.FACEBOOK_ACCESS_TOKEN;
  const facebookPageId = process.env.FACEBOOK_PAGE_ID;

  if (!facebookAccessToken || !facebookPageId) {
    console.log('[Social Media] Facebook API credentials not configured - skipping');
    return {
      platform: 'Facebook',
      success: false,
      error: 'Facebook API credentials not configured'
    };
  }

  try {
    // Format Facebook post
    const message = `${post.title}\n\n${post.excerpt}\n\n${post.url}`;

    // Prepare post data
    const postData: any = {
      message,
      access_token: facebookAccessToken
    };

    // Add link preview
    if (post.url) {
      postData.link = post.url;
    }

    // Post to Facebook Page
    const response = await axios.post(
      `https://graph.facebook.com/v18.0/${facebookPageId}/feed`,
      postData,
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('[Social Media] Successfully posted to Facebook:', response.data.id);

    return {
      platform: 'Facebook',
      success: true,
      postId: response.data.id
    };
  } catch (error) {
    console.error('[Social Media] Facebook posting error:', error);
    return {
      platform: 'Facebook',
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

/**
 * Post to all configured social media platforms
 */
export async function postToAllPlatforms(post: SocialMediaPost): Promise<SocialMediaResponse[]> {
  const results = await Promise.all([
    postToTwitter(post),
    postToLinkedIn(post),
    postToFacebook(post)
  ]);

  // Log summary
  const successful = results.filter(r => r.success).map(r => r.platform);
  const failed = results.filter(r => !r.success).map(r => r.platform);

  console.log('[Social Media] Posting complete:', {
    successful,
    failed,
    total: results.length
  });

  return results;
}

/**
 * Update blog post with social media posting status
 */
export async function updateBlogPostSocialStatus(
  postId: number,
  results: SocialMediaResponse[]
): Promise<void> {
  const { getDb } = await import('../db');
  const { blogPosts } = await import('../../drizzle/schema');
  const { eq } = await import('drizzle-orm');

  const db = await getDb();

  const statusData = {
    twitter: results.find(r => r.platform === 'Twitter'),
    linkedin: results.find(r => r.platform === 'LinkedIn'),
    facebook: results.find(r => r.platform === 'Facebook'),
  };

  const socialPostStatus = JSON.stringify(statusData);

  await db.update(blogPosts)
    .set({ socialPostStatus })
    .where(eq(blogPosts.id, postId));

  console.log(`[Social Media] Updated blog post ${postId} with social media status`);
}

