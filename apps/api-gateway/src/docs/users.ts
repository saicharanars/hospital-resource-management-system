import { z } from 'zod';
import {
  createUser,
  signinUser,
  verifyquery,
  forgetpasswordbody,
  resetpasswordbody,
  updatepasswordparams,
  user,
} from '@/hrms-server/common';
import { apiErrorSchema, standardErrors } from './appointment';

// Placeholder for response schemas inferred from controller logic
const accessTokenResponse = z.object({
  access_token: z.string(),
});

const successMessage = z.object({
  message: z.string(),
});

export const userPaths = {
  // ==========================================
  // AUTHENTICATION ROUTES
  // Base path: /users
  // ==========================================

  '/users/signup': {
    post: {
      summary: 'Register a new user',
      tags: ['User Auth'],
      requestBody: {
        content: {
          'application/json': { schema: createUser },
        },
      },
      responses: {
        201: {
          description: 'User created successfully',
          content: {
            'application/json': {
              schema: z.object({
                data: z.object({
                  user,
                }),
                message: z.string(),
              }),
            },
          },
        },

        409: {
          description: 'User with this email already exists',
          content: {
            'application/json': { schema: apiErrorSchema },
          },
        },
        ...standardErrors,
      },
    },
  },

  '/users/signin': {
    post: {
      summary: 'Log in a user',
      tags: ['User Auth'],
      description:
        'Returns an access token and sets a httpOnly refresh token cookie',
      requestBody: {
        content: {
          'application/json': { schema: signinUser },
        },
      },
      responses: {
        200: {
          description: 'Login successful',
          headers: {
            'Set-Cookie': {
              description: 'refreshToken cookie',
              schema: { type: 'string' },
            },
          },
          content: {
            'application/json': { schema: accessTokenResponse },
          },
        },

        409: {
          description: 'User not found or invalid credentials',
          content: {
            'application/json': { schema: apiErrorSchema },
          },
        },
        ...standardErrors,
      },
    },
  },

  '/users/verify': {
    get: {
      summary: 'Verify user email address',
      tags: ['User Auth'],
      requestParams: {
        query: verifyquery, // { token: string, email: string }
      },
      responses: {
        200: {
          description: 'User verified successfully',
          content: {
            'application/json': {
              schema: z.object({
                success: z.boolean(),
                message: z.string(),
              }),
            },
          },
        },
        409: {
          description:
            'Verification failed (invalid token, expired, or user not found)',
          content: {
            'application/json': { schema: apiErrorSchema },
          },
        },
        ...standardErrors,
      },
    },
  },

  '/users/refresh': {
    post: {
      summary: 'Refresh access token',
      tags: ['User Auth'],
      description: 'Requires a valid refreshToken in cookies',
      security: [{ cookieAuth: [] }],
      responses: {
        ...standardErrors,
        200: {
          description: 'New access token generated',
          content: {
            'application/json': { schema: accessTokenResponse },
          },
        },
        401: {
          description: 'Refresh Token expired',
          content: {
            'application/json': {
              schema: apiErrorSchema,
            },
          },
        },
        403: {
          description: 'Token reuse detected or invalid',
          content: {
            'application/json': { schema: apiErrorSchema },
          },
        },
      },
    },
  },

  '/users/logout': {
    get: {
      summary: 'Logout user',
      tags: ['User Auth'],
      description: 'Invalidates the refresh token',
      responses: {
        200: {
          description: 'Logged out successfully',
          content: {
            'application/json': { schema: successMessage },
          },
        },
        403: {
          description: 'Token Not Found',
          content: {
            'application/json': { schema: apiErrorSchema },
          },
          ...standardErrors,
        },
      },
    },
  },

  // ==========================================
  // PASSWORD MANAGEMENT
  // ==========================================

  '/users/forgotpassword': {
    post: {
      summary: 'Request password reset',
      tags: ['User Password'],
      requestBody: {
        content: {
          'application/json': { schema: forgetpasswordbody }, // { email: string }
        },
      },
      responses: {
        ...standardErrors,
        201: {
          description: 'OTP sent to email',
          content: {
            'application/json': { schema: successMessage },
          },
        },
        404: {
          description: 'User with this email does not exist',
        },
        500: {
          description:
            'Failed to create forget password or Failed to send verification email',
          content: {
            'application/json': { schema: successMessage },
          },
        },
      },
    },
  },

  '/users/resetpassword/{forgotpasswordid}': {
    post: {
      summary: 'Reset password using OTP',
      tags: ['User Password'],
      requestParams: {
        path: z.object({ forgotpasswordid: z.string() }),
      },
      requestBody: {
        content: {
          'application/json': { schema: resetpasswordbody }, // { password: string, otp: string }
        },
      },
      responses: {
        ...standardErrors,
        201: {
          description: 'Password updated successfully',
          content: {
            'application/json': { schema: successMessage },
          },
        },
        403: {
          description: 'Request expired',
          content: {
            'application/json': { schema: apiErrorSchema },
          },
        },
        401: {
          description: 'otp incorrect or wrong input',
          content: {
            'application/json': { schema: apiErrorSchema },
          },
        },
        404: {
          description: 'Password reset request was not found, please retry',
          content: {
            'application/json': { schema: apiErrorSchema },
          },
        },
      },
    },
  },

  '/users/updatepassword/{updatepasswordid}': {
    get: {
      summary: 'Get Password Update Form (HTML)',
      tags: ['User Password'],
      description:
        'Returns an HTML form for the user to enter new password and OTP. Used in email links.',
      requestParams: {
        path: updatepasswordparams, // { updatepasswordid: string }
      },
      responses: {
        200: {
          description: 'HTML Password Reset Form',
          content: {
            'text/html': {
              schema: z.string(),
            },
          },
        },
        404: {
          description: 'Request not found',
        },
      },
    },
  },

  // ==========================================
  // GOOGLE OAUTH
  // ==========================================

  '/users/google': {
    get: {
      summary: 'Initiate Google OAuth',
      tags: ['User OAuth'],
      responses: {
        302: {
          description: 'Redirects to Google Authorization URL',
        },
      },
    },
  },

  '/users/google/callback': {
    get: {
      summary: 'Google OAuth Callback',
      tags: ['User OAuth'],
      requestParams: {
        query: z.object({
          code: z.string(),
          state: z.string(),
        }),
      },
      responses: {
        200: {
          description: 'OAuth successful, returns access token',
          content: {
            'application/json': { schema: accessTokenResponse },
          },
        },
        400: {
          description: 'Invalid state or code',
        },
      },
    },
  },
};
