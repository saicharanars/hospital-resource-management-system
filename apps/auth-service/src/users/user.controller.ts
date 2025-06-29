import { Request, Response } from 'express';
import UserService from './user.service';
import {
  CreateUserType,
  InternalError,
  SigninUserType,
  UnauthorizedError,
  ValidationError,
} from '@/hrms-server/common';

const signup = async (req: Request, res: Response) => {
  const body: CreateUserType = req.body;
  const userservice = new UserService();
  const user = await userservice.createuser(body);
  res.status(201).json({
    data: {
      user,
    },
    message: 'user creation sucessfyll',
  });
};
const verify = async (req: Request, res: Response): Promise<void> => {
  const { token, email } = req.query as { token: string; email: string };
  console.log(token, email);
  const userservice = new UserService();
  const result = await userservice.verifyemail(token, email);

  res.status(200).json(result);
};

const signin = async (req: Request, res: Response) => {
  const body: SigninUserType = req.body;
  const { email, password } = body;
  const userservice = new UserService();
  const result = await userservice.loginuser(email, password);

  res.cookie('refreshToken', result.refresh_token, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/auth/refresh',
  });
  res.status(200).json({ access_token: result.access_token });
};
const refreshToken = async (req: Request, res: Response) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    throw new UnauthorizedError('please login');
  }
  const userservice = new UserService();
  const result = await userservice.refreshToken(refreshToken);
  res.cookie('refreshToken', result.refresh_token, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/auth/refresh',
  });
  res.status(200).json({ access_token: result.access_token });
};

const logout = async (req: Request, res: Response) => {
  const refreshToken = req.cookies.refreshToken;
  if (!refreshToken) {
    throw new UnauthorizedError('please login');
  }
  const userservice = new UserService();
  await userservice.logout(refreshToken);
  res.status(200).json({ message: 'logged out successfully' });
};
const forgotPassword = async (req: Request, res: Response) => {
  const { email } = req.body;
  if (!email) {
    throw new UnauthorizedError('please login');
  }
  const userservice = new UserService();
  const result = await userservice.forgotPassword(email);
  if (!result) {
    throw new InternalError('failed to create forget password');
  }
  res
    .status(201)
    .json({ message: 'forget password otp has been sent successfully' });
};
const resetPassword = async (req: Request, res: Response) => {
  const { forgotpasswordid } = req.params;
  const { password, otp } = req.body;
  if (!password || !forgotpasswordid) {
    throw new ValidationError('please check your password input or requesy');
  }
  const userservice = new UserService();
  const result = await userservice.resetPassword(
    password,
    forgotpasswordid,
    otp
  );
  if (!result) {
    throw new InternalError('failed to update password');
  }
  res.status(201).json({ message: 'password has been updated successfully' });
};
const updatePassword = async (req: Request, res: Response) => {
  const { updatepasswordid } = req.params;
  if (!updatepasswordid) {
    throw new ValidationError('please check your password input or request');
  }
  const userservice = new UserService();
  const result = await userservice.updatePassword(updatepasswordid);
  if (!result) {
    throw new InternalError('failed to update password');
  }
  res.status(200).send(result);
};
const google = async (req: Request, res: Response) => {
  const userService = new UserService();
  const result = await userService.googleauth();
  res.cookie('google_oauth_state', result.state, {
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
  res.cookie('google_oauth_codeverifier', result.codeverifier, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
  res.redirect(result.url);
};
const googlecallback = async (req: Request, res: Response) => {
  const { code } = req.query;
  const stateCookie = req.cookies['google_oauth_state'];
  const codeVerifierCookie = req.cookies['google_oauth_codeverifier'];
  const state = req.query.state?.toString() ?? null;
  if (
    !state ||
    !stateCookie ||
    state !== stateCookie ||
    !code ||
    !codeVerifierCookie
  ) {
    throw new ValidationError('Invalid state or code');
  }
  const userService = new UserService();
  const { access_token, refresh_token } = await userService.googlecallback(
    code as string,
    codeVerifierCookie
  );
  res.cookie('refreshToken', refresh_token, {
    httpOnly: true,
    secure: true,
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/auth/refresh',
  });
  res.status(200).json({ access_token: access_token });
};
export {
  signup,
  signin,
  verify,
  refreshToken,
  logout,
  forgotPassword,
  resetPassword,
  updatePassword,
  google,
  googlecallback,
};
