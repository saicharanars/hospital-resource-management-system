import { Request, Response } from 'express';
import UserService from './user.service';
import {
  CreateUserType,
  SigninUserType,
  UnauthorizedError,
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

export { signup, signin, verify, refreshToken, logout };
