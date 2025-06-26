import {
  ConflictError,
  CreateUserType,
  ForbiddenError,
  InternalError,
  UnauthorizedError,
  UserType,
  ValidationError,
  mailer,
  refreshTokenType,
} from '@/hrms-server/common';
import db from '../database/db';
import { tokensTable, usersTable } from '../database/schema';
import * as bcrypt from 'bcrypt';
import * as jwt from 'jsonwebtoken';
import { eq } from 'drizzle-orm';
import crypto, { createHash, randomBytes } from 'crypto';

const secretKey = process.env.JWT_SECRET_KEY;
if (!secretKey) {
  throw new InternalError('JWT_SECRET_KEY is not defined ');
}

class UserService {
  private database: typeof db;
  private readonly secretkey: string;
  constructor(database: typeof db = db) {
    this.database = database;
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    this.secretkey = secretKey!;
  }
  async findUser(email: string) {
    const users = await this.database
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);

    if (!users.length) {
      return null;
    }

    const user = users[0];
    return user;
  }

  public async createuser(userData: CreateUserType): Promise<UserType> {
    const { email, name, password, role } = userData;

    const founduser = await this.findUser(email);
    if (founduser) {
      throw new ConflictError('User with this email already exists');
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const randomString = crypto.randomBytes(32).toString('hex');

    const user = {
      name,
      email,
      password: hashedPassword,
      role,
      verificationtoken: randomString,
    };

    const results = await this.database
      .insert(usersTable)
      .values(user)
      .returning();

    const newUser = results[0];
    if (!newUser) {
      throw new InternalError(
        'User creation failed: database returned no data'
      );
    }

    const verificationUrl = `${
      process.env.APP_URL || 'http://localhost:4001'
    }/users/verify?token=${randomString}&email=${encodeURIComponent(email)}`;

    const firstName = name.split(' ')[0] || name;

    const mail = await mailer.sendMail({
      from: 'saicharanars@gmail.com',
      to: email,
      subject: 'Verify Your Email Address',
      text: `Hi ${firstName},\n\nThank you for signing up! Please verify your email address by clicking this link: ${verificationUrl}\n\nThis link will expire in 24 hours.\n\nIf you didn't create this account, please ignore this email.`,
      html: `<!DOCTYPE html>
<html lang="en" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <meta http-equiv="X-UA-Compatible" content="IE=edge">
    <!--[if mso]>
    <xml>
    <o:OfficeDocumentSettings>
    <o:AllowPNG/>
    <o:PixelsPerInch>96</o:PixelsPerInch>
    </o:OfficeDocumentSettings>
    </xml>
    <![endif]-->
    <title>Verify Your Email</title>
    <style>
        /* Email client compatible CSS */
        body, table, td, a { -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; }
        table, td { mso-table-lspace: 0pt; mso-table-rspace: 0pt; }
        img { -ms-interpolation-mode: bicubic; border: 0; outline: none; text-decoration: none; }
        body { margin: 0; padding: 0; width: 100% !important; height: 100% !important; }
        
        /* Responsive for mobile */
        @media screen and (max-width: 600px) {
            .container { width: 100% !important; max-width: 600px !important; }
            .mobile-padding { padding-left: 10px !important; padding-right: 10px !important; }
            .button { width: 100% !important; display: block !important; }
        }
    </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f5f7fa; font-family: 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;">
    
    <!-- Main container table -->
    <table border="0" cellpadding="0" cellspacing="0" width="100%" style="background-color: #f5f7fa;">
        <tr>
            <td align="center" style="padding: 40px 20px;">
                
                <!-- Content wrapper -->
                <table class="container" border="0" cellpadding="0" cellspacing="0" width="600" style="background-color: #ffffff; border-radius: 8px; box-shadow: 0 4px 6px rgba(0,0,0,0.05); max-width: 600px;">

                    
                    <!-- Main content -->
                    <tr>
                        <td class="mobile-padding" style="padding: 20px 40px 40px;">
                            
                            <!-- Greeting -->
                            <h1 style="color: #2c3e50; font-size: 24px; font-weight: 600; margin: 0 0 20px 0; text-align: left;">Verify Your Email Address</h1>
                            
                            <p style="color: #4a5568; font-size: 16px; line-height: 1.5; margin: 0 0 15px 0;">
                                Hello <strong>${firstName}</strong>,
                            </p>
                            
                            <p style="color: #4a5568; font-size: 16px; line-height: 1.5; margin: 0 0 25px 0;">
                                Thank you for signing up! Please confirm your email address by clicking the button below:
                            </p>
                            
                            <!-- CTA Button (Bulletproof) -->
                            <table width="100%" border="0" cellpadding="0" cellspacing="0" style="margin: 30px 0;">
                                <tr>
                                    <td align="center">
                                        <table border="0" cellpadding="0" cellspacing="0">
                                            <tr>
                                                <td align="center" bgcolor="#4CAF50" style="border-radius: 6px; box-shadow: 0 2px 4px rgba(76, 175, 80, 0.3);">
                                                    <a href="${verificationUrl}" class="button" target="_blank" style="background-color: #4CAF50; border: 16px solid #4CAF50; border-radius: 6px; color: #ffffff; display: inline-block; font-size: 16px; font-weight: 600; text-decoration: none; padding: 0 30px; line-height: 24px;">
                                                        Verify My Email
                                                    </a>
                                                </td>
                                            </tr>
                                        </table>
                                    </td>
                                </tr>
                            </table>
                            
                            <!-- Security notice -->
                            <p style="color: #718096; font-size: 14px; line-height: 1.4; margin: 20px 0;">
                                <strong>Security Notice:</strong> This verification link will expire in <strong>24 hours</strong>. If you didn't request this, please ignore this email.
                            </p>
                            
        
                  
                            
                        </td>
                    </tr>

                    
                </table>
            </td>
        </tr>
    </table>
    
</body>
</html>`,
    });

    if (!mail) {
      throw new InternalError('Failed to send verification email');
    }

    console.log(
      `Verification email sent to ${email} with token: ${randomString}`
    );

    return {
      ...newUser,
      createdAt: newUser.createdAt.toISOString(),
      updatedAt: newUser.updatedAt.toISOString(),
    };
  }

  async checkPassword(
    plainPassword: string,
    hashedPassword: string
  ): Promise<boolean> {
    return await bcrypt.compare(plainPassword, hashedPassword);
  }
  async loginuser(
    email: string,
    password: string
  ): Promise<{ access_token: string; refresh_token: string }> {
    const founduser = await this.findUser(email);
    if (!founduser) {
      throw new ConflictError(
        "user with this email doesn't exists. Please sign up"
      );
    } else {
      const check = await this.checkPassword(password, founduser.password);
      if (!check) {
        throw new ConflictError('check your password');
      }
      const payload = {
        id: founduser.id,
        role: founduser.role,
      };
      const familyId = randomBytes(16).toString('hex');
      const refreshTokenId = randomBytes(32).toString('hex');
      const access_token = jwt.sign(payload, this.secretkey, {
        expiresIn: '15m',
      });
      const refresh_token = jwt.sign(
        { ...payload, jti: refreshTokenId, familyId },
        this.secretkey,
        {
          expiresIn: '7d',
        }
      );
      const decoded = jwt.decode(refresh_token);
      if (!decoded || typeof decoded === 'string') {
        throw new Error('Invalid token format');
      }
      const token_values = decoded as refreshTokenType;
      await this.database.insert(tokensTable).values({
        tokenHash: createHash('sha256').update(token_values.jti).digest('hex'),

        userId: founduser.id,
        familyId: token_values.familyId,

        used: false,

        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      });
      return {
        access_token,
        refresh_token,
      };
    }
  }

  async refreshToken(oldTokenString: string): Promise<{
    access_token: string;
    refresh_token: string;
  }> {
    const decoded = jwt.decode(oldTokenString);
    if (!decoded || typeof decoded === 'string') {
      throw new ValidationError('Invalid token format');
    }

    const oldToken = decoded as refreshTokenType;

    if (new Date(oldToken.exp * 1000) < new Date()) {
      throw new UnauthorizedError('refresh token expired,please login');
    }
    const tokenHash = createHash('sha256').update(oldToken.jti).digest('hex');

    const [tokenRecord] = await this.database
      .select()
      .from(tokensTable)
      .where(eq(tokensTable.tokenHash, tokenHash));
    if (!tokenRecord) throw new ForbiddenError('Token not found');
    if (tokenRecord.used) {
      await this.database
        .delete(tokensTable)
        .where(eq(tokensTable.id, tokenRecord.id));
      throw new ForbiddenError('Token reuse detected!');
    }
    await this.database
      .update(tokensTable)
      .set({ used: true, usedAt: new Date() })
      .where(eq(tokensTable.id, tokenRecord.id));
    const newRefreshTokenId = randomBytes(32).toString('hex');
    const newFamilyId = tokenRecord.familyId;
    const [user] = await this.database
      .select({ role: usersTable.role })
      .from(usersTable)
      .where(eq(usersTable.id, tokenRecord.userId));
    const payload = {
      id: tokenRecord.userId,
      role: user.role,
    };

    const access_token = jwt.sign(payload, this.secretkey, {
      expiresIn: '15m',
    });

    const refresh_token = jwt.sign(
      { ...payload, jti: newRefreshTokenId, familyId: newFamilyId },
      this.secretkey,
      { expiresIn: '7d' }
    );

    const newDecoded = jwt.decode(refresh_token) as refreshTokenType;
    await this.database.insert(tokensTable).values({
      tokenHash: createHash('sha256').update(newDecoded.jti).digest('hex'),
      userId: tokenRecord.userId,
      familyId: newDecoded.familyId,
      used: false,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return { access_token, refresh_token };
  }
  async verifyemail(token: string, email: string) {
    const finduser = await this.database
      .select()
      .from(usersTable)
      .where(eq(usersTable.email, email))
      .limit(1);

    if (!finduser.length) {
      throw new ConflictError('user verifcation failed,not found user');
    }
    const user = finduser[0];
    if (user.verified) {
      throw new ConflictError('user already verified');
    }
    if (user.verificationtoken !== token) {
      throw new ConflictError(
        'User verification failed, link expired or invalid'
      );
    }
    await this.database
      .update(usersTable)
      .set({ verified: true })
      .where(eq(usersTable.id, user.id));

    return {
      success: true,
      message: 'User verified successfully',
    };
  }
  async logout(token: string): Promise<void> {
    const decoded = jwt.decode(token);
    if (!decoded || typeof decoded === 'string') {
      throw new ValidationError('Invalid token format');
    }

    const oldToken = decoded as refreshTokenType;
    const tokenHash = createHash('sha256').update(oldToken.jti).digest('hex');
    const result = await this.database
      .delete(tokensTable)
      .where(eq(tokensTable.tokenHash, tokenHash))
      .returning();
    if (result.length === 0) {
      throw new ForbiddenError('Token not found');
    }
  }
}

export default UserService;
